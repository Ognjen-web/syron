'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { AnimatedBackground, Container } from '@/components'
import { Button } from '@/components/ui/button'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { Sparkles, LayoutDashboard, Target, Home, LogOut } from 'lucide-react'

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/train', label: 'New Training', icon: Target },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, loading } = useUser()

  useEffect(() => {
    if (!loading && !user) {
      // Redirect to login if not authenticated
      router.push('/auth/login')
    }
  }, [user, loading, router])

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="relative min-h-screen">
        <AnimatedBackground />
        <Container className="relative z-10 flex min-h-screen items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </Container>
      </div>
    )
  }

  // Don't render content if not authenticated
  if (!user) {
    return null
  }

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
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="gap-2 rounded-xl text-muted-foreground hover:bg-white/50 hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </Container>
      </nav>

      {/* Page Content */}
      <main className="relative z-10 py-8">{children}</main>
    </div>
  )
}
