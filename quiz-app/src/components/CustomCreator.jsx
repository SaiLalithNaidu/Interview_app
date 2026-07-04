import React, { useState } from 'react';
import { PlusCircle, Trash2, Tag, BookOpen, AlertCircle } from 'lucide-react';

function CustomCreator({ customQuestions, setCustomQuestions, topic }) {
  const [title, setTitle] = useState('');
  const [answer, setAnswer] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [message, setMessage] = useState('');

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
      isCustom: true
    };

    setCustomQuestions(prev => [...prev, newQuestion]);
    setTitle('');
    setAnswer('');
    setSelectedTags([]);
    setMessage('Custom question created successfully! You can read and search it in the Questions tab.');
    
    // Clear status notification after 4 seconds
    setTimeout(() => {
      setMessage('');
    }, 4000);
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

            <button type="submit" className="btn-primary" style={{ marginTop: '8px' }}>
              Add Question
            </button>
          </form>

          {message && (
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
          )}
        </div>

        {/* Existing Custom Questions list */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.15rem' }}>Your Custom Questions ({customQuestions.length})</h3>
          
          {customQuestions.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-muted)',
              fontSize: '0.9rem',
              border: '2px dashed var(--border)',
              borderRadius: '8px'
            }}>
              <BookOpen size={36} style={{ marginBottom: '10px', opacity: 0.5 }} />
              <p>You haven't created any custom questions yet.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '420px', overflowY: 'auto', paddingRight: '4px' }}>
              {customQuestions.map(q => (
                <div key={q.id} style={{
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{ overflow: 'hidden' }}>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, display: 'block', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {q.title}
                    </span>
                    <div style={{ display: 'flex', gap: '4px', marginTop: '6px', flexWrap: 'wrap' }}>
                      {q.tags.map(t => (
                        <span key={t} className="tag" style={{ fontSize: '0.6rem', padding: '1px 4px' }}>{t}</span>
                      ))}
                    </div>
                  </div>
                  
                  <button
                    className="action-btn"
                    style={{
                      padding: '8px',
                      color: 'var(--error)',
                      borderColor: 'rgba(239, 68, 68, 0.2)',
                      backgroundColor: 'rgba(239, 68, 68, 0.05)'
                    }}
                    onClick={() => deleteQuestion(q.id)}
                  >
                    <Trash2 size={16} />
                  </button>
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
