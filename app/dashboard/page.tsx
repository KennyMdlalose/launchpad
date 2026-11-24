'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Profile = { full_name: string | null; role: string }

export default function DashboardPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('full_name, role')
        .eq('id', user.id)
        .single()
      if (error) console.error('Profile error:', error.message)
      setProfile(data)
      setLoading(false)
    }
    load()
  }, [router])

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <main className="p-6">Loading...</main>

  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-semibold">
        Welcome, {profile?.full_name ?? 'there'}
      </h1>
      <p className="mt-2 text-sm">Your role: {profile?.role}</p>

      <Link
        href="/projects"
        className="mt-6 inline-block rounded-lg bg-emerald-700 px-4 py-3 text-white"
      >
        {profile?.role === 'client' ? 'Your projects' : 'Browse projects'}
      </Link>

      {profile?.role === 'graduate' && (
        <Link href="/applications" className="mt-3 block underline">
          My applications
        </Link>
      )}

      <button onClick={logout} className="mt-4 block rounded-lg border p-3">
        Log out
      </button>
    </main>
  )
}