import fs from 'fs';
import path from 'path';

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function parseReadme() {
  const readmePath = path.resolve('README.md');
  if (!fs.existsSync(readmePath)) {
    console.error('README.md not found at ' + readmePath);
    process.exit(1);
  }

  const content = fs.readFileSync(readmePath, 'utf8');

  // 1. Parse General Conceptual Questions
  const questionsStartToken = '1. ### What are the possible ways to create objects in JavaScript';
  const questionsEndToken = '<!-- QUESTIONS_END -->';
  
  const qStartIndex = content.indexOf(questionsStartToken);
  const qEndIndex = content.indexOf(questionsEndToken);
  
  if (qStartIndex === -1 || qEndIndex === -1) {
    console.error('Could not find boundaries for general questions.');
    process.exit(1);
  }
  
  const questionsText = content.substring(qStartIndex, qEndIndex);
  const questionBlocks = questionsText.split(/\r?\n(?=\d+\.\s+###\s+)/);
  
  const questions = [];
  questionBlocks.forEach(block => {
    const match = block.match(/^(\d+)\.\s+###\s+(.*?)\r?\n([\s\S]*)/);
    if (match) {
      const id = parseInt(match[1], 10);
      const title = match[2].trim();
      let body = match[3].trim();
      
      // Clean up body
      body = body.replace(/\*\*\[⬆\s*Back to Top\]\(#table-of-contents\)\*\*/gi, '').trim();
      
      // Tag assignment
      const tags = [];
      const lowercaseTitle = title.toLowerCase();
      const lowercaseBody = body.toLowerCase();
      
      if (lowercaseTitle.includes('promise') || lowercaseTitle.includes('async') || lowercaseTitle.includes('callback') || lowercaseTitle.includes('await')) {
        tags.push('Asynchronous');
      }
      if (lowercaseTitle.includes('array') || lowercaseBody.includes('array method')) {
        tags.push('Arrays');
      }
      if (lowercaseTitle.includes('object') || lowercaseTitle.includes('prototype') || lowercaseTitle.includes('class') || lowercaseTitle.includes('constructor') || lowercaseTitle.includes('freeze') || lowercaseTitle.includes('seal')) {
        tags.push('Objects');
      }
      if (lowercaseTitle.includes('function') || lowercaseTitle.includes('closure') || lowercaseTitle.includes('currying') || lowercaseTitle.includes('iife') || lowercaseTitle.includes('scope') || lowercaseTitle.includes('arguments')) {
        tags.push('Functions');
      }
      if (lowercaseTitle.includes('cookie') || lowercaseTitle.includes('storage') || lowercaseTitle.includes('indexeddb') || lowercaseTitle.includes('session') || lowercaseTitle.includes('localstorage')) {
        tags.push('Web Storage');
      }
      if (lowercaseTitle.includes('dom') || lowercaseTitle.includes('event') || lowercaseTitle.includes('bubbling') || lowercaseTitle.includes('capturing') || lowercaseTitle.includes('delegation')) {
        tags.push('DOM & Events');
      }
      if (lowercaseTitle.includes('strict mode') || lowercaseTitle.includes('typeof') || lowercaseTitle.includes('operator') || lowercaseTitle.includes('null') || lowercaseTitle.includes('undefined') || lowercaseTitle.includes('coercion')) {
        tags.push('Core Basics');
      }
      
      if (tags.length === 0) {
        tags.push('General');
      }
      
      questions.push({ id, title, body, tags });
    }
  });

  console.log(`Parsed ${questions.length} general questions.`);

  // 2. Parse Coding Exercises
  const codingStartToken = '### Coding Exercise';
  const codingEndToken = '## Disclaimer';
  
  const cStartIndex = content.indexOf(codingStartToken);
  const cEndIndex = content.indexOf(codingEndToken);
  
  if (cStartIndex === -1 || cEndIndex === -1) {
    console.error('Could not find boundaries for coding exercises.');
    process.exit(1);
  }
  
  const codingText = content.substring(cStartIndex + codingStartToken.length, cEndIndex);
  const exerciseBlocks = codingText.split(/\r?\n(?=####\s+\d+\.\s+)/);
  
  const codingExercises = [];
  exerciseBlocks.forEach(block => {
    const match = block.match(/^####\s+(\d+)\.\s+(.*?)\r?\n([\s\S]*)/);
    if (match) {
      const id = parseInt(match[1], 10);
      const title = match[2].trim();
      const rest = match[3].trim();
      
      // Extract javascript code block
      const codeBlockMatch = rest.match(/```javascript\r?\n([\s\S]*?)\r?\n```/);
      const code = codeBlockMatch ? codeBlockMatch[1].trim() : '';
      
      // Extract multiple choice options
      const optionLines = rest.match(/^[-\*]\s+(\d+):\s*(.*)/gm);
      const options = [];
      if (optionLines) {
        optionLines.forEach(line => {
          const optMatch = line.match(/^[-\*]\s+(\d+):\s*(.*)/);
          if (optMatch) {
            options.push({
              key: optMatch[1],
              text: optMatch[2].trim()
            });
          }
        });
      }
      
      // Extract correct answer key
      const answerMatch = rest.match(/##### Answer:\s*([^\r\n]+)/);
      const answer = answerMatch ? answerMatch[1].trim() : '';
      
      // Extract detailed explanation
      const detailsMatch = rest.match(/<details>[\s\S]*?<p>([\s\S]*?)<\/p>[\s\S]*?<\/details>/);
      let explanation = '';
      if (detailsMatch) {
        explanation = detailsMatch[1].trim();
        // Remove the answer line from explanation body
        explanation = explanation.replace(/##### Answer:\s*[^\r\n]+/g, '').trim();
      }
      
      // Clean up explanation
      explanation = explanation.replace(/\*\*\[⬆\s*Back to Top\]\(#table-of-contents\)\*\*/gi, '').trim();
      
      // Categorize exercises
      const tags = ['Coding Quiz'];
      const lowercaseTitle = title.toLowerCase();
      const lowercaseExplanation = explanation.toLowerCase();
      if (lowercaseTitle.includes('output') || lowercaseExplanation.includes('output')) {
        tags.push('Output Analysis');
      }
      if (lowercaseTitle.includes('equality') || lowercaseExplanation.includes('equality')) {
        tags.push('Type Coercion');
      }
      if (lowercaseTitle.includes('promise') || lowercaseExplanation.includes('promise') || lowercaseExplanation.includes('async')) {
        tags.push('Async flow');
      }
      
      codingExercises.push({
        id,
        title,
        code,
        options,
        answer,
        explanation,
        tags
      });
    }
  });

  console.log(`Parsed ${codingExercises.length} coding exercises.`);

  // Write outputs
  const publicDir = path.resolve('quiz-app', 'public');
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  fs.writeFileSync(path.join(publicDir, 'questions.json'), JSON.stringify(questions, null, 2), 'utf8');
  fs.writeFileSync(path.join(publicDir, 'coding_exercises.json'), JSON.stringify(codingExercises, null, 2), 'utf8');
  console.log('Saved questions.json and coding_exercises.json to quiz-app/public/');

  // Copy images directory to public folder recursively
  const srcImages = path.resolve('images');
  const destImages = path.resolve('quiz-app', 'public', 'images');
  copyDirRecursive(srcImages, destImages);
  console.log('Copied images/ assets directory to quiz-app/public/images/');
}

parseReadme();
