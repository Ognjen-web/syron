import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Syron - AI Appointment Setter Training',
  description:
    'Practice real conversations with AI-powered role-play training. Improve your appointment setting skills instantly.',
  keywords: [
    'appointment setter',
    'sales training',
    'AI roleplay',
    'cold calling practice',
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  )
}
