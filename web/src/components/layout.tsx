import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, ClipboardList, DollarSign, LogOut, Menu, Plus, UserRound, Users, Wrench, X, CircleUser } from 'lucide-react'
import { useAuth } from '../contexts/auth'
import { roleLabel } from '../lib/format'
import { Avatar } from './ui'
import { ProfileModal } from './profile-modal'

const menus = {
  ADMIN: [
    { to: '/', label: 'Chamados', icon: ClipboardList },
    { to: '/tecnicos', label: 'Técnicos', icon: Users },
    { to: '/clientes', label: 'Clientes', icon: UserRound },
   { to: '/servicos', label: 'Serviços', icon: Wrench },
{ to: '/funcionarios', label: 'Funcionários', icon: BriefcaseBusiness },
    { to: '/financeiro', label: 'Financeiro', icon: DollarSign },
  ],
  TECHNICIAN: [{ to: '/', label: 'Meus chamados', icon: ClipboardList }],
  CLIENT: [
    { to: '/', label: 'Meus chamados', icon: ClipboardList },
    { to: '/novo-chamado', label: 'Criar chamado', icon: Plus },
  ],
}

export function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  if (!user) return null
  const items = menus[user.role]

  function handleSignOut() {
    signOut()
    navigate('/login')
  }

  const nav = (
    <nav className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-[5px] px-4 py-3 text-sm transition ${
              isActive ? 'bg-gradient-to-r from-[#00c853] via-[#007a33] to-black text-white shadow-md shadow-green-600/40' : 'text-gray-400 hover:bg-gray-200 hover:text-gray-500'
            }`
          }
        >
          <Icon size={20} /> {label}
        </NavLink>
      ))}
    </nav>
  )

  const brand = (
    <div className="flex items-center gap-3">
      <img src="/logo.svg" alt="" className="size-10" />
      <div>
        <p className="text-xl font-bold leading-tight text-gray-600">HelpDesk</p>
        <p className="text-[10px] font-bold uppercase tracking-wide text-brand-light/70">{roleLabel[user.role]}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen md:flex">
      {/* Barra superior (mobile) */}
      <header className="flex items-center justify-between px-6 py-5 md:hidden">
        <div className="flex items-center gap-4">
          <button onClick={() => setMenuOpen((v) => !v)} className="flex size-10 items-center justify-center rounded-[5px] bg-gray-200 text-gray-600" aria-label="Menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          {brand}
        </div>
        <button onClick={() => setUserMenu((v) => !v)} aria-label="Conta">
          <Avatar name={user.name} avatar={user.avatar} />
        </button>
      </header>
      {menuOpen && <div className="mx-6 mb-4 rounded-[10px] bg-gray-200 p-4 md:hidden">{nav}</div>}

      {/* Barra lateral (desktop) */}
      <aside className="hidden w-[200px] shrink-0 flex-col justify-between md:flex">
        <div>
          <div className="border-b border-gray-200 px-5 py-6">{brand}</div>
          <div className="p-4">{nav}</div>
        </div>
        <button onClick={() => setUserMenu((v) => !v)} className="flex cursor-pointer items-center gap-3 border-t border-gray-200 px-4 py-5 text-left">
          <Avatar name={user.name} avatar={user.avatar} />
          <div className="min-w-0">
            <p className="truncate text-sm text-gray-600">{user.name}</p>
            <p className="truncate text-xs text-gray-400">{user.email}</p>
          </div>
        </button>
      </aside>

      {userMenu && (
        <div className="fixed right-6 top-20 z-40 w-56 rounded-[10px] bg-gray-100 p-4 shadow-xl md:bottom-20 md:left-4 md:right-auto md:top-auto">
          <p className="mb-3 text-[10px] font-bold uppercase text-gray-400">Opções</p>
          <button
            onClick={() => { setProfileOpen(true); setUserMenu(false) }}
            className="flex w-full cursor-pointer items-center gap-2 py-2 text-sm text-gray-500 hover:text-white"
          >
            <CircleUser size={18} /> Perfil
          </button>
          <button onClick={handleSignOut} className="flex w-full cursor-pointer items-center gap-2 py-2 text-sm text-open">
            <LogOut size={18} /> Sair
          </button>
        </div>
      )}

      <main className="min-h-[calc(100vh-80px)] flex-1 rounded-t-[20px] bg-gray-600 px-6 py-7 md:mt-3 md:min-h-[calc(100vh-12px)] md:rounded-tr-none md:rounded-tl-[20px] md:px-12 md:py-12">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      {profileOpen && <ProfileModal onClose={() => setProfileOpen(false)} />}
    </div>
  )
}
