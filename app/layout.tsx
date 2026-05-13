import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'LectureCraft — AI-Powered Lesson Planning',
  description: 'Generate complete, curriculum-aligned lesson plans with learning objectives, structured activities, differentiation strategies, and assessments — in under a minute.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
