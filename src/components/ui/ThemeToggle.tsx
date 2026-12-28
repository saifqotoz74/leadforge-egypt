'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';

export type ThemeMode = 'dark' | 'light';

export interface ThemeToggleProps {
  className?: string;
  size?: 'sm' | 'md';
}

export function ThemeToggle({ className = '', size = 'sm' }: ThemeToggleProps) {
  const tCommon = useTranslations('common');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'light' || current === 'dark') {
      setTheme(current);
    } else {
      setTheme('dark');
    }
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('lf_theme', next);
    } catch {
      // ignore storage errors
    }
  };

  const isSmall = size === 'sm';
  const label = theme === 'dark' ? tCommon('switchToLight') : tCommon('switchToDark');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center rounded-md border border-line bg-subtle text-fg-secondary hover:text-fg-primary hover:border-line-strong transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        isSmall ? 'h-9 w-9' : 'h-10 w-10'
      } ${className}`}
    >
      {mounted && theme === 'light' ? (
        <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
}
