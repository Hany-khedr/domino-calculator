import { useEffect, useRef } from 'react'

export default function AuthorProfile({ open, onClose }) {
  const closeButtonRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined

    closeButtonRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="author-profile-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="author-profile" role="dialog" aria-modal="true" aria-labelledby="author-profile-title">
        <button ref={closeButtonRef} className="author-profile-close" type="button" onClick={onClose} aria-label="Close author profile">×</button>
        <div className="author-avatar" aria-hidden="true">HK</div>
        <p className="eyebrow">About the author</p>
        <h2 id="author-profile-title">Hany Khedr</h2>
        <p className="author-title">Software QA Engineer</p>
        <p className="author-role">Creator & Developer of Domino Score Calculator</p>
        <p className="author-bio">Passionate about software quality, problem-solving, and building practical solutions that simplify everyday experiences.</p>
      </section>
    </div>
  )
}
