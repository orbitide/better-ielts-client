import { getMockTest, getMockTestSections } from '@/lib/data/mock-tests'
import { getCurrentUserOrNull } from '@/lib/data/users'
import { canAccess } from '@/lib/utils/plan'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { MockTestShell } from '@/components/mock-test/MockTestShell'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const test = await getMockTest(id)
    return { title: test?.title ?? 'Mock Test' }
  } catch {
    return { title: 'Mock Test' }
  }
}

export default async function MockTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  let test
  try {
    test = await getMockTest(id)
  } catch (err) {
    if ((err as Error & { status?: number }).status === 403) {
      return <LockedTest />
    }
    throw err
  }

  const sections = await getMockTestSections(id)
  if (!test || sections.items.length === 0) notFound()

  const user = await getCurrentUserOrNull()
  if (!canAccess(user?.plan ?? 'free', test.accessTier)) {
    return <LockedTest requiredTier={test.accessTier} />
  }

  return <MockTestShell test={test} sections={sections.items} />
}

function LockedTest({ requiredTier }: { requiredTier?: string }) {
  const tierLabel = requiredTier ? requiredTier.charAt(0).toUpperCase() + requiredTier.slice(1) : 'a higher'
  return (
    <div className="container mx-auto px-4 py-24 max-w-xl text-center flex flex-col items-center gap-4 min-h-[60vh] justify-center">
      <div className="rounded-full bg-muted p-4">
        <Lock className="h-8 w-8 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-bold">This test is locked</h1>
      <p className="text-muted-foreground">
        This mock test requires the {tierLabel} plan. Upgrade your subscription to unlock it.
      </p>
      <Link href="/pricing" className={buttonVariants({ className: 'gap-2' })}>
        <Lock className="h-4 w-4" />
        View plans
      </Link>
    </div>
  )
}
