import fs from 'fs';
import path from 'path';

const pdfBookPath = path.resolve('quiz-app', 'public', 'react_pdf_book.json');
const reactQsPath = path.resolve('quiz-app', 'public', 'react_questions.json');

// Helper to update a question inside the PDF Book JSON array
function updatePdfBookQuestion(data, chapterId, qNum, mermaidCode) {
  const chapter = data.find(c => c.id === chapterId);
  if (chapter) {
    const question = chapter.questions.find(q => q.qNum === qNum);
    if (question) {
      // Append if it doesn't already have it
      if (!question.answer.includes('```mermaid')) {
        question.answer += '\n\n### Architectural Diagram\n\n```mermaid\n' + mermaidCode + '\n```';
        console.log(`Updated Chapter ${chapterId} Q${qNum} with diagram.`);
      }
    }
  }
}

// Helper to update questions inside the standard react_questions.json
function updateReactQuestion(data, id, mermaidCode) {
  const question = data.find(q => q.id === id);
  if (question) {
    if (!question.body.includes('```mermaid')) {
      question.body += '\n\n### Diagram Explanation\n\n```mermaid\n' + mermaidCode + '\n```';
      console.log(`Updated standard React Q${id} with diagram.`);
    }
  }
}

async function addDiagrams() {
  try {
    // 1. Update PDF Study Book
    if (fs.existsSync(pdfBookPath)) {
      const bookData = JSON.parse(fs.readFileSync(pdfBookPath, 'utf8'));
      
      // Ch1 Q1: What is React?
      updatePdfBookQuestion(bookData, 1, 1, `graph LR
    Client[Client Browser] -- 1. Request URL --> WebServer[Web Server]
    WebServer -- 2. Serves HTML/JS/CSS --> Client
    Client -- 3. Dynamic API Request --> APIServer[API Middleware]
    APIServer -- 4. Database Query --> Database[(SQL/NoSQL Database)]
    Database -- 5. Query Results --> APIServer
    APIServer -- 6. JSON Response --> Client`);

      // Ch1 Q4: What is Virtual DOM?
      updatePdfBookQuestion(bookData, 1, 4, `graph TD
    StateChange[1. UI State Changes] --> VDOMDiff[2. Create New Virtual DOM & Diff with Old]
    VDOMDiff --> Reconciliation[3. Reconciliation Algorithm finds changes]
    Reconciliation --> BatchUpdate[4. Batch Update only modified elements]
    BatchUpdate --> RealDOM[5. Update Real DOM]`);

      // Ch8 Q5: What is useReducer?
      updatePdfBookQuestion(bookData, 8, 5, `graph LR
    Component[React Component] -- 1. dispatch action --> Reducer[Reducer Function]
    Reducer -- 2. updates state --> Store[New State]
    Store -- 3. triggers re-render --> Component`);

      // Ch14 Q1: Code Splitting
      updatePdfBookQuestion(bookData, 14, 1, `graph TD
    subgraph Without Code Splitting
      Bundled[Single Large bundle.js] --> Browser[Loads Entire App at Start]
    end
    subgraph With Code Splitting
      Chunk1[Chunk 1: main.js] --> B1[Load Homepage]
      Chunk2[Chunk 2: dashboard.js] -. 2. Load on demand .-> B2[Load Dashboard]
    end`);

      fs.writeFileSync(pdfBookPath, JSON.stringify(bookData, null, 2), 'utf8');
      console.log('Saved react_pdf_book.json successfully.');
    }

    // 2. Update standard React questions
    if (fs.existsSync(reactQsPath)) {
      const reactData = JSON.parse(fs.readFileSync(reactQsPath, 'utf8'));

      // Add Redux Flow diagram to Q178 (which is Q1: What is the role of Redux in React?)
      // Let's find question by title or ID
      updateReactQuestion(reactData, 1, `graph LR
    Component[React Component] -- 1. dispatch action --> Reducer[Reducer Function]
    Reducer -- 2. updates state --> Store[New State]
    Store -- 3. triggers re-render --> Component`);

      fs.writeFileSync(reactQsPath, JSON.stringify(reactData, null, 2), 'utf8');
      console.log('Saved react_questions.json successfully.');
    }
  } catch (err) {
    console.error('Error adding diagrams:', err);
  }
}

addDiagrams();
