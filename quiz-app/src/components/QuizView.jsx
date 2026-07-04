import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

// Custom markdown renderer helper
function renderMarkdown(text) {
  if (!text) return '';
  let html = text;
  html = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  html = html.replace(/```(javascript|js)?\r?\n([\s\S]*?)\r?\n```/g, (match, lang, code) => {
    return `<pre><code class="language-javascript">${code}</code></pre>`;
  });
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return html.split(/\n\n/).map(p => `<p>${p.trim()}</p>`).join('');
}

function QuizView({ exercises, quizProgress, setQuizProgress }) {
  const [index, setIndex] = useState(0);
  const [selectedKey, setSelectedKey] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const activeExercise = exercises[index];
  const progressKey = activeExercise?.id;
  const savedProgress = quizProgress[progressKey];

  // Sync state when active exercise changes
  useEffect(() => {
    if (savedProgress) {
      setSelectedKey(savedProgress.selectedKey);
      setSubmitted(true);
    } else {
      setSelectedKey(null);
      setSubmitted(false);
    }
  }, [index, savedProgress]);

  const handleSelectOption = (key) => {
    if (submitted) return;
    setSelectedKey(key);
  };

  const checkAnswer = () => {
    if (!selectedKey || submitted) return;

    const isCorrect = selectedKey === activeExercise.answer;
    
    // Confetti effect if correct!
    if (isCorrect) {
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.65 },
        colors: ['#a855f7', '#06b6d4', '#22c55e']
      });
    }

    setSubmitted(true);
    setQuizProgress(prev => ({
      ...prev,
      [progressKey]: {
        selectedKey,
        isCorrect
      }
    }));
  };

  const resetQuiz = () => {
    setSelectedKey(null);
    setSubmitted(false);
    setQuizProgress(prev => {
      const copy = { ...prev };
      delete copy[progressKey];
      return copy;
    });
  };

  const handlePrev = () => {
    if (index > 0) setIndex(index - 1);
  };

  const handleNext = () => {
    if (index < exercises.length - 1) setIndex(index + 1);
  };

  if (!activeExercise) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        No coding exercises loaded.
      </div>
    );
  }

  const isSelectedCorrect = selectedKey === activeExercise.answer;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Quiz Controller / Navbar */}
      <div className="card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '16px 24px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ fontSize: '1.25rem' }}>Coding Quiz</h2>
          <span className="tag" style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)', borderColor: 'var(--primary)' }}>
            Exercise {index + 1} of {exercises.length}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button 
            className="action-btn" 
            onClick={handlePrev} 
            disabled={index === 0}
            style={{ opacity: index === 0 ? 0.5 : 1, padding: '8px' }}
          >
            <ChevronLeft size={20} />
          </button>
          
          <select 
            className="form-control" 
            style={{ padding: '6px 12px', fontSize: '0.85rem', width: '130px' }}
            value={index}
            onChange={(e) => setIndex(parseInt(e.target.value, 10))}
          >
            {exercises.map((ex, idx) => {
              const status = quizProgress[ex.id];
              const symbol = status ? (status.isCorrect ? '✅' : '❌') : '⚪';
              return (
                <option key={ex.id} value={idx}>
                  {symbol} Q{ex.id}
                </option>
              );
            })}
          </select>

          <button 
            className="action-btn" 
            onClick={handleNext} 
            disabled={index === exercises.length - 1}
            style={{ opacity: index === exercises.length - 1 ? 0.5 : 1, padding: '8px' }}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* Main split-screen panel */}
      <div className="quiz-split-container">
        
        {/* Left side: Code and Question */}
        <div className="quiz-left-pane">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>
              Question {activeExercise.id}: {activeExercise.title}
            </h3>
            
            {activeExercise.code && (
              <div className="quiz-code-editor">
                <span className="editor-header">javascript playground</span>
                <pre style={{ margin: 0 }}>
                  <code className="language-javascript">{activeExercise.code}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Right side: Options and Feedbacks */}
        <div className="quiz-right-pane">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Select the Correct Output:</h3>
            
            <div className="options-list">
              {activeExercise.options.map(opt => {
                let cardClass = '';
                if (submitted) {
                  if (opt.key === activeExercise.answer) {
                    cardClass = 'correct';
                  } else if (opt.key === selectedKey) {
                    cardClass = 'incorrect';
                  }
                } else if (selectedKey === opt.key) {
                  cardClass = 'selected';
                }

                return (
                  <div
                    key={opt.key}
                    className={`option-card ${cardClass}`}
                    onClick={() => handleSelectOption(opt.key)}
                  >
                    <div className="option-key">{opt.key}</div>
                    <div className="option-text">{opt.text}</div>
                  </div>
                );
              })}
            </div>

            {/* Check / Reset Actions */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
              {!submitted ? (
                <button
                  className="btn-primary"
                  style={{ flexGrow: 1 }}
                  disabled={!selectedKey}
                  onClick={checkAnswer}
                >
                  Verify Output
                </button>
              ) : (
                <>
                  <button
                    className="action-btn"
                    style={{ flexGrow: 1, color: 'var(--text-muted)' }}
                    onClick={resetQuiz}
                  >
                    <RefreshCw size={16} style={{ marginRight: '6px' }} />
                    Reset Quiz
                  </button>
                  {index < exercises.length - 1 && (
                    <button
                      className="btn-primary"
                      style={{ flexGrow: 2 }}
                      onClick={handleNext}
                    >
                      Next Exercise
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Success/Error Banner */}
            {submitted && (
              <div className={`quiz-feedback ${isSelectedCorrect ? 'success' : 'error'}`}>
                {isSelectedCorrect ? (
                  <>
                    <CheckCircle2 size={20} />
                    <span>Brilliant! That is the correct output.</span>
                  </>
                ) : (
                  <>
                    <XCircle size={20} />
                    <span>Incorrect. The correct option is {activeExercise.answer}.</span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Explanation panel */}
          {submitted && activeExercise.explanation && (
            <div className="card quiz-explanation-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={18} color="var(--primary)" />
                Explanation
              </h3>
              <div 
                className="markdown-body"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(activeExercise.explanation) }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuizView;
