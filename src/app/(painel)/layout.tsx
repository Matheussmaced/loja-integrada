import { Suspense } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="min-h-screen flex">
        <div className="hidden md:flex">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
        </div>
        <div className="flex-1 min-w-0 flex flex-col">
          <Topbar />
          <main className="flex-1 p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">{children}</main>
        </div>
      </div>
      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </>
  )
}
