import React, { useState, useEffect } from 'react';
import { Search, Bookmark, CheckCircle, FileText, ArrowLeft, ArrowRight, RotateCw, Check, AlertCircle } from 'lucide-react';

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

  // Parse Images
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

function Flashcards({ questions, topic }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedTag, setSelectedTag] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  
  const prefix = topic === 'javascript' ? 'js_' : 'react_';
  
  const [masteredIds, setMasteredIds] = useState(() => {
    return JSON.parse(localStorage.getItem(prefix + 'flashcards_mastered') || '[]');
  });

  // Reload progress when active subject syllabus swaps
  useEffect(() => {
    const saved = localStorage.getItem(prefix + 'flashcards_mastered');
    setMasteredIds(saved ? JSON.parse(saved) : []);
    setCurrentIndex(0);
    setFlipped(false);
  }, [topic, prefix]);

  useEffect(() => {
    localStorage.setItem(prefix + 'flashcards_mastered', JSON.stringify(masteredIds));
  }, [masteredIds, prefix]);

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
  }, [currentIndex, flipped, selectedTag, questions]);

  // Extract all categories / tags from active questions database
  const allTags = questions.reduce((acc, q) => {
    if (q.tags) {
      q.tags.forEach(t => {
        if (!acc.includes(t)) acc.push(t);
      });
    }
    return acc;
  }, []);

  const tagsList = ['All', ...allTags, 'Review Again', 'Mastered'];

  // Apply filters
  const deck = questions.filter(q => {
    const cleanSearch = searchTerm.trim().toLowerCase();
    const titleVal = q.title || '';
    const bodyVal = q.body || q.answer || '';
    const matchesSearch = titleVal.toLowerCase().includes(cleanSearch) || bodyVal.toLowerCase().includes(cleanSearch);
    if (!matchesSearch) return false;

    if (selectedTag === 'All') return true;
    if (selectedTag === 'Mastered') return masteredIds.includes(q.id);
    if (selectedTag === 'Review Again') return !masteredIds.includes(q.id);
    return q.tags && q.tags.includes(selectedTag);
  });

  const activeCard = deck[currentIndex];

  const handleNext = () => {
    if (currentIndex < deck.length - 1) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 150);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setFlipped(false);
      setTimeout(() => {
        setCurrentIndex(prev => prev - 1);
      }, 150);
    }
  };

  const toggleMastered = (id) => {
    setMasteredIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const progressPercent = deck.length > 0 ? Math.round(((currentIndex + 1) / deck.length) * 100) : 0;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
      {/* Title & Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '12px' }}>
            Interactive 3D Flashcards
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Study and master core frontend concepts with spatial memory reinforcement.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ padding: '8px 16px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--success)' }}>{masteredIds.length}</div>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Mastered</div>
          </div>
          <div style={{ padding: '8px 16px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)' }}>{questions.length - masteredIds.length}</div>
            <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Reviewing</div>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search flashcard deck..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentIndex(0);
              }}
              style={{ width: '100%', padding: '10px 16px 10px 36px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {tagsList.map(tag => (
            <button
              key={tag}
              onClick={() => {
                setSelectedTag(tag);
                setCurrentIndex(0);
                setFlipped(false);
              }}
              className="filter-badge"
              style={{
                backgroundColor: selectedTag === tag ? 'var(--primary)' : 'var(--bg-secondary)',
                borderColor: selectedTag === tag ? 'var(--primary)' : 'var(--border)',
                color: selectedTag === tag ? 'white' : 'var(--text-secondary)'
              }}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {activeCard ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Card Container with Perspective */}
          <div className="flashcard-scene" onClick={() => setFlipped(!flipped)}>
            <div className={`flashcard-3d ${flipped ? 'is-flipped' : ''}`}>
              
              {/* Front of Card */}
              <div className="flashcard-face flashcard-front">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.05em' }}>
                    {activeCard.tags?.[0] || 'General'}
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {masteredIds.includes(activeCard.id) ? (
                      <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(34, 197, 94, 0.15)', color: 'var(--success)', fontWeight: 700 }}>Mastered</span>
                    ) : (
                      <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', backgroundColor: 'rgba(168, 85, 247, 0.15)', color: 'var(--primary)', fontWeight: 700 }}>Reviewing</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center', padding: '20px 0' }}>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 600, textAlign: 'center', lineHeight: 1.4 }}>
                    {activeCard.title}
                  </h2>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <RotateCw size={12} /> Click Card to Reveal Answer
                </div>
              </div>

              {/* Back of Card */}
              <div className="flashcard-face flashcard-back" onClick={(e) => e.stopPropagation()}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', borderBottom: '1px solid var(--border)', paddingBottom: '12px', flexShrink: 0 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--secondary)' }}>
                    Answer Explanation
                  </span>
                  <button 
                    onClick={() => setFlipped(false)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}
                  >
                    <RotateCw size={12} /> Flip Back
                  </button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px 4px', width: '100%' }}>
                  <div 
                    className="markdown-body"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(activeCard.body || activeCard.answer) }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Card Navigation Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
            <button 
              className="action-btn" 
              onClick={handlePrev} 
              disabled={currentIndex === 0}
              style={{ opacity: currentIndex === 0 ? 0.5 : 1 }}
            >
              <ArrowLeft size={16} /> Previous
            </button>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="action-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMastered(activeCard.id);
                }}
                style={{
                  borderColor: masteredIds.includes(activeCard.id) ? 'var(--success)' : 'var(--border)',
                  color: masteredIds.includes(activeCard.id) ? 'var(--success)' : 'var(--text-primary)',
                  backgroundColor: masteredIds.includes(activeCard.id) ? 'rgba(34, 197, 94, 0.05)' : ''
                }}
              >
                <Check size={16} /> {masteredIds.includes(activeCard.id) ? 'Mastered' : 'Mark Mastered'}
              </button>
            </div>
            <button 
              className="action-btn" 
              onClick={handleNext} 
              disabled={currentIndex === deck.length - 1}
              style={{ opacity: currentIndex === deck.length - 1 ? 0.5 : 1 }}
            >
              Next <ArrowRight size={16} />
            </button>
          </div>

          {/* Progress Indicator */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <span>Deck Review Progress</span>
              <span>Card {currentIndex + 1} of {deck.length}</span>
            </div>
            <div style={{ height: '6px', borderRadius: '3px', backgroundColor: 'var(--border)', overflow: 'hidden' }}>
              <div style={{ width: `${progressPercent}%`, height: '100%', backgroundColor: 'var(--primary)', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', border: '1px dashed var(--border)', borderRadius: '12px', textAlign: 'center', gap: '16px' }}>
          <AlertCircle size={48} style={{ color: 'var(--text-muted)' }} />
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>No Flashcards in Deck</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              Try adjusting your category filter, changing your search terms, or adding some questions.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Flashcards;
