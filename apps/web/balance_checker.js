const fs = require('fs');

function findImbalance(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    let braces = 0;
    let parens = 0;
    let tags = 0;

    lines.forEach((line, i) => {
        const lineNum = i + 1;
        for (let char of line) {
            if (char === '{') braces++;
            if (char === '}') braces--;
            if (char === '(') parens++;
            if (char === ')') parens--;
        }
        if (braces < 0 || parens < 0) {
            console.log(`Mismatch at line ${lineNum}: braces=${braces}, parens=${parens}`);
            // Reset to 0 to find the next one
            if (braces < 0) braces = 0;
            if (parens < 0) parens = 0;
        }
    });

    console.log(`Final counts: braces=${braces}, parens=${parens}`);
}

findImbalance('src/components/3d/spatial-workspace.tsx');
