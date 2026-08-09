import os

directory = 'c:/Users/abhis/Desktop/crmapp-native/src/screens'
for root, dirs, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            if 'className="fixed ' in content:
                content = content.replace('className="fixed ', 'className="absolute ')
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Fixed {file}")
