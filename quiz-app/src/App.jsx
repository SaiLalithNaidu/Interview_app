import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Book,
  Layers,
  HelpCircle,
  Clock,
  PlusCircle,
  FileText,
  Sun,
  Moon,
  Menu
} from 'lucide-react';

// Import subcomponents
import Dashboard from './components/Dashboard';
import QuestionReader from './components/QuestionReader';
import ReactBookView from './components/ReactBookView';
import Flashcards from './components/Flashcards';
import CheatSheets from './components/CheatSheets';
import QuizView from './components/QuizView';
import MockInterview from './components/MockInterview';
import CustomCreator from './components/CustomCreator';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // Selected topic: 'javascript' | 'react' | 'backend'
  const [topic, setTopic] = useState(() => localStorage.getItem('active_topic') || 'javascript');

  // Data States
  const [jsQuestions, setJsQuestions] = useState([]);
  const [jsExercises, setJsExercises] = useState([]);
  const [reactQuestions, setReactQuestions] = useState([]);
  const [reactExercises, setReactExercises] = useState([]);
  const [backendQuestions, setBackendQuestions] = useState([]);
  const [backendExercises, setBackendExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  // User Progress States
  const [readQuestions, setReadQuestions] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState({});
  const [quizProgress, setQuizProgress] = useState({});
  const [customQuestions, setCustomQuestions] = useState([]);
  const [mockHistory, setMockHistory] = useState([]);

  // Load static data files for all subjects
  useEffect(() => {
    const loadData = async () => {
      try {
        const [qRes, ceRes, rqRes, rceRes, bqRes, bceRes] = await Promise.all([
          fetch('/questions.json'),
          fetch('/coding_exercises.json'),
          fetch('/react_questions.json'),
          fetch('/react_coding_exercises.json'),
          fetch('/node_express_mongo_questions.json'),
          fetch('/node_express_mongo_coding_exercises.json')
        ]);

        const qData = await qRes.json();
        const ceData = await ceRes.json();
        const rqData = await rqRes.json();
        const rceData = await rceRes.json();
        const bqData = await bqRes.json();
        const bceData = await bceRes.json();

        setJsQuestions(qData);
        setJsExercises(ceData);
        setReactQuestions(rqData);
        setReactExercises(rceData);
        setBackendQuestions(bqData);
        setBackendExercises(bceData);
      } catch (err) {
        console.error('Failed to load questions data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Theme synchronization
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Swap progress values when active subject changes
  useEffect(() => {
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';

    const read = localStorage.getItem(prefix + 'readQuestions');
    setReadQuestions(read ? JSON.parse(read) : []);

    const bms = localStorage.getItem(prefix + 'bookmarks');
    setBookmarks(bms ? JSON.parse(bms) : []);

    const nts = localStorage.getItem(prefix + 'notes');
    setNotes(nts ? JSON.parse(nts) : {});

    const qp = localStorage.getItem(prefix + 'quizProgress');
    setQuizProgress(qp ? JSON.parse(qp) : {});

    const cq = localStorage.getItem(prefix + 'customQuestions');
    setCustomQuestions(cq ? JSON.parse(cq) : []);

    const mh = localStorage.getItem(prefix + 'mockHistory');
    setMockHistory(mh ? JSON.parse(mh) : []);

    localStorage.setItem('active_topic', topic);

    // If active tab is 'pdfBook' and topic is not 'react', reset to 'dashboard'
    if (activeTab === 'pdfBook' && topic !== 'react') {
      setActiveTab('dashboard');
    }
  }, [topic]);

  // Save states to localStorage under selected topic prefixes
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'readQuestions', JSON.stringify(readQuestions));
  }, [readQuestions, topic, loading]);

  // Save bookmarks state
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks, topic, loading]);

  // Save notes state
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'notes', JSON.stringify(notes));
  }, [notes, topic, loading]);

  // Save quiz progress
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'quizProgress', JSON.stringify(quizProgress));
  }, [quizProgress, topic, loading]);

  // Save custom questions
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'customQuestions', JSON.stringify(customQuestions));
  }, [customQuestions, topic, loading]);

  // Save mock test history
  useEffect(() => {
    if (loading) return;
    const prefix = topic === 'javascript' ? 'js_' : topic === 'react' ? 'react_' : 'backend_';
    localStorage.setItem(prefix + 'mockHistory', JSON.stringify(mockHistory));
  }, [mockHistory, topic, loading]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Helper selectors derived dynamically
  const questions = topic === 'javascript' ? jsQuestions : topic === 'react' ? reactQuestions : backendQuestions;
  const codingExercises = topic === 'javascript' ? jsExercises : topic === 'react' ? reactExercises : backendExercises;
  const allQuestions = [...customQuestions, ...questions];

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        gap: '16px',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          border: '3px solid var(--border)',
          borderTopColor: 'var(--primary)',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>Loading Questions Database...</p>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Define tab navigation details
  const navTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'questions', label: 'Questions', icon: BookOpen },
    ...(topic === 'react' ? [{ id: 'pdfBook', label: 'React PDF Book', icon: Book }] : []),
    { id: 'flashcards', label: 'Flashcards', icon: Layers },
    { id: 'cheatsheets', label: 'Cheat Sheets', icon: FileText },
    { id: 'quiz', label: 'Coding Quiz', icon: HelpCircle },
    { id: 'mock', label: 'Mock Test', icon: Clock },
    { id: 'creator', label: 'Custom Qs', icon: PlusCircle },
  ];

  const logoIcon = topic === 'javascript' ? 'JS' : topic === 'react' ? '⚛️' : '🚀';
  const logoText = topic === 'javascript' ? 'JS Interview' : topic === 'react' ? 'React Prep' : 'Backend Prep';

  return (
    <div className="app-container">
      {/* Desktop Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon" style={{
            background: topic === 'javascript'
              ? 'linear-gradient(135deg, var(--primary), var(--primary-glow))'
              : topic === 'backend'
              ? 'linear-gradient(135deg, var(--secondary), var(--secondary-glow))'
              : 'linear-gradient(135deg, hsl(330, 85%, 60%), rgba(219, 39, 119, 0.4))'
          }}>{logoIcon}</div>
          <span className="logo-text">{logoText}</span>
        </div>

        {/* Subject Topic Selector */}
        <div className="topic-selector-container">
          <span className="topic-label">Subject Syllabus</span>
          <div className="topic-buttons" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
            <button
              className={`topic-btn ${topic === 'javascript' ? 'active' : ''}`}
              onClick={() => setTopic('javascript')}
              style={{ padding: '6px 2px', fontSize: '0.75rem', textAlign: 'center' }}
            >
              JS Core
            </button>
            <button
              className={`topic-btn ${topic === 'react' ? 'active' : ''}`}
              onClick={() => setTopic('react')}
              style={{ padding: '6px 2px', fontSize: '0.75rem', textAlign: 'center' }}
            >
              ReactJS
            </button>
            <button
              className={`topic-btn ${topic === 'backend' ? 'active' : ''}`}
              onClick={() => setTopic('backend')}
              style={{ padding: '6px 2px', fontSize: '0.75rem', textAlign: 'center' }}
            >
              Backend
            </button>
          </div>
        </div>

        <nav className="nav-links">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`nav-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            Toggle Theme
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header */}
      <header className="mobile-header">
        <div className="logo-container">
          <div className="logo-icon" style={{
            background: topic === 'javascript'
              ? 'linear-gradient(135deg, var(--primary), var(--primary-glow))'
              : topic === 'backend'
              ? 'linear-gradient(135deg, var(--secondary), var(--secondary-glow))'
              : 'linear-gradient(135deg, hsl(330, 85%, 60%), rgba(219, 39, 119, 0.4))',
            width: '32px', height: '32px', borderRadius: '8px', fontSize: '1rem'
          }}>{logoIcon}</div>
          <span className="logo-text" style={{ fontSize: '1.1rem' }}>{logoText}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            className="form-control"
            style={{ padding: '6px 12px', fontSize: '0.8rem', width: '100px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)' }}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          >
            <option value="javascript">JS Core</option>
            <option value="react">ReactJS</option>
            <option value="backend">Backend</option>
          </select>
          <button className="theme-toggle-btn" style={{ padding: '8px' }} onClick={toggleTheme}>
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        {navTabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`mobile-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={20} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Content Body */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard
            topic={topic}
            questions={allQuestions}
            exercises={codingExercises}
            readQuestions={readQuestions}
            bookmarks={bookmarks}
            quizProgress={quizProgress}
            mockHistory={mockHistory}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'questions' && (
          <QuestionReader
            topic={topic}
            questions={allQuestions}
            readQuestions={readQuestions}
            setReadQuestions={setReadQuestions}
            bookmarks={bookmarks}
            setBookmarks={setBookmarks}
            notes={notes}
            setNotes={setNotes}
          />
        )}

        {activeTab === 'pdfBook' && (
          <ReactBookView />
        )}

        {activeTab === 'flashcards' && (
          <Flashcards 
            questions={allQuestions}
            topic={topic}
          />
        )}

        {activeTab === 'cheatsheets' && (
          <CheatSheets />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            exercises={codingExercises}
            quizProgress={quizProgress}
            setQuizProgress={setQuizProgress}
          />
        )}

        {activeTab === 'mock' && (
          <MockInterview
            questions={allQuestions}
            mockHistory={mockHistory}
            setMockHistory={setMockHistory}
          />
        )}

        {activeTab === 'creator' && (
          <CustomCreator
            customQuestions={customQuestions}
            setCustomQuestions={setCustomQuestions}
            topic={topic}
          />
        )}
      </main>
    </div>
  );
}

export default App;
