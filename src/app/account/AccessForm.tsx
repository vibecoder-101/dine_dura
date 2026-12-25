'use client';
import { useState } from 'react';
import { ArrowRight, Eye, EyeOff, LogOut } from 'lucide-react';
import Link from 'next/link';

export function SignOut() {
  const [error, setError] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-outline"
      onClick={async () => {
        try {
          const res = await fetch('/api/customer/session', {
            method: 'DELETE',
          });
          if (res.ok) {
            window.location.replace('/account');
            return;
          }
        } catch {}
        setError(true);
      }}
    >
      <LogOut size={16} />
      {error ? 'Retry sign out' : 'Sign out'}
    </button>
  );
}
export function AccessForm({ checkout }: { checkout: boolean }) {
  const [register, toggle] = useState(false);
  const [error, notify] = useState('');
  const [show, reveal] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <div className="accountAccess">
      <small>Dine Dura · My account</small>
      <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
      <p>
        {register
          ? 'Save your contact details and track future orders.'
          : 'Sign in to see your orders and delivery updates.'}
      </p>
      <form
        key={String(register)}
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          setBusy(true);
          notify('');
          const values = Object.fromEntries(new FormData(e.currentTarget));
          try {
            const response = await fetch('/api/customer/session', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...values,
                action: register ? 'register' : 'login',
              }),
            });
            if (response.ok) {
              window.location.replace(checkout ? '/checkout' : '/account');
              return;
            }
            const result = await response.json();
            notify(result.error || 'Please try again.');
          } catch {
            notify('Unable to connect. Please try again.');
          }
          setBusy(false);
        }}
      >
        {register && (
          <label>
            Full name
            <input
              required
              autoComplete="name"
              minLength={2}
              maxLength={100}
              name="name"
            />
          </label>
        )}
        <label>
          Email address
          <input
            required
            type="email"
            name="email"
            autoComplete="email"
            maxLength={254}
          />
        </label>
        <label>
          Password
          <span>
            <input
              name="password"
              type={show ? 'text' : 'password'}
              required
              minLength={12}
              maxLength={128}
              autoComplete={register ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => reveal(!show)}
            >
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </span>
        </label>
        {register && <p>Use at least 12 characters.</p>}
        {error && <p role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}{' '}
          <ArrowRight size={17} />
        </button>
      </form>
      <p>
        {register ? 'Already have an account?' : 'New to Dine Dura?'}{' '}
        <button
          disabled={busy}
          onClick={() => {
            toggle(!register);
            notify('');
            reveal(false);
          }}
        >
          {register ? 'Sign in' : 'Create an account'}
        </button>
      </p>
      {checkout && <Link href="/checkout">Continue as a guest</Link>}
    </div>
  );
}
