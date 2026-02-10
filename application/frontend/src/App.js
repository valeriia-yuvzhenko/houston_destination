import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SSHKeyUpload from './pages/SSHKeyUpload';
import PodManagement from './pages/PodManagement';
import ServiceImageManagement from './pages/ServiceImageManagement';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/ssh-upload" element={<SSHKeyUpload />} />
        <Route path="/pods" element={<PodManagement />} />
        <Route path="/services" element={<ServiceImageManagement />} />
      </Routes>
    </Router>
  );
}

export default App;