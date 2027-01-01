import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/index.css';
const entry = import.meta.env.MODE === 'pages' ? import('@/pages/PagesDemo.jsx') : import('@/App.jsx');
entry.then(({ default: App }) => {
  ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
});
