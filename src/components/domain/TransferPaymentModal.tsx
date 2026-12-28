'use client';

import React from 'react';
import { useLocale } from 'next-intl';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ShieldCheck, CreditCard, Info } from 'lucide-react';
import { formatEGP, fmtNumber } from '@/lib/format';

export interface TransferPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    id: string;
    slug: string;
    name: string;
    priceEgp: number;
    monthlyCredits: number;
  } | null;
  onSuccess?: () => void;
}

/**
 * Portfolio / Demo mode preview of the manual transfer payment flow.
 * Intentionally disables real payment submission and displays NO transfer phone number.
 */
export function TransferPaymentModal({
  isOpen,
  onClose,
  plan,
}: TransferPaymentModalProps) {
  const locale = useLocale();
  const isAr = locale !== 'en';

  if (!plan) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-brand-soft text-fg-brand flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <h3 className="text-h3 font-semibold text-fg-primary">
                {isAr ? 'معاينة تدفق الدفع' : 'Payment Flow Preview'}
              </h3>
              <Badge variant="hot" size="sm">
                {isAr ? 'نسخة تجريبية' : 'Demo'}
              </Badge>
            </div>
            <p className="text-caption text-fg-secondary">
              {isAr
                ? 'عرض توضيحي لآلية مراجعة التحويلات اليدوية'
                : 'Illustrative preview of the manual transfer review flow'}
            </p>
          </div>
        </div>
      }
      footer={
        <div className="flex items-center justify-end w-full">
          <Button variant="primary" size="sm" onClick={onClose}>
            {isAr ? 'إغلاق المعاينة' : 'Close preview'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-1 text-start">
        {/* Demo safeguard notice */}
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-hot-soft border border-hot-border text-body-sm text-fg-primary">
          <Info className="w-4 h-4 text-hot shrink-0 mt-1" aria-hidden="true" />
          <p className="leading-relaxed">
            {isAr
              ? 'هذا الموقع نسخة تجريبية للعرض فقط. تم إيقاف أي تحويلات مالية أو رفع إيصالات حقيقية.'
              : 'This site is a portfolio demo only. Real payments and receipt uploads are disabled.'}
          </p>
        </div>

        {/* Plan summary */}
        <div className="flex items-center justify-between p-4 rounded-xl bg-subtle border border-line">
          <div>
            <span className="text-caption text-fg-secondary block">
              {isAr ? 'الباقة المختارة (مثال توضيحي):' : 'Selected plan (illustrative):'}
            </span>
            <h4 className="text-body font-bold text-fg-primary">{plan.name}</h4>
            <span className="text-caption text-fg-muted tabular-nums">
              {isAr
                ? `${fmtNumber(plan.monthlyCredits, locale)} نقطة رصيد`
                : `${fmtNumber(plan.monthlyCredits, locale)} credits`}
            </span>
          </div>
          <div className="text-end">
            <span className="text-caption text-fg-secondary block">
              {isAr ? 'السعر التوضيحي:' : 'Illustrative price:'}
            </span>
            <div className="ltr-iso text-h3 font-bold text-fg-brand tabular-nums">
              {formatEGP(plan.priceEgp, locale)}
            </div>
          </div>
        </div>

        {/* How the real backend flow works (informational only) */}
        <div className="p-4 rounded-xl border border-line bg-surface space-y-2.5">
          <h4 className="text-label font-semibold text-fg-primary">
            {isAr ? 'كيف يعمل التدفق في الكود الفعلي:' : 'How the backend flow works:'}
          </h4>
          <ol className="space-y-2 text-body-sm text-fg-secondary list-decimal list-inside">
            <li>
              {isAr
                ? 'ينشئ المستخدم طلب تحويل يدوي بحالة قيد المراجعة.'
                : 'The developer submits a manual transfer request with pending status.'}
            </li>
            <li>
              {isAr
                ? 'يظهر الطلب للإدارة في لوحة مراجعة المدفوعات للتحقق.'
                : 'An admin verifies the transfer inside the payments review panel.'}
            </li>
            <li>
              {isAr
                ? 'بعد الاعتماد فقط تُضاف النقاط للسجل وتُحذف صورة الإيصال.'
                : 'Only upon approval are credits added to the ledger and the receipt purged.'}
            </li>
          </ol>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-subtle text-caption text-fg-secondary">
          <ShieldCheck className="w-4 h-4 text-fg-brand shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {isAr
              ? 'لا توجد بيانات بنكية معروضة ولا يُطلب منك إرسال أي مبلغ.'
              : 'No payment destination is displayed and no transfer is requested.'}
          </span>
        </div>
      </div>
    </Dialog>
  );
}
