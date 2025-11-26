'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { AnimatedBackground, Container } from '@/components'
import { Button } from '@/components/ui/button'
import { Sparkles, LayoutDashboard, Target, Home } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/train', label: 'New Training', icon: Target },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />

      {/* Navigation */}
      <nav className="relative z-10 border-b border-white/20 py-4 backdrop-blur-sm">
        <Container>
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-semibold">Syron</span>
            </Link>

            {/* Nav Items */}
            <div className="flex items-center gap-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        'gap-2 rounded-xl transition-all',
                        isActive
                          ? 'bg-white/70 text-foreground shadow-sm'
                          : 'text-muted-foreground hover:bg-white/50 hover:text-foreground',
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{item.label}</span>
                    </Button>
                  </Link>
                )
              })}
            </div>
          </div>
        </Container>
      </nav>

      {/* Page Content */}
      <main className="relative z-10 py-8">{children}</main>
    </div>
  )
}
