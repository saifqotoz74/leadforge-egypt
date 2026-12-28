'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { PublicNavbar, PublicFooter } from '@/components/domain';
import { trackFunnelEvent } from '@/lib/analytics/funnel-client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Banner } from '@/components/ui/Banner';
import {
  ALL_CITIES,
  DEVELOPER_SERVICES,
} from '@/lib/constants';
import { localizeCity, localizeService } from '@/lib/taxonomy';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function RegisterPage() {
  const router = useRouter();
  const tAuth = useTranslations('auth');
  const tGeo = useTranslations('geo');
  const tServices = useTranslations('services');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState<string[]>(['Website Development']);
  const [locations, setLocations] = useState<string[]>(['القاهرة', 'الجيزة']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    trackFunnelEvent('register_start');
  }, []);

  function toggleItem(list: string[], item: string, setter: (val: string[]) => void) {
    if (list.includes(item)) {
      if (list.length > 1) setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError(tAuth('emptyCredentials'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          companyName: companyName.trim() || undefined,
          phone: phone.trim() || undefined,
          services,
          locations,
          niches: ['Dental', 'Medical', 'Restaurant'],
          leadPreferences: ['NO_WEBSITE', 'POOR_WEBSITE'],
          minBudget: 5000,
          leadType: 'BOTH',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || tAuth('networkError'));
      } else {
        trackFunnelEvent('register_complete', { email });
        router.push('/onboarding');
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
        {/* Architectural sharp glass register card */}
        <div className="relative w-full max-w-2xl glass-card rounded-lg p-8 sm:p-10">
          {/* Wordmark Block */}
          <div className="flex flex-col items-center text-center gap-2.5 mb-8">
            <BrandWordmark size="xl" href="/" />
            <h1 className="text-3xl font-light text-fg-primary mt-1">
              {tAuth('registerTitle')}
            </h1>
            <p className="type-small text-fg-secondary max-w-md">
              {tAuth('registerSubtitleLead')}
            </p>
          </div>

          {error && (
            <div className="mb-6">
              <Banner variant="danger">{error}</Banner>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <Input
                label={tAuth('nameLabel')}
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tAuth('namePlaceholder')}
              />

              <Input
                label={`${tAuth('companyLabel')} (${tAuth('optional')})`}
                type="text"
                autoComplete="organization"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder={tAuth('companyPlaceholder')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <Input
                label={tAuth('emailLabel')}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={tAuth('emailRegisterPlaceholder')}
                dir="ltr"
                className="text-start"
              />

              <Input
                label={`${tAuth('phoneLabel')} (${tAuth('optional')})`}
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={tAuth('phonePlaceholder')}
                dir="ltr"
                className="text-start"
              />
            </div>

            <Input
              label={tAuth('passwordLabel')}
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              dir="ltr"
              className="text-start"
              helperText={tAuth('passwordHelper')}
            />

            {/* Quick Service Selection */}
            <div className="flex flex-col gap-2 pt-1">
              <label className="text-label text-fg-primary">
                {tAuth('servicesTitle')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DEVELOPER_SERVICES.slice(0, 5).map((service) => {
                  const selected = services.includes(service.value);
                  return (
                    <button
                      key={service.value}
                      type="button"
                      onClick={() => toggleItem(services, service.value, setServices)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-sm text-caption border transition-colors ${
                        selected
                          ? 'border-brand bg-brand-soft text-fg-brand font-medium'
                          : 'border-line bg-surface text-fg-secondary hover:border-line-strong'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 rtl:-scale-x-100" />}
                      <span>{localizeService(service.value, tServices as any)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Location Selection */}
            <div className="flex flex-col gap-2 pt-1">
              <label className="text-label text-fg-primary">
                {tAuth('locationsTitle')}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CITIES.slice(0, 6).map((city) => {
                  const selected = locations.includes(city);
                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => toggleItem(locations, city, setLocations)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-caption border transition-colors ${
                        selected
                          ? 'border-brand bg-brand-soft text-fg-brand font-medium'
                          : 'border-line bg-surface text-fg-secondary hover:border-line-strong'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 rtl:-scale-x-100" />}
                      <span>{localizeCity(city, tGeo as any)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full"
              >
                {tAuth('submitRegisterAndContinue')}
              </Button>
            </div>
          </form>

          <div className="mt-6 border-t border-line pt-4 text-center">
            <p className="text-body-sm text-fg-secondary">
              {tAuth('haveAccount')}{' '}
              <Link
                href="/login"
                className="font-semibold text-brand hover:underline"
              >
                {tAuth('goToLogin')}
              </Link>
            </p>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
