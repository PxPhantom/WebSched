import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './header';
import HomePage from './homepage';

function Routing() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/header" element={<Header />} />
      </Routes>
    </div>
  );
}

export default Routing;