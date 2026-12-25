import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import About from './pages/About';
import Contact from './pages/Contact';
import Credits from './pages/Credits';
import Home from './pages/Home';
import Product from './pages/Product';
import Shop from './pages/Shop';
import './index.css';

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 pt-44 text-center">
      <div className="font-display text-8xl font-bold">404</div>
      <p className="mt-4 text-ink/70">This page doesn't exist.</p>
      <Link to="/" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-semibold text-white">Back home</Link>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="item/:id/:slug?" element={<Product />} />
          {/* the shop no longer buys used phones: old links to the sell page go home */}
          <Route path="sell" element={<Navigate to="/" replace />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="credits" element={<Credits />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
