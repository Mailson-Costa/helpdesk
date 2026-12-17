import type { ReactNode } from 'react'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[radial-gradient(circle_at_20%_20%,#00ff88_0%,#00c853_30%,#003d1f_65%,#000000_100%)] md:justify-end md:p-3">
      <div className="mt-8 flex w-full flex-col items-center gap-6 rounded-t-[20px] bg-gray-600 px-6 py-8 md:mt-0 md:w-[680px] md:justify-center md:rounded-[20px]">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="" className="size-10" />
          <span className="text-2xl font-bold text-brand-dark">HelpDesk</span>
        </div>
        <div className="flex w-full max-w-sm flex-col gap-3">{children}</div>
      </div>
    </div>
  )
}
