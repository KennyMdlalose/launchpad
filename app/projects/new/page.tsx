'use client'

import  { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function NewProjectPage() {
    const router = useRouter()
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [track, setTrack] = useState('development')
    const [budget, setBudget] = useState('Under R5,000')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setLoading(true)
        setError('')

        const { error: insertError } = await supabase.from('projects').insert({
            title,
            description,
            track,
            budget_range: budget,
        })
        
        setLoading(false)
        if (insertError) setError(insertError.message)
            else router.push('/projects')
    }

    return (
        <main className="mx-auto max-w-md p-6">
            <h1 className="text-2x1 font-semibold">Post a project</h1>
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
                <input
                    className="rounded-lg border p-3"
                    placeholder="Project title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <textarea
                    className="min-h-32 rounded-lg border p-3"
                    placeholder="What do you need done? Describe the goal and any deadline."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />
                <select
                    className="rounded-lg border p-3"
                    value={track}
                    onChange={(e) => setTrack(e.target.value)}
                >
                    <option value="development">Development</option>
                    <option value="data">Data</option>
                    <option value="design">Design</option>
                    <option value="it_support">IT support</option>
                    <option value="testing">Testing</option>
                </select>
                <select
                    className="rounded-lg border p-3"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                >
                    <option>Under R5,000</option>
                    <option>Data</option>
                    <option>R5,000 to R15,000</option>
                    <option>R15,000 to R50,000</option>
                    <option>Over R50,000</option>
                </select>
                <button
                    className="rounded-lg bg-emerald-700 p-3 font-medium text-white disabled:opacity-60"
                    disabled={loading}
                >
                    {loading ? 'Posting...' : 'Submit for approval'}
                </button>
                </form>
                {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
                <Link href="/projects" className="mt-4 inline-block text-sm underline">
                Back to projects
                </Link>
                </main>

    )
}