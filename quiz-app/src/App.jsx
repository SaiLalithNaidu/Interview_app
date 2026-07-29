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
  Menu,
  Maximize,
  Minimize,
  X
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

  // UI Full Screen & Mobile Menu State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Sync fullscreen state with document native listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen mode: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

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
      {/* Sleek Top Navbar */}
      <header className="top-navbar">
        <div className="top-nav-brand">
          <div className="logo-icon" style={{
            background: topic === 'javascript'
              ? 'linear-gradient(135deg, var(--primary), var(--primary-glow))'
              : topic === 'backend'
              ? 'linear-gradient(135deg, var(--secondary), var(--secondary-glow))'
              : 'linear-gradient(135deg, hsl(330, 85%, 60%), rgba(219, 39, 119, 0.4))'
          }}>{logoIcon}</div>
          <div className="brand-titles">
            <span className="logo-text">{logoText}</span>
            <span className="brand-subtitle">Interview Kit</span>
          </div>

          {/* Subject Syllabus Pills */}
          <div className="topic-selector-pills">
            <button
              className={`topic-pill ${topic === 'javascript' ? 'active' : ''}`}
              onClick={() => setTopic('javascript')}
            >
              JS Core
            </button>
            <button
              className={`topic-pill ${topic === 'react' ? 'active' : ''}`}
              onClick={() => setTopic('react')}
            >
              ReactJS
            </button>
            <button
              className={`topic-pill ${topic === 'backend' ? 'active' : ''}`}
              onClick={() => setTopic('backend')}
            >
              Backend
            </button>
          </div>
        </div>

        {/* Desktop Navigation Tab Bar */}
        <nav className="top-nav-links">
          {navTabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`top-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileMenuOpen(false);
                }}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="top-nav-actions">
          <button
            className={`top-action-btn ${isFullscreen ? 'active-fullscreen' : ''}`}
            onClick={toggleFullScreen}
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen Mode"}
            aria-label="Toggle Fullscreen Mode"
          >
            {isFullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
            <span className="action-btn-text">{isFullscreen ? "Exit Fullscreen" : "Full Screen"}</span>
          </button>

          <button
            className="top-action-btn icon-only"
            onClick={toggleTheme}
            title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <button
            className="mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-drawer">
          <div className="mobile-topic-selector">
            <span className="topic-label">Subject Syllabus:</span>
            <div className="mobile-topic-btns">
              <button
                className={`topic-pill ${topic === 'javascript' ? 'active' : ''}`}
                onClick={() => setTopic('javascript')}
              >
                JS Core
              </button>
              <button
                className={`topic-pill ${topic === 'react' ? 'active' : ''}`}
                onClick={() => setTopic('react')}
              >
                ReactJS
              </button>
              <button
                className={`topic-pill ${topic === 'backend' ? 'active' : ''}`}
                onClick={() => setTopic('backend')}
              >
                Backend
              </button>
            </div>
          </div>

          <div className="mobile-drawer-links">
            {navTabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`mobile-drawer-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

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
