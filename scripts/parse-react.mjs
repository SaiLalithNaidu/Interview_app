import fs from 'fs';
import path from 'path';

async function fetchAndParseReact() {
  const url = 'https://raw.githubusercontent.com/sudheerj/reactjs-interview-questions/master/README.md';
  const destDir = path.resolve('quiz-app', 'public');
  const destFile = path.join(destDir, 'react_questions.json');
  
  console.log('Fetching React questions from GitHub...');
  
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch: ${res.statusText}`);
    }
    
    const content = await res.text();
    
    // Parse General Conceptual Questions
    // In React repo, questions start with:
    // 1. ### What is React?
    const questionsStartToken = '1. ### What is React';
    const qStartIndex = content.indexOf(questionsStartToken);
    
    if (qStartIndex === -1) {
      console.error('Could not find start boundary for React questions.');
      process.exit(1);
    }
    
    // The questions end around a disclaimer or contributor list. 
    // Let's find standard end blocks, or just parse till the end.
    let questionsText = content.substring(qStartIndex);
    const endTokens = ['## Disclaimer', '### Collaborators', '### Contributors'];
    for (let token of endTokens) {
      const endIdx = questionsText.indexOf(token);
      if (endIdx !== -1) {
        questionsText = questionsText.substring(0, endIdx);
      }
    }
    
    // Split into question blocks
    const questionBlocks = questionsText.split(/\r?\n(?=\d+\.\s+###\s+)/);
    const questions = [];
    
    let nextId = 1;
    questionBlocks.forEach(block => {
      const match = block.match(/^(\d+)\.\s+###\s+(.*?)\r?\n([\s\S]*)/);
      if (match) {
        const title = match[2].trim();
        let body = match[3].trim();
        
        // Clean up body
        body = body.replace(/\*\*\[⬆\s*Back to Top\]\(#table-of-contents\)\*\*/gi, '').trim();
        
        // Tag assignment based on titles/content keywords
        const tags = [];
        const lowercaseTitle = title.toLowerCase();
        const lowercaseBody = body.toLowerCase();
        
        if (lowercaseTitle.includes('hook') || lowercaseTitle.includes('useeffect') || lowercaseTitle.includes('usestate') || lowercaseTitle.includes('usememo') || lowercaseTitle.includes('useref')) {
          tags.push('Hooks');
        }
        if (lowercaseTitle.includes('state') || lowercaseTitle.includes('props') || lowercaseTitle.includes('context') || lowercaseTitle.includes('redux') || lowercaseBody.includes('store')) {
          tags.push('State Management');
        }
        if (lowercaseTitle.includes('virtual dom') || lowercaseTitle.includes('reconciliation') || lowercaseTitle.includes('fiber') || lowercaseTitle.includes('dom')) {
          tags.push('Virtual DOM & Core');
        }
        if (lowercaseTitle.includes('performance') || lowercaseTitle.includes('memo') || lowercaseTitle.includes('render') || lowercaseBody.includes('performance optimization')) {
          tags.push('Performance');
        }
        if (lowercaseTitle.includes('lifecycle') || lowercaseTitle.includes('componentdidmount') || lowercaseTitle.includes('willunmount')) {
          tags.push('Lifecycle Events');
        }
        if (lowercaseTitle.includes('routing') || lowercaseTitle.includes('router') || lowercaseTitle.includes('history')) {
          tags.push('Routing');
        }
        if (lowercaseTitle.includes('concurrent') || lowercaseTitle.includes('suspense') || lowercaseTitle.includes('server component') || lowercaseTitle.includes('rsc') || lowercaseTitle.includes('hydration')) {
          tags.push('Modern React (v18/19)');
        }
        
        if (tags.length === 0) {
          tags.push('Fundamentals');
        }
        
        questions.push({ id: nextId++, title, body, tags });
      }
    });

    console.log(`Parsed ${questions.length} React.js questions.`);
    
    if (!fs.existsSync(destDir)) {
      fs.mkdirSync(destDir, { recursive: true });
    }
    
    fs.writeFileSync(destFile, JSON.stringify(questions, null, 2), 'utf8');
    console.log(`Saved react_questions.json successfully to ${destFile}`);
    
  } catch (err) {
    console.error('Error fetching/parsing React questions:', err);
  }
}

fetchAndParseReact();
