import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Cookie } from 'lucide-react'
import { EASE } from './ScrollReveal'

const STORAGE_KEY = 'kerala-trip-buddy-cookie-settings'

export default function CookieConsent() {
  const [open, setOpen] = useState(false)
  const [prefs, setPrefs] = useState({ essential: true, analytics: true, marketing: false })

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setPrefs({ essential: true, ...JSON.parse(saved) })
    } catch (e) {
      // ignore
    }
  }, [])

  const save = (next) => {
    setPrefs(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (e) {
      // ignore
    }
    setOpen(false)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="cookie-panel"
            role="dialog"
            aria-label="Privacy settings"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div>
              <h3>Privacy Settings</h3>
              <p style={{ marginTop: 8 }}>
                Choose how Kerala Trip Buddy uses cookies to make your browsing smoother and improve your trip planning experience.
              </p>
            </div>

            <div>
              <div className="cookie-toggle">
                <span>Strictly necessary</span>
                <button type="button" className="cookie-switch is-on" disabled aria-label="Strictly necessary cookies always on">
                  <span />
                </button>
              </div>
              {[
                { key: 'analytics', label: 'Analytics cookies' },
                { key: 'marketing', label: 'Personalisation & offers' },
              ].map(({ key, label }) => (
                <div className="cookie-toggle" key={key}>
                  <span>{label}</span>
                  <button
                    type="button"
                    className={`cookie-switch${prefs[key] ? ' is-on' : ''}`}
                    onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
                    aria-pressed={Boolean(prefs[key])}
                    aria-label={label}
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>

            <div className="cookie-actions">
              <button
                type="button"
                className="pill-btn pill-btn--outline"
                onClick={() => save({ essential: true, analytics: false, marketing: false })}
              >
                Reject optional
              </button>
              <button
                type="button"
                className="pill-btn pill-btn--accent"
                onClick={() => save({ essential: true, analytics: true, marketing: true })}
              >
                Accept all
              </button>
            </div>
            <button
              type="button"
              className="back-to-top"
              style={{ justifyContent: 'center' }}
              onClick={() => save(prefs)}
            >
              Save preferences
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="cookie-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open privacy settings"
        aria-expanded={open}
        whileHover={{ scale: 1.08, rotate: -8 }}
        whileTap={{ scale: 0.95 }}
      >
        <Cookie strokeWidth={1.7} />
      </motion.button>
    </>
  )
}
