import { NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Standings' },
  { to: '/calendar', label: 'Calendar' },
  { to: '/live', label: 'Live' },
  { to: '/results', label: 'Results' },
  { to: '/telemetry', label: 'Telemetry' },
  { to: '/head-to-head', label: 'H2H' },
]

export default function Navbar() {
  return (
    <nav className="bg-f1-gray border-b border-f1-light-gray sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-1">
        <NavLink to="/" className="text-f1-red font-bold text-xl mr-6 tracking-tight">
          F1 Dashboard
        </NavLink>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `px-3 py-2 rounded text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-f1-red text-white'
                  : 'text-f1-muted hover:text-white hover:bg-f1-light-gray'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
