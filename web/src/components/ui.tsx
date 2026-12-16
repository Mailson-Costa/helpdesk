import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { X } from 'lucide-react'
import { avatarUrl } from '../lib/api'
import { initials } from '../lib/format'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

const variants: Record<Variant, string> = {
  primary: 'bg-gradient-to-r from-[#00c853] via-[#007a33] to-black text-white shadow-md shadow-green-600/40 hover:from-[#00e676] hover:via-[#00a651] hover:to-[#052e16] hover:shadow-lg hover:shadow-green-500/50 hover:-translate-y-0.5 active:translate-y-0',
  secondary: 'bg-gray-500 text-gray-200 hover:bg-gray-400/40',
  danger: 'bg-open-light text-open hover:bg-open/20',
  ghost: 'text-gray-300 hover:bg-gray-500',
}

export function Button({
  variant = 'primary', size = 'md', className = '', ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: 'sm' | 'md' }) {
  const sizes = size === 'sm' ? 'h-7 px-2 text-xs gap-1' : 'h-10 px-4 text-sm gap-2'
  return (
    <button
      className={`inline-flex items-center justify-center rounded-[5px] font-bold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${sizes} ${variants[variant]} ${className}`}
      {...props}
    />
  )
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 group">
      <span className="text-[10px] font-bold uppercase text-gray-300 group-focus-within:text-brand">{label}</span>
      {children}
      {error && <span className="text-xs text-open">{error}</span>}
    </label>
  )
}

const inputClass =
  'w-full border-b border-gray-500 bg-transparent py-2 text-sm text-gray-200 outline-none placeholder:text-gray-400 focus:border-brand'

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={inputClass} {...props} />
}
export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${inputClass} resize-none`} rows={4} {...props} />
}
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={inputClass} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-[10px] border border-gray-500 bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-600/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-600/10 ${className}`}>{children}</div>
}

export function Avatar({ name, avatar, size = 'md' }: { name: string; avatar?: string | null; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'size-5 text-[8px]', md: 'size-8 text-xs', lg: 'size-12 text-base' }[size]
  const url = avatarUrl(avatar)
  if (url) return <img src={url} alt={name} className={`${sizes} shrink-0 rounded-full object-cover`} />
  return (
    <span className={`${sizes} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#00e676] to-black font-bold text-white`}>
      {initials(name)}
    </span>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full overflow-y-auto rounded-t-[10px] bg-white sm:max-w-md sm:rounded-[10px]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-gray-500 px-7 py-5">
          <h2 className="font-bold">{title}</h2>
          <button onClick={onClose} className="cursor-pointer text-gray-300 hover:text-gray-200" aria-label="Fechar">
            <X size={18} />
          </button>
        </header>
        <div className="px-7 py-6">{children}</div>
      </div>
    </div>
  )
}

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-xl font-bold text-brand-dark md:text-2xl">{children}</h1>
      {action}
    </div>
  )
}

export function ErrorText({ children }: { children?: string }) {
  if (!children) return null
  return <p className="rounded-[5px] bg-open-light px-3 py-2 text-xs text-open">{children}</p>
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[10px] border border-dashed border-gray-500 p-8 text-center text-sm text-gray-400">{children}</p>
}
