import { Suspense } from 'react'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import { ReportingForm } from '../components/ReportingForm'

function ReportPageContent() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="page-shell py-12">
        <ReportingForm />
      </main>
      <SiteFooter />
    </div>
  )
}

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas text-forest">Loading...</div>}>
      <ReportPageContent />
    </Suspense>
  )
}