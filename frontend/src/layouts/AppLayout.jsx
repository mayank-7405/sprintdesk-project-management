import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../context/AuthContext'

const LINKS = [
  ['/', 'Dashboard'],
  ['/projects', 'Projects'],
  ['/tasks', 'Tasks'],
  ['/board', 'Kanban board'],
  ['/bugs', 'Bugs'],
  ['/team', 'Team'],
  ['/profile', 'Profile'],
]

/** Sidebar on large screens, slide-down menu on small ones. */
export default function AppLayout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-lg font-bold text-brand-700">SprintDesk</span>
          <button type="button" className="btn-secondary lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>
            Menu
          </button>
        </div>
        <div className={`${open ? 'block' : 'hidden'} px-3 pb-4 lg:flex lg:flex-1 lg:flex-col`}>
          <nav className="space-y-1">
            {LINKS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 border-t border-slate-200 px-2 pt-4 lg:mt-auto">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
            <button type="button" onClick={logout} className="btn-secondary mt-3 w-full">
              Log out
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
