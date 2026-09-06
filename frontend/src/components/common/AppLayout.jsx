import React, { useState } from 'react'
import AppSidebar from './AppSidebar'
import AppHeader from './AppHeader'

export default function AppLayout({ children, title, subtitle }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-dark-950 text-white flex flex-col lg:flex-row antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
      {/* Dynamic Unified Sidebar */}
      <AppSidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area with Header */}
      <div className="flex-1 flex flex-col lg:pl-72 min-w-0 transition-all duration-300">
        <AppHeader
          onOpenMobileMenu={() => setIsMobileOpen(true)}
          title={title}
          subtitle={subtitle}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
