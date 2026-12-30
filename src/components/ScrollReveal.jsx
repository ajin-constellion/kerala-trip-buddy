import { motion } from 'framer-motion'

const EASE = [0.22, 1, 0.36, 1]

export default function ScrollReveal({
  children,
  delay = 0,
  y = 36,
  x = 0,
  duration = 0.75,
  className = '',
  as = 'div',
  ...rest
}) {
  const Component = motion[as] || motion.div
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </Component>
  )
}

export function SectionBadge({ children, light = false }) {
  return (
    <span className={`badge${light ? ' badge--light' : ''}`}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
        <path d="M8 12.2l2.6 2.6L16 9.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </span>
  )
}

export { EASE }
