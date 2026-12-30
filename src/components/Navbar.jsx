import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, Moon, Sun, X } from 'lucide-react'
import BrandLogo from './BrandLogo'
import { useTheme } from '../context/ThemeContext'
import { navLinks } from '../data/siteData'
import { EASE } from './ScrollReveal'

export default function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const [hidden, setHidden] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const lastY = useRef(0)
  const location = useLocation()

  useEffect(() => {
    setDrawerOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (y > 400 && y > lastY.current + 6) {
        setHidden(true)
      } else if (y < lastY.current - 6 || y <= 400) {
        setHidden(false)
      }
      lastY.current = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setDrawerOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  return (
    <>
      <header className={`navbar${hidden && !drawerOpen ? ' is-hidden' : ''}`}>
        <nav className="navbar-pill" aria-label="Primary navigation" style={{ whiteSpace: 'nowrap' }}>
          <BrandLogo />

          <div className="nav-links">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
                data-cursor="hover"
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              aria-pressed={theme === 'light'}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              data-cursor="hover"
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>

            <Link to="/contact" className="pill-btn pill-btn--small" data-cursor="hover">
              Book Now <ArrowRight />
            </Link>

            <button
              type="button"
              className="icon-btn nav-toggle"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              data-cursor="hover"
            >
              <Menu />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="mobile-drawer"
              initial={{ x: '110%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '110%', opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              aria-label="Mobile menu"
            >
              <div className="mobile-drawer__head">
                <BrandLogo />
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                >
                  <X />
                </button>
              </div>

              <div className="mobile-drawer__links">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) => `mobile-drawer__link${isActive ? ' is-active' : ''}`}
                  >
                    {link.label} <ArrowRight size={20} />
                  </NavLink>
                ))}
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                  aria-pressed={theme === 'light'}
                  style={{ width: '100%', borderRadius: 16, gap: 10 }}
                >
                  {theme === 'dark' ? <Sun /> : <Moon />}
                  <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
                </button>
                <Link to="/contact" className="pill-btn" style={{ width: '100%' }}>
                  Book Now <ArrowRight />
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
