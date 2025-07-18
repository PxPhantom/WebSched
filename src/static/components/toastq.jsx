import React from 'react';
import ReactDOM from 'react-dom/client';
import Toast from './toast.jsx';

const queue = [];
let isShowing = false;

function renderToast({ message, type = 'default' }) {
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = ReactDOM.createRoot(container);
  let closed = false;

  const close = () => {
    if (closed) return;
    closed = true;

    root.unmount();
    if (container.parentNode === document.body) {
      document.body.removeChild(container);
    }

    isShowing = false;
    showNext();
  };

  root.render(
    <Toast message={message} type={type} onClose={close} />
  );

  setTimeout(close, 3000);
}

function showNext() {
  if (isShowing || queue.length === 0) return;
  isShowing = true;
  const next = queue.shift();
  renderToast(next);
}

export function showToast(message, type = 'default') {
  queue.push({ message, type });
  showNext();
}