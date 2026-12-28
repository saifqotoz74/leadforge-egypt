'use client';

import React, { useEffect } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global application error:', error);
  }, [error]);

  return (
    <html lang="ar" dir="rtl" data-theme="dark">
      <body className="min-h-screen bg-canvas flex items-center justify-center p-4 font-sans antialiased text-fg-primary">
        <div className="w-full max-w-md rounded-lg border border-line bg-surface p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-danger-bg text-danger-icon border border-danger-border">
            <AlertCircle className="h-6 w-6" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-light text-fg-primary">
              حدث خطأ غير متوقع في النظام
            </h2>
            <p className="type-small text-fg-secondary">
              نعتذر، واجهت المنصة خطأ تقنياً غير متوقع. يرجى إعادة المحاولة.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-brand text-fg-on-brand font-medium type-small hover:bg-brand-hover transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>إعادة المحاولة</span>
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
