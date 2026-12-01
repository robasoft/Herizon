import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import logo from '../logo.png'

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Events' },
  { to: '/articles', label: 'Articles' },
  { to: '/mentorship', label: 'Mentorship' },
]

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  return (
    <>
      <header className={`site-header${menuOpen ? ' is-menu-open' : ''}`}>
        <div className="container header-bar">
          <Link to="/" className="brand" aria-label="Herizon home" onClick={closeMenu}>
            <span className="brand-mark">
              <img src={logo} alt="" />
            </span>
            <span className="brand-name">
              <span className="brand-h">H</span>erizon
            </span>
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="nav-toggle-bar" />
            <span className="nav-toggle-bar" />
            <span className="nav-toggle-bar" />
          </button>
          <nav id="main-nav" className="nav" aria-label="Main">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="site-footer" />
    </>
  )
}
