import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Features from './components/Features';
import Gallery from './components/Gallery';
import Footer from './components/Footer';
import ContactPage from './components/ContactPage';

const HomePage: React.FC = () => (
  <>
    <Hero />
    <Features />
    <Gallery />
    <Gallery />
    <Footer />
  </>
);

const App: React.FC = () => {
  return (
    <div className="app">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/contatti" element={<ContactPage />} />
      </Routes>
    </div>
  );
};

export default App;
