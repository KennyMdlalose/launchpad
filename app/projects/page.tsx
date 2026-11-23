'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Project = {
    id: string
    title: string 
    description: string
    track: string
    budget_range: string | null
    status: string
}

export default function ProjectsPage() {
    const router = useRouter()
    const [projects, setProjects] = useState<Project[]>([])
    const [role, setRole] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser() 
            if (!user) {
                router.push('/login')
                return
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single()
                setRole(profile?.role ?? '')

            const { data, error } = await supabase
            .from('projects')
            .select('id, title, description, track, budget_range, status')
            .order('created_at', { ascending: false })
            if (error) console.error('Projects error:', error.message)
                setProjects(data ?? [])
            setLoading(false)
        }
        load()
    }, [router])

    if (loading) return <main className="p-6">Loading...</main>

    return (
        <main className="mx-auto mac-w-md p-6">
            <h1 className="text-2x1 font-semibold">
                {role === 'client' ? 'Your projects' : 'Open projects'}
            </h1>

            {role === 'client'  && (
                <Link
                    href="/projects/new"
                    className="mt-4 inline-block rounded-lg bg-emerald-700 px-4 py-3 text-white"
                >
                    Post a project
                </Link>
            )}

            <div className="mt-4 flex flex-col gap-3">
                {projects.length === 0 && (
                    <p className="text-sm">Nothing here yet.</p>
                )}
                {projects.map((p) => (
                    <div key={p.id} className="rounded-x1 border p-4">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="font-medium">{p.title}</h2>
                        <span className="rounded-full bg-gray-100 px-2 py-1 text-xs">
                            {p.status.replace('_', ' ')}
                        </span>
                        </div>
                        <p className="mt-1 text-sm text-gray-700">{p.description}</p>
                        <p className="mt-2 text-xs text-gray-600">
                            {p.track.replace('_', ' ')} · {p.budget_range}
                        </p>
                        </div>
                ))}
                </div>

                <Link href="dashboard" className="mt-6 inline-block text-sm underline">
                Back to dashboard
                </Link>
            </main>
    )
}