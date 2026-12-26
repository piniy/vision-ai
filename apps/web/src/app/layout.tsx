import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vision AI',
  description: 'Lingkungan pengembangan lokal Vision AI',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
