const fs = require('fs');
const path = 'D:/202608pro/llm-1-main/src/components/CraftDocLayoutView.tsx';
const content = fs.readFileSync(path, 'utf8');
console.log('Current lines:', content.split('\n').length, 'chars:', content.length);
