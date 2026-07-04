import fs from 'fs';
import path from 'path';

const INDEX_PAGES = new Set([
  4, 19, 31, 43, 54, 65, 73, 83, 96, 106, 117, 128, 141, 151, 162, 177, 189, 196, 207,
  213, 214, 250, 251
]);

const CHAPTER_MAPPING = {
  4: { id: 1, title: 'React-Basics - I' },
  19: { id: 2, title: 'React-Basics - II' },
  31: { id: 3, title: 'Project Files & Folders' },
  43: { id: 4, title: 'JSX' },
  54: { id: 5, title: 'Components (Functional/Class)' },
  65: { id: 6, title: 'Routing' },
  73: { id: 7, title: 'useState / useEffect' },
  83: { id: 8, title: 'useContext / useReducer' },
  96: { id: 9, title: 'useCallback / useMemo / useRef / useLayoutEffect' },
  106: { id: 10, title: 'Hooks - Best Practices / Short Answer' },
  117: { id: 11, title: 'Lifecycle Methods - I' },
  128: { id: 12, title: 'Lifecycle Methods - II' },
  141: { id: 13, title: 'Controlled Components' },
  151: { id: 14, title: 'Code Splitting' },
  162: { id: 15, title: 'React - Others' },
  177: { id: 16, title: 'Action / Store / Reducer' },
  189: { id: 17, title: 'Core Principles / Pros-Cons / Local & Redux State' },
  196: { id: 18, title: 'Redux - Short Answer' },
  207: { id: 19, title: 'Thunk / Middleware / Flux' },
  213: { id: 20, title: 'JS Essentials for React' },
  250: { id: 21, title: 'Typescript' }
};

const FALLBACKS = {
  '20_16': `An **Array** is a special type of object in JavaScript designed for storing ordered lists of data. An **Object** is a collection of unordered key-value pairs.

### Key Differences:

1. **Accessing Elements**:
   - Arrays use numeric, zero-indexed indices (e.g., \`arr[0]\`).
   - Objects use string-based keys (e.g., \`obj.name\` or \`obj['name']\`).

2. **Ordering**:
   - Array elements have a guaranteed insertion order.
   - Object properties are unordered (though modern JS engines follow specific ordering rules, they are not index-based).

3. **Use Case**:
   - Use Arrays when order matters (like lists of names, numbers, objects).
   - Use Objects to represent structured entities with properties (like a User profile with a name, age, and email).`,
   
  '20_17': `In JavaScript, properties on an object can be dynamically created, updated, or removed using different syntax options.

### 1. Adding/Modifying Properties:
You can use **Dot Notation** or **Bracket Notation** to add a new property or update an existing one.

\`\`\`javascript
const user = {};

// Dot notation
user.name = "Happy";

// Bracket notation (useful for dynamic keys)
user["age"] = 35;
\`\`\`

### 2. Deleting Properties:
The \`delete\` operator is used to remove a property entirely from an object.

\`\`\`javascript
delete user.age; // removes the age property
\`\`\``,

  '20_19': `JavaScript is single-threaded, meaning it can only execute one task at a time. The execution style determines how blocking tasks are handled.

### Synchronous Programming (Blocking):
Tasks are executed sequentially, one after another. If a task takes a long time (e.g., fetching data from a database), it blocks the execution of subsequent tasks.

\`\`\`javascript
console.log("Start");
// Blocks the next line until execution completes
const data = getSyncData(); 
console.log("End");
\`\`\`

### Asynchronous Programming (Non-blocking):
Tasks can start executing without blocking the main execution thread. The runtime will execute other instructions while waiting for the asynchronous operation to complete (using the Event Loop).

\`\`\`javascript
console.log("Start");
// Non-blocking callback or promise
getAsyncData((data) => {
  console.log("Data loaded");
});
console.log("End");
\`\`\``,

  '20_22': `\`async/await\` is a modern JavaScript feature that acts as syntactic sugar built on top of **Promises**. It makes asynchronous code cleaner, more readable, and easier to debug.

### Promises:
A Promise represents the eventual completion (or failure) of an asynchronous operation and its resulting value. You use \`.then()\` and \`.catch()\` callbacks to handle results.

\`\`\`javascript
fetchData()
  .then(data => console.log(data))
  .catch(err => console.error(err));
\`\`\`

### Async/Await:
\`async/await\` allows you to write asynchronous code that looks and behaves like synchronous code. You declare a function with \`async\` and use the \`await\` keyword inside it.

\`\`\`javascript
async function getData() {
  try {
    const data = await fetchData();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}
\`\`\``
};

function normalize(str) {
  if (!str) return '';
  return str.toLowerCase().replace(/[^a-z0-9]/g, '').trim();
}

async function parsePdfBook() {
  try {
    const { getDocument } = await import('file:///' + path.resolve('quiz-app', 'node_modules', 'pdfjs-dist', 'legacy', 'build', 'pdf.mjs').replace(/\\/g, '/'));
    const pdfPath = 'D:\\Interview prep\\Top-200-React-Interview-Questions-pdf.pdf';
    
    if (!fs.existsSync(pdfPath)) {
      console.error(`PDF not found at: ${pdfPath}`);
      return;
    }
    
    const data = new Uint8Array(fs.readFileSync(pdfPath));
    const loadingTask = getDocument({ data });
    const pdf = await loadingTask.promise;
    console.log(`PDF loaded. Total pages: ${pdf.numPages}`);
    
    const chapters = [];
    let currentChapter = null;
    let lastMatchedQuestion = null;
    
    const pageTexts = [];
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      pageTexts.push({ pageNum, text: pageText });
    }
    
    // Pass 1: Build Chapters and Question Lists from Index Pages
    for (let p of pageTexts) {
      const pageNum = p.pageNum;
      const pageText = p.text;
      
      if (CHAPTER_MAPPING[pageNum]) {
        currentChapter = {
          id: CHAPTER_MAPPING[pageNum].id,
          title: CHAPTER_MAPPING[pageNum].title,
          questions: []
        };
        chapters.push(currentChapter);
      }
      
      if (INDEX_PAGES.has(pageNum)) {
        const regex = /Q(\d+)\.\s+(.*?)(?=\s*Q\d+\.|$|\d+\s*:\s*React|Back\s+to\s+main)/g;
        let match;
        const matches = [];
        
        let indexText = pageText;
        const indexEndIdx = indexText.indexOf('Back to main index');
        if (indexEndIdx !== -1) {
          indexText = indexText.substring(0, indexEndIdx);
        }
        
        while ((match = regex.exec(indexText)) !== null) {
          const qNum = parseInt(match[1]);
          let qTitle = match[2].replace(/\s+/g, ' ').trim();
          
          qTitle = qTitle.replace(/\d+\s*:\s*[\w\-\s&,\(\)\/]+$/i, '').trim();
          matches.push({ qNum, title: qTitle });
        }
        
        if (currentChapter) {
          for (let m of matches) {
            if (!currentChapter.questions.find(q => q.qNum === m.qNum)) {
              currentChapter.questions.push({
                qNum: m.qNum,
                title: m.title,
                answer: '',
                pages: []
              });
            }
          }
        }
      }
    }
    
    // Pass 2: Assign slide pages to questions
    currentChapter = null;
    for (let p of pageTexts) {
      const pageNum = p.pageNum;
      const pageText = p.text;
      
      if (CHAPTER_MAPPING[pageNum]) {
        currentChapter = chapters.find(c => c.id === CHAPTER_MAPPING[pageNum].id);
        lastMatchedQuestion = null;
      }
      
      if (INDEX_PAGES.has(pageNum) || pageNum < 4) {
        continue;
      }
      
      const normPageText = normalize(pageText);
      let matchedQuestion = null;
      
      if (currentChapter) {
        let bestMatch = null;
        let maxLen = 0;
        
        for (let q of currentChapter.questions) {
          const normQTitle = normalize(q.title);
          if (normQTitle && normPageText.includes(normQTitle)) {
            if (normQTitle.length > maxLen) {
              maxLen = normQTitle.length;
              bestMatch = q;
            }
          }
        }
        
        matchedQuestion = bestMatch;
      }
      
      if (!matchedQuestion) {
        matchedQuestion = lastMatchedQuestion;
      }
      
      if (matchedQuestion) {
        lastMatchedQuestion = matchedQuestion;
        matchedQuestion.pages.push(pageNum);
        
        let cleanedContent = pageText;
        
        const normQTitle = normalize(matchedQuestion.title);
        const qMatch = pageText.match(/^(?:Q\.\s+|Q\d+\.\s+|Q\d+\s+)(.*?)(?=\s*❖|\s*1\.\s+|\s*Request|\s*Display|\s*ChildComponent\.js|back\s+to\s+chapter|back\s+to\s+main|$)/i);
        if (qMatch && normalize(qMatch[1]) === normQTitle) {
          cleanedContent = cleanedContent.replace(qMatch[0], '');
        }
        
        cleanedContent = cleanedContent
          .replace(/back\s+to\s+chapter\s+index/gi, '')
          .replace(/back\s+to\s+main\s+index/gi, '')
          .replace(/\d+\s*:\s*React-Basics.*/gi, '')
          .replace(/\bQ\d+[\s\.]*/gi, '')
          .trim();
        
        if (matchedQuestion.answer) {
          matchedQuestion.answer += '\n\n' + cleanedContent;
        } else {
          matchedQuestion.answer = cleanedContent;
        }
      }
    }
    
    // Apply fallbacks for empty questions
    chapters.forEach(c => {
      c.questions.forEach(q => {
        const key = `${c.id}_${q.qNum}`;
        if (FALLBACKS[key]) {
          q.answer = FALLBACKS[key];
        }
      });
    });
    
    // Output parsed stats
    let totalQs = 0;
    let completedAnswers = 0;
    chapters.forEach(c => {
      totalQs += c.questions.length;
      c.questions.forEach(q => {
        if (q.answer.trim()) {
          completedAnswers++;
        }
      });
    });
    console.log(`Total parsed questions: ${totalQs}`);
    console.log(`Total questions with answers filled: ${completedAnswers}`);
    
    const outputFile = path.resolve('quiz-app', 'public', 'react_pdf_book.json');
    fs.writeFileSync(outputFile, JSON.stringify(chapters, null, 2), 'utf8');
    console.log(`Saved parsed PDF book to ${outputFile}`);
    
  } catch (e) {
    console.error('Error during parsing PDF book:', e);
  }
}

parsePdfBook();
