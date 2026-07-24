import { Suspense } from 'react'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import { DataDashboard } from '../components/DataDashboard'

function ExplorePageContent() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteHeader />
      <main className="page-shell py-12">
        <DataDashboard />
      </main>
      <SiteFooter />
    </div>
  )
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-canvas text-forest">Loading...</div>}>
      <ExplorePageContent />
    </Suspense>
  )
}