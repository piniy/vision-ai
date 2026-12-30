import type { Metadata } from 'next'
// Drawn for low vision: I, l, 1 and O, 0 stay distinct while words are typed letter by letter.
// Bundled, so neither the build nor a demo needs a connection.
import '@fontsource-variable/atkinson-hyperlegible-next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vision AI',
  description: 'Lingkungan pengembangan lokal Vision AI',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html suppressHydrationWarning lang="id">
      <head>
        {/* Before the first paint, so a dark screen never flashes light. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{document.documentElement.dataset.theme=localStorage.getItem('vision-ai.theme')||'light'}catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
