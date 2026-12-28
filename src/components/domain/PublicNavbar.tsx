'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { BrandWordmark } from '@/components/ui/BrandWordmark';
import { useTranslations } from 'next-intl';

export function PublicNavbar() {
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/', label: tNav('home'), active: pathname === '/' },
    { href: '/pricing', label: tNav('pricingShort'), active: pathname.startsWith('/pricing') },
    { href: '/leads', label: tNav('leadsShort'), active: pathname.startsWith('/leads') },
  ];

  return (
    <header
      data-surface="signal"
      className="sticky top-0 z-40 glass-nav"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-3 sm:px-6 lg:px-8 h-16 gap-2 sm:gap-4">
        {/* Wordmark + Clear Demo Label */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <BrandWordmark size="md" href="/" />
          <Badge variant="outline" size="sm" className="hidden sm:inline-flex text-fg-secondary border-line-strong">
            {tCommon('demoBadge')}
          </Badge>
        </div>

        {/* Desktop navigation — minimal pure typographic links */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label={tCommon('menu')}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              className={`text-body-sm font-light transition-colors whitespace-nowrap ${
                item.active
                  ? 'text-fg-primary'
                  : 'text-fg-secondary hover:text-fg-primary'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <LanguageSwitcher size="sm" />
          <Link href="/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm" className="text-fg-secondary hover:text-fg-primary">
              {tNav('login')}
            </Button>
          </Link>
          <Link href="/register" className="hidden sm:inline-flex">
            <Button variant="primary" size="sm">
              {tNav('register')}
            </Button>
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? tNav('closeMenu') : tNav('openMenu')}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface text-fg-primary hover:border-line-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-line bg-surface px-4 py-4 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <Badge variant="outline" size="sm" className="text-fg-secondary border-line-strong">
              {tCommon('demoBadge')}
            </Badge>
            <span className="text-caption text-fg-muted">{tCommon('menu')}</span>
          </div>
          <nav className="flex flex-col gap-1" aria-label={tCommon('menu')}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={item.active ? 'page' : undefined}
                className={`px-3 py-2.5 rounded-sm text-body-sm transition-colors ${
                  item.active
                    ? 'bg-subtle text-fg-primary font-medium border-s-2 border-brand'
                    : 'text-fg-secondary hover:text-fg-primary hover:bg-subtle'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-line flex flex-col gap-2">
            <Link href="/login" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" size="md" fullWidth>
                {tNav('login')}
              </Button>
            </Link>
            <Link href="/register" onClick={() => setMobileOpen(false)}>
              <Button variant="primary" size="md" fullWidth>
                {tNav('register')}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');

  return (
    <footer
      data-surface="signal"
      className="border-t border-line bg-surface py-12 mt-auto"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2.5">
            <BrandWordmark size="md" href="/" />
            <Badge variant="outline" size="sm">
              {tCommon('demoBadge')}
            </Badge>
          </div>
          <p className="text-caption text-fg-secondary text-center md:text-start">
            {tCommon('demoBanner')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-body-sm text-fg-secondary">
          <Link href="/pricing" className="hover:text-fg-brand transition-colors">
            {tNav('pricing')}
          </Link>
          <Link href="/leads" className="hover:text-fg-brand transition-colors">
            {tNav('exploreLeads')}
          </Link>
          <Link href="/blog" className="hover:text-fg-brand transition-colors">
            {tNav('blog')}
          </Link>
          <Link href="/privacy" className="hover:text-fg-brand transition-colors">
            {tNav('privacy')}
          </Link>
          <Link href="/terms" className="hover:text-fg-brand transition-colors">
            {tNav('terms')}
          </Link>
          <Link href="/login" className="hover:text-fg-brand transition-colors">
            {tNav('login')}
          </Link>
        </div>

        <div className="text-caption text-fg-muted text-center md:text-end">
          <span dir="ltr" className="ltr-iso inline-block">
            © {new Date().getFullYear()} Leads4dev.
          </span>
        </div>
      </div>
    </footer>
  );
}
