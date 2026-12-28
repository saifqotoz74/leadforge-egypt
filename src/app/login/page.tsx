'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PublicNavbar, PublicFooter } from '@/components/domain';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Banner } from '@/components/ui/Banner';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { AlertCircle, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function LoginPage() {
  const router = useRouter();
  const tAuth = useTranslations('auth');
  const tCommon = useTranslations('common');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuspended, setIsSuspended] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError(tAuth('emptyCredentials'));
      return;
    }

    setLoading(true);
    setError(null);
    setIsSuspended(false);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data.code === 'ACCOUNT_SUSPENDED') {
          setIsSuspended(true);
        }
        setError(data.error || tAuth('loginError'));
      } else {
        if (data.user?.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch {
      setError(tAuth('networkError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div data-surface="signal" data-density="comfortable" className="min-h-screen flex flex-col bg-canvas text-fg-primary">
      <PublicNavbar />

      <main className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8 overflow-hidden">
        <div aria-hidden="true" className="wash-hero pointer-events-none absolute inset-0" />
        {/* Architectural sharp glass auth card */}
        <div className="relative w-full max-w-auth glass-card rounded-lg p-5 sm:p-10">
          {/* Wordmark Block */}
          <div className="flex flex-col items-center text-center gap-2.5 mb-8">
            <BrandWordmark size="xl" href="/" />
            <h1 className="text-3xl font-light text-fg-primary mt-1">
              {tAuth('loginTitle')}
            </h1>
            <p className="type-small text-fg-secondary">
              {tAuth('welcomeBack')}{' '}
              <span className="font-medium text-fg-primary ltr-iso" dir="ltr">Leads4dev</span>
            </p>
          </div>

          {isSuspended ? (
            <div className="mb-6 p-4 rounded-md border border-warning-border bg-warning-bg text-start flex flex-col gap-3">
              <div className="flex items-center gap-2 text-warning-text font-medium">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{tCommon('accountSuspendedTitle')}</span>
              </div>
              <p className="text-body-sm text-fg-secondary leading-relaxed">
                {tCommon('accountSuspendedDesc')}
              </p>
              <a
                href={`mailto:support@leadforge.eg?subject=${encodeURIComponent('استفسار حول إيقاف الحساب: ' + email)}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface border border-line text-body-sm font-semibold text-fg-primary hover:bg-subtle transition-colors shadow-xs"
              >
                <Mail className="w-4 h-4 text-fg-brand" />
                <span>{tCommon('contactSupport')} (support@leadforge.eg)</span>
              </a>
            </div>
          ) : error ? (
            <div className="mb-6">
              <Banner variant="danger">{error}</Banner>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label={tAuth('emailLabel')}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              dir="ltr"
              className="text-start"
            />

            <Input
              label={tAuth('passwordLabel')}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="text-start"
            />

            <div className="flex justify-end -mt-1">
              <Link
                href="/forgot-password"
                className="text-caption text-brand hover:underline"
              >
                {tAuth('forgotPassword')}
              </Link>
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full"
              >
                {tAuth('submitLogin')}
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-line pt-4 text-center">
            <p className="text-body-sm text-fg-secondary">
              {tAuth('noAccount')}{' '}
              <Link
                href="/register"
                className="font-semibold text-brand hover:underline"
              >
                {tAuth('goToRegister')}
              </Link>
            </p>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
