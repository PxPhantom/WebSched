import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './homepage';
import MySched from './mysched';
import Settings from './settings';
import Profile from './profile';

function Routing() {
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

export default Routing;