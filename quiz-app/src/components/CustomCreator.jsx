import React, { useState } from 'react';
import { PlusCircle, Trash2, Tag, BookOpen, AlertCircle, FileText } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

const parsePdfQuestionsFromText = (text, topic) => {
  const normalizedLines = text
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ')
    .split(/\n+/)
    .map(line => line.trim())
    .filter(Boolean);

  const sections = [];
  let current = null;
  let currentConcept = '';
  const fallbackTag = topic === 'javascript' ? 'Core Basics' : 'Modern React (v18/19)';

  const flushEntry = () => {
    if (!current) return;
    const cleanedAnswer = current.answer.replace(/\s+/g, ' ').trim();
    if (cleanedAnswer) {
      sections.push({
        title: current.title,
        body: cleanedAnswer,
        tags: [current.tag || fallbackTag],
        source: 'pdf',
        pdfIndex: current.index
      });
    }
    current = null;
  };

  normalizedLines.forEach(line => {
    const conceptMatch = line.match(/^(?:Concept|Topic|Section|Chapter)\s*:?(.*)$/i);
    if (conceptMatch) {
      currentConcept = conceptMatch[1].trim();
      return;
    }

    const numberedMatch = line.match(/^(\d{1,3}(?:\.\d+)*)(?:\s*[-.):]\s*|\s+)(.+)$/);
    if (numberedMatch) {
      flushEntry();
      current = {
        index: numberedMatch[1],
        title: numberedMatch[2].replace(/\s+/g, ' ').trim(),
        answer: '',
        tag: currentConcept || fallbackTag
      };
      return;
    }

    const questionMatch = line.match(/^(?:Q|Question)\s*(\d{1,3})\s*[:.-]\s*(.+)$/i);
    if (questionMatch) {
      flushEntry();
      current = {
        index: questionMatch[1],
        title: questionMatch[2].replace(/\s+/g, ' ').trim(),
        answer: '',
        tag: currentConcept || fallbackTag
      };
      return;
    }

    if (current) {
      current.answer += current.answer ? `\n${line}` : line;
    }
  });

  flushEntry();

  if (sections.length === 0) {
    const safeText = text.replace(/\s+/g, ' ').trim();
    return [{
      title: safeText.slice(0, 120) || 'Imported PDF question',
      body: safeText.slice(0, 2000) || 'No readable content was found in this PDF.',
      tags: [fallbackTag],
      source: 'pdf',
      pdfIndex: '1'
    }];
  }

  return sections;
};

function CustomCreator({ customQuestions, setCustomQuestions, topic }) {
  const [title, setTitle] = useState('');
  const [answer, setAnswer] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [message, setMessage] = useState('');
  const [pdfText, setPdfText] = useState('');
  const [isImporting, setIsImporting] = useState(false);

  const pdfQuestions = customQuestions.filter(q => q.source === 'pdf');
  const manualQuestions = customQuestions.filter(q => q.source !== 'pdf');

  const tagsList = topic === 'javascript'
    ? [
        'Asynchronous',
        'Arrays',
        'Objects',
        'Functions',
        'Web Storage',
        'DOM & Events',
        'Core Basics'
      ]
    : [
        'Hooks',
        'State Management',
        'Virtual DOM & Core',
        'Performance',
        'Lifecycle Events',
        'Routing',
        'Modern React (v18/19)'
      ];

  const handleTagToggle = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !answer.trim()) {
      setMessage('Please fill in both the Question Title and Answer fields.');
      return;
    }

    const newQuestion = {
      id: 1000 + customQuestions.length + 1,
      title: title.trim(),
      body: answer.trim(),
      tags: selectedTags.length > 0 ? selectedTags : ['General'],
      isCustom: true,
      source: 'custom'
    };

    setCustomQuestions(prev => [...prev, newQuestion]);
    setTitle('');
    setAnswer('');
    setSelectedTags([]);
    setPdfText('');
    setMessage('Custom question created successfully! You can read and search it in the Questions tab.');
    
    setTimeout(() => {
      setMessage('');
    }, 4000);
  };

  const handlePdfImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setMessage('Importing PDF content...');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let extractedText = '';

      for (let i = 1; i <= pdf.numPages; i += 1) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        extractedText += `\n\n${pageText}`;
      }

      const cleanText = extractedText.replace(/\s+/g, ' ').trim();
      setPdfText(cleanText);

      if (cleanText) {
        const parsedQuestions = parsePdfQuestionsFromText(cleanText, topic);
        const questionsToSave = parsedQuestions.map((question, index) => ({
          ...question,
          id: 1000 + customQuestions.length + index + 1,
          isCustom: true
        }));

        setCustomQuestions(prev => [...prev, ...questionsToSave]);
        setTitle(parsedQuestions[0]?.title || 'Imported PDF question');
        setAnswer(parsedQuestions[0]?.body || '');
        setSelectedTags(parsedQuestions[0]?.tags || [topic === 'javascript' ? 'Core Basics' : 'Modern React (v18/19)']);
        setPdfText('');
        setMessage(`Imported ${parsedQuestions.length} PDF question${parsedQuestions.length > 1 ? 's' : ''} and added them to the PDF Imported Questions section.`);
      } else {
        setMessage('No readable text found in the selected PDF.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Failed to import PDF. Please use a text-based PDF.');
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const deleteQuestion = (id) => {
    setCustomQuestions(prev => prev.filter(q => q.id !== id));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      
      {/* Page Title */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
        <PlusCircle size={32} color="var(--primary)" />
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Custom Questions Builder</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Draft your own custom interview questions to test your revision progress.
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        gap: '32px'
      }} className="creator-grid">

        {/* Creator Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '20px' }}>Create New Concept Card</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FileText size={14} color="var(--primary)" />
                Import PDF Questions
              </label>
              <input
                type="file"
                accept="application/pdf"
                className="form-control"
                onChange={handlePdfImport}
              />
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
                {topic === 'react' ? 'Upload your React PDF and the app will read it, split it into indexed question cards, and add them to the PDF Imported Questions section.' : 'Switch to ReactJS to import React PDF content.'}
              </p>
            </div>

            <div className="form-group">
              <label>Question Title</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. What is the difference between proto and prototype?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Answer / Explanation (Supports basic markdown syntax)</label>
              <textarea
                className="form-control"
                style={{ height: '200px', resize: 'vertical' }}
                placeholder="Write your detailed markdown solution block here... You can use bold (**text**) and code blocks (```javascript code ```)."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Tag size={14} color="var(--primary)" />
                Syllabus Tags
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '6px' }}>
                {tagsList.map(tag => {
                  const isActive = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`filter-badge ${isActive ? 'active' : ''}`}
                      onClick={() => handleTagToggle(tag)}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '8px' }} disabled={isImporting}>
              {isImporting ? 'Importing...' : 'Add Question'}
            </button>
          </form>

          {message && (
            <>
              {pdfText && (
                <div style={{ marginTop: '12px', padding: '10px 12px', borderRadius: '8px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>Imported PDF preview</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', maxHeight: '100px', overflow: 'auto' }}>
                    {pdfText.slice(0, 400)}{pdfText.length > 400 ? '...' : ''}
                  </div>
                </div>
              )}

              <div style={{
                marginTop: '16px',
                padding: '12px 16px',
                borderRadius: '8px',
                backgroundColor: message.includes('successfully') ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${message.includes('successfully') ? 'var(--success)' : 'var(--error)'}`,
                color: message.includes('successfully') ? 'var(--success)' : 'var(--error)',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                <span>{message}</span>
              </div>
            </>
          )}
        </div>

        {/* Existing Custom Questions list */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'fit-content' }}>
          <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
            <h3 style={{ fontSize: '1.15rem' }}>PDF Imported Questions ({pdfQuestions.length})</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Imported PDF questions appear here after you save them.
            </p>
          </div>

          {pdfQuestions.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '20px',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              border: '1px dashed var(--border)',
              borderRadius: '8px'
            }}>
              <BookOpen size={28} style={{ marginBottom: '8px', opacity: 0.5 }} />
              <p>No PDF questions added yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
              {pdfQuestions.map(q => (
                <div key={q.id} style={{ padding: '10px 12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div style={{ overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{q.title}</span>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '5px', flexWrap: 'wrap' }}>
                      {q.tags.map(t => <span key={t} className="tag" style={{ fontSize: '0.6rem', padding: '1px 4px' }}>{t}</span>)}
                    </div>
                  </div>
                  <button className="action-btn" style={{ padding: '8px', color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }} onClick={() => deleteQuestion(q.id)}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
            <h3 style={{ fontSize: '1.15rem' }}>Your Custom Questions ({manualQuestions.length})</h3>
          </div>

          {manualQuestions.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '20px',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              border: '1px dashed var(--border)',
              borderRadius: '8px'
            }}>
              <BookOpen size={28} style={{ marginBottom: '8px', opacity: 0.5 }} />
              <p>You haven't created any custom questions yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto', paddingRight: '4px' }}>
              {manualQuestions.map(q => (
                <div key={q.id} style={{ padding: '10px 12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div style={{ overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{q.title}</span>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '5px', flexWrap: 'wrap' }}>
                      {q.tags.map(t => <span key={t} className="tag" style={{ fontSize: '0.6rem', padding: '1px 4px' }}>{t}</span>)}
                    </div>
                  </div>
                  <button className="action-btn" style={{ padding: '8px', color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }} onClick={() => deleteQuestion(q.id)}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Responsive details */}
      <style>{`
        @media (max-width: 800px) {
          .creator-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

export default CustomCreator;
