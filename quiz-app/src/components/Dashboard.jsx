import React from 'react';
import { 
  Trophy, 
  BookOpen, 
  HelpCircle, 
  Bookmark, 
  Clock, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';

function Dashboard({ 
  topic,
  questions, 
  exercises, 
  readQuestions, 
  bookmarks, 
  quizProgress, 
  mockHistory,
  setActiveTab 
}) {
  
  // Computations
  const totalQuestions = questions.length;
  const completedQuestions = readQuestions.length;
  const questionPercent = totalQuestions > 0 ? Math.round((completedQuestions / totalQuestions) * 100) : 0;
  
  const totalQuizzes = exercises.length;
  const completedQuizzes = Object.keys(quizProgress).length;
  const quizPercent = totalQuizzes > 0 ? Math.round((completedQuizzes / totalQuizzes) * 100) : 0;

  // Category breakdown details should reflect the current topic's available tags.
  const allTags = questions.reduce((acc, q) => {
    q.tags.forEach(tag => {
      if (!acc.includes(tag)) acc.push(tag);
    });
    return acc;
  }, []);

  const defaultCategories = topic === 'backend' ? [
    'Node.js Basics',
    'Event Loop',
    'Express.js Basics',
    'MongoDB Basics',
    'Scaling',
    'Streams'
  ] : [
    'Asynchronous',
    'Arrays',
    'Objects',
    'Functions',
    'Web Storage',
    'DOM & Events',
    'Core Basics'
  ];

  const categories = [
    ...defaultCategories.filter(tag => allTags.includes(tag)),
    ...allTags.filter(tag => !defaultCategories.includes(tag))
  ];

  const categoryStats = categories.map(cat => {
    const catQuestions = questions.filter(q => q.tags.includes(cat));
    const catQuestionsCount = catQuestions.length;
    const catCompleted = catQuestions.filter(q => readQuestions.includes(q.id)).length;
    const percent = catQuestionsCount > 0 ? Math.round((catCompleted / catQuestionsCount) * 100) : 0;
    
    return {
      name: cat,
      total: catQuestionsCount,
      completed: catCompleted,
      percent
    };
  });

  // Calculate SVG circular stats
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (questionPercent / 100) * circumference;

  const welcomeTitle = topic === 'javascript'
    ? 'Welcome to JS Prep! 👋'
    : topic === 'react'
    ? 'Welcome to React Prep! ⚛️'
    : 'Welcome to Backend Prep! 🚀';

  const welcomeSubtitle = topic === 'javascript'
    ? 'Supercharge your frontend engineering interview preparation with interactive features and quizzes.'
    : topic === 'react'
    ? 'Level up your React developer journey with advanced pattern reviews and concepts.'
    : 'Master Node.js, Express, and MongoDB architectures to build robust production scale apps.';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Welcome Banner */}
      <div className="welcome-banner" style={{
        background: topic === 'javascript'
          ? 'linear-gradient(135deg, var(--primary-glow), rgba(6, 182, 212, 0.15))'
          : topic === 'backend'
          ? 'linear-gradient(135deg, var(--secondary-glow), rgba(168, 85, 247, 0.15))'
          : 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(244, 63, 94, 0.15))'
      }}>
        <div className="welcome-text">
          <h2>{welcomeTitle}</h2>
          <p>{welcomeSubtitle}</p>
        </div>
        <button className="btn-primary" onClick={() => setActiveTab('questions')}>
          Resume Learning
        </button>
      </div>

      {/* Grid of Key Analytics */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-info">
            <h3>Conceptual progress</h3>
            <p>{completedQuestions} / {totalQuestions}</p>
          </div>
          <div className="stat-icon primary">
            <BookOpen size={24} />
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-info">
            <h3>Coding Quizzes</h3>
            <p>{completedQuizzes} / {totalQuizzes}</p>
          </div>
          <div className="stat-icon secondary">
            <HelpCircle size={24} />
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-info">
            <h3>Bookmarks</h3>
            <p>{bookmarks.length}</p>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'hsl(330, 85%, 60%)' }}>
            <Bookmark size={24} />
          </div>
        </div>

        <div className="card stat-card">
          <div className="stat-info">
            <h3>Mock tests taken</h3>
            <p>{mockHistory.length}</p>
          </div>
          <div className="stat-icon success">
            <Trophy size={24} />
          </div>
        </div>
      </div>

      {/* Main Grid: Circular progress and Categories breakdown */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '14px',
        flexWrap: 'wrap'
      }} className="responsive-grid-dashboard">
        
        {/* Progress Ring Card */}
        <div className="card progress-ring-container" style={{ justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Overall Progress</h3>
          <div style={{ position: 'relative', width: '140px', height: '140px' }}>
            <svg width="140" height="140" className="ring-svg">
              <defs>
                <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--secondary)" />
                </linearGradient>
              </defs>
              <circle cx="70" cy="70" r={radius} className="ring-bg" />
              <circle 
                cx="70" 
                cy="70" 
                r={radius} 
                className="ring-indicator"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              textAlign: 'center'
            }}>
              <span style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {questionPercent}%
              </span>
              <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Completed</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
              Questions: {questionPercent}%
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--secondary)' }} />
              Quiz: {quizPercent}%
            </div>
          </div>
        </div>

        {/* Category Breakdown list */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="var(--secondary)" />
              Syllabus Breakdown
            </h3>
          </div>
          
          <div className="category-progress-list">
            {categoryStats.map(cat => (
              <div className="category-row" key={cat.name}>
                <div className="category-row-header">
                  <span>{cat.name}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {cat.completed}/{cat.total} ({cat.percent}%)
                  </span>
                </div>
                <div className="progress-bar-bg">
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${cat.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Grid & Mock Test History */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '32px'
      }} className="responsive-grid-dashboard">
        
        {/* Mock Exam History */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Mock Interview History</h3>
          {mockHistory.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'var(--text-muted)',
              fontSize: '0.9rem'
            }}>
              <Clock size={40} style={{ marginBottom: '12px', opacity: 0.5 }} />
              <p>No mock tests taken yet. Test your readiness with simulated exam conditions!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {mockHistory.slice().reverse().map((attempt, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px'
                }}>
                  <div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Attempt on {new Date(attempt.date).toLocaleDateString()}
                    </span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Time taken: {attempt.timeElapsed} | Category: {attempt.category || 'All'}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ 
                      fontSize: '1rem', 
                      fontWeight: 700, 
                      color: attempt.score >= 70 ? 'var(--success)' : attempt.score >= 40 ? 'var(--warning)' : 'var(--error)'
                    }}>
                      {attempt.score}%
                    </span>
                    <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      Self score: {attempt.scoreRaw} / {attempt.totalQuestions} Qs
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Direct Actions</h3>
          
          <button 
            className="action-btn" 
            style={{ width: '100%', justifyContent: 'space-between', padding: '14px' }}
            onClick={() => setActiveTab('questions')}
          >
            <span>Read Concept Cards</span>
            <ArrowRight size={16} />
          </button>

          <button 
            className="action-btn" 
            style={{ width: '100%', justifyContent: 'space-between', padding: '14px' }}
            onClick={() => setActiveTab('quiz')}
          >
            <span>Solve Coding Quizzes</span>
            <ArrowRight size={16} />
          </button>

          <button 
            className="action-btn" 
            style={{ width: '100%', justifyContent: 'space-between', padding: '14px' }}
            onClick={() => setActiveTab('mock')}
          >
            <span>Start Mock Exam</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
      
      {/* Inline styles for dashboard responsiveness */}
      <style>{`
        @media (max-width: 800px) {
          .responsive-grid-dashboard {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
