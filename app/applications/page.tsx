'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Application = {
  id: string
  status: string
  message: string
  projects: { title: string } | null
}

export default function ApplicationsPage() {
  const router = useRouter()
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data, error } = await supabase
        .from('applications')
        .select('id, status, message, projects(title)')
        .eq('graduate_id', user.id)
        .order('created_at', { ascending: false })
      if (error) console.error('Applications error:', error.message)
      setApps((data as unknown as Application[]) ?? [])
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) return <main className="p-6">Loading...</main>

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-semibold">My applications</h1>
      <div className="mt-4 flex flex-col gap-3">
        {apps.length === 0 && <p className="text-sm">No applications yet.</p>}
        {apps.map((a) => (
          <div key={a.id} className="rounded-xl border p-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-medium">{a.projects?.title ?? 'Project'}</h2>
              <span className="rounded-full bg-gray-100 px-2 py-1 text-xs">
                {a.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-700">{a.message}</p>
          </div>
        ))}
      </div>
      <Link href="/dashboard" className="mt-6 inline-block text-sm underline">
        Back to dashboard
      </Link>
    </main>
  )
}