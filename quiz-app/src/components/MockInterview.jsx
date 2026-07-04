import React, { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Award, CheckCircle, HelpCircle, Eye, ChevronRight, Clock } from 'lucide-react';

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

function MockInterview({ questions, mockHistory, setMockHistory }) {
  // Test Lifecycle: 'setup' | 'running' | 'scorecard'
  const [stage, setStage] = useState('setup');
  
  // Setup Options
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [questionCount, setQuestionCount] = useState(10);
  const [timeLimit, setTimeLimit] = useState(20); // in minutes

  // Active Test State
  const [testQuestions, setTestQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [ratings, setRatings] = useState({}); // questionId -> 'easy' | 'medium' | 'hard'
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState('');

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  const activeQuestion = testQuestions[currentIndex];

  // Start Test
  const startTest = () => {
    // Filter questions based on selected category
    let pool = [...questions];
    if (selectedCategory !== 'All') {
      pool = pool.filter(q => q.tags.includes(selectedCategory));
    }

    // Shuffle and pick
    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(questionCount, pool.length));

    setTestQuestions(selected);
    setCurrentIndex(0);
    setUserAnswers({});
    setRatings({});
    setRevealed(false);
    setStage('running');
    
    // Set timer
    setTimeRemaining(timeLimit * 60);
    startTimeRef.current = Date.now();
  };

  // Timer loop
  useEffect(() => {
    if (stage === 'running') {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            finishTest();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [stage]);

  // Format remaining time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerInput = (e) => {
    setUserAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: e.target.value
    }));
  };

  const rateAnswer = (rating) => {
    setRatings(prev => ({
      ...prev,
      [activeQuestion.id]: rating
    }));
  };

  const nextQuestion = () => {
    setRevealed(false);
    if (currentIndex < testQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = () => {
    clearInterval(timerRef.current);
    
    // Calculate elapsed time
    const elapsedSecs = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const elapsedFormatted = `${Math.floor(elapsedSecs / 60)}m ${elapsedSecs % 60}s`;
    setTimeElapsed(elapsedFormatted);

    // Score calculations:
    // We treat 'easy' as 100%, 'medium' as 50%, and 'hard' as 0% for self-evaluation.
    let scoreSum = 0;
    testQuestions.forEach(q => {
      const r = ratings[q.id];
      if (r === 'easy') scoreSum += 100;
      else if (r === 'medium') scoreSum += 50;
    });

    const finalScore = Math.round(scoreSum / testQuestions.length);

    // Save attempt log
    const attemptLog = {
      date: new Date().toISOString(),
      category: selectedCategory,
      totalQuestions: testQuestions.length,
      timeElapsed: elapsedFormatted,
      score: finalScore,
      scoreRaw: Object.values(ratings).filter(r => r === 'easy').length + (Object.values(ratings).filter(r => r === 'medium').length * 0.5),
      ratings: { ...ratings }
    };

    setMockHistory(prev => [...prev, attemptLog]);
    setStage('scorecard');
  };

  // Extract categories dynamically from current questions
  const categories = ['All', ...new Set(questions.flatMap(q => q.tags || []))];

  return (
    <div>
      {/* 1. SETUP STAGE */}
      {stage === 'setup' && (
        <div className="card mock-setup-container">
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
            <Award size={48} color="var(--primary)" style={{ marginBottom: '12px' }} />
            <h2 style={{ fontSize: '1.75rem' }}>Configure Mock Interview</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Simulate real interview conditions by solving randomized concepts under a time limit.</p>
          </div>

          <div className="form-group">
            <label>Topic Category</label>
            <select 
              className="form-control"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label>Questions Count</label>
              <select 
                className="form-control"
                value={questionCount}
                onChange={(e) => setQuestionCount(parseInt(e.target.value, 10))}
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>

            <div className="form-group">
              <label>Time Limit</label>
              <select 
                className="form-control"
                value={timeLimit}
                onChange={(e) => setTimeLimit(parseInt(e.target.value, 10))}
              >
                <option value={5}>5 Minutes</option>
                <option value={10}>10 Minutes</option>
                <option value={20}>20 Minutes</option>
                <option value={30}>30 Minutes</option>
              </select>
            </div>
          </div>

          <button className="btn-primary" style={{ marginTop: '16px' }} onClick={startTest}>
            <Play size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Begin Assessment
          </button>
        </div>
      )}

      {/* 2. RUNNING STAGE */}
      {stage === 'running' && activeQuestion && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Header Panel */}
          <div className="card mock-test-header">
            <div>
              <span style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Mock Interview Mode ({selectedCategory})
              </span>
              <h2 style={{ fontSize: '1.25rem' }}>Question {currentIndex + 1} of {testQuestions.length}</h2>
            </div>
            
            <div className="timer">
              <Clock size={20} />
              <span>{formatTime(timeRemaining)}</span>
            </div>
          </div>

          {/* Dual Split Panels */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }} className="mock-grid">
            
            {/* Left Column: Question Details & User Answer */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '1.2rem' }}>{activeQuestion.title}</h3>
                
                {/* User Response textarea */}
                <div className="form-group" style={{ marginTop: '8px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Draft your answer here:</label>
                  <textarea
                    className="form-control"
                    style={{ height: '180px', fontFamily: 'var(--font-sans)', resize: 'vertical' }}
                    placeholder="Write your explanation or code snippets. Simulating a real interview workspace..."
                    value={userAnswers[activeQuestion.id] || ''}
                    disabled={revealed}
                    onChange={handleAnswerInput}
                  />
                </div>

                {!revealed ? (
                  <button 
                    className="btn-primary" 
                    onClick={() => setRevealed(true)}
                  >
                    <Eye size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                    Reveal Answer & Self Assess
                  </button>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>Rate your answer difficulty:</p>
                    <div className="mock-confidence-row">
                      <button 
                        className={`confidence-btn easy ${ratings[activeQuestion.id] === 'easy' ? 'active' : ''}`}
                        onClick={() => rateAnswer('easy')}
                      >
                        Correct (Easy)
                      </button>
                      <button 
                        className={`confidence-btn medium ${ratings[activeQuestion.id] === 'medium' ? 'active' : ''}`}
                        onClick={() => rateAnswer('medium')}
                      >
                        Partially Correct
                      </button>
                      <button 
                        className={`confidence-btn hard ${ratings[activeQuestion.id] === 'hard' ? 'active' : ''}`}
                        onClick={() => rateAnswer('hard')}
                      >
                        Incorrect / Hard
                      </button>
                    </div>

                    <button 
                      className="btn-primary" 
                      onClick={nextQuestion}
                      disabled={!ratings[activeQuestion.id]}
                    >
                      {currentIndex === testQuestions.length - 1 ? 'Complete Test' : 'Next Question'}
                      <ChevronRight size={16} style={{ marginLeft: '6px', verticalAlign: 'middle' }} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Revealed Answer & Explanation */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="card" style={{ height: '100%', minHeight: '350px', overflowY: 'auto' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HelpCircle size={18} color="var(--primary)" />
                  Official Solution
                </h3>
                
                {revealed ? (
                  <div 
                    className="markdown-body"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(activeQuestion.body) }}
                  />
                ) : (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '240px',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    border: '2px dashed var(--border)',
                    borderRadius: '8px',
                    padding: '20px'
                  }}>
                    <Eye size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                    <p>Develop your draft explanation in the sandbox, then click "Reveal Answer" to self-evaluate.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 3. SCORECARD STAGE */}
      {stage === 'scorecard' && (
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
          
          <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '20px' }}>
            <Award size={52} color="var(--success)" style={{ marginBottom: '12px' }} />
            <h2 style={{ fontSize: '1.8rem' }}>Mock Test Scorecard</h2>
            <p style={{ color: 'var(--text-secondary)' }}>You completed {testQuestions.length} questions in {timeElapsed}</p>
          </div>

          {/* Breakdown summary */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }} className="score-breakdown">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center' }}>
              <h3 style={{ fontSize: '1.25rem' }}>Evaluation Breakdown:</h3>
              <div style={{ fontSize: '0.95rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(34, 197, 94, 0.08)', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>Correct (Easy):</span>
                  <span>{Object.values(ratings).filter(r => r === 'easy').length} Qs</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(245, 158, 11, 0.08)', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--warning)', fontWeight: 600 }}>Partially Correct:</span>
                  <span>{Object.values(ratings).filter(r => r === 'medium').length} Qs</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px', backgroundColor: 'rgba(239, 68, 68, 0.08)', borderRadius: '6px' }}>
                  <span style={{ color: 'var(--error)', fontWeight: 600 }}>Incorrect (Hard):</span>
                  <span>{Object.values(ratings).filter(r => r === 'hard').length} Qs</span>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Readiness Score</span>
              <p style={{ 
                fontSize: '4.5rem', 
                fontWeight: 800, 
                fontFamily: 'var(--font-display)',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1.1
              }}>
                {mockHistory[mockHistory.length - 1]?.score}%
              </p>
              <span style={{ 
                fontSize: '0.85rem', 
                fontWeight: 600, 
                color: mockHistory[mockHistory.length - 1]?.score >= 70 ? 'var(--success)' : 'var(--warning)' 
              }}>
                {mockHistory[mockHistory.length - 1]?.score >= 70 ? 'Excellent Preparation!' : 'Keep Practicing!'}
              </span>
            </div>
          </div>

          {/* Scorecard Detailed Reviews list */}
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Question by Question Review:</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {testQuestions.map((q, idx) => {
                const rat = ratings[q.id];
                const borderClr = rat === 'easy' ? 'var(--success)' : rat === 'medium' ? 'var(--warning)' : 'var(--error)';
                return (
                  <div key={q.id} style={{
                    border: '1px solid var(--border)',
                    borderLeft: `4px solid ${borderClr}`,
                    borderRadius: '8px',
                    padding: '16px',
                    backgroundColor: 'var(--bg-secondary)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{idx + 1}. {q.title}</span>
                      <span className="tag" style={{ borderColor: borderClr, color: borderClr, textTransform: 'capitalize' }}>{rat}</span>
                    </div>
                    {userAnswers[q.id] && (
                      <div style={{ marginTop: '12px', fontSize: '0.85rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Your Answer:</p>
                        <pre style={{ 
                          padding: '8px', 
                          backgroundColor: 'var(--bg-primary)', 
                          border: '1px solid var(--border)', 
                          borderRadius: '4px',
                          whiteSpace: 'pre-wrap',
                          fontFamily: 'var(--font-sans)',
                          marginTop: '4px'
                        }}>{userAnswers[q.id]}</pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <button className="action-btn" style={{ flex: 1 }} onClick={() => setStage('setup')}>
              <RotateCcw size={16} style={{ marginRight: '6px' }} />
              Start New Interview
            </button>
          </div>
        </div>
      )}

      {/* Responsive adjustments */}
      <style>{`
        @media (max-width: 800px) {
          .mock-grid {
            grid-template-columns: 1fr !important;
          }
          .score-breakdown {
            grid-template-columns: 1fr !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </div>
  );
}

export default MockInterview;
