const fs = require('fs');
const path = require('path');

const UI_COMPONENTS = ['Avatar', 'BarChart', 'CommButtons', 'LineChart', 'Pressable', 'ProgressBar', 'Sheet', 'Skeleton', 'SkeletonCard', 'SkeletonText'];

function transformFile(filePath, outPath) {
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace lucide-react with lucide-react-native
  content = content.replace(/['"]lucide-react['"]/g, "'lucide-react-native'");

  // Replace motion.div with Animated.View
  content = content.replace(/<motion\.div/g, '<Animated.View');
  content = content.replace(/<\/motion\.div>/g, '</Animated.View>');

  // HTML tags to RN
  content = content.replace(/<div/g, '<View');
  content = content.replace(/<\/div>/g, '</View>');
  
  content = content.replace(/<span/g, '<Text');
  content = content.replace(/<\/span>/g, '</Text>');
  
  content = content.replace(/<p/g, '<Text');
  content = content.replace(/<\/p>/g, '</Text>');
  
  content = content.replace(/<h[1-6]/g, '<Text');
  content = content.replace(/<\/h[1-6]>/g, '</Text>');
  
  content = content.replace(/<button/g, '<TouchableOpacity');
  content = content.replace(/<\/button>/g, '</TouchableOpacity>');

  content = content.replace(/<input/g, '<TextInput');
  // Handle self-closing input
  
  content = content.replace(/<img/g, '<Image');

  // Events
  content = content.replace(/onClick=/g, 'onPress=');
  content = content.replace(/onChange=\{\(e\) => ([a-zA-Z0-9_]+)\(e\.target\.value\)\}/g, 'onChangeText={$1}');

  // Add RN imports if missing and needed
  const needsView = /<View/.test(content);
  const needsText = /<Text/.test(content);
  const needsTextInput = /<TextInput/.test(content);
  const needsImage = /<Image/.test(content);
  const needsAnimated = /<Animated\.View/.test(content);
  const needsTouchableOpacity = /<TouchableOpacity/.test(content);
  const needsScrollView = /<ScrollView/.test(content);

  const rnImports = [];
  if (needsView) rnImports.push('View');
  if (needsText) rnImports.push('Text');
  if (needsTextInput) rnImports.push('TextInput');
  if (needsImage) rnImports.push('Image');
  if (needsTouchableOpacity) rnImports.push('TouchableOpacity');
  if (needsScrollView) rnImports.push('ScrollView');

  if (rnImports.length > 0) {
    content = `import { ${rnImports.join(', ')} } from 'react-native';\n` + content;
  }
  if (needsAnimated) {
    content = `import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';\n` + content;
  }

  // Write out
  fs.writeFileSync(outPath, content, 'utf8');
}

const screensDir = path.join(__dirname, '../crmapp/src/screens');
const outScreensDir = path.join(__dirname, 'src/screens');

if (!fs.existsSync(outScreensDir)) {
  fs.mkdirSync(outScreensDir, { recursive: true });
}

fs.readdirSync(screensDir).forEach(file => {
  if (file.endsWith('.tsx') || file.endsWith('.ts')) {
    transformFile(path.join(screensDir, file), path.join(outScreensDir, file));
  }
});

const appShellIn = path.join(__dirname, '../crmapp/src/components/AppShell.tsx');
const appShellOut = path.join(__dirname, 'src/components/AppShell.tsx');
fs.mkdirSync(path.dirname(appShellOut), { recursive: true });
transformFile(appShellIn, appShellOut);

console.log('Transformation complete.');
