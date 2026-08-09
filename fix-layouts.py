import os, re

directory = 'c:/Users/abhis/Desktop/crmapp-native/src'
for root, dirs, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Replace 'grid grid-cols-X' with 'flex-row flex-wrap justify-between'
            new_content = re.sub(r'grid grid-cols-2', 'flex-row flex-wrap justify-between', content)
            new_content = re.sub(r'grid grid-cols-[3-9]', 'flex-row flex-wrap justify-start', new_content)
            
            # For each className="..."
            # If it has 'flex', 'items-center', 'justify-', 'gap-' but NOT 'flex-col', 'flex-row'
            # We add 'flex-row'
            def fix_flex(match):
                class_str = match.group(1)
                words = class_str.split()
                if 'flex' in words and 'flex-col' not in words and 'flex-row' not in words:
                    # heuristic: if we align items or justify or have gap, in web it was usually row
                    if 'items-center' in words or any(w.startswith('justify-') for w in words) or any(w.startswith('gap-') for w in words):
                        words.insert(words.index('flex') + 1, 'flex-row')
                        return 'className="' + ' '.join(words) + '"'
                return match.group(0)
            
            new_content = re.sub(r'className=\"([^\"]*)\"', fix_flex, new_content)
            
            if new_content != content:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Fixed layouts in {file}")
