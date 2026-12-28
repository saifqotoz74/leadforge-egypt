'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AppShell } from '@/components/domain/AppShell';
import { PageHeader } from '@/components/domain/PageHeader';
import { ScorePair } from '@/components/domain/ScorePair';
import { ScoreBreakdown, ScoreRuleItem } from '@/components/domain/ScoreBreakdown';
import { OwnershipTag } from '@/components/domain/OwnershipTag';
import { PurchaseConfirm } from '@/components/domain/PurchaseConfirm';
import { DealTimeline } from '@/components/domain/DealTimeline';
import { LeadTemperature } from '@/components/domain/OpportunityBadge';
import { QualityState } from '@/components/domain/QualityIndicator';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { LockedField } from '@/components/ui/LockedField';
import { Banner } from '@/components/ui/Banner';
import { Skeleton } from '@/components/ui/Skeleton';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { EmptyState } from '@/components/ui/EmptyState';
import { Dialog } from '@/components/ui/Dialog';
import { PIPELINE_STATUS_LABELS } from '@/lib/constants';
import { localizeCity, localizeCategory } from '@/lib/taxonomy';
import { fmtNumber } from '@/lib/format';
import {
  CheckCircle2,
  Copy,
  ThumbsUp,
  ThumbsDown,
  ArrowRight,
  MessageCircle,
  MapPin,
  Navigation,
  ExternalLink,
  FileText,
  Printer,
} from 'lucide-react';
import { trackFunnelEvent } from '@/lib/analytics/funnel-client';
import { WhatsAppOutreachModal } from '@/components/domain/WhatsAppOutreachModal';

interface LeadDetailData {
  id: string;
  businessName: string;
  category: string;
  governorate: string;
  city: string;
  area?: string | null;
  address?: string | null;
  phone?: string | null;
  hasPhone: boolean;
  email?: string | null;
  hasEmail: boolean;
  website?: string | null;
  websiteStatus: string;
  facebook?: string | null;
  hasFacebook: boolean;
  instagram?: string | null;
  hasInstagram: boolean;
  rating?: number | null;
  reviewCount: number;
  branchCount: number;
  estimatedBudget: number;
  score: number;
  temperature: string;
  classification?: string;
  scoringVersion?: string;
  scoreExplanation?: {
    summary?: string;
    reasons?: Array<string | { ruleKey?: string; label?: string; points?: number; reason?: string }>;
    version?: string;
    rawScore?: number;
    normalizedScore?: number;
  } | null;
  qualityScore?: number;
  qualityStatus?: string;
  completenessScore?: number;
  freshnessStatus?: string;
  verificationStatus?: string;
  isVerified?: boolean;
  saleabilityStatus?: string;
  businessStatus?: string;
  status?: string;
  qualificationReasons: string[];
  qualificationRules: {
    ruleId: string;
    code: string;
    name: string;
    nameEn: string;
    weight: number;
  }[];
  websiteAnalysis?: {
    url: string | null;
    domain: string | null;
    domainStatus?: string;
    reachable: boolean;
    httpStatus: number | null;
    isHttps: boolean;
    sslValid: boolean;
    responseTimeMs: number | null;
    title: string | null;
    metaDescription: string | null;
    hasMobileViewport: boolean;
    hasResponsiveIndicators: boolean;
    isOldBasicStructure: boolean;
    opportunityScore: number;
    opportunityReasons: {
      code: string;
      reasonAr: string;
      reasonEn: string;
      points: number;
    }[];
  } | null;
  leadType: string;
  exclusive: boolean;
  maxPurchasers: number;
  currentPurchasers: number;
  source: string;
  sourceList: string[];
  lastVerifiedAt: string;
  creditCost?: number;
  isClaimedByMe: boolean;
  myClaim?: {
    id: string;
    pipelineStatus: string;
    notes?: string | null;
    lastContactedAt?: string | null;
    nextFollowUpAt?: string | null;
    claimedAt: string;
    contactAttempts?: Array<{
      id: string;
      channel: string;
      result: string;
      note?: string | null;
      attemptedAt: string;
    }>;
    statusHistories?: Array<{
      id: string;
      previousStatus?: string | null;
      newStatus: string;
      note?: string | null;
      createdAt: string;
    }>;
  };
  myContactAttempts?: Array<{
    id: string;
    channel: string;
    result: string;
    note?: string | null;
    attemptedAt: string;
  }>;
  myEngagement?: {
    currentStatus: string;
  };
  myFeedback?: {
    useful: boolean;
    category?: string;
    reasonCode?: string;
    reason?: string;
    rating?: number;
    comment?: string;
  } | null;
  matchEvaluation?: {
    isMatch: boolean;
    eligible: boolean;
    matchPercentage: number;
    matchStrength: number;
    matchVersion?: string;
    matchedCriteria: string[];
    unmatchedCriteria: string[];
  } | null;
}

const ALLOWED_UI_TRANSITIONS: Record<string, string[]> = {
  NEW: ['CLAIMED'],
  CLAIMED: ['CONTACTED', 'INVALID'],
  CONTACTED: ['REPLIED', 'NOT_INTERESTED', 'INVALID'],
  REPLIED: ['INTERESTED', 'MEETING', 'NOT_INTERESTED', 'INVALID'],
  INTERESTED: ['MEETING', 'PROPOSAL_SENT', 'LOST', 'INVALID'],
  MEETING: ['PROPOSAL_SENT', 'NEGOTIATION', 'WON', 'LOST', 'INVALID'],
  PROPOSAL_SENT: ['NEGOTIATION', 'WON', 'LOST', 'INVALID'],
  NEGOTIATION: ['WON', 'LOST', 'INVALID'],
  WON: [],
  LOST: [],
  NOT_INTERESTED: [],
  INVALID: [],
};

function mapQualityStatus(lead: LeadDetailData): QualityState {
  if (lead.verificationStatus === 'VERIFIED') return 'VERIFIED';
  if (lead.freshnessStatus === 'FRESH') return 'FRESH';
  if (lead.freshnessStatus === 'AGING' || lead.freshnessStatus === 'RECENT') return 'AGING';
  if (lead.freshnessStatus === 'STALE' || lead.freshnessStatus === 'VERY_STALE') return 'STALE';
  if (lead.verificationStatus === 'UNVERIFIED') return 'UNVERIFIED';
  return 'FRESH';
}

export default function LeadDetailPage() {
  const t = useTranslations('lead');
  const tCommon = useTranslations('common');
  const tGeo = useTranslations('geo');
  const tCat = useTranslations('categories');
  const tEnums = useTranslations('enums');
  const locale = useLocale();
  const params = useParams();
  const router = useRouter();
  const leadId = String(params.id || '');

  const [lead, setLead] = useState<LeadDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [, setClaiming] = useState(false);
  const [actionMsg, setActionMsg] = useState<{ type: 'info' | 'warning' | 'danger'; text: string } | null>(
    null
  );
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Status tracking state
  const [pipelineStatus, setPipelineStatus] = useState('CLAIMED');
  const [outcomeReasonCode] = useState('PRICE');
  const [estimatedProjectValue] = useState('');
  const [wonReason] = useState('');
  const [notes, setNotes] = useState('');
  const [nextFollowUpAt, setNextFollowUpAt] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [isInvalidConfirmOpen, setIsInvalidConfirmOpen] = useState(false);

  // Structured Feedback state
  const [useful, setUseful] = useState<boolean | null>(null);
  const [feedbackCategory, setFeedbackCategory] = useState('CONTACT');
  const [feedbackReason, setFeedbackReason] = useState('PHONE_ANSWERED');
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [userCredits, setUserCredits] = useState<number | undefined>(undefined);

  const loadLead = useCallback(async () => {
    setLoading(true);
    try {
      fetch('/api/developer/credits')
        .then((r) => r.ok && r.json())
        .then((d) => {
          if (typeof d?.balance === 'number') setUserCredits(d.balance);
        })
        .catch(() => {});

      const res = await fetch(`/api/leads/${leadId}`);
      if (res.ok) {
        const data = await res.json();
        const l: LeadDetailData = data.lead;
        setLead(l);
        const currentEngStatus =
          l.myEngagement?.currentStatus ||
          (l.myClaim?.pipelineStatus === 'NEW' ? 'CLAIMED' : l.myClaim?.pipelineStatus || 'CLAIMED');
        const nextAllowed = ALLOWED_UI_TRANSITIONS[currentEngStatus] || [];
        setPipelineStatus(nextAllowed[0] || currentEngStatus);
        if (l.myClaim) {
          setNotes(l.myClaim.notes || '');
          setNextFollowUpAt(
            l.myClaim.nextFollowUpAt ? l.myClaim.nextFollowUpAt.slice(0, 10) : ''
          );
        }
        if (l.myFeedback) {
          setUseful(l.myFeedback.useful);
          if (l.myFeedback.category) setFeedbackCategory(l.myFeedback.category);
          if (l.myFeedback.reasonCode || l.myFeedback.reason) {
            setFeedbackReason(l.myFeedback.reasonCode || l.myFeedback.reason || 'PHONE_ANSWERED');
          }
          if (l.myFeedback.rating) setFeedbackRating(l.myFeedback.rating);
          setFeedbackComment(l.myFeedback.comment || '');
        }
        trackFunnelEvent('first_free_lead_viewed', { leadId: l.id });
      }
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    loadLead();
  }, [loadLead]);

  async function handleClaim() {
    setClaiming(true);
    setActionMsg(null);
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `claim-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      const res = await fetch(`/api/leads/${leadId}/claim`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        const errorObj = {
          message: data.error || t('claimError'),
          code: data.code || 'CLAIM_ERROR',
          status: res.status,
        };
        setActionMsg({ type: 'danger', text: errorObj.message });
        throw errorObj;
      }

      setActionMsg({
        type: 'info',
        text: t('claimSuccess', { remaining: fmtNumber(data.remainingCredits, locale) }),
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('leadforge:user-updated'));
      }
      setIsPurchaseModalOpen(false);
      await loadLead();
    } catch (err: any) {
      if (err?.code) {
        // Re-throw so PurchaseConfirm catches and updates internal state (unverified/insufficient/lost_race)
        throw err;
      }
      setActionMsg({ type: 'danger', text: t('networkError') });
      throw { message: t('networkError'), code: 'NETWORK_ERROR' };
    } finally {
      setClaiming(false);
    }
  }

  async function executeSaveStatus(targetStatus: string) {
    setSavingStatus(true);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/leads/${leadId}/engagement/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: targetStatus,
          reasonCode:
            targetStatus === 'LOST' || targetStatus === 'INVALID'
              ? outcomeReasonCode
              : undefined,
          estimatedProjectValue:
            targetStatus === 'WON' && estimatedProjectValue.trim() !== ''
              ? Number(estimatedProjectValue)
              : undefined,
          currency: 'EGP',
          wonReason: targetStatus === 'WON' ? wonReason || notes : undefined,
          note: notes,
          nextFollowUpAt: nextFollowUpAt || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionMsg({ type: 'danger', text: data.error || t('statusUpdateError') });
      } else {
        setActionMsg({ type: 'info', text: t('statusUpdateSuccess') });
        await loadLead();
      }
    } finally {
      setSavingStatus(false);
    }
  }

  async function handleSaveStatus(e: React.FormEvent) {
    e.preventDefault();
    if (pipelineStatus === 'INVALID') {
      setIsInvalidConfirmOpen(true);
      return;
    }
    await executeSaveStatus(pipelineStatus);
  }

  async function handleSaveFeedback(e: React.FormEvent) {
    e.preventDefault();
    setSavingFeedback(true);
    setActionMsg(null);
    try {
      const res = await fetch(`/api/leads/${leadId}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: feedbackCategory,
          reasonCode: feedbackReason,
          rating: feedbackRating,
          useful: useful ?? feedbackRating >= 4,
          comment: feedbackComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionMsg({ type: 'danger', text: data.error || t('feedbackError') });
      } else {
        setActionMsg({ type: 'info', text: t('feedbackSuccess') });
        await loadLead();
      }
    } finally {
      setSavingFeedback(false);
    }
  }

  function handleCopy(text: string, fieldKey: string) {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 2000);
    }
  }

  if (loading) {
    return (
      <AppShell density="comfortable" pageTitle={t('pageTitle')}>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-10 w-48 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <Skeleton className="h-44 w-full rounded-lg" />
              <Skeleton className="h-64 w-full rounded-lg" />
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-72 w-full rounded-lg" />
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (!lead) {
    return (
      <AppShell density="comfortable" pageTitle={t('pageTitle')}>
        <div className="py-12">
          <EmptyState
            title={t('emptyTitle')}
            description={t('emptyDesc')}
            action={{
              label: t('breadcrumbsLeads'),
              onClick: () => router.push('/leads'),
            }}
          />
        </div>
      </AppShell>
    );
  }

  const isFieldVisit = !lead.hasPhone && !lead.phone;
  const price = lead.creditCost ?? (isFieldVisit ? 1 : (lead.exclusive ? 25 : 5));

  const rawRules: ScoreRuleItem[] =
    Array.isArray(lead.qualificationRules) && lead.qualificationRules.length > 0
      ? lead.qualificationRules.map((r) => ({
          id: r.code,
          label: locale === 'en' ? r.nameEn || r.name : r.name,
          points: r.weight,
          maxWeight: 40,
        }))
      : (lead.websiteAnalysis?.opportunityReasons || []).map((op) => ({
          id: op.code,
          label: locale === 'en' ? op.reasonEn || op.reasonAr : op.reasonAr,
          points: op.points,
          maxWeight: 40,
        }));

  // GAP-08: Ensure fallback rules exist if lead has high score but empty raw qualification rules
  const derivedRules: ScoreRuleItem[] =
    rawRules.length > 0
      ? rawRules
      : [
          ...(lead.websiteStatus === 'NO_WEBSITE'
            ? [
                {
                  id: 'no-website-opp',
                  label:
                    locale === 'en'
                      ? 'No existing website (Direct digital presence & website building opportunity)'
                      : 'لا يوجد موقع إلكتروني للنشاط (فرصة مباشرة لتطوير موقع وهوية رقمية)',
                  points: 40,
                  maxWeight: 40,
                },
              ]
            : lead.websiteStatus === 'OLD_WEBSITE' || lead.websiteStatus === 'SLOW'
            ? [
                {
                  id: 'website-redesign-opp',
                  label:
                    locale === 'en'
                      ? 'Legacy website detected (High-value responsive overhaul opportunity)'
                      : 'موقع إلكتروني قديم أو غير متجاوب (فرصة إعادة تصميم وتطوير شاملة)',
                  points: 25,
                  maxWeight: 40,
                },
              ]
            : []),
          ...(lead.hasFacebook || lead.facebook
            ? [
                {
                  id: 'social-activity-opp',
                  label:
                    locale === 'en'
                      ? 'Active commercial operations on social media'
                      : 'نشاط تجاري قائم ومتفاعل على منصات التواصل الاجتماعي',
                  points: 20,
                  maxWeight: 40,
                },
              ]
            : []),
          ...(lead.isVerified
            ? [
                {
                  id: 'verified-entity-opp',
                  label:
                    locale === 'en'
                      ? 'Commercial entity verified by operational review'
                      : 'نشاط تجاري مؤكد ومراجع تشغيلياً',
                  points: 15,
                  maxWeight: 40,
                },
              ]
            : []),
        ];

  const localizedCategory = localizeCategory(lead.category, tCat as any);
  const localizedCity = localizeCity(lead.city, tGeo as any);
  const localizedGov = localizeCity(lead.governorate, tGeo as any);
  const localizedArea = lead.area ? localizeCity(lead.area, tGeo as any) : '';
  const areaSep = locale === 'ar' ? '، ' : ', ';
  const locationSubtitle = `${localizedCategory} • ${localizedCity}${
    localizedArea ? `${areaSep}${localizedArea}` : ''
  }`;
  const fullAddressDisplay = lead.isClaimedByMe
    ? (lead.address || `${localizedGov} • ${localizedCity}`)
    : `${localizedGov} • ${localizedCity}`;

  return (
    <AppShell
      density="comfortable"
      pageTitle={lead.businessName}
      userCredits={userCredits}
    >
      <div className="flex flex-col gap-6">
        {/* Template T4 PageHeader with Breadcrumbs */}
        <PageHeader
          title={lead.businessName}
          description={locationSubtitle}
          breadcrumbs={[
            { label: t('breadcrumbsDashboard'), href: '/dashboard' },
            { label: t('breadcrumbsLeads'), href: '/leads' },
            { label: lead.businessName },
          ]}
          actions={
            <div className="flex items-center gap-2">
              {lead.isClaimedByMe && (
                <>
                  <a
                    href={`/api/leads/${lead.id}/pdf`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center"
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      startIcon={<FileText className="w-4 h-4" />}
                    >
                      {t('downloadPdfReport')}
                    </Button>
                  </a>
                  <a
                    href={`/api/leads/${lead.id}/pdf?format=html`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      startIcon={<Printer className="w-4 h-4" />}
                    >
                      {t('printArabicReport')}
                    </Button>
                  </a>
                </>
              )}
              <Link href="/leads">
                <Button
                  variant="ghost"
                  size="sm"
                  startIcon={<ArrowRight className="w-4 h-4 rtl:-scale-x-100" />}
                >
                  {t('breadcrumbsLeads')}
                </Button>
              </Link>
            </div>
          }
        />

        {/* Global Feedback Banner */}
        {actionMsg && (
          <Banner variant={actionMsg.type}>
            {actionMsg.text}
          </Banner>
        )}

        {/* Field Visit Notice Callout */}
        {isFieldVisit && (
          <div className="flex items-start gap-3 p-4 rounded-lg border border-warning-border bg-warning-bg text-warning-text">
            <MapPin className="w-5 h-5 text-warning-icon shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-body">
                  {locale === 'en' ? 'Field Visit / Social Outreach Opportunity' : 'فرصة زيارة ميدانية / تواصل عبر الشبكات الاجتماعية'}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-caption font-medium bg-surface text-warning-text border border-warning-border">
                  {locale === 'en' ? 'Reduced cost: 1 credit' : 'سعر مخفض: 1 نقطة فقط'}
                </span>
              </div>
              <p className="text-body-sm text-warning-text leading-relaxed">
                {locale === 'en'
                  ? 'This business is suited for in-person field visit or social media outreach. Since no direct phone is listed, the unlock cost is reduced to 1 credit instead of 5.'
                  : 'هذا النشاط التجاري متاح للزيارة الميدانية المباشرة أو التواصل عبر منصات التواصل الاجتماعي. نظراً لعدم توفر رقم هاتف مباشر، تم تخفيض تكلفة الحصول على بياناته إلى نقطة واحدة فقط بدلاً من 5 نقاط.'}
              </p>
            </div>
          </div>
        )}

        {/* Template T4 Layout: Main (8 cols) and Aside (4 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20 lg:pb-0">
          {/* Main Column (8) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* 1. ScorePair + Calm ScoreRing carrying Signal visual language */}
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-5 items-center rounded-lg border border-line bg-surface p-5">
              <div className="flex justify-center">
                <ScoreRing
                  score={lead.score}
                  maxScore={100}
                  size={120}
                  strokeWidth={10}
                  isHot={lead.temperature === 'HOT' || lead.temperature === 'PREMIUM'}
                  segments={
                    derivedRules.length > 0
                      ? derivedRules.slice(0, 4).map((r, idx) => ({
                          id: r.id || `rule-${idx}`,
                          label: r.label,
                          value: Math.max(0, r.points),
                        }))
                      : [{ id: 'total', label: t('whyScore'), value: lead.score }]
                  }
                />
              </div>
              <ScorePair
                opportunityScore={lead.score}
                temperature={(lead.temperature as LeadTemperature) || 'HOT'}
                qualityScore={lead.qualityScore || 85}
                qualityStatus={mapQualityStatus(lead)}
                freshnessTimestamp={lead.lastVerifiedAt}
                onWhyClick={() => setShowBreakdown((prev) => !prev)}
              />
            </div>

            {/* 2. "Why?" ScoreBreakdown per Spec 7.9 */}
            {showBreakdown && (
              <ScoreBreakdown
                title={t('whyScore')}
                rules={derivedRules}
                totalScore={lead.score}
              />
            )}

            {/* 2b. Match Profile Alignment (GAP-04 / UX-012) */}
            {lead.matchEvaluation && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between w-full">
                    <CardTitle>
                      {locale === 'en' ? 'Profile Match Analysis' : 'تحليل التوافق مع ملفك المهني'}
                    </CardTitle>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-caption font-medium bg-brand-soft text-fg-brand border border-line-brand">
                      <span className="ltr-iso font-bold tabular-nums">
                        {fmtNumber(lead.matchEvaluation.matchPercentage, locale)}%
                      </span>
                      <span>{locale === 'en' ? 'Match' : 'تطابق'}</span>
                    </span>
                  </div>
                </CardHeader>
                <div className="flex flex-col gap-2.5 py-2">
                  <p className="text-body-sm text-fg-secondary">
                    {locale === 'en'
                      ? 'Deterministic criteria matched between your target profile and this business lead:'
                      : 'المعايير المحددة المتوافقة بين تخصصك وموقعك المستهدف وهذه الفرصة:'}
                  </p>
                  {lead.matchEvaluation.matchedCriteria && lead.matchEvaluation.matchedCriteria.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {lead.matchEvaluation.matchedCriteria.map((criterion, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-caption font-medium border border-line-brand bg-brand-soft text-fg-brand"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-brand shrink-0" />
                          <span>{criterion}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  {lead.matchEvaluation.unmatchedCriteria && lead.matchEvaluation.unmatchedCriteria.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {lead.matchEvaluation.unmatchedCriteria.map((criterion, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-caption font-medium border border-line bg-subtle text-fg-muted"
                        >
                          <span>{criterion}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* 3. Business Details (Locked or Revealed per Spec 1.1, 7.4 & Template T4) */}
            <Card>
              <CardHeader>
                <CardTitle>{t('contactAndBusiness')}</CardTitle>
                {lead.isClaimedByMe ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-sm bg-brand-soft text-fg-brand text-caption font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    {t('dataUnlocked')}
                  </span>
                ) : (
                  <span className="text-caption text-fg-secondary">
                    {t('dataLocked')}
                  </span>
                )}
              </CardHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
                {/* Phone */}
                <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-subtle border border-line">
                  <span className="text-caption text-fg-secondary">{t('phoneNumber')}</span>
                  {lead.isClaimedByMe && lead.phone ? (
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center justify-between">
                        <a
                          href={`tel:${lead.phone}`}
                          className="ltr-iso font-semibold tabular-nums text-fg-brand hover:underline"
                        >
                          {lead.phone}
                        </a>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(lead.phone!, 'phone')}
                          startIcon={<Copy className="w-3.5 h-3.5" />}
                        >
                          {copiedField === 'phone' ? t('copied') : t('copy')}
                        </Button>
                      </div>

                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => setIsWhatsAppModalOpen(true)}
                        startIcon={<MessageCircle className="w-4 h-4" />}
                        className="w-full justify-center"
                      >
                        {locale === 'en' ? 'Start WhatsApp outreach' : 'بدء محادثة واتساب وعرض المقترح'}
                      </Button>
                    </div>
                  ) : isFieldVisit ? (
                    <div className="py-1">
                      <span className="text-body-sm text-fg-muted font-medium">
                        {locale === 'en' ? 'Unavailable (field visit / social outreach lead)' : 'غير متوفر (فرصة مخصصة للزيارة الميدانية أو التواصل الاجتماعي)'}
                      </span>
                    </div>
                  ) : (
                    <LockedField type="phone" />
                  )}
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-subtle border border-line">
                  <span className="text-caption text-fg-secondary">{t('emailAddress')}</span>
                  {lead.isClaimedByMe && lead.email ? (
                    <div className="flex items-center justify-between">
                      <a
                        href={`mailto:${lead.email}`}
                        title={lead.email}
                        className="ltr-iso font-semibold text-fg-brand hover:underline truncate max-w-44" /* design-allow: truncate */
                      >
                        {lead.email}
                      </a>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(lead.email!, 'email')}
                        startIcon={<Copy className="w-3.5 h-3.5" />}
                      >
                        {copiedField === 'email' ? t('copied') : t('copy')}
                      </Button>
                    </div>
                  ) : (
                    <LockedField type="email" />
                  )}
                </div>

                {/* Website */}
                <div className="flex flex-col gap-1.5 p-3 rounded-lg bg-subtle border border-line">
                  <span className="text-caption text-fg-secondary">{t('website')}</span>
                  {lead.website ? (
                    <a
                      href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={lead.website}
                      className="ltr-iso text-body-sm text-fg-brand hover:underline truncate" /* design-allow: truncate */
                    >
                      {lead.website}
                    </a>
                  ) : (
                    <span className="text-body-sm text-fg-muted">{t('noWebsite')}</span>
                  )}
                </div>

                {/* Location */}
                <div className="flex flex-col gap-2 p-3 rounded-lg bg-subtle border border-line sm:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="text-caption text-fg-secondary">{t('locationAddress')}</span>
                    <span className="inline-flex items-center gap-1 text-caption text-fg-brand">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{locale === 'en' ? 'Business location' : 'موقع النشاط التجاري'}</span>
                    </span>
                  </div>
                  <p
                    title={fullAddressDisplay}
                    className="text-body-sm text-fg-primary"
                  >
                    {fullAddressDisplay}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        lead.isClaimedByMe
                          ? `${lead.businessName} ${lead.address || `${localizedGov} ${localizedCity}`}`
                          : `${lead.businessName} ${localizedGov} ${localizedCity}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-line bg-surface text-fg-primary hover:border-line-strong hover:bg-subtle text-caption font-medium transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 text-fg-brand" />
                      <span>{locale === 'en' ? 'Open on Google Maps' : 'فتح الموقع على خرائط جوجل'}</span>
                    </a>

                    {lead.facebook && (
                      <a
                        href={lead.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-surface text-fg-primary hover:border-line-strong hover:bg-subtle text-caption font-medium transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{locale === 'en' ? 'Facebook page' : 'صفحة فيسبوك'}</span>
                      </a>
                    )}

                    {lead.instagram && (
                      <a
                        href={lead.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-line bg-surface text-fg-primary hover:border-line-strong hover:bg-subtle text-caption font-medium transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{locale === 'en' ? 'Instagram profile' : 'حساب إنستغرام'}</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Card>

            {/* 4. Technical Analysis Card */}
            {lead.websiteAnalysis && (
              <Card>
                <CardHeader>
                  <CardTitle>{t('techAnalysis')}</CardTitle>
                </CardHeader>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2 text-body-sm">
                  <div className="p-3 rounded-lg bg-subtle">
                    <span className="text-caption text-fg-secondary block">{t('httpsEncryption')}</span>
                    <span className="font-semibold text-fg-primary">
                      {lead.websiteAnalysis.isHttps && lead.websiteAnalysis.sslValid ? t('enabled') : t('disabled')}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-subtle">
                    <span className="text-caption text-fg-secondary block">{t('mobileCompatibility')}</span>
                    <span className="font-semibold text-fg-primary">
                      {lead.websiteAnalysis.hasMobileViewport ? t('compatible') : t('incompatible')}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-subtle">
                    <span className="text-caption text-fg-secondary block">{t('responseTime')}</span>
                    <span className="ltr-iso font-semibold tabular-nums text-fg-primary">
                      {lead.websiteAnalysis.responseTimeMs ? `${fmtNumber(lead.websiteAnalysis.responseTimeMs, locale)} ms` : '-'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-subtle">
                    <span className="text-caption text-fg-secondary block">{t('siteStructure')}</span>
                    <span className="font-semibold text-fg-primary">
                      {lead.websiteAnalysis.isOldBasicStructure ? t('needsUpdate') : t('standardModern')}
                    </span>
                  </div>
                </div>
              </Card>
            )}

            {/* 5. Claimed Lead Actions (CRM Pipeline & Feedback) */}
            {lead.isClaimedByMe && (
              <div id="deal-pipeline" className="flex flex-col gap-6">
                {/* Pipeline Stage Management */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t('pipelineTitle')}</CardTitle>
                  </CardHeader>
                  <form onSubmit={handleSaveStatus} className="flex flex-col gap-4 py-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Select
                        label={t('stageLabel')}
                        value={pipelineStatus}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'INVALID') {
                            setIsInvalidConfirmOpen(true);
                          } else {
                            setPipelineStatus(val);
                          }
                        }}
                        options={Object.keys(PIPELINE_STATUS_LABELS).map((k) => ({
                          value: k,
                          label: tEnums(`PipelineStatus.${k}`),
                        }))}
                      />

                      <Input
                        label={t('nextFollowUp')}
                        type="date"
                        value={nextFollowUpAt}
                        onChange={(e) => setNextFollowUpAt(e.target.value)}
                      />
                    </div>

                    <Textarea
                      label={t('followUpNotes')}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder={t('followUpPlaceholder')}
                      rows={3}
                    />

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        isLoading={savingStatus}
                      >
                        {t('saveStage')}
                      </Button>
                    </div>
                  </form>
                </Card>

                {/* Structured Feedback Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t('qualityFeedbackTitle')}</CardTitle>
                  </CardHeader>
                  <form onSubmit={handleSaveFeedback} className="flex flex-col gap-4 py-2">
                    <div className="flex items-center gap-4">
                      <span className="text-label text-fg-primary">{t('wasUseful')}</span>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant={useful === true ? 'primary' : 'secondary'}
                          size="sm"
                          onClick={() => setUseful(true)}
                          startIcon={<ThumbsUp className="w-3.5 h-3.5" />}
                        >
                          {t('yes')}
                        </Button>
                        <Button
                          type="button"
                          variant={useful === false ? 'danger' : 'secondary'}
                          size="sm"
                          onClick={() => setUseful(false)}
                          startIcon={<ThumbsDown className="w-3.5 h-3.5" />}
                        >
                          {t('no')}
                        </Button>
                      </div>
                    </div>

                    <Textarea
                      label={t('feedbackCommentLabel')}
                      value={feedbackComment}
                      onChange={(e) => setFeedbackComment(e.target.value)}
                      placeholder={t('feedbackCommentPlaceholder')}
                      rows={2}
                    />

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="secondary"
                        isLoading={savingFeedback}
                      >
                        {t('sendFeedback')}
                      </Button>
                    </div>
                  </form>
                </Card>

                {/* Deal Timeline & Activity per Spec 7.13 */}
                <Card>
                  <CardHeader>
                    <CardTitle>{t('timelineTitle')}</CardTitle>
                  </CardHeader>
                  <div className="p-4">
                    {/* Unified Deal Timeline & Activity per GAP-05 / UX-012 */}
                    {(() => {
                      const timelineEvents: Array<{
                        id: string;
                        type: 'NOTE' | 'STATUS_CHANGE';
                        author: string;
                        content: string;
                        createdAt: string;
                      }> = [];

                      // 1. Initial claim milestone
                      if (lead.myClaim?.claimedAt) {
                        timelineEvents.push({
                          id: `claim-init-${lead.myClaim.id}`,
                          type: 'STATUS_CHANGE',
                          author: t('timelineSystemAuthor'),
                          content: t('timelineClaimedContent'),
                          createdAt: lead.myClaim.claimedAt,
                        });
                      }

                      // 2. Initial claim notes if present
                      if (lead.myClaim?.notes) {
                        timelineEvents.push({
                          id: `note-init-${lead.myClaim.id}`,
                          type: 'NOTE',
                          author: t('noteInitial'),
                          content: lead.myClaim.notes,
                          createdAt: lead.myClaim.claimedAt,
                        });
                      }

                      // 3. Status change history
                      if (Array.isArray(lead.myClaim?.statusHistories)) {
                        lead.myClaim.statusHistories.forEach((sh) => {
                          const prevCfg = sh.previousStatus
                            ? PIPELINE_STATUS_LABELS[sh.previousStatus]
                            : null;
                          const newCfg = PIPELINE_STATUS_LABELS[sh.newStatus];
                          const prevLabel = prevCfg
                            ? locale === 'en'
                              ? prevCfg.labelEn
                              : prevCfg.labelAr
                            : sh.previousStatus;
                          const newLabel = newCfg
                            ? locale === 'en'
                              ? newCfg.labelEn
                              : newCfg.labelAr
                            : sh.newStatus;
                          const transitionText = prevLabel ? `${prevLabel} ← ${newLabel}` : newLabel;
                          timelineEvents.push({
                            id: `sh-${sh.id}`,
                            type: 'STATUS_CHANGE',
                            author: t('timelineDeveloperAuthor'),
                            content: sh.note ? `${transitionText} — ${sh.note}` : transitionText,
                            createdAt: sh.createdAt,
                          });
                        });
                      }

                      // 4. Contact / Outreach attempts
                      const contactAttempts =
                        lead.myClaim?.contactAttempts || lead.myContactAttempts || [];
                      contactAttempts.forEach((ca) => {
                        const channelLabel =
                          ca.channel === 'WHATSAPP'
                            ? t('timelineOutreachWhatsApp')
                            : ca.channel === 'PHONE'
                            ? t('timelineOutreachPhone')
                            : t('timelineOutreachGeneric');
                        const resultText =
                          ca.result === 'ANSWERED'
                            ? (locale === 'en' ? 'Answered' : 'تم الرد')
                            : ca.result === 'NO_ANSWER'
                            ? (locale === 'en' ? 'No Answer' : 'لم يتم الرد')
                            : ca.result === 'WRONG_NUMBER'
                            ? (locale === 'en' ? 'Wrong Number' : 'الرقم غير صحيح')
                            : ca.result;
                        timelineEvents.push({
                          id: `ca-${ca.id}`,
                          type: 'NOTE',
                          author: channelLabel,
                          content: ca.note ? `${resultText}: ${ca.note}` : resultText,
                          createdAt: ca.attemptedAt,
                        });
                      });

                      // Sort newest first
                      timelineEvents.sort(
                        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                      );

                      return (
                        <DealTimeline
                          events={timelineEvents}
                          onAddNote={async (content) => {
                            const res = await fetch(`/api/leads/${leadId}/engagement/status`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                status: pipelineStatus,
                                note: content,
                              }),
                            });
                            if (res.ok) {
                              setActionMsg({ type: 'info', text: t('noteSuccess') });
                              await loadLead();
                            }
                          }}
                          onReportWrongNumber={async () => {
                            const res = await fetch(`/api/leads/${leadId}/contact-attempts`, {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                channel: 'PHONE',
                                result: 'WRONG_NUMBER',
                                note: t('wrongNumberReport'),
                              }),
                            });
                            if (res.ok) {
                              setActionMsg({
                                type: 'info',
                                text: t('wrongNumberSignal'),
                              });
                              await loadLead();
                            }
                          }}
                        />
                      );
                    })()}
                  </div>
                </Card>
              </div>
            )}
          </div>

          {/* Aside Column (4) Sticky Card per Spec Section 8 & 7.10 */}
          <div className="lg:col-span-4">
            <div className="sticky top-20 flex flex-col gap-5 p-6 rounded-lg border border-line bg-surface">
              {/* Price Section */}
              <div className="flex flex-col gap-1 pb-4 border-b border-line">
                <div className="flex items-center justify-between">
                  <span className="text-caption text-fg-secondary">{t('costUnlock')}</span>
                  {isFieldVisit && (
                    <span className="px-2 py-0.5 rounded-sm text-caption font-medium bg-warning-bg text-warning-text border border-warning-border">
                      {locale === 'en' ? 'Field visit (1 credit)' : 'زيارة ميدانية (1 نقطة)'}
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="ltr-iso text-5xl font-light leading-none tabular-nums text-fg-primary">
                    {fmtNumber(price, locale)}
                  </span>
                  <span className="text-body text-fg-secondary font-medium">{t('pointCredits')}</span>
                </div>
                <span className="text-caption text-fg-muted mt-1">
                  {t('estimatedBudget')}{' '}
                  <span className="ltr-iso font-medium tabular-nums text-fg-secondary">
                    {fmtNumber(lead.estimatedBudget, locale)}
                  </span>{' '}
                  {t('egp')}
                </span>
              </div>

              {/* Ownership Explanation */}
              <div className="flex flex-col gap-2">
                <OwnershipTag
                  type={lead.exclusive ? 'EXCLUSIVE' : 'SHARED'}
                  seatsRemaining={
                    lead.exclusive
                      ? undefined
                      : Math.max(0, (lead.maxPurchasers || 3) - (lead.currentPurchasers || 0))
                  }
                  maxSeats={lead.exclusive ? undefined : lead.maxPurchasers || 3}
                />
                <p className="text-body-sm text-fg-secondary leading-relaxed">
                  {lead.exclusive
                    ? t('exclusiveExplanation')
                    : t('sharedExplanation', { count: lead.maxPurchasers || 3 })}
                </p>
              </div>

              {/* Action Button — Block 3.3: Post-purchase clear next action */}
              {lead.isClaimedByMe ? (
                <Link href="/my-leads" className="w-full">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    endIcon={<ArrowRight className="w-4 h-4 rtl:-scale-x-100" />}
                  >
                    {t('goToDeal')}
                  </Button>
                </Link>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => setIsPurchaseModalOpen(true)}
                  disabled={
                    lead.status !== 'AVAILABLE' ||
                    Boolean(lead.saleabilityStatus && lead.saleabilityStatus !== 'AVAILABLE')
                  }
                >
                  {t('purchaseLead')}
                </Button>
              )}

              {/* Trust & Reassurance Line per Spec 4 & 7.10 */}
              <p className="text-caption text-fg-muted text-center">
                {t('trustReassurance')}
              </p>
            </div>
          </div>
        </div>

        {/* Mobile Sticky Bottom Bar per Spec Section 8 */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-line p-4 flex items-center justify-between z-20 shadow-md">
          <div className="flex flex-col">
            <span className="text-caption text-fg-secondary">{t('costUnlock')}</span>
            <span className="ltr-iso font-bold tabular-nums text-body text-fg-primary">
              {fmtNumber(price, locale)} {t('points')}
            </span>
          </div>

          {lead.isClaimedByMe ? (
            <Link href="/my-leads">
              <Button
                variant="primary"
                size="md"
                endIcon={<ArrowRight className="w-4 h-4 rtl:-scale-x-100" />}
              >
                {t('goToDeal')}
              </Button>
            </Link>
          ) : (
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsPurchaseModalOpen(true)}
              disabled={
                lead.status !== 'AVAILABLE' ||
                Boolean(lead.saleabilityStatus && lead.saleabilityStatus !== 'AVAILABLE')
              }
            >
              {t('purchaseLead')}
            </Button>
          )}
        </div>

        {/* Purchase Confirmation Dialog per Spec 7.10 */}
        <PurchaseConfirm
          isOpen={isPurchaseModalOpen}
          onClose={() => setIsPurchaseModalOpen(false)}
          lead={{
            id: lead.id,
            name: lead.businessName,
            temperature: (lead.temperature as LeadTemperature) || 'HOT',
            score: lead.score,
            ownershipType: lead.exclusive ? 'EXCLUSIVE' : 'SHARED',
            price,
            maxSeats: lead.maxPurchasers,
            phone: lead.phone || undefined,
            email: lead.email || undefined,
          }}
          userBalance={userCredits ?? 0}
          onConfirmPurchase={handleClaim}
          onTopUpRedirect={() => router.push('/subscription')}
          onGoToDeal={() => router.push('/my-leads')}
          onViewSimilar={() => router.push('/leads')}
          onVerifyEmailRedirect={() => router.push('/verify-email')}
        />

        {/* Confirmation Dialog for INVALID Status (UX-013) */}
        <Dialog
          isOpen={isInvalidConfirmOpen}
          onClose={() => setIsInvalidConfirmOpen(false)}
          title={t('confirmInvalidTitle')}
          size="sm"
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => setIsInvalidConfirmOpen(false)}
              >
                {tCommon('cancel')}
              </Button>
              <Button
                variant="primary"
                isLoading={savingStatus}
                onClick={async () => {
                  setPipelineStatus('INVALID');
                  setIsInvalidConfirmOpen(false);
                  await executeSaveStatus('INVALID');
                }}
              >
                {t('confirmInvalidAction')}
              </Button>
            </>
          }
        >
          <p className="text-body-sm text-fg-secondary leading-relaxed">
            {t('confirmInvalidDescription')}
          </p>
        </Dialog>

        {/* WhatsApp Outreach Modal */}
        {lead && (
          <WhatsAppOutreachModal
            isOpen={isWhatsAppModalOpen}
            onClose={() => setIsWhatsAppModalOpen(false)}
            leadId={lead.id}
            businessName={lead.businessName}
            phone={lead.phone}
            category={lead.category}
            city={lead.city}
            governorate={lead.governorate}
            website={lead.website}
            websiteStatus={lead.websiteStatus}
            nextFollowUpAt={lead.myClaim?.nextFollowUpAt || null}
            onContactLogged={loadLead}
          />
        )}
      </div>
    </AppShell>
  );
}
