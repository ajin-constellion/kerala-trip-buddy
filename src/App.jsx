import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Lenis from 'lenis'
import { ThemeProvider } from './context/ThemeContext'
import IntroLoader from './components/IntroLoader'
import CustomCursor from './components/CustomCursor'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CookieConsent from './components/CookieConsent'
import SeoHead from './components/SeoHead'
import HomePage from './pages/HomePage'

// Lazy-load secondary routes so the initial homepage bundle stays small and fast
const DestinationsPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.DestinationsPage })))
const DestinationDetailPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.DestinationDetailPage })))
const TourDetailPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.TourDetailPage })))
const EventsPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.EventsPage })))
const EventDetailPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.EventDetailPage })))
const AboutPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.AboutPage })))
const JournalPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.JournalPage })))
const JournalDetailPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.JournalDetailPage })))
const ContactPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.ContactPage })))
const FaqsPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.FaqsPage })))
const PrivacyPolicyPage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.PrivacyPolicyPage })))
const TermsOfServicePage = lazy(() => import('./pages/SubPages').then((m) => ({ default: m.TermsOfServicePage })))
const PackagesPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.PackagesPage })))
const PackageDetailPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.PackageDetailPage })))
const IndiaDestinationsPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.IndiaDestinationsPage })))
const IndiaDestinationDetailPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.IndiaDestinationDetailPage })))
const CustomTripPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.CustomTripPage })))
const DealsPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.DealsPage })))
const TestimonialsPage = lazy(() => import('./pages/IndiaPages').then((m) => ({ default: m.TestimonialsPage })))

function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    })
    window.__lenis = lenis
    let rafId
    const raf = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
      delete window.__lenis
    }
  }, [])
  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function NotFoundPage() {
  return (
    <>
      <SeoHead notFound />
      <main className="container page">
        <div className="page-hero">
          <span className="badge">Kerala Trip Buddy</span>
          <h1>Page Not Found</h1>
          <p className="body-text">The page you’re looking for may have moved. Let’s get you back to the good part.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/" className="pill-btn"><ArrowLeft /> Back to home</Link>
            <Link to="/destinations" className="pill-btn pill-btn--outline">Explore destinations</Link>
          </div>
        </div>
      </main>
    </>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <IntroLoader />
        <SmoothScroll />
        <ScrollToTop />
        <CustomCursor />
        <Navbar />
        <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg)' }} />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/tours/:slug" element={<TourDetailPage />} />
            <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
            <Route path="/packages" element={<PackagesPage />} />
            <Route path="/packages/:slug" element={<PackageDetailPage />} />
            <Route path="/india" element={<IndiaDestinationsPage />} />
            <Route path="/india/:slug" element={<IndiaDestinationDetailPage />} />
            <Route path="/custom-trip" element={<CustomTripPage />} />
            <Route path="/deals" element={<DealsPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:slug" element={<EventDetailPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/journal" element={<JournalPage />} />
            <Route path="/journal/:slug" element={<JournalDetailPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        <Footer />
        <CookieConsent />
      </BrowserRouter>
    </ThemeProvider>
  )
}
