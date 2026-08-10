import React, { useState, useEffect } from 'react';
import {
  Search, Bookmark, CheckCircle, FileText, ArrowLeft, Copy,
  ZoomIn, ZoomOut, Maximize2, Image, ChevronLeft, ChevronRight,
  AlertTriangle, RefreshCw, Columns, ChevronDown, ChevronUp, BookOpen, Layers, X
} from 'lucide-react';

// Helper to fetch slide images from jsDelivr CDN in production or local public folder in dev
const getImagePath = (pageNum) => {
  if (typeof pageNum === 'string' && pageNum.startsWith('/')) {
    return pageNum;
  }
  const isProd = import.meta.env.PROD;
  if (isProd) {
    return `https://cdn.jsdelivr.net/gh/SaiLalithNaidu/Interview_app@main/quiz-app/public/react_images/page_${pageNum}.png`;
  }
  return `/react_images/page_${pageNum}.png`;
};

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

// Custom markdown & raw JSON answer text parser
function renderMarkdown(text) {
  if (!text) return '';

  // Clean raw bullet points (e.g. ❖, •) and normalize extra spaces
  let html = text
    .replace(/❖\s*/g, '\n- ')
    .replace(/[ \t]{2,}/g, ' ');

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

  // Accordion state for module categories
  const [expandedGroups, setExpandedGroups] = useState({
    'Fundamentals': true,
    'Hooks': true,
    'Advance': false,
    'Redux': false,
    'Bonus': false
  });

  const toggleGroup = (groupName) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupName]: !prev[groupName]
    }));
  };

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

  // View Modes: 'both' (Split view: Slide + Text) | 'slide' | 'text'
  const [viewMode, setViewMode] = useState('both');
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [zoomScale, setZoomScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imgLoadError, setImgLoadError] = useState(false);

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

  // Trigger Mermaid diagram rendering
  useEffect(() => {
    if (window.mermaid) {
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
  }, [activeChapterId, activeQNum, bookData]);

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

  // Reset slide page index and zoom when question changes
  useEffect(() => {
    setActivePageIndex(0);
    setZoomScale(1);
    setImgLoadError(false);
  }, [activeChapterId, activeQNum]);

  // Question navigation helpers
  const goToPrevQuestion = () => {
    if (!activeChapter) return;
    const currentQs = activeChapter.questions;
    const qIndex = currentQs.findIndex(q => q.qNum === activeQNum);
    if (qIndex > 0) {
      setActiveQNum(currentQs[qIndex - 1].qNum);
    } else {
      const chIndex = bookData.findIndex(c => c.id === activeChapterId);
      if (chIndex > 0) {
        const prevCh = bookData[chIndex - 1];
        setActiveChapterId(prevCh.id);
        setActiveQNum(prevCh.questions[prevCh.questions.length - 1].qNum);
      }
    }
  };

  const goToNextQuestion = () => {
    if (!activeChapter) return;
    const currentQs = activeChapter.questions;
    const qIndex = currentQs.findIndex(q => q.qNum === activeQNum);
    if (qIndex < currentQs.length - 1) {
      setActiveQNum(currentQs[qIndex + 1].qNum);
    } else {
      const chIndex = bookData.findIndex(c => c.id === activeChapterId);
      if (chIndex < bookData.length - 1) {
        const nextCh = bookData[chIndex + 1];
        setActiveChapterId(nextCh.id);
        setActiveQNum(nextCh.questions[0].qNum);
      }
    }
  };

  const handlePrevPage = () => {
    if (activePageIndex > 0) setActivePageIndex(prev => prev - 1);
  };

  const handleNextPage = () => {
    if (activeQuestion?.pages && activePageIndex < activeQuestion.pages.length - 1) {
      setActivePageIndex(prev => prev + 1);
    }
  };

  const zoomIn = () => setZoomScale(prev => Math.min(prev + 0.25, 3));
  const zoomOut = () => setZoomScale(prev => Math.max(prev - 0.25, 0.5));
  const resetZoom = () => setZoomScale(1);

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
        <div className="search-container">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder="Search React Book questions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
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

        {/* Global Progress Bar Card */}
        <div className="book-progress-card">
          <div className="progress-info">
            <span className="progress-label">React PDF Mastery</span>
            <span className="progress-value">{readCount}/{totalQs} ({progressPercent}%)</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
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
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                      <span className="q-category">{q.chapterTitle} - Q{q.qNum}</span>
                      <span className="q-title" style={{ textAlign: 'left' }}>{q.title}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {isBookmarked && <Bookmark size={13} style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />}
                      {isRead && <CheckCircle size={13} style={{ color: 'var(--success)' }} />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          /* Module Accordion Navigation */
          <div className="question-list" style={{ overflowY: 'auto', flex: 1 }}>
            {CATEGORY_GROUPS.map(group => {
              const isExpanded = expandedGroups[group.name];
              let groupTotal = 0;
              let groupCompleted = 0;

              group.chapters.forEach(chId => {
                const ch = bookData.find(c => c.id === chId);
                if (ch) {
                  ch.questions.forEach(q => {
                    groupTotal++;
                    if (bookRead.includes(`${ch.id}_${q.qNum}`)) groupCompleted++;
                  });
                }
              });

              return (
                <div key={group.name} className="accordion-group">
                  {/* Group Header Button */}
                  <button
                    className="accordion-group-header"
                    onClick={() => toggleGroup(group.name)}
                  >
                    <div className="group-title-badge">
                      <Layers size={14} className="group-icon" />
                      <span>{group.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="group-count">{groupCompleted}/{groupTotal}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </div>
                  </button>

                  {/* Chapters inside Group */}
                  {isExpanded && (
                    <div className="accordion-chapters-container">
                      {group.chapters.map(chId => {
                        const ch = bookData.find(c => c.id === chId);
                        if (!ch) return null;

                        const isCurrentChapter = activeChapterId === chId;
                        const completedInChapter = ch.questions.filter(q => bookRead.includes(`${ch.id}_${q.qNum}`)).length;

                        return (
                          <div key={chId} className="chapter-accordion-item">
                            <button
                              className={`chapter-title-btn ${isCurrentChapter ? 'active' : ''}`}
                              onClick={() => {
                                setActiveChapterId(chId);
                                setActiveQNum(ch.questions[0]?.qNum || 1);
                              }}
                            >
                              <span className="ch-name">{ch.id}. {ch.title}</span>
                              <span className="ch-counter">{completedInChapter}/{ch.questions.length}</span>
                            </button>

                            {/* Question items when Chapter is active */}
                            {isCurrentChapter && (
                              <div className="chapter-q-list">
                                {ch.questions.map(q => {
                                  const itemKey = `${ch.id}_${q.qNum}`;
                                  const isRead = bookRead.includes(itemKey);
                                  const isBookmarked = bookBookmarks.includes(itemKey);
                                  const isSelected = activeQNum === q.qNum;

                                  return (
                                    <button
                                      key={q.qNum}
                                      className={`book-q-item ${isSelected ? 'selected' : ''}`}
                                      onClick={() => {
                                        setActiveQNum(q.qNum);
                                        setMobileDetailView(true);
                                      }}
                                    >
                                      <span className="q-num-pill">Q{q.qNum}</span>
                                      <span className="q-text-snippet">{q.title}</span>
                                      <div className="q-status-icons">
                                        {isBookmarked && <Bookmark size={12} style={{ fill: 'var(--primary)', color: 'var(--primary)' }} />}
                                        {isRead && <CheckCircle size={12} style={{ color: 'var(--success)' }} />}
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
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Pane: Question Details Reader */}
      <div className="pane-content">
        {activeQuestion ? (
          <div className="detail-card book-reader-card">
            {/* Header Toolbar */}
            <div className="book-reader-toolbar">
              <button
                className="action-btn mobile-back-btn"
                onClick={() => setMobileDetailView(false)}
              >
                <ArrowLeft size={15} /> Back to List
              </button>

              {/* Prev / Next Question Quick Navigation */}
              <div className="q-nav-buttons">
                <button className="action-btn icon-only" onClick={goToPrevQuestion} title="Previous Question">
                  <ChevronLeft size={16} />
                </button>
                <span className="q-nav-label">Q{activeQuestion.qNum} of {activeChapter?.questions.length}</span>
                <button className="action-btn icon-only" onClick={goToNextQuestion} title="Next Question">
                  <ChevronRight size={16} />
                </button>
              </div>

              <div className="reader-actions">
                <button
                  className={`action-btn ${bookRead.includes(uniqueKey) ? 'active-read' : ''}`}
                  onClick={toggleRead}
                  title="Mark as Read"
                >
                  <CheckCircle size={15} />
                  <span>{bookRead.includes(uniqueKey) ? 'Completed' : 'Complete'}</span>
                </button>
                <button
                  className={`action-btn ${bookBookmarks.includes(uniqueKey) ? 'active-bookmark' : ''}`}
                  onClick={toggleBookmark}
                  title="Bookmark Question"
                >
                  <Bookmark size={15} style={{ fill: bookBookmarks.includes(uniqueKey) ? 'var(--primary)' : 'transparent' }} />
                  <span>Bookmark</span>
                </button>
                <button className="action-btn" onClick={copyAnswer} title="Copy Answer Text">
                  <Copy size={15} />
                  <span>{copiedAnswer ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Title & View Mode Selector Header */}
            <div className="book-question-header">
              <div className="book-chapter-tag">{activeChapter?.title} • Question {activeQuestion.qNum}</div>
              <h1 className="book-question-title">{activeQuestion.title}</h1>

              {/* Segmented View Mode Controls */}
              <div className="view-mode-selector">
                <button
                  className={`view-mode-btn ${viewMode === 'both' ? 'active' : ''}`}
                  onClick={() => setViewMode('both')}
                  title="Split View: Slide Image + Text Explanation"
                >
                  <Columns size={14} /> Split View
                </button>
                <button
                  className={`view-mode-btn ${viewMode === 'slide' ? 'active' : ''}`}
                  onClick={() => setViewMode('slide')}
                  title="Slide Mode Only"
                >
                  <Image size={14} /> Slide Mode
                </button>
                <button
                  className={`view-mode-btn ${viewMode === 'text' ? 'active' : ''}`}
                  onClick={() => setViewMode('text')}
                  title="Text Mode Only"
                >
                  <FileText size={14} /> Text Mode
                </button>
              </div>
            </div>

            {/* Answer Content Display */}
            {(() => {
              const hasValidPages = activeQuestion?.pages && activeQuestion.pages.length > 0 && !imgLoadError;
              const effectiveMode = (viewMode === 'both' && !hasValidPages) ? 'text' : viewMode;

              return (
                <div className={`book-body-wrapper view-mode-${effectiveMode}`}>
                  {/* SLIDE VIEWER (Shown in 'both' or 'slide' view modes when pages exist) */}
                  {(viewMode === 'both' || viewMode === 'slide') && (
                    hasValidPages ? (
                      <div className="slide-viewer-container">
                        <div className="slide-viewer-canvas">
                          {/* Page Indicator Badge */}
                          {/* <div className="slide-indicator-overlay">
                            Page {activePageIndex + 1} of {activeQuestion.pages.length} (Slide {activeQuestion.pages[activePageIndex]})
                          </div> */}

                          {/* Navigation Arrows */}
                          {activeQuestion.pages.length > 1 && (
                            <>
                              <button
                                className="slide-nav-btn prev"
                                onClick={handlePrevPage}
                                disabled={activePageIndex === 0}
                                title="Previous Page"
                              >
                                <ChevronLeft size={18} />
                              </button>
                              <button
                                className="slide-nav-btn next"
                                onClick={handleNextPage}
                                disabled={activePageIndex === activeQuestion.pages.length - 1}
                                title="Next Page"
                              >
                                <ChevronRight size={18} />
                              </button>
                            </>
                          )}

                          {/* Slide Image */}
                          <div className="slide-image-wrapper">
                            <img
                              src={activeQuestion.image || getImagePath(activeQuestion.pages?.[activePageIndex])}
                              alt={`Question ${activeQuestion.qNum} Slide`}
                              className="slide-img"
                              style={{ transform: `scale(${zoomScale})` }}
                              onError={() => setImgLoadError(true)}
                            />
                          </div>

                          {/* Pagination Dots */}
                          {activeQuestion.pages.length > 1 && (
                            <div className="slide-dots-indicator">
                              {activeQuestion.pages.map((_, idx) => (
                                <button
                                  key={idx}
                                  className={`slide-dot ${idx === activePageIndex ? 'active' : ''}`}
                                  onClick={() => setActivePageIndex(idx)}
                                  title={`Go to page ${idx + 1}`}
                                />
                              ))}
                            </div>
                          )}

                          {/* Overlay Zoom & Fullscreen Controls */}
                          <div className="slide-controls-overlay">
                            <button className="slide-control-btn" onClick={zoomIn} title="Zoom In">
                              <ZoomIn size={15} />
                            </button>
                            <button className="slide-control-btn" onClick={zoomOut} title="Zoom Out" disabled={zoomScale <= 0.5}>
                              <ZoomOut size={15} />
                            </button>
                            <button className="slide-control-btn" onClick={resetZoom} title="Reset Zoom" disabled={zoomScale === 1}>
                              <RefreshCw size={13} />
                            </button>
                            <button className="slide-control-btn" onClick={() => setIsFullscreen(true)} title="View Fullscreen">
                              <Maximize2 size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      viewMode === 'slide' && (
                        <div className="slide-viewer-container">
                          <div className="slide-viewer-canvas empty-slide-canvas" style={{ flexDirection: 'column', padding: '32px', textAlign: 'center' }}>
                            <FileText size={44} style={{ color: 'var(--primary)', marginBottom: '10px' }} />
                            <div style={{ fontSize: '1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                              Visual Slide Not Available
                            </div>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', maxWidth: '420px', margin: '8px 0 16px 0', lineHeight: 1.4 }}>
                              This concept is fully detailed with code examples and breakdown text. Switch to Split View or Text Mode to study.
                            </p>
                            <button className="action-btn primary-btn" onClick={() => setViewMode('both')}>
                              <Columns size={14} /> Switch to Split View
                            </button>
                          </div>
                        </div>
                      )
                    )
                  )}

                  {/* TEXT EXPLANATION (Shown in 'both', 'text', or when slides are absent) */}
                  {(effectiveMode === 'both' || effectiveMode === 'text') && (
                    <div className="text-explanation-container">
                      <div className="answer-section">
                        <div
                          className="markdown-body"
                          dangerouslySetInnerHTML={{ __html: renderMarkdown(activeQuestion.answer) }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Bottom Question Navigation Footer */}
            <div className="book-bottom-nav">
              <button className="action-btn" onClick={goToPrevQuestion}>
                <ChevronLeft size={16} /> Previous Concept
              </button>
              <button className="action-btn primary-btn" onClick={goToNextQuestion}>
                Next Concept <ChevronRight size={16} />
              </button>
            </div>

            {/* Personal Study Notes Section */}
            <div className="notes-section" style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '8px' }}>
                <FileText size={15} /> Personal Study Notes
              </h3>
              <textarea
                className="form-control notes-textarea"
                placeholder="Write your personal study notes, key takeaways, or code snippets..."
                value={localNote}
                onChange={handleNoteChange}
                style={{ minHeight: '90px', resize: 'vertical', width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        ) : (
          <div className="empty-detail-state">
            <BookOpen size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
            <p>Select a chapter and question to start reading</p>
          </div>
        )}
      </div>

      {/* Fullscreen Overlay Modal */}
      {isFullscreen && (
        <div className="slide-fullscreen-modal">
          <div className="slide-fullscreen-header">
            <span className="slide-fullscreen-title">
              Q{activeQuestion.qNum}. {activeQuestion.title} (Page {activeQuestion.pages[activePageIndex]})
            </span>
            <button
              className="slide-fullscreen-close"
              onClick={() => setIsFullscreen(false)}
            >
              Close
            </button>
          </div>
          <div className="slide-fullscreen-body">
            <img
              src={getImagePath(activeQuestion.pages[activePageIndex])}
              alt={`Fullscreen Page ${activeQuestion.pages[activePageIndex]}`}
              className="slide-fullscreen-img"
              onClick={() => setIsFullscreen(false)}
              title="Click to Close"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ReactBookView;
