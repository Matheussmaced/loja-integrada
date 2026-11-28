import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import './globals.css'

export const metadata: Metadata = {
  title: 'IntegraCert',
  description: 'Plataforma SaaS multicanal para gestão de e-commerce',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Red+Hat+Display:wght@500;600;700&family=Spline+Sans+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body">
        <div className="min-h-screen flex">
          <div className="hidden md:flex">
            <Suspense fallback={null}>
              <Sidebar />
            </Suspense>
          </div>
          <div className="flex-1 min-w-0 flex flex-col">
            <Topbar />
            <main className="flex-1 p-6 flex flex-col gap-6 max-w-[1440px] w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      </body>
    </html>
  )
}
