const fs = require('fs');
const path = require('path');
function fix(file) {
  let c = fs.readFileSync(file, 'utf8');
  c = c.replace(/variants=\{[^}]+\}/g, 'entering={SlideInDown.duration(500)}');
  c = c.replace(/initial=\"[^\"]+\"/g, '');
  c = c.replace(/animate=\"[^\"]+\"/g, '');
  c = c.replace(/transition=\{\{[^}]+\}\}/g, '');
  c = c.replace(/initial=\{\{[^}]+\}\}/g, '');
  c = c.replace(/animate=\{\{[^}]+\}\}/g, '');
  c = c.replace(/exit=\{\{[^}]+\}\}/g, 'exiting={FadeOut}');
  c = c.replace(/layoutId=\"[^\"]+\"/g, '');
  c = c.replace(/ layout /g, ' layout={LinearTransition} ');
  fs.writeFileSync(file, c);
}
const dir = './src/screens';
fs.readdirSync(dir).forEach(f => {
  if (f.endsWith('.tsx')) fix(path.join(dir, f));
});
