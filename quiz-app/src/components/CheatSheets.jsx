import React, { useState } from 'react';
import { Copy, Sparkles, BookOpen, Layers, Check } from 'lucide-react';

function CheatSheets() {
  const [activeSubTab, setActiveSubTab] = useState('js');
  const [copiedId, setCopiedId] = useState(null);

  // CSS Interactive Visualizer States
  const [flexDirection, setFlexDirection] = useState('row');
  const [justifyContent, setJustifyContent] = useState('center');
  const [alignItems, setAlignItems] = useState('center');

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const codeBlocks = {
    arrayMap: `const numbers = [1, 2, 3];
const doubled = numbers.map(num => num * 2);
console.log(doubled); // [2, 4, 6]`,
    arrayFilter: `const users = [{ name: 'Alice', active: true }, { name: 'Bob', active: false }];
const activeUsers = users.filter(user => user.active);
console.log(activeUsers); // [{ name: 'Alice', active: true }]`,
    arrayReduce: `const cart = [{ price: 10 }, { price: 15 }, { price: 20 }];
const total = cart.reduce((sum, item) => sum + item.price, 0);
console.log(total); // 45`,
    promiseAll: `// Runs in parallel, rejects immediately if any promise fails
Promise.all([
  fetch('/api/users'),
  fetch('/api/posts')
]).then(([users, posts]) => {
  console.log('Both queries completed successfully!');
}).catch(err => console.error('One failed:', err));`,
    promiseAllSettled: `// Runs in parallel, waits for all to settle (resolve or reject)
Promise.allSettled([
  fetch('/api/users'),
  fetch('/api/optional-config')
]).then(results => {
  results.forEach(result => {
    if (result.status === 'fulfilled') {
      console.log('Value:', result.value);
    } else {
      console.log('Reason for failure:', result.reason);
    }
  });
});`,
    reactUseEffect: `// Equvalent to ComponentDidMount, ComponentDidUpdate, ComponentWillUnmount
useEffect(() => {
  console.log('Component mounted (or dependency updated)');
  
  // Cleanup (equivalent to ComponentWillUnmount)
  return () => {
    console.log('Cleaned up / Component will unmount');
  };
}, [dependency]); // dependency array controls execution`,
    reactCustomHook: `// Reusable stateful login custom hook
function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handleResize = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}`,
    expressSetup: `// Express server setup with Router & Error Handling
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json()); // body-parser for json

// Router definition
const router = express.Router();
router.get('/users/:id', async (req, res, next) => {
  try {
    const user = await db.findUser(req.params.id);
    if (!user) return res.status(404).json({ error: 'Not Found' });
    res.json(user);
  } catch (err) {
    next(err); // pass to centralized handler
  }
});
app.use('/api', router);

// Centralized error handling middleware (4 arguments)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});`,
    mongooseSchema: `// MongoDB modeling with Mongoose
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

// Compound Indexing
UserSchema.index({ email: 1, role: -1 });

// Document Pre-Save Hook (Middleware)
UserSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

module.exports = mongoose.model('User', UserSchema);`,
    streamPipeline: `// Node.js Stream pipeline with Backpressure handling
const fs = require('fs');
const zlib = require('zlib');
const { pipeline } = require('stream/promises');

async function compressFile(source, destination) {
  try {
    // Automatically manages backpressure and destroys streams on errors
    await pipeline(
      fs.createReadStream(source),
      zlib.createGzip(),
      fs.createWriteStream(destination + '.gz')
    );
    console.log('Compression successful!');
  } catch (err) {
    console.error('Pipeline failed:', err);
  }
}`
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px', paddingBottom: '40px' }}>
      {/* Title Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '12px' }}>
          Visual Cheat Sheets & Playgrounds
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
          Interactive visual references and layout sandboxes to master CSS and frontend patterns.
        </p>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border)', paddingBottom: '12px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveSubTab('js')}
          className={`filter-badge ${activeSubTab === 'js' ? 'active' : ''}`}
          style={{ padding: '8px 16px', borderRadius: '8px' }}
        >
          JavaScript Reference
        </button>
        <button
          onClick={() => setActiveSubTab('react')}
          className={`filter-badge ${activeSubTab === 'react' ? 'active' : ''}`}
          style={{ padding: '8px 16px', borderRadius: '8px' }}
        >
          React Hooks Cheat Sheet
        </button>
        <button
          onClick={() => setActiveSubTab('backend')}
          className={`filter-badge ${activeSubTab === 'backend' ? 'active' : ''}`}
          style={{ padding: '8px 16px', borderRadius: '8px' }}
        >
          Backend Reference
        </button>
        <button
          onClick={() => setActiveSubTab('css')}
          className={`filter-badge ${activeSubTab === 'css' ? 'active' : ''}`}
          style={{ padding: '8px 16px', borderRadius: '8px' }}
        >
          CSS Flexbox Visualizer
        </button>
      </div>

      {/* Sub-Tab 1: JavaScript Cheat Sheet */}
      {activeSubTab === 'js' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
          
          {/* Card 1: Array Helper Methods */}
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
              <Sparkles size={18} /> ES6 Array Helper Methods
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
              
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Array.prototype.map()</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.arrayMap, 'map')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'map' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Creates a new array populated with the results of calling a function on every element.</p>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--secondary)' }}>
                  {codeBlocks.arrayMap}
                </pre>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Array.prototype.filter()</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.arrayFilter, 'filter')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'filter' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Creates a shallow copy of a portion of an array, filtered down to elements that pass the test.</p>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--secondary)' }}>
                  {codeBlocks.arrayFilter}
                </pre>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Array.prototype.reduce()</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.arrayReduce, 'reduce')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'reduce' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Executes a reducer function on each element of the array, resulting in a single output value.</p>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--secondary)' }}>
                  {codeBlocks.arrayReduce}
                </pre>
              </div>

            </div>
          </div>

          {/* Card 2: Promises Cheat Sheet */}
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)' }}>
              <BookOpen size={18} /> Promise Combinators
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px' }}>
              
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Promise.all()</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.promiseAll, 'pall')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'pall' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--text-primary)' }}>
                  {codeBlocks.promiseAll}
                </pre>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Promise.allSettled()</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.promiseAllSettled, 'psettled')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'psettled' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--text-primary)' }}>
                  {codeBlocks.promiseAllSettled}
                </pre>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 2: React Hooks Cheat Sheet */}
      {activeSubTab === 'react' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
          
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
              <Layers size={18} /> React Lifecycle Hooks equivalent
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '16px' }}>
              
              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>useEffect Hook</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.reactUseEffect, 'ueffect')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'ueffect' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--text-primary)' }}>
                  {codeBlocks.reactUseEffect}
                </pre>
              </div>

              <div style={{ padding: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Custom Window Resize Hook</strong>
                  <button onClick={() => copyToClipboard(codeBlocks.reactCustomHook, 'chook')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    {copiedId === 'chook' ? <Check size={14} style={{ color: 'var(--success)' }} /> : <Copy size={14} />}
                  </button>
                </div>
                <pre style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '6px', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', overflowX: 'auto', color: 'var(--text-primary)' }}>
                  {codeBlocks.reactCustomHook}
                </pre>
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 3: CSS Flexbox Visualizer */}
      {activeSubTab === 'css' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '24px', minHeight: '450px' }} className="two-pane-container">
          
          {/* Controls Pane */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '20px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px' }} className="pane-sidebar">
            <h3 style={{ fontSize: '1rem', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>Flexbox Controls</h3>
            
            {/* Flex Direction */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>flex-direction</label>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['row', 'column'].map(val => (
                  <button
                    key={val}
                    onClick={() => setFlexDirection(val)}
                    className="filter-badge"
                    style={{ flex: 1, backgroundColor: flexDirection === val ? 'var(--primary)' : 'var(--bg-secondary)', color: flexDirection === val ? 'white' : 'var(--text-secondary)', borderColor: flexDirection === val ? 'var(--primary)' : 'var(--border)' }}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Justify Content */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>justify-content</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {['flex-start', 'center', 'flex-end', 'space-between', 'space-around'].map(val => (
                  <button
                    key={val}
                    onClick={() => setJustifyContent(val)}
                    className="filter-badge"
                    style={{ width: '100%', backgroundColor: justifyContent === val ? 'var(--primary)' : 'var(--bg-secondary)', color: justifyContent === val ? 'white' : 'var(--text-secondary)', borderColor: justifyContent === val ? 'var(--primary)' : 'var(--border)', textAlign: 'left' }}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            {/* Align Items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>align-items</label>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['flex-start', 'center', 'flex-end', 'stretch'].map(val => (
                  <button
                    key={val}
                    onClick={() => setAlignItems(val)}
                    className="filter-badge"
                    style={{ width: '48%', backgroundColor: alignItems === val ? 'var(--primary)' : 'var(--bg-secondary)', color: alignItems === val ? 'white' : 'var(--text-secondary)', borderColor: alignItems === val ? 'var(--primary)' : 'var(--border)' }}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Sandbox Output */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} className="pane-content">
            <div style={{ padding: '16px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--secondary)' }}>
              {`.container {`}
              <br />
              {`  display: flex;`}
              <br />
              {`  flex-direction: ${flexDirection};`}
              <br />
              {`  justify-content: ${justifyContent};`}
              <br />
              {`  align-items: ${alignItems};`}
              <br />
              {`}`}
            </div>

            <div style={{
              flex: 1,
              minHeight: '300px',
              backgroundColor: 'rgba(0,0,0,0.2)',
              border: '2px dashed var(--border)',
              borderRadius: '12px',
              padding: '24px',
              display: 'flex',
              flexDirection: flexDirection,
              justifyContent: justifyContent,
              alignItems: alignItems,
              transition: 'all 0.3s ease'
            }}>
              <div style={{ width: '80px', height: '80px', backgroundColor: 'var(--primary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1.2rem', boxShadow: '0 4px 15px var(--primary-glow)', margin: '8px' }}>1</div>
              <div style={{ width: '80px', height: '100px', backgroundColor: 'var(--secondary)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1.2rem', boxShadow: '0 4px 15px var(--secondary-glow)', margin: '8px' }}>2</div>
              <div style={{ width: '80px', height: '70px', backgroundColor: 'var(--accent)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '1.2rem', boxShadow: '0 4px 15px rgba(236,72,153,0.3)', margin: '8px' }}>3</div>
            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 4: Backend Cheat Sheet */}
      {activeSubTab === 'backend' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
          
          {/* Card 1: Express Server & Routing */}
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)' }}>
              <Sparkles size={18} /> Express Server & Route Setup
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Basic skeleton containing CORS, JSON parsing, router segregation, and a centralized 4-parameter error handler.</p>
            <div style={{ position: 'relative' }}>
              <button onClick={() => copyToClipboard(codeBlocks.expressSetup, 'expressSetup')} style={{ position: 'absolute', right: '12px', top: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                {copiedId === 'expressSetup' ? <Check size={12} style={{ color: 'var(--success)' }} /> : <Copy size={12} />}
                {copiedId === 'expressSetup' ? 'Copied!' : 'Copy'}
              </button>
              <pre style={{ margin: 0, padding: '16px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', overflowX: 'auto', color: 'var(--text-primary)', paddingTop: '45px' }}>
                {codeBlocks.expressSetup}
              </pre>
            </div>
          </div>

          {/* Card 2: MongoDB (Mongoose Schema & Indexing) */}
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
              <BookOpen size={18} /> Mongoose Schemas & Middleware Hooks
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Defining schemas with single and compound indexing, plus a document pre-save hook to hash passwords.</p>
            <div style={{ position: 'relative' }}>
              <button onClick={() => copyToClipboard(codeBlocks.mongooseSchema, 'mongooseSchema')} style={{ position: 'absolute', right: '12px', top: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                {copiedId === 'mongooseSchema' ? <Check size={12} style={{ color: 'var(--success)' }} /> : <Copy size={12} />}
                {copiedId === 'mongooseSchema' ? 'Copied!' : 'Copy'}
              </button>
              <pre style={{ margin: 0, padding: '16px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', overflowX: 'auto', color: 'var(--text-primary)', paddingTop: '45px' }}>
                {codeBlocks.mongooseSchema}
              </pre>
            </div>
          </div>

          {/* Card 3: Node Streams & Pipeline */}
          <div style={{ padding: '24px', backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: 'hsl(330, 85%, 60%)' }}>
              <Layers size={18} /> Stream Pipelines with Backpressure
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Using the modern async-await stream pipeline helper to securely stream large files with Gzip compression.</p>
            <div style={{ position: 'relative' }}>
              <button onClick={() => copyToClipboard(codeBlocks.streamPipeline, 'streamPipeline')} style={{ position: 'absolute', right: '12px', top: '12px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-primary)', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}>
                {copiedId === 'streamPipeline' ? <Check size={12} style={{ color: 'var(--success)' }} /> : <Copy size={12} />}
                {copiedId === 'streamPipeline' ? 'Copied!' : 'Copy'}
              </button>
              <pre style={{ margin: 0, padding: '16px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', overflowX: 'auto', color: 'var(--text-primary)', paddingTop: '45px' }}>
                {codeBlocks.streamPipeline}
              </pre>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

export default CheatSheets;
