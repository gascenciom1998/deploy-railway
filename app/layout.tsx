import type { Metadata } from 'next'
import { Providers } from './providers'
import './global.css'

export const metadata: Metadata = {
  title: 'Railway Projects & Services',
  description: 'View and manage your Railway projects and services',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
