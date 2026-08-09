import React, { useState, useEffect } from 'react';
import { Search, Bookmark, CheckCircle, FileText, ArrowLeft, Copy, X } from 'lucide-react';

// Custom token-based JavaScript syntax highlighter
function highlightJs(code) {
  // Regex to split code by comments or strings to avoid double highlighting
  const regex = /(\/\*[\s\S]*?\*\/|\/\/.*|["'`][\s\S]*?["'`])/g;
  const parts = code.split(regex);
  
  return parts.map((part, index) => {
    // String or comment
    if (index % 2 === 1) {
      if (part.startsWith('//') || part.startsWith('/*')) {
        return `<span class="token comment">${part}</span>`;
      } else {
        return `<span class="token string">${part}</span>`;
      }
    }
    
    // Clean code part: apply highlights
    let highlighted = part;
    
    // Keywords
    highlighted = highlighted.replace(/\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|super|import|export|default|async|await|try|catch|finally|throw|typeof|instanceof)\b/g, '<span class="token keyword">$1</span>');
    
    // Builtins & Types
    highlighted = highlighted.replace(/\b(true|false|null|undefined|NaN|console|log|dir|warn|error|Object|Array|Promise|Map|Set|WeakMap|WeakSet|Function|String|Number|Boolean|Date|RegExp|Error)\b/g, '<span class="token builtin">$1</span>');
    
    // Function calls
    highlighted = highlighted.replace(/\b(\w+)(?=\()/g, '<span class="token function">$1</span>');
    
    // Numbers
    highlighted = highlighted.replace(/\b(\d+)\b/g, '<span class="token number">$1</span>');
    
    return highlighted;
  }).join('');
}

// Custom lightweight markdown to HTML parser
function renderMarkdown(text) {
  if (!text) return '';
  let html = text;

  // Escape HTML tags to prevent XSS (except ones we safely generate)
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Parse Images: ![Alt Text](image_path) to <img> tag
  html = html.replace(/!\[(.*?)\]\((.*?)\)/g, (match, alt, src) => {
    const cleanSrc = src.startsWith('http') || src.startsWith('/') ? src : `/${src}`;
    return `<img src="${cleanSrc}" alt="${alt}" class="markdown-img" style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid var(--border); margin: 16px 0; display: block;" />`;
  });

  // Match Mermaid diagram code blocks
  html = html.replace(/^[ \t]*```mermaid\r?\n([\s\S]*?)\r?\n[ \t]*```/gm, (match, code) => {
    return `<div class="mermaid">${code}</div>`;
  });

  // Match fenced code blocks with optional indentation spaces
  html = html.replace(/^[ \t]*```(?:javascript|js)?\r?\n([\s\S]*?)\r?\n[ \t]*```/gm, (match, code) => {
    // Strip common leading indentation of the code block
    const lines = code.split('\n');
    let minIndent = Infinity;
    lines.forEach(line => {
      if (line.trim().length > 0) {
        const indent = line.match(/^[ \t]*/)[0].length;
        if (indent < minIndent) minIndent = indent;
      }
    });
    
    const cleanedCode = minIndent === Infinity 
      ? code 
      : lines.map(line => line.slice(minIndent)).join('\n');
      
    const highlighted = highlightJs(cleanedCode);
    const safeRawCode = cleanedCode
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/`/g, '\\`').replace(/\$/g, '\\$');

    return `<div class="code-wrapper">
      <div class="code-header">
        <span>javascript</span>
        <button class="copy-btn" onclick="navigator.clipboard.writeText(\`${safeRawCode}\`); this.textContent = 'Copied!'; setTimeout(() => this.textContent = 'Copy', 2000);">Copy</button>
      </div>
      <pre><code class="language-javascript">${highlighted}</code></pre>
    </div>`;
  });

  // Inline Code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

  // Headers (with optional leading spaces)
  html = html.replace(/^[ \t]*#####\s+(.*)/gm, '<h5>$1</h5>');
  html = html.replace(/^[ \t]*####\s+(.*)/gm, '<h4>$1</h4>');
  html = html.replace(/^[ \t]*###\s+(.*)/gm, '<h3>$1</h3>');
  html = html.replace(/^[ \t]*##\s+(.*)/gm, '<h2>$1</h2>');
  html = html.replace(/^[ \t]*#\s+(.*)/gm, '<h1>$1</h1>');

  // Horizontal rules (removing "-----" symbols)
  html = html.replace(/^[ \t]*[-*_]{3,}[ \t]*$/gm, '<hr />');

  // Blockquotes
  html = html.replace(/^>\s+(.*)/gm, '<blockquote>$1</blockquote>');

  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Bullet Lists & Ordered Lists
  const listLines = html.split('\n');
  let inUnorderedList = false;
  let inOrderedList = false;
  
  const processedLines = listLines.map(line => {
    const unorderedMatch = line.match(/^([ \t]*)[-\*]\s+(.*)/);
    const orderedMatch = line.match(/^([ \t]*)\d+\s*\.\s+(.*)/);
    
    let prefix = '';
    let suffix = '';
    
    if (unorderedMatch) {
      let content = unorderedMatch[2];
      if (inOrderedList) {
        inOrderedList = false;
        prefix += '</ol>';
      }
      if (!inUnorderedList) {
        inUnorderedList = true;
        prefix += '<ul>';
      }
      return `${prefix}<li>${content}</li>`;
    } else if (orderedMatch) {
      let content = orderedMatch[2];
      if (inUnorderedList) {
        inUnorderedList = false;
        prefix += '</ul>';
      }
      if (!inOrderedList) {
        inOrderedList = true;
        prefix += '<ol>';
      }
      return `${prefix}<li>${content}</li>`;
    } else {
      if (inUnorderedList) {
        inUnorderedList = false;
        suffix += '</ul>';
      }
      if (inOrderedList) {
        inOrderedList = false;
        suffix += '</ol>';
      }
      return suffix + line;
    }
  });
  html = processedLines.join('\n');
  if (inUnorderedList) html += '</ul>';
  if (inOrderedList) html += '</ol>';

  // Paragraphs & Note/Warning Callouts
  html = html.split(/\r?\n\r?\n/).map(block => {
    const trimmed = block.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('<h') || trimmed.startsWith('<pre') || trimmed.startsWith('<ul') || trimmed.startsWith('<ol') || trimmed.startsWith('<li>') || trimmed.startsWith('<div') || trimmed.startsWith('<blockquote')) {
      return trimmed;
    }
    
    // Transform Note and Warning paragraphs into styled alert containers
    if (trimmed.startsWith('<strong>Note:</strong>') || trimmed.startsWith('<strong>Note</strong>:')) {
      const body = trimmed.replace(/^<strong>Note:?<\/strong>:?\s*/i, '');
      return `<div class="alert-block note"><span class="alert-title">Note</span><p>${body}</p></div>`;
    }
    if (trimmed.startsWith('<strong>Warning:</strong>') || trimmed.startsWith('<strong>Warning</strong>:')) {
      const body = trimmed.replace(/^<strong>Warning:?<\/strong>:?\s*/i, '');
      return `<div class="alert-block warning"><span class="alert-title">Warning</span><p>${body}</p></div>`;
    }

    return `<p>${trimmed}</p>`;
  }).join('\n');

  return html;
}

function QuestionReader({
  questions,
  readQuestions,
  setReadQuestions,
  bookmarks,
  setBookmarks,
  notes,
  setNotes
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [activeQId, setActiveQId] = useState(questions[0]?.id || null);
  const [mobileDetailView, setMobileDetailView] = useState(false);
  const [localNote, setLocalNote] = useState('');
  const [copiedAnswer, setCopiedAnswer] = useState(false);

  const activeQuestion = questions.find(q => q.id === activeQId) || questions[0];

  const copyAnswer = () => {
    if (!activeQuestion) return;
    navigator.clipboard.writeText(activeQuestion.body);
    setCopiedAnswer(true);
    setTimeout(() => setCopiedAnswer(false), 2000);
  };

  const handleContentClick = (e) => {
    const target = e.target;
    if (target.classList.contains('copy-btn')) {
      const encodedCode = target.getAttribute('data-code');
      if (encodedCode) {
        const code = decodeURIComponent(encodedCode);
        navigator.clipboard.writeText(code);
        target.textContent = 'Copied!';
        setTimeout(() => {
          target.textContent = 'Copy';
        }, 2000);
      }
    }
  };

  // Sync local note state when active question changes
  useEffect(() => {
    if (activeQuestion) {
      setLocalNote(notes[activeQuestion.id] || '');
    }
  }, [activeQId, activeQuestion, notes]);

  // Trigger Mermaid diagram rendering
  useEffect(() => {
    if (activeQId && window.mermaid) {
      setTimeout(() => {
        try {
          window.mermaid.run({
            nodes: document.querySelectorAll('.mermaid')
          });
        } catch (e) {
          console.error('Mermaid render error:', e);
        }
      }, 50);
    }
  }, [activeQId, questions]);

  // Handle note edits
  const handleNoteChange = (e) => {
    const val = e.target.value;
    setLocalNote(val);
    setNotes(prev => ({
      ...prev,
      [activeQuestion.id]: val
    }));
  };

  const toggleBookmark = (id) => {
    setBookmarks(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleRead = (id) => {
    setReadQuestions(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Filter Categories list
  const topicTags = questions.reduce((acc, q) => {
    q.tags.forEach(tag => {
      if (!acc.includes(tag)) acc.push(tag);
    });
    return acc;
  }, []);

  const tagsList = [
    'All',
    ...topicTags,
    'Custom',
    'Bookmarked',
    'Unread'
  ];

  // Filtering Logic
  const filteredQuestions = questions.filter(q => {
    const cleanSearch = searchTerm.trim().toLowerCase();
    
    // Check if searching by question number (e.g. Q9, 9, Question 9)
    const searchNum = cleanSearch.replace(/^(q|question)\s*/, '');
    const isNumSearch = /^\d+$/.test(searchNum);
    
    const matchesNumber = isNumSearch && q.id.toString() === searchNum;
    
    // Search filter
    const matchesSearch = 
      matchesNumber ||
      q.title.toLowerCase().includes(cleanSearch) ||
      q.body.toLowerCase().includes(cleanSearch);

    if (!matchesSearch) return false;

    // Tag filter
    if (selectedTag === 'All') return true;
    if (selectedTag === 'Custom') return q.isCustom;
    if (selectedTag === 'Bookmarked') return bookmarks.includes(q.id);
    if (selectedTag === 'Unread') return !readQuestions.includes(q.id);
    return q.tags.includes(selectedTag);
  });

  const selectQuestion = (id) => {
    setActiveQId(id);
    setMobileDetailView(true);
  };

  return (
    <div className={`two-pane-container ${mobileDetailView ? 'show-detail' : ''}`}>
      {/* Left Pane: Question List, Search, Tags */}
      <div className="pane-sidebar">
        <div className="search-container">
          <Search className="search-icon" size={15} />
          <input 
            type="text" 
            placeholder="Search questions..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button 
              className="search-clear-btn" 
              onClick={() => setSearchTerm('')}
              title="Clear search"
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filters-row">
          {tagsList.map(tag => (
            <button
              key={tag}
              className={`filter-badge ${selectedTag === tag ? 'active' : ''}`}
              onClick={() => setSelectedTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="questions-list">
          {filteredQuestions.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
              No matching questions found.
            </div>
          ) : (
            filteredQuestions.map(q => {
              const isRead = readQuestions.includes(q.id);
              const isBookmarked = bookmarks.includes(q.id);
              return (
                <div
                  key={q.id}
                  className={`q-item-card ${activeQId === q.id ? 'active' : ''}`}
                  onClick={() => selectQuestion(q.id)}
                >
                  <div className="q-item-header">
                    <span className="q-item-title">
                      {q.id}. {q.title}
                    </span>
                    <div className="q-item-actions">
                      {isRead && <span className="badge read">Read</span>}
                      {isBookmarked && <Bookmark size={14} className="badge bookmark" fill="currentColor" />}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '8px', flexWrap: 'wrap' }}>
                    {q.tags.map(t => (
                      <span key={t} className="tag">{t}</span>
                    ))}
                    {q.isCustom && <span className="tag" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>Custom</span>}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: Question Detailed Reader */}
      {activeQuestion ? (
        <div className="pane-content card reader-card">
          {/* Back button on Mobile */}
          <button 
            className="action-btn mobile-back-btn" 
            style={{ display: 'none', alignSelf: 'flex-start' }}
            onClick={() => setMobileDetailView(false)}
          >
            <ArrowLeft size={16} />
            Back to List
          </button>

          <div className="reader-header">
            <div className="reader-title-container">
              <h2 className="reader-title">
                {activeQuestion.id}. {activeQuestion.title}
              </h2>
              <div className="tag-list">
                {activeQuestion.tags.map(tag => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
                {activeQuestion.isCustom && <span className="tag" style={{ borderColor: 'var(--primary)', color: 'var(--primary)' }}>Custom Created</span>}
              </div>
            </div>

            <div className="reader-actions">
              <button 
                className={`action-btn bookmark-btn ${bookmarks.includes(activeQuestion.id) ? 'active' : ''}`}
                onClick={() => toggleBookmark(activeQuestion.id)}
              >
                <Bookmark size={16} fill={bookmarks.includes(activeQuestion.id) ? 'currentColor' : 'none'} />
                {bookmarks.includes(activeQuestion.id) ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button 
                className={`action-btn read-btn ${readQuestions.includes(activeQuestion.id) ? 'active' : ''}`}
                onClick={() => toggleRead(activeQuestion.id)}
              >
                <CheckCircle size={16} />
                {readQuestions.includes(activeQuestion.id) ? 'Completed' : 'Mark as Read'}
              </button>
              <button 
                className={`action-btn copy-answer-btn ${copiedAnswer ? 'active' : ''}`}
                onClick={copyAnswer}
              >
                <Copy size={16} />
                {copiedAnswer ? 'Copied!' : 'Copy Answer'}
              </button>
            </div>
          </div>

          <div 
            className="markdown-body"
            onClick={handleContentClick}
            dangerouslySetInnerHTML={{ __html: renderMarkdown(activeQuestion.body) }}
          />

          <div className="notes-container">
            <div className="notes-header">
              <FileText size={16} color="var(--primary)" />
              <span>Notes Notebook</span>
            </div>
            <textarea
              className="notes-textarea"
              placeholder="Write down any notes, bookmarks thoughts, code examples, or revision pointers for this question..."
              value={localNote}
              onChange={handleNoteChange}
            />
          </div>
        </div>
      ) : (
        <div 
          className="card" 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            height: '100%', 
            color: 'var(--text-muted)' 
          }}
        >
          Select a question from the sidebar to view details.
        </div>
      )}
    </div>
  );
}

export default QuestionReader;
