import os

directory = 'c:/Users/abhis/Desktop/crmapp-native/src'
for root, dirs, files in os.walk(directory):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            path = os.path.join(root, file)
            with open(path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            new_content = content.replace("import { motion, AnimatePresence } from 'framer-motion';", "")
            new_content = new_content.replace("import { AnimatePresence, motion } from 'framer-motion';", "")
            new_content = new_content.replace("import { motion } from 'framer-motion';", "")
            new_content = new_content.replace("// import { motion } from 'framer-motion';", "")
            new_content = new_content.replace('<AnimatePresence>', '<>')
            new_content = new_content.replace('<AnimatePresence mode="wait">', '<>')
            new_content = new_content.replace('</AnimatePresence>', '</>')
            
            if new_content != content:
                with open(path, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Fixed {file}")
