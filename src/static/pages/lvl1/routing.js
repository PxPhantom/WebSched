import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './homepage';
import MySched from './mysched';
import Settings from './settings';
import Profile from './profile';
import Login_Register from './login_register';

function Routing() {
  return (
    <div>
        <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/mysched" element={<MySched />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/login_register" element={<Login_Register />} />
        </Routes>
    </div>
    
  );
}

export default Routing;