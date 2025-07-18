import React, { useEffect } from 'react';

export default function Toast({ message, type = "default", onClose }) {
  useEffect(() => {
    console.log(`[toast] ✅ Showing toast:`, message);
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type}`}>
      <span className="toast-message">{message}</span>
      <button className="toast-close" onClick={onClose}>&times;</button>
    </div>
  );
}