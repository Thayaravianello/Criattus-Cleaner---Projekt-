import React from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Quote from './pages/Quote';
import Services from './pages/Services';
import About from './pages/About';
import Gallery from './pages/Gallery';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import Impressum from './pages/Impressum';
import Booking from './pages/Booking';
import ClientPortal from './pages/ClientPortal';
import AdminPortal from './pages/AdminPortal';
import ResetPassword from './pages/ResetPassword';
import ServiceAreas from './pages/ServiceAreas';
import Geschenk from './pages/Geschenk';
import FooterGalleryClone from './pages/FooterGalleryClone';
import { CookieConsent } from './components/CookieConsent';
import ScrollToTop from './components/ScrollToTop';

// Placeholder components for other routes
const Placeholder = ({ title }: { title: string }) => (
  <div className="pt-40 pb-20 text-center min-h-screen">
    <h1 className="text-4xl font-bold mb-4">{title}</h1>
    <p className="text-slate-500">Seite in Bearbeitung (Inhalt auf Deutsch).</p>
  </div>
);

function Layout() {
  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="über-uns" element={<About />} />
          <Route path="leistungen" element={<Services />} />
          <Route path="vorher-nachher" element={<Gallery />} />
          <Route path="sofort-angebot" element={<Quote />} />
          <Route path="kontakt" element={<Contact />} />
          <Route path="impressum" element={<Impressum />} />
          <Route path="datenschutz" element={<Privacy />} />
          <Route path="termin-buchung" element={<Booking />} />
          <Route path="reset-password" element={<ResetPassword />} />
          <Route path="einsatzgebiete" element={<ServiceAreas />} />
          <Route path="geschenk" element={<Geschenk />} />
          <Route path="galeria-site" element={<FooterGalleryClone />} />
          <Route path="galerie-clone" element={<FooterGalleryClone />} />
          <Route path="galeria-footer" element={<FooterGalleryClone />} />
        </Route>

        <Route path="kundenbereich" element={<ClientPortal />} />
        <Route path="gestao-interna" element={<AdminPortal />} />

        {/* Catch all redirect to root */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CookieConsent />
      <ScrollToTop />
    </>
  );
}
