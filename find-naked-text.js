const fs = require('fs');
const path = require('path');
const ts = require('typescript');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.tsx')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('c:/Users/abhis/Desktop/crmapp-native/src');

files.forEach(file => {
    const code = fs.readFileSync(file, 'utf8');
    const sourceFile = ts.createSourceFile(
        file,
        code,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX
    );

    function visit(node, parentName) {
        if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
            let tagName = '';
            if (ts.isJsxElement(node)) {
                tagName = node.openingElement.tagName.getText();
            } else {
                tagName = node.tagName.getText();
            }
            
            if (ts.isJsxElement(node)) {
                node.children.forEach(child => {
                    if (ts.isJsxText(child)) {
                        const text = child.getText().trim();
                        if (text && tagName !== 'Text' && tagName !== 'TextInput') {
                            console.log(`[JsxText] ${file}:${sourceFile.getLineAndCharacterOfPosition(child.getStart()).line + 1} | Tag: <${tagName}> | Text: "${text}"`);
                        }
                    } else if (ts.isJsxExpression(child)) {
                        // In React Native, {string} or {number} inside <View> crashes.
                        // We can't know the exact type, but we can flag it to check manually
                        if (tagName !== 'Text' && tagName !== 'TextInput') {
                            const expr = child.expression ? child.expression.getText() : '';
                            // ignore comments or empty
                            if (expr && !expr.startsWith('<') && !expr.includes('/>') && !expr.match(/^[a-z]+$/)) { // heuristic to ignore some components
                                // Let's just print them all except when it's clearly a component like {icon}
                                console.log(`[JsxExpr] ${file}:${sourceFile.getLineAndCharacterOfPosition(child.getStart()).line + 1} | Tag: <${tagName}> | Expr: {${expr}}`);
                            }
                        }
                    }
                    visit(child, tagName);
                });
            }
        } else {
            ts.forEachChild(node, child => visit(child, parentName));
        }
    }

    visit(sourceFile, 'Root');
});
