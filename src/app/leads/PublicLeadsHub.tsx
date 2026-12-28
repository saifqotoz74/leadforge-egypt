import React from 'react';
import Link from 'next/link';
import { PublicNavbar, PublicFooter } from '@/components/domain/PublicNavbar';
import { StatsStrip } from '@/components/domain/StatsStrip';
import { PlatformStats } from '@/lib/stats';
import { LeadItem } from './LeadDiscoveryClient';
import {
  Compass,
  MapPin,
  Building2,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  Flame,
  Star,
  CheckCircle2,
} from 'lucide-react';

export interface DirectoryCategoryItem {
  citySlug: string;
  cityNameAr: string;
  cityNameEn: string;
  categorySlug: string;
  categoryNameAr: string;
  categoryNameEn: string;
  leadCount: number;
}

export interface PublicLeadsHubProps {
  stats: PlatformStats;
  directoryItems: DirectoryCategoryItem[];
  sampleLeads: LeadItem[];
  locale: string;
}

export const PublicLeadsHub: React.FC<PublicLeadsHubProps> = ({
  stats,
  directoryItems,
  sampleLeads,
  locale,
}) => {
  const isAr = locale !== 'en';

  return (
    <div data-surface="signal" className="min-h-screen bg-canvas text-fg-primary flex flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hub Hero Header */}
        <header className="relative border-b border-line bg-canvas py-16 lg:py-24 overflow-hidden">
          <div aria-hidden="true" className="wash-hero pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-8">
              <div className="max-w-3xl">
                <div className="glass-pill inline-flex items-center gap-2 px-3 py-1 rounded-sm text-fg-secondary type-small mb-5">
                  <Compass className="w-4 h-4 shrink-0 text-fg-brand" />
                  <span>
                    {isAr
                      ? 'دليل الفرص المؤهلة لمطوري المواقع في مصر'
                      : 'Verified B2B Web Development Directory in Egypt'}
                  </span>
                </div>

                <h1 className="type-display text-fg-primary leading-tight">
                  {isAr
                    ? 'دليل فرص الأنشطة التجارية لمطوري ومصممي الويب'
                    : 'Directory of Qualified Business Leads for Web Developers'}
                </h1>

                <p className="mt-4 type-body text-fg-secondary leading-relaxed">
                  {isAr
                    ? 'تصفح فرصاً بيعية حقيقية تم فحصها هندسياً واستبعاد التكرارات منها. اختر مدينتك أو قطاعك المستهدف للوصول إلى أنشطة تجارية تحتاج فعلياً إلى تطوير مواقع وحلول رقمية.'
                    : 'Browse real, deterministically verified business leads with duplicates purged. Select your target city and sector to discover businesses with verified website needs.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-md type-small font-medium bg-brand text-fg-on-brand hover:bg-brand-hover transition-colors"
                >
                  {isAr ? 'إنشاء حساب مجاني' : 'Create Free Account'}
                </Link>
                <Link
                  href="/pricing"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 rounded-md type-small font-medium border border-line-strong bg-surface text-fg-primary hover:border-brand transition-colors"
                >
                  {isAr ? 'استعراض الباقات' : 'View Pricing Plans'}
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Real Live Stats Strip */}
        <StatsStrip stats={stats} />

        {/* Indexable City & Sector Hub Grid */}
        <section className="relative py-16 border-b border-line bg-canvas overflow-hidden">
          <div aria-hidden="true" className="wash-bento pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div>
                <h2 className="type-h2 text-fg-primary">
                  {isAr ? 'القطاعات والمدن الرئيسية الأكثر طلباً' : 'Top Verified Sectors & Cities'}
                </h2>
                <p className="mt-2 type-small text-fg-secondary">
                  {isAr
                    ? 'صفحات متخصصة تستوفي شروط الجودة وكثافة الفرص المفحوصة'
                    : 'Specialized landing pages meeting strict quality and lead density criteria'}
                </p>
              </div>

              <span className="type-small text-fg-muted">
                {isAr
                  ? `(${directoryItems.length} قطاعات مستوفية لشروط النشر)`
                  : `(${directoryItems.length} published directories)`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {directoryItems.map((item) => {
                const cityName = isAr ? item.cityNameAr : item.cityNameEn;
                const catName = isAr ? item.categoryNameAr : item.categoryNameEn;
                const href = isAr
                  ? `/leads/${item.citySlug}/${item.categorySlug}`
                  : `/leads/${item.citySlug}/${item.categorySlug}?locale=en`;

                return (
                  <Link
                    key={`${item.citySlug}-${item.categorySlug}`}
                    href={href}
                    className="glass-card p-6 rounded-lg hover:border-brand transition-colors flex flex-col justify-between group"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="inline-flex items-center gap-1 text-caption text-fg-muted">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{cityName}</span>
                          </span>
                          <span className="text-fg-muted">•</span>
                          <span className="inline-flex items-center gap-1 text-caption text-fg-muted">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>{catName}</span>
                          </span>
                        </div>
                        <h3 className="type-h3 text-fg-primary group-hover:text-fg-brand transition-colors">
                          {isAr ? `فرص ${catName} في ${cityName}` : `${catName} in ${cityName}`}
                        </h3>
                      </div>

                      <div className="shrink-0 p-2.5 rounded-md bg-brand-soft text-fg-brand">
                        <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-line flex items-center justify-between text-caption">
                      <span className="text-fg-secondary">
                        {isAr ? 'إجمالي الفرص المفحوصة:' : 'Verified Leads:'}
                      </span>
                      <span className="ltr-iso font-medium text-fg-brand tabular-nums type-small">
                        {item.leadCount} {isAr ? 'فرصة' : 'leads'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Sample Leads Preview Section */}
        <section className="py-16 bg-canvas">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
              <div>
                <h2 className="type-h2 text-fg-primary">
                  {isAr ? 'معاينة أحدث الفرص المطروحة' : 'Latest Verified Lead Previews'}
                </h2>
                <p className="mt-2 type-small text-fg-secondary">
                  {isAr
                    ? 'بيانات تواصل وأسماء منشآت مشفرة لحماية خصوصية الأنشطة حتى الشراء'
                    : 'Masked contact and business names to preserve privacy until unlocked'}
                </p>
              </div>

              <Link
                href="/register"
                className="inline-flex items-center gap-1 type-small font-medium text-fg-brand hover:underline"
              >
                <span>{isAr ? 'سجل لفتح كل التفاصيل' : 'Register to unlock all'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sampleLeads.map((lead) => {
                const tempTier = lead.temperature || 'HOT';
                const tempClass =
                  tempTier === 'HOT'
                    ? 'bg-tier-hot-bg text-tier-hot-fg border border-hot-border'
                    : tempTier === 'WARM'
                    ? 'bg-tier-warm-bg text-tier-warm-fg border border-line'
                    : 'bg-tier-cold-bg text-tier-cold-fg border border-line';

                return (
                  <div
                    key={lead.id}
                    className={`p-6 rounded-lg flex flex-col justify-between transition-colors ${
                      tempTier === 'HOT' ? 'glass-card-hot' : 'glass-card'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-sm text-caption font-medium ${tempClass}`}>
                          <Flame className="w-3.5 h-3.5" />
                          <span>{tempTier === 'HOT' ? (isAr ? 'ساخنة' : 'HOT') : tempTier === 'WARM' ? (isAr ? 'دافئة' : 'WARM') : (isAr ? 'باردة' : 'COLD')}</span>
                        </span>

                        <span className="text-caption font-medium text-fg-brand tabular-nums">
                          {isAr ? `الدرجة: ${lead.score}` : `Score: ${lead.score}`}
                        </span>
                      </div>

                      <h3 className="type-h3 text-fg-primary mb-1">
                        {lead.businessName}
                      </h3>

                      <div className="flex items-center gap-2 text-caption text-fg-muted mb-4">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{lead.city}</span>
                        {lead.area && <span>• {lead.area}</span>}
                      </div>

                      <div className="flex flex-col gap-2 pt-3 border-t border-line text-caption text-fg-secondary">
                        <div className="flex items-center justify-between">
                          <span className="text-fg-muted">
                            {isAr ? 'الموقع الإلكتروني:' : 'Website:'}
                          </span>
                          <span className="font-medium text-fg-primary">
                            {lead.websiteStatus === 'NO_WEBSITE'
                              ? isAr ? 'لا يوجد موقع' : 'No Website'
                              : isAr ? 'موقع قديم / ضعيف' : 'Needs Redesign'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-fg-muted">
                            {isAr ? 'الميزانية التقديرية:' : 'Est. Budget:'}
                          </span>
                          <span className="ltr-iso font-medium text-fg-primary tabular-nums">
                            {lead.estimatedBudget.toLocaleString('en-US')} EGP
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-6 border-t border-line flex items-center justify-between">
                      <span className="text-caption text-fg-muted">
                        {lead.phone ? (isAr ? 'هاتف مباشر موثق' : 'Direct Phone') : (isAr ? 'فرصة زيارة ميدانية' : 'Field Visit')}
                      </span>

                      <Link
                        href={`/leads/${lead.id}`}
                        className="inline-flex items-center gap-1 type-small font-medium text-fg-brand hover:underline"
                      >
                        <span>{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final Registration & Value Prop CTA */}
        <section className="py-20 bg-canvas border-t border-line">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="cta-solid-card rounded-lg p-10 sm:p-14 text-center">
              <div className="inline-flex items-center justify-center p-3 rounded-md bg-canvas text-fg-brand mb-5">
                <TrendingUp className="w-6 h-6" />
              </div>

              <h2 className="type-h2 text-fg-on-brand">
                {isAr
                  ? 'جاهز للبدء في اقتناص الفرص البيعية الحقيقية؟'
                  : 'Ready to Access Deterministically Qualified Web Leads?'}
              </h2>

              <p className="mt-4 type-body text-fg-on-brand max-w-2xl mx-auto leading-relaxed">
                {isAr
                  ? 'سجل مجاناً بدون بطاقة ائتمان، واحصل على رصيد ترحيبي لتجربة المنصة وفحص أرقام الهواتف والتواصل مع أصحاب الأعمال مباشرة.'
                  : 'Sign up free with no credit card required. Receive starter credits to test data quality, verify direct phone lines, and close web development deals.'}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/register"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-md type-small font-medium bg-canvas text-fg-primary hover:opacity-90 transition-opacity"
                >
                  {isAr ? 'إنشاء حساب وتفعيل الرصيد' : 'Create Free Account'}
                </Link>
                <Link
                  href="/pricing"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 rounded-md type-small font-medium border border-line-strong bg-surface text-fg-primary hover:border-brand transition-colors"
                >
                  {isAr ? 'استعراض أسعار الباقات' : 'Explore Pricing'}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};
