// import React from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css'; // Import your Tailwind CSS

const Popup = () => {
  return (
    <div className="flex flex-col items-center justify-center">
      <h1 className="text-lg font-bold text-blue-400 mb-2">Chat Navigator</h1>
      <p className="text-sm text-slate-300 text-center mb-4">
        The navigator sidebar is automatically active on supported AI chat pages.
      </p>
      <button 
        onClick={() => window.close()} 
        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-sm transition-colors"
      >
        Close
      </button>
    </div>
  );
};

const root = createRoot(document.getElementById('popup-root'));
root.render(<Popup />);