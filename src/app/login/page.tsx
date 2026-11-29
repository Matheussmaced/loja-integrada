'use client'

import { useState } from 'react'
import { api } from '@/lib/api'
import { Button, Field, inputCls, useAction } from '@/components/ui/kit'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'SELLER' })
  const { run, busy, err } = useAction()
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const ok = await run(() =>
      mode === 'login'
        ? api.post('/auth/login', { email: form.email, password: form.password })
        : api.post('/auth/register', form),
    )
    if (ok) {
      const next = new URLSearchParams(window.location.search).get('next')
      window.location.href = next?.startsWith('/') ? next : '/'
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-light-surface">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="flex items-center gap-2.5 justify-center">
          <div className="w-9 h-9 rounded-lg bg-light-primary flex items-center justify-center text-light-on-primary">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">deployed_code</span>
          </div>
          <span className="font-headline text-headline-md text-light-on-surface">IntegraCert</span>
        </div>

        <form
          onSubmit={submit}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 shadow-[0_1px_3px_rgba(0,78,52,0.06)] flex flex-col gap-4"
        >
          <h1 className="font-headline text-headline-md text-light-on-surface">{mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
          {mode === 'register' && (
            <>
              <Field label="Nome" error={err('name')}>
                <input className={inputCls} value={form.name} onChange={set('name')} required autoComplete="name" />
              </Field>
              <Field label="Tipo de conta" hint="Vendedor vende na loja e marketplaces; distribuidor fornece produtos para dropshipping.">
                <select className={inputCls} value={form.role} onChange={set('role')}>
                  <option value="SELLER">Vendedor</option>
                  <option value="DISTRIBUTOR">Distribuidor (dropshipping)</option>
                </select>
              </Field>
            </>
          )}
          <Field label="E-mail" error={err('email')}>
            <input type="email" className={inputCls} value={form.email} onChange={set('email')} required autoComplete="email" />
          </Field>
          <Field label="Senha" error={err('password')} hint={mode === 'register' ? 'Mínimo de 8 caracteres.' : undefined}>
            <input
              type="password"
              className={inputCls}
              value={form.password}
              onChange={set('password')}
              required
              minLength={mode === 'register' ? 8 : undefined}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </Field>
          <Button type="submit" loading={busy} className="w-full">
            {mode === 'login' ? 'Entrar' : 'Criar conta'}
          </Button>
        </form>

        <p className="text-center font-body text-body-md text-light-on-surface-variant">
          {mode === 'login' ? 'Ainda não tem conta?' : 'Já tem conta?'}{' '}
          <button type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-light-primary font-label hover:underline">
            {mode === 'login' ? 'Criar conta' : 'Entrar'}
          </button>
        </p>
      </div>
    </main>
  )
}
