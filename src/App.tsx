import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { OptionsProvider } from './context/OptionsContext';
import Home from './pages/Home';
import './styles/darkMode.css';

//localStorage.clear(); 

const App: React.FC = () => {
    return (
        <OptionsProvider>
            <Router basename="/4mal4-spiel">
                <div className="app-container">
                    <Routes>
                        <Route path="/" element={<Home />} />
                    </Routes>
                </div>
            </Router>
        </OptionsProvider>
    );
};

export default App;
