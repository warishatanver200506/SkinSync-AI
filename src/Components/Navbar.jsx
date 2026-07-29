import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Navigation links shown on the right side of the navbar
const NAV_LINKS = [
  { to: '/routine', label: 'My Routine' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/charts',  label: 'Charts' },
];

export default function Navbar() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Returns true if the current URL matches this path
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Left: Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-pink-500 font-bold text-xl"
        >
          <img src="/logo.png" alt="SkinSync AI" className="h-10 w-auto object-contain" />
        </Link>

        {/* Right: Desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`font-medium pb-1 transition-colors ${
                isActive(link.to)
                  ? 'text-pink-500 border-b-2 border-pink-500'
                  : 'text-gray-500 hover:text-pink-400'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Mobile: Hamburger button */}
        <button
          className="md:hidden text-gray-600 text-2xl"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 flex flex-col gap-4">
          {NAV_LINKS.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={`font-medium py-1 ${
                isActive(link.to) ? 'text-pink-500' : 'text-gray-600'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
