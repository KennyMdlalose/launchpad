'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'

export default function SignUpPage() {
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [role, setRole] = useState<'graduate' | 'client'>('graduate')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: FormEvent) {
        e.preventDefault()
        setLoading(true)
        setMessage

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName, role}},
        })

        setLoading(false)
        setMessage(
            error
            ? error.message
            : 'Account created. Check your email to confirm, then log in.'
        )
        
    }

    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 p-6">
            <h1 className="text-2x1 font-semibold">Create your account</h1>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input
                    className="rounded-lg border p-3"
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    />
                <input
                    className="rounded-lg border p-3"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    />
                <input
                    className="rounded-lg border p-3"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                    />
                    <select 
                        className="rounded-lg border p-3"
                        value={role}
                        onChange={(e) => setRole(e.target.value as 'graduate' | 'client')}
                        >
                            <option value="graduate">I'm a graduate</option>
                            <option value="client">I'm a business or organisation</option>
                    </select>
                    <button
                        className="rounded-lg bg-emerald-700 p-3 font-medium text-white disabled:opacity-60"
                        disabled={loading}
                    >
                        {loading ? 'Creating...' : 'Sign up'}
                    </button>
                    </form>
                    {message && <p className="text-sm">{message}</p>}
                    <p className="text-sm">
                        Already have an account?{' '}
                        <Link href="login" className="underline">
                        Log in
                        </Link>
                        </p>
                        </main>
                    

    )
}