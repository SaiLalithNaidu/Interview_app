import React, { useState, useEffect } from 'react';
import { Search, Bookmark, CheckCircle, FileText, ArrowLeft, Copy } from 'lucide-react';

// Custom token-based JavaScript syntax highlighter
function highlightJs(code) {
  const regex = /(\/\*[\s\S]*?\*\/|\/\/.*|["'`][\s\S]*?["'`])/g;
  const parts = code.split(regex);
  
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      if (part.startsWith('//') || part.startsWith('/*')) {
        return `<span class="token comment">${part}</span>`;
      } else {
        return `<span class="token string">${part}</span>`;
      }
    }
    
    let highlighted = part;
    highlighted = highlighted.replace(/\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|this|class|extends|super|import|export|default|async|await|try|catch|finally|throw|typeof|instanceof)\b/g, '<span class="token keyword">$1</span>');
    highlighted = highlighted.replace(/\b(true|false|null|undefined|NaN|console|log|dir|warn|error|Object|Array|Promise|Map|Set|WeakMap|WeakSet|Function|String|Number|Boolean|Date|RegExp|Error)\b/g, '<span class="token builtin">$1</span>');
    highlighted = highlighted.replace(/\b(\w+)(?=\()/g, '<span class="token function">$1</span>');
    highlighted = highlighted.replace(/\b(\d+)\b/g, '<span class="token number">$1</span>');
    return highlighted;
  }).join('');
}

// Custom markdown to HTML parser
function renderMarkdown(text) {
  if (!text) return '';
  let html = text;

  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Parse Images: ![Alt Text](image_path) to <img> tag
  html = html.replace(/!\[(.*?)\]\((.*?)\)/g, (match, alt, src) => {
    const cleanSrc = src.startsWith('http') || src.startsWith('/') ? src : `/${src}`;
    return `<img src="${cleanSrc}" alt="${alt}" class="markdown-img" style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid var(--border); margin: 16px 0; display: block;" />`;
  });

  // Match fenced code blocks
  html = html.replace(/^[ \t]*```(?:javascript|js)?\r?\n([\s\S]*?)\r?\n[ \t]*```/gm, (match, code) => {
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

  // Headers
  html = html.replace(/^[ \t]*#####\s+(.*)/gm, '<h5>$1</h5>');
  html = html.replace(/^[ \t]*####\s+(.*)/gm, '<h4>$1</h4>');
  html = html.replace(/^[ \t]*###\s+(.*)/gm, '<h3>$1</h3>');
  html = html.replace(/^[ \t]*##\s+(.*)/gm, '<h2>$1</h2>');
  html = html.replace(/^[ \t]*#\s+(.*)/gm, '<h1>$1</h1>');

  // Horizontal rules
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

const CATEGORY_GROUPS = [
  { name: 'Fundamentals', chapters: [1, 2, 3, 4, 5, 6] },
  { name: 'Hooks', chapters: [7, 8, 9, 10] },
  { name: 'Advance', chapters: [11, 12, 13, 14, 15] },
  { name: 'Redux', chapters: [16, 17, 18, 19] },
  { name: 'Bonus', chapters: [20, 21] }
];

function ReactBookView() {
  const [bookData, setBookData] = useState([]);
  const [activeChapterId, setActiveChapterId] = useState(1);
  const [activeQNum, setActiveQNum] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [mobileDetailView, setMobileDetailView] = useState(false);
  const [copiedAnswer, setCopiedAnswer] = useState(false);

  // PDF Book progress stored separately in localStorage
  const [bookRead, setBookRead] = useState(() => {
    return JSON.parse(localStorage.getItem('pdf_book_read') || '[]');
  });
  const [bookBookmarks, setBookBookmarks] = useState(() => {
    return JSON.parse(localStorage.getItem('pdf_book_bookmarks') || '[]');
  });
  const [bookNotes, setBookNotes] = useState(() => {
    return JSON.parse(localStorage.getItem('pdf_book_notes') || '{}');
  });
  const [localNote, setLocalNote] = useState('');

  // Fetch book JSON
  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await fetch('/react_pdf_book.json');
        const data = await res.json();
        setBookData(data);
      } catch (err) {
        console.error('Failed to load React PDF book json data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, []);

  // Save progress states
  useEffect(() => {
    localStorage.setItem('pdf_book_read', JSON.stringify(bookRead));
  }, [bookRead]);

  useEffect(() => {
    localStorage.setItem('pdf_book_bookmarks', JSON.stringify(bookBookmarks));
  }, [bookBookmarks]);

  useEffect(() => {
    localStorage.setItem('pdf_book_notes', JSON.stringify(bookNotes));
  }, [bookNotes]);

  const activeChapter = bookData.find(c => c.id === activeChapterId) || bookData[0];
  const activeQuestion = activeChapter?.questions.find(q => q.qNum === activeQNum) || activeChapter?.questions[0];
  const uniqueKey = `${activeChapterId}_${activeQNum}`;

  useEffect(() => {
    setLocalNote(bookNotes[uniqueKey] || '');
  }, [activeChapterId, activeQNum, bookNotes, uniqueKey]);

  const handleNoteChange = (e) => {
    const val = e.target.value;
    setLocalNote(val);
    setBookNotes(prev => ({
      ...prev,
      [uniqueKey]: val
    }));
  };

  const toggleRead = () => {
    setBookRead(prev =>
      prev.includes(uniqueKey) ? prev.filter(x => x !== uniqueKey) : [...prev, uniqueKey]
    );
  };

  const toggleBookmark = () => {
    setBookBookmarks(prev =>
      prev.includes(uniqueKey) ? prev.filter(x => x !== uniqueKey) : [...prev, uniqueKey]
    );
  };

  const copyAnswer = () => {
    if (!activeQuestion) return;
    navigator.clipboard.writeText(activeQuestion.answer);
    setCopiedAnswer(true);
    setTimeout(() => setCopiedAnswer(false), 2000);
  };

  // Global search over all questions
  const searchResults = [];
  if (searchTerm.trim().length > 1) {
    const cleanSearch = searchTerm.toLowerCase();
    bookData.forEach(ch => {
      ch.questions.forEach(q => {
        if (q.title.toLowerCase().includes(cleanSearch) || q.answer.toLowerCase().includes(cleanSearch)) {
          searchResults.push({
            chapterId: ch.id,
            chapterTitle: ch.title,
            ...q
          });
        }
      });
    });
  }

  // Calculate book-wide progress stats
  let totalQs = 0;
  let readCount = 0;
  bookData.forEach(ch => {
    ch.questions.forEach(q => {
      totalQs++;
      if (bookRead.includes(`${ch.id}_${q.qNum}`)) {
        readCount++;
      }
    });
  });
  const progressPercent = totalQs > 0 ? Math.round((readCount / totalQs) * 100) : 0;

  if (loading) {
    return <div className="loading-state">Loading PDF Study Book...</div>;
  }

  return (
    <div className={`two-pane-container ${mobileDetailView ? 'show-detail' : ''}`}>
      {/* Sidebar List Panel */}
      <div className="pane-sidebar">
        <div className="search-bar-container">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search PDF Book questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control search-input"
            />
          </div>
        </div>

        {/* Global Progress Bar */}
        <div style={{ padding: '0 16px 12px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
            <span>Book Progress</span>
            <span>{readCount} / {totalQs} ({progressPercent}%)</span>
          </div>
          <div style={{ height: '6px', borderRadius: '3px', backgroundColor: 'var(--border)', overflow: 'hidden' }}>
            <div style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--primary-glow))', transition: 'width 0.4s ease' }} />
          </div>
        </div>

        {searchTerm.trim().length > 1 ? (
          /* Search Results View */
          <div className="question-list">
            <div className="category-header">Search Results ({searchResults.length})</div>
            {searchResults.map(q => {
              const itemKey = `${q.chapterId}_${q.qNum}`;
              const isRead = bookRead.includes(itemKey);
              const isBookmarked = bookBookmarks.includes(itemKey);
              const isActive = activeChapterId === q.chapterId && activeQNum === q.qNum;

              return (
                <button
                  key={itemKey}
                  className={`question-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    setActiveChapterId(q.chapterId);
                    setActiveQNum(q.qNum);
                    setMobileDetailView(true);
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', gap: '8px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px' }}>
                      <span className="q-category">{q.chapterTitle} - Q{q.qNum}</span>
                      <span className="q-title" style={{ textAlign: 'left' }}>{q.title}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {isBookmarked && <Bookmark size={14} className="bookmark-icon active" style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />}
                      {isRead && <CheckCircle size={14} className="read-icon" style={{ color: 'var(--success)' }} />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Chapter Navigation Lists */
          <div className="question-list" style={{ overflowY: 'auto', flex: 1 }}>
            {CATEGORY_GROUPS.map(group => (
              <div key={group.name} style={{ marginBottom: '16px' }}>
                <div className="category-header" style={{ textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.05em', color: 'var(--primary)' }}>
                  {group.name}
                </div>
                {group.chapters.map(chId => {
                  const ch = bookData.find(c => c.id === chId);
                  if (!ch) return null;

                  const isCurrentChapter = activeChapterId === chId;
                  const completedInChapter = ch.questions.filter(q => bookRead.includes(`${ch.id}_${q.qNum}`)).length;

                  return (
                    <div key={chId} style={{ marginBottom: '4px' }}>
                      <button
                        className={`question-item ${isCurrentChapter ? 'active' : ''}`}
                        onClick={() => {
                          setActiveChapterId(chId);
                          setActiveQNum(ch.questions[0]?.qNum || 1);
                        }}
                        style={{ padding: '10px 16px', background: isCurrentChapter ? 'var(--bg-active)' : 'transparent' }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '0.85rem' }}>
                          <span style={{ fontWeight: isCurrentChapter ? 600 : 500, color: isCurrentChapter ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                            {ch.id}. {ch.title}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {completedInChapter}/{ch.questions.length}
                          </span>
                        </div>
                      </button>

                      {/* Display Question Items if Expanded/Active */}
                      {isCurrentChapter && (
                        <div style={{ paddingLeft: '12px', marginTop: '4px', borderLeft: '1px solid var(--border)', marginLeft: '16px' }}>
                          {ch.questions.map(q => {
                            const itemKey = `${ch.id}_${q.qNum}`;
                            const isRead = bookRead.includes(itemKey);
                            const isBookmarked = bookBookmarks.includes(itemKey);
                            const isSelected = activeQNum === q.qNum;

                            return (
                              <button
                                key={q.qNum}
                                className={`question-item ${isSelected ? 'active' : ''}`}
                                onClick={() => {
                                  setActiveQNum(q.qNum);
                                  setMobileDetailView(true);
                                }}
                                style={{ padding: '8px 12px', fontSize: '0.8rem', borderRadius: '6px', margin: '2px 0' }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', gap: '8px' }}>
                                  <span style={{ textAlign: 'left', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                                    Q{q.qNum}. {q.title}
                                  </span>
                                  <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                    {isBookmarked && <Bookmark size={12} style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />}
                                    {isRead && <CheckCircle size={12} style={{ color: 'var(--success)' }} />}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Pane: Question Details Reader */}
      <div className="pane-content">
        {activeQuestion ? (
          <div className="detail-card">
            {/* Header Toolbar */}
            <div className="detail-header">
              <button className="back-btn" onClick={() => setMobileDetailView(false)}>
                <ArrowLeft size={18} /> Back
              </button>
              <div className="actions-group">
                <button
                  className={`action-btn ${bookRead.includes(uniqueKey) ? 'active' : ''}`}
                  onClick={toggleRead}
                  title="Mark as Read"
                  style={{ color: bookRead.includes(uniqueKey) ? 'var(--success)' : '' }}
                >
                  <CheckCircle size={18} />
                  <span>{bookRead.includes(uniqueKey) ? 'Completed' : 'Complete'}</span>
                </button>
                <button
                  className={`action-btn ${bookBookmarks.includes(uniqueKey) ? 'active' : ''}`}
                  onClick={toggleBookmark}
                  title="Bookmark Question"
                >
                  <Bookmark size={18} style={{ fill: bookBookmarks.includes(uniqueKey) ? 'var(--primary)' : 'transparent', color: bookBookmarks.includes(uniqueKey) ? 'var(--primary)' : '' }} />
                  <span>Bookmark</span>
                </button>
                <button className="action-btn" onClick={copyAnswer} title="Copy Answer Text">
                  <Copy size={18} />
                  <span>{copiedAnswer ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Answer Display Area */}
            <div className="detail-body">
              <div className="question-category-tag">{activeChapter?.title} - Question {activeQuestion.qNum}</div>
              <h1 className="question-title-display">{activeQuestion.title}</h1>
              
              <div className="answer-section">
                <div 
                  className="markdown-body" 
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(activeQuestion.answer) }}
                />
              </div>

              {/* Personal Notes Section */}
              <div className="notes-section" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--border)' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '12px' }}>
                  <FileText size={16} /> Personal Study Notes
                </h3>
                <textarea
                  className="form-control"
                  placeholder="Type your study notes or code snippets for this question here..."
                  value={localNote}
                  onChange={handleNoteChange}
                  style={{ minHeight: '120px', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-detail-state">
            <BookOpen size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>Select a chapter and question to start reading</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ReactBookView;
