// App.js
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './homepage';
import MySched from './mysched';
import Header from './header';
import Settings from './settings';
import Profile from './profile';

function App() {
  return (
    <div>
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/mysched" element={<MySched />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
        </Routes>
    </div>
    
  );
}

export default App;
