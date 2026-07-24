import { Suspense } from 'react'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import { EducationalContent } from '../components/EducationalContent'

function LearnPageContent() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="page-shell py-12">
        <EducationalContent />
      </main>
      <SiteFooter />
    </div>
  )
}

export default function LearnPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas text-forest">Loading...</div>}>
      <LearnPageContent />
    </Suspense>
  )
}