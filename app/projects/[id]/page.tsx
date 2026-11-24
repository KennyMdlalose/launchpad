'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Project = {
  id: string
  title: string
  description: string
  track: string
  budget_range: string | null
  status: string
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [role, setRole] = useState('')
  const [alreadyApplied, setAlreadyApplied] = useState(false)
  const [message, setMessage] = useState('')
  const [feedback, setFeedback] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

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

      const { data: proj } = await supabase
        .from('projects')
        .select('id, title, description, track, budget_range, status')
        .eq('id', id)
        .maybeSingle()
      setProject(proj)

      const { data: existing } = await supabase
        .from('applications')
        .select('id')
        .eq('project_id', id)
        .eq('graduate_id', user.id)
        .maybeSingle()
      setAlreadyApplied(Boolean(existing))

      setLoading(false)
    }
    load()
  }, [id, router])

  async function handleApply(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setFeedback('')

    const { error } = await supabase
      .from('applications')
      .insert({ project_id: id, message })

    setSubmitting(false)
    if (error) {
      setFeedback(
        error.code === '23505'
          ? 'You have already applied to this project.'
          : error.message
      )
    } else {
      setAlreadyApplied(true)
    }
  }

  if (loading) return <main className="p-6">Loading...</main>

  if (!project) {
    return (
      <main className="mx-auto max-w-md p-6">
        <p>Project not found or not available.</p>
        <Link href="/projects" className="mt-4 inline-block text-sm underline">
          Back to projects
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-2xl font-semibold">{project.title}</h1>
      <p className="mt-1 text-xs text-gray-600">
        {project.track.replace('_', ' ')} · {project.budget_range}
      </p>
      <p className="mt-4 text-sm">{project.description}</p>

      {role === 'graduate' && project.status === 'open' && (
        <div className="mt-6">
          {alreadyApplied ? (
            <p className="rounded-lg bg-emerald-50 p-3 text-sm">
              You have applied to this project.
            </p>
          ) : (
            <form onSubmit={handleApply} className="flex flex-col gap-3">
              <textarea
                className="min-h-32 rounded-lg border p-3"
                placeholder="Why are you a good fit? Mention relevant skills or projects."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
              <button
                className="rounded-lg bg-emerald-700 p-3 font-medium text-white disabled:opacity-60"
                disabled={submitting}
              >
                {submitting ? 'Sending...' : 'Apply'}
              </button>
            </form>
          )}
        </div>
      )}

      {feedback && <p className="mt-3 text-sm text-red-700">{feedback}</p>}

      <Link href="/projects" className="mt-6 inline-block text-sm underline">
        Back to projects
      </Link>
    </main>
  )
}