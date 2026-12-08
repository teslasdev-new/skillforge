import { useState } from 'react';
import { loginAdmin } from '../api';

function MailIcon() {
  return <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
}

function ArrowIcon() {
  return <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7" /></svg>;
}

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setLoading(true);
    try {
      const result = await loginAdmin(email, password);
      sessionStorage.setItem('skillforge-admin-token', result.token);
      window.location.href = '/admin';
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Unable to sign in.');
    } finally { setLoading(false); }
  }
  return <main className="grid min-h-screen place-items-center bg-[#f4f7fc] px-5 py-10 text-[#182338]"><div className="w-full max-w-[460px]"><a href="/" className="mx-auto flex w-fit items-center gap-2 text-lg font-semibold tracking-[-0.4px] text-[#1455c7]">Skill Forge</a><section className="mt-8 rounded-[26px] border border-[#dce5f5] bg-white p-6 shadow-[0_24px_80px_-30px_#001b66] md:p-9"><div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#edf4ff] text-[#1466ff]"><MailIcon /></div><p className="mt-7 text-xs font-semibold tracking-[1.5px] text-[#1455c7]">ADMIN ACCESS</p><h1 className="mt-3 text-3xl font-semibold tracking-[-1px]">Sign in securely.</h1><p className="mt-4 text-sm leading-6 text-[#626167]">Use the admin credentials configured on your backend.</p><form onSubmit={submit} className="mt-7 space-y-4"><label className="block text-sm font-medium">Admin email<input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@yourcompany.com" className="mt-2 min-h-12 w-full rounded-lg border border-[#dce5f5] px-4 text-sm outline-none focus:border-[#1466ff] focus:ring-2 focus:ring-[#c9dcff]" /></label><label className="block text-sm font-medium">Password<input type="password" required value={password} onChange={event => setPassword(event.target.value)} className="mt-2 min-h-12 w-full rounded-lg border border-[#dce5f5] px-4 text-sm outline-none focus:border-[#1466ff] focus:ring-2 focus:ring-[#c9dcff]" /></label>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={loading} type="submit" className="mt-1 flex min-h-13 w-full items-center justify-center gap-3 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white transition hover:bg-[#0e51cc] disabled:opacity-60">{loading ? 'Signing in…' : 'Sign in'} <ArrowIcon /></button></form><p className="mt-6 text-center text-xs leading-5 text-[#626167]">Only approved admin credentials can access the workspace.</p></section><a href="/" className="mx-auto mt-6 flex w-fit min-h-11 items-center text-sm text-[#626167]">← Back to Skill Forge</a></div></main>;
}
