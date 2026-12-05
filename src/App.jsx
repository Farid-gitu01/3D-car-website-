import React, { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { CarDetails } from './pages/CarDetails';
import { CompareCars } from './pages/CompareCars';
import { Contact } from './pages/Contact';

export function App() {
  const [compareIds, setCompareIds] = useState(['hyundai-creta', 'bmw-3-series']);

  const handleToggleCompare = (carId) => {
    setCompareIds((prev) => {
      if (prev.includes(carId)) {
        return prev.filter((id) => id !== carId);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), carId];
      }
      return [...prev, carId];
    });
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#07080a] text-[#f5f7fa]">
        <Navbar compareCount={compareIds.length} />
        <Routes>
          <Route
            path="/"
            element={<Home compareIds={compareIds} onToggleCompare={handleToggleCompare} />}
          />
          <Route
            path="/cars/:slug"
            element={<CarDetails compareIds={compareIds} onToggleCompare={handleToggleCompare} />}
          />
          <Route
            path="/compare"
            element={<CompareCars compareIds={compareIds} onSetCompareIds={setCompareIds} />}
          />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="*"
            element={<Home compareIds={compareIds} onToggleCompare={handleToggleCompare} />}
          />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
