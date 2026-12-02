import type { ReactNode } from 'react'
import { ScopedMessagesProvider } from '@/components/i18n/scoped-messages-provider'
import type { Locale } from '@/i18n/request'

export default async function ProofsLayout({ children, params }: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return <ScopedMessagesProvider locale={locale as Locale} files={['agent-economy', 'developer-tools']}>{children}</ScopedMessagesProvider>
}
