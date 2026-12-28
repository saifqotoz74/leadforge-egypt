# Leads4dev — Redesign Plan (`redesign/signal`)

> **Phase:** Phase 0 — Audit & Architecture Plan (بدون أي تعديل كود)
> **Branch:** `redesign/signal` (متفرع من `main` النظيف عند `6c59b9c` — ممنوع push أو deploy على `main`)
> **Stack:** Next.js `14.2.35` · React `18.3.1` · Tailwind `3.4.17` · `next-intl` `3.26.5` (عربي RTL default + إنجليزي LTR)
> **Backend Freeze:** 100% مجمّد (`prisma/`, `src/app/api/`, `src/lib/` محرّكات التقييم/المطابقة/الدمج/النقاط/الدفع لن تُمسّ)
> **Status:** مستني موافقتك قبل بدء Phase 1

---

## 0) فكرة التصميم الأساسية: «من الضوضاء للفرصة»

كل عنصر بصري وكل حركة في الموقع لازم تشرح مرحلة واحدة من رحلة البيانات الحقيقية في Leads4dev:

```
بيانات متبعترة ومكررة (Noise)
        ↓
تنقية ودمج السجلات المتطابقة (Deduplication)
        ↓
تقييم شفاف بقواعد ثابتة (Score Ring: 85 = +45 + +21 + +14 + +5)
        ↓
مطابقة مع تخصصك ومدينتك (Matching)
        ↓
فرصة واحدة واضحة بتكلفتها وسببها (Qualified Lead)
```

الأولوية الصارمة: **UX → الوضوح → الأداء → الإبهار**. أي تأثير يبطئ التحميل أو يشتت القراءة أو يعطّل RTL/a11y بيتشال فورًا.

> **ملاحظة:** ملف `docs/vesper-prompt.md` **غير موجود** في الـ repo (`Get-ChildItem docs -Recurse` لم يظهره). لذلك سنبني نظام الحركة والـ shader بشكل أصلي 100% مستوحى من المزاج والتحوّلات التي رأيناها في Vesper ومن فكرة «من الضوضاء للفرصة».

---

## 1) الـ Skills المتثبتة واستخدامها

### كل الـ Skill Packs المتثبتة في البيئة

| المصدر | عدد الـ Skills | الـ Skills |
|---|---:|---|
| `agent-skills` (هندسة وتخطيط) | 25 | `using-agent-skills`, `spec-driven-development`, `planning-and-task-breakdown`, `frontend-ui-engineering`, `api-and-interface-design`, `context-engineering`, `source-driven-development`, `doubt-driven-development`, `incremental-implementation`, `test-driven-development`, `browser-testing-with-devtools`, `debugging-and-error-recovery`, `code-review-and-quality`, `code-simplification`, `security-and-hardening`, `performance-optimization`, `git-workflow-and-versioning`, `ci-cd-and-automation`, `deprecation-and-migration`, `documentation-and-adrs`, `observability-and-instrumentation`, `shipping-and-launch`, `constraint-driven-development`, `idea-refine`, `interview-me` |
| `anthropics-skills` (تصميم وجودة) | 19 | `frontend-design`, `canvas-design`, `brand-guidelines`, `theme-factory`, `web-artifacts-builder`, `webapp-testing`, `algorithmic-art`, `doc-coauthoring`, `docx`, `pdf`, `pptx`, `xlsx`, `mcp-builder`, `skill-creator`, `slack-gif-creator`, `internal-comms`, `academy-guide`, `claude-api`, `discernment-nudge` |
| `gsap-skills` (الحركة) | 8 | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`, `gsap-utils`, `gsap-plugins`, `gsap-frameworks` |
| `emiliodominguez-threejs-skills` | 28 | `threejs`, `threejs-fundamentals`, `threejs-geometry`, `threejs-materials`, `threejs-lighting`, `threejs-textures`, `threejs-loaders`, `threejs-animation`, `threejs-interaction`, `threejs-shaders`, `threejs-postprocessing`, `threejs-performance`, `threejs-react-three-fiber`, `threejs-scroll`, `threejs-scene-doctor`, `threejs-upgrade`, `threejs-model-*`, `threejs-asset-pipeline`, `threejs-assets`, `threejs-physics`, `threejs-splats`, `threejs-webxr`, `web3d-model-viewer` |
| `cloudai-x-threejs-skills` | 18 | `threejs-animation`, `threejs-asset-pipeline`, `threejs-audio`, `threejs-exporters`, `threejs-fundamentals`, `threejs-geometry`, `threejs-interaction`, `threejs-labels`, `threejs-lighting`, `threejs-loaders`, `threejs-materials`, `threejs-performance`, `threejs-physics`, `threejs-postprocessing`, `threejs-react-three-fiber`, `threejs-shaders`, `threejs-textures`, `threejs-webxr` |
| `linegel-threejs-complete-set-of-skill` | 27 | `threejs-choose-skills`, `threejs-particles-trails-and-effects`, `threejs-bloom`, `threejs-image-pipeline`, `threejs-exposure-color-grading`, `threejs-visual-validation`, `threejs-debugging`, `threejs-compatibility-fallbacks`, `threejs-camera-controls-and-rigs`, `threejs-procedural-*`, إلخ |
| `blender-skills` | 32 | *(غير مطلوبة لهذا الـ redesign — لا نحتاج ملفات Blender)* |
| `.agents/skills` (المشروع) | 2 | `supabase`, `supabase-postgres-best-practices` *(مجمّد — لا نلمس DB)* |
| Antigravity built-in | 21 | `agy-customizations`, `antigravity_guide`, `automation`, `conversations`, `generative_ui`, إلخ |

### جدول الـ Skills المختارة (قرأتها بالفعل وهستخدمها فين وليه)

| الـ Skill | اتقرأت؟ | هستخدمها فين | ليه |
|---|---|---|---|
| `using-agent-skills` | ✅ | إدارة كل المراحل | ضبط الـ workflow، إظهار الافتراضات، عدم القفز للكود قبل الموافقة |
| `planning-and-task-breakdown` | ✅ | Phase 0 (الخطة) | تقسيم التنفيذ إلى Phases قابلة للتحقق بنقاط توقف واضحة |
| `frontend-design` | ✅ | Phase 1–4 (الهوية والـ Landing) | تفادي القوالب الجاهزة والـ AI aesthetics، وبناء نظام typography/spacing مميز |
| `frontend-ui-engineering` | ✅ | Phase 1–4 (الـ components والصفحات) | فصل العرض عن المنطق، accessibility، states (empty/loading/error) |
| `threejs` + `threejs-choose-skills` | ✅ | Phase 2–3 (هندسة الـ 3D) | اختيار أقل مجموعة سببية (Canvas واحد + shader particles) وتوثيق حدود التوافق (WebGL + React 18) |
| `threejs-shaders` | ✅ | Phase 2 (Particle Morph Shader) | كتابة GLSL vertex/fragment shader بـ morph targets وخفيف على GPU بدل تحديث آلاف النقاط على CPU |
| `threejs-react-three-fiber` | ✅ | Phase 2–3 (R3F wrapper) | إدارة دورة حياة `<Canvas>`, `dpr`, `frameloop`, cleanup، وتوافق R3F v8 مع React 18 |
| `threejs-scroll` | ✅ | Phase 3 (Scroll Story) | مصدر scroll واحد (GSAP ScrollTrigger)، خريطة progress من 0→1، و`prefers-reduced-motion` |
| `threejs-performance` | ✅ | Phase 2 & 5 (الأداء) | قياس `renderer.info` (draw calls/points/memory)، إيقاف الريندر خارج الشاشة، وbudget الموبايل (4k particles, DPR ≤ 1.5) |
| `gsap-timeline` + `gsap-scrolltrigger` | ✅ | Phase 3 (Story Choreography) | تنسيق تحوّل الـ morph targets وScore Ring مع Scroll بدون scroll-jacking |
| `gsap-react` | ✅ | Phase 2–3 (تكامل Next.js) | استخدام `useGSAP` و`scope` وcleanup أوتوماتيكي ومنع أخطاء SSR |
| `gsap-performance` | ✅ | Phase 3 & 5 | تحريك `transform`/`opacity` فقط + `quickTo()` للماوس + تجنب layout thrashing |
| `performance-optimization` | ✅ | Phase 5 (QA) | التحقق من LCP ≤ 2.5s وCLS ≤ 0.1 وINP ≤ 200ms على الموبايل |
| *(لاحقًا في Phase 5)* `webapp-testing` / `code-review-and-quality` | مقرر | Phase 5 (QA النهائي) | التقاط screenshots قبل/بعد لكل route في `ar`/`en` وعلى 390px و1440px |

> **ملاحظة توافق مهمة:** skills `threejs-*` الحديثة تستهدف r185/r186 وR3F 9 (React 19). مشروعنا هنا React `18.3.1`، فهنلتزم بالمثبت والآمن: `three` (`^0.169.0`–`^0.170.0`) + `@react-three/fiber@8` + `@react-three/drei@9` مع WebGL2 `ShaderMaterial` (لا WebGPU).

---

## 2) فحص المراجع الـ 3 (مشاهدة فعلية بالمتصفح + Screenshots)

### ملخص صريح للتحميل والتفاعل

| المرجع | حالة الفتح | هل الـ WebGL/الحركة شغالة حيًا؟ | الترخيص الظاهر | قرار الاستخدام |
|---|---|---|---|---|
| **Vesper** | ✅ فتح (HTTP 200) | ❌ **فيديو MP4 مسجّل** داخل مودال Template مدفوع (`vesper-06e69bbad0.mp4`) — ليس canvas تفاعلي حي على الصفحة | `Premium` · `Commercial licence` | **اتجاه بصري أساسي** (إلهام فقط بدون نسخ) |
| **Solenne Orb** | ✅ فتح (HTTP 200) | ⚠️ **رندر 3D ثابت بدون hover** إلا بعد الضغط داخل الـ iframe (`"Press on the canvas to focus and interact"` — غير مدعوم الضغط داخل cross-origin iframe في أداة الفحص) | `CC BY 4.0` (by `leoreedmo`) | **إلهام فقط / اختياري لاحقًا** (نبنيه بـ Three.js أو نستعمل `.splinecode` لو قررت تعمل remix) |
| **Percentage Glass Column** | ✅ فتح (HTTP 200) | ⚠️ **رندر 3D ثابت** بنفس حاجز `"Press on the canvas to focus and interact"` | `CC BY 4.0` (by `serkanhursgunel`) | **موصى باستبعاده كـ embed** واستبداله بـ Score Ring أصلي مربوط بالـ state |

---

### أ) Vesper — `https://www.getlayers.ai/layer/vesper`

![Vesper Hero](references/vesper-hero.png)
![Vesper Edge-on Wave](references/vesper-wave.png)
![Vesper Spiral Galaxy](references/vesper-spiral.png)

- **اللي شفته فعلًا:**
  - قالب مدفوع (`Upgrade to unlock`) يعرض فيديو preview (`vesper-06e69bbad0.mp4`). تحريك الماوس والـ scroll فوق الفيديو ما حركش الـ particles لأنها مش WebGL حي في صفحة الـ preview.
  - خلفية سوداء عميقة (`obsidian`) مع توهج teal خافت جدًا في الزوايا.
  - في الـ Hero: torus/حلقة 3D ضخمة من آلاف النقاط المضيئة بتتموّج عضوي، بتدرج لوني من mint-teal فوق لبنفسجي/indigo تحت.
  - في الفيديو: الـ particles بتتسطّح لموجة أفقية مضيئة، وبعدها بتتفتح لحلزون (spiral) مع 4 عدّادات (`91k`, `8.3`, `0.9`, `60`).
  - Layout واسع وفاضي حول العنصر الأساسي، وعنوان نظيف مع زرار أبيض صريح واحد.
- **اللي هناخده:**
  - المزاج السينمائي الـ dark والهدوء حول النقطة البصرية الأساسية.
  - فكرة **Canvas واحد** من particles بتتحوّل (morph) عبر الـ scroll لشرح فكرة واضحة.
  - العنوان HTML عادي وواضح فوق/بجانب الـ orb بدون انتظار تحميل الـ 3D.
- **اللي هنسيبه:**
  - أي لون **بنفسجي/indigo** (ممنوع تمامًا — هويتنا teal صافي + لون دافئ واحد فقط للفرص الساخنة).
  - الزخارف من نوع `[ LIVING INTERFACE ]` أو الـ ALL-CAPS micro-copy أو telemetry استعراضية (`91k Live particles`).
  - أي وصف يوحي بـ "thinking brain" أو ذكاء اصطناعي (منصتنا قواعد ثابتة بدون AI).

---

### ب) Solenne Orb — `https://community.spline.design/file/e78f4dc3-1f9e-4b35-bf2a-aaf985733f55`

![Solenne Orb](references/solenne-orb.png)

- **اللي شفته فعلًا:**
  - المشهد حمّل وظهر كرة زجاجية شفافة/frosted في المنتصف جواها نواة كروية مضيئة بلون amber، وحواليها حلقة مدارية رفيعة بتعكس شريطين أفقيين على أعلى وأسفل الكرة.
  - الخلفية بُني داكن (warm espresso). مكتوب تحتها `"S O L E N N E"` متباعدة الحروف + `"Concept project. Fictional brand."`.
  - **ملاحظة التفاعل:** الـ embed فيه رسالة `"Press on the canvas to focus and interact"`؛ تمرير الماوس من غير كليك ما لفّش الكرة، ولم نتمكن من اختبار الدوران داخل الـ cross-origin iframe. (ظهر أيضًا تشوّه أفقي لحظي وقت تغيير حجم الشاشة قبل ما يرجع طبيعي.)
- **اللي هناخده:**
  - الإحساس الزجاجي والحلقة المدارية حول النواة — لو حابب نضيف لمسة depth ناعمة داخل/حول مركز الـ Orb في الـ Hero أو كـ visual focal point.
  - إمكانية تمثيل "حرارة الفرصة" بنواة دافئة جدًا خفيفة عند `HOT` فقط (مستبدلًا بـ teal للباقي).
- **اللي هنسيبه:**
  - الخلفية البنية/espresso.
  - حاجز الـ "Press to focus" بتاع Spline embeds.
  - التباعد بين الحروف (letter-spacing) وكتابة Brand داخل الـ 3D scene.

---

### ج) Percentage Glass Column — `https://community.spline.design/file/08a7c891-0243-4f91-9d49-88bfcf2b756d`

![Percentage Glass Column](references/percentage-glass-column.png)

- **اللي شفته فعلًا:**
  - خلفية بيضاء ناصعة، و3 أعمدة أسطوانية من زجاج frosted (واحد طويل أبيض/بنفسجي فاتح، واحد متوسط بحافة زرقاء، وواحد قصير أزرق cobalt متدرج لأبيض)، وقدامهم قرص دائري عليه علامة `%` زرقاء.
  - نفس حاجز `"Press on the canvas to focus and interact"` — بدون أي حركة عند تمرير الماوس أو الـ scroll.
- **اللي هناخده:**
  - مجرد فكرة "مادة زجاجية نظيفة تشرح رقم/نسبة" — ممكن نستلهم منها لمسة شفافية خفيفة جدًا في شرائط/قطع Score Ring أو كرت التقييم على الخلفية الـ dark.
- **اللي هنسيبه:**
  - الخلفية البيضاء واللون الأزرق cobalt والقرص `%` — بعيدين تمامًا عن مزاج Vesper الداكن وعن palette الموقع.
  - **توصيتي الصريحة:** **ما نحطش Spline embed لـ Percentage Glass Column**. تنفيذ الـ Score Ring كـ SVG/Canvas تفاعلي مرتبط مباشرةً بدالة `calculateDemoScore` الموجودة أسرع بمراحل، أدق في RTL والـ accessibility، ومفيش تكلفة تحميل `.splinecode` ولا حاجز click-to-focus ولا كسر للـ CSP.

---

## 3) Audit للموقع الحالي (قبل التغيير)

### خريطة الـ Routes الحالية (26 route تطبيق + صفحات SEO/Auth)

| المجموعة | الـ Routes | الدور | الحالة البصرية/UX الحالية (من screenshots) |
|---|---|---|---|
| **Public / Marketing** | `/`, `/pricing`, `/blog`, `/blog/[slug]`, `/privacy`, `/terms` | زائر | `/` نظيف في أول شاشة لكن 11 section مكررة تحته؛ `/pricing` فيه flickering skeleton و401 في الكونسول لو غير مسجل + نصوص `[قيمة مطلوبة]` ظاهرة! |
| **Public Leads Hub** | `/leads` (logged out), `/leads/[id]/[category]` | زائر | دليل SEO عام للفرص المموّهة (أسماء مقنّعة). |
| **Auth** | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email` | زائر | بطاقة فاتحة بسيطة في الوسط، بدون استمرارية بصرية مع الـ Landing. |
| **Developer App** | `/onboarding`, `/dashboard`, `/dashboard/analytics`, `/leads`, `/leads/[id]`, `/my-leads` *(+ redirect `/pipeline`)*, `/subscription` *(+ redirect `/credits`)*, `/settings` | مطور | نظيف وظيفيًا بس مزدحم في الكروت والإحصائيات؛ ألوان فاتحة فقط (مفيش dark mode)؛ بعض اللخبطة في الشرح والسعر عند الشراء. |
| **Admin** | `/admin`, `/admin/leads`, `/admin/duplicates`, `/admin/quality`, `/admin/matching`, `/admin/rules`, `/admin/sources`, `/admin/users`, `/admin/plans`, `/admin/payments`, `/admin/reports`, `/admin/analytics` | أدمن | موحّد جزئيًا لكن محتاج توحيد components وتصحيح تسرب كلمات إنجليزي/بيانات اختبارية واختلالات بسيطة. |
| **Living Style Guide** | `/design-system` | داخلي | يحتاج تحديث للـ tokens الجديدة (مع دعم light/dark وRTL/LTR). |

### لقطات قبل التغيير (موجودة بالفعل في `docs/audits/evidence/`)

- **Landing (Desktop AR):** [route_landing_ar_desktop_1440.png](../audits/evidence/route_landing_ar_desktop_1440.png) — *11 section متتالية بتكرر نفس الفكرة؛ سطر الجودة مكتوب جنبه `• ساخنة` (خلط بين الحرارة وجودة البيانات!)*
- **Landing (Mobile AR):** [route_landing_ar_mobile_390.png](../audits/evidence/route_landing_ar_mobile_390.png) — *الـ navbar على الموبايل بيخبي "تسجيل الدخول" وروابط "الأسعار/الأسئلة" تمامًا (مفيش hamburger menu)*
- **Score Lab (Desktop AR):** [journey_a_02_score_lab_toggle.png](../audits/evidence/journey_a_02_score_lab_toggle.png) — *قسم داكن معزول عن باقي الصفحة الفاتحة؛ الـ controls تشتغل كويس لكن العرض أرقام وأشرطة مسطحة*
- **Pricing (Desktop AR):** [route_pricing_ar_desktop_1440.png](../audits/evidence/route_pricing_ar_desktop_1440.png) — *الأسعار واضحة وتكلفة النقطة موجودة، لكن مفيش مقارنة سريعة "النقطة بتفتحلك إيه؟" جنب السعر*
- **Dashboard (Desktop AR):** [route_dashboard_ar_desktop_1440.png](../audits/evidence/route_dashboard_ar_desktop_1440.png) — *6 `StatTile` محشورة في صف واحد ("الفرص الدافئة: 0" واخدة نفس وزن "الساخنة: 250")؛ عنوان القسم "الإعدادات" مكرر فوق عنصر "الإعدادات"*
- **Leads Feed (Desktop AR):** [route_leads_ar_desktop_1440.png](../audits/evidence/route_leads_ar_desktop_1440.png) — *كروت مزدحمة بـ badges وقطع أسماء مختلط عربي/إنجليزي مقصوص بـ `...`؛ بطاقة "Pearl Dental" فيها chips متناقضة بصريًا (`لا يمتلك موقعاً` + `يمتلك موقعاً قديماً`!)؛ سبب سعر الفتح مش ظاهر عند الزرار*
- **Lead Detail (Desktop AR):** [route_leads_cmv13ybbp012jtxt4uso3tpfb_ar_desktop_1440.png](../audits/evidence/route_leads_cmv13ybbp012jtxt4uso3tpfb_ar_desktop_1440.png) — *ممتاز كمنطق (تحليل الدرجة واضح)، لكن يحتاج هدوء وتوضيح أقوى لسبب تكلفة الـ 5 نقاط وإمكانية التقرير*
- **My Leads / Pipeline (Desktop AR):** [route_my-leads_ar_desktop_1440.png](../audits/evidence/route_my-leads_ar_desktop_1440.png) — *bug تكرار الرقم: `"إجمالي الصفقات المفتوحة: 5 5 عملاء"`؛ الأعمدة الأفقية بتقص العمود الرابع على 1440px*
- **Subscription (Desktop AR):** [route_subscription_ar_desktop_1440.png](../audits/evidence/route_subscription_ar_desktop_1440.png) — *مكتوب `"تُضاف النقاط فورياً بعد الدفع"` و`"تجديد تلقائي"` وده مش متوافق مع نظام التحويل اليدوي!*
- **Settings (Desktop AR):** [route_settings_ar_desktop_1440.png](../audits/evidence/route_settings_ar_desktop_1440.png) — *عناوين مرقّمة (`1. الخدمات المقدمة`) ومفيش أي زرار إلغاء اشتراك رغم وعد الـ FAQ*
- **Admin Overview (Desktop AR):** [route_admin_ar_desktop_1440.png](../audits/evidence/route_admin_ar_desktop_1440.png) — *8+ أرقام متشابهة الوزن؛ مفيش توحيد تام في حالة READY/كاش*
- **Admin Duplicates (Desktop AR):** [route_admin_duplicates_ar_desktop_1440.png](../audits/evidence/route_admin_duplicates_ar_desktop_1440.png) — *تسرب إنجليزي `MEDIUM` في الواجهة العربية وبيانات test في المصدر*

*(ملاحظة إضافية من `docs/audits/UX_AUDIT.md`: كان فيه 4 قضايا مفتوحة منها 401 على `/pricing` قبل الدخول، ومشكلة CSP مع Google Fonts — لاحظ إن `next.config.mjs` حاليًا فيه `connect-src 'self'`، ده لازم يترفع لو هنحمّل Spline، ونتأكد في Phase 5 إن `IBM Plex Sans Arabic` متحمل محليًا عبر `next/font/google` بدون أخطاء CSP.)*

---

## 4) الرحلة الحالية مقابل الرحلة الجديدة (هدف أول 10 ثواني)

### الرحلة الحالية (ونقط الحيرة)
```
زائر يدخل /
 → يقرأ hero + كرت مثال توضيحي (كويس، لكن مكتوب "ساخنة" في صف الجودة!)
 → يعدي على: Stats → Problem Strip → How It Works (3 tabs) →
    [فجأة خلفية غامقة] Score Lab → [رجوع أبيض] Matching →
    Ownership tabs → Pricing → Commitments (We Do / We Don't) →
    9 FAQs كلها مفتوحة (open!) → Final CTA
```
**نقط الحيرة الأساسية:**
1. **إرهاق بصري وتكرار:** فكرة «بننقّي وبنقيّم وبنطابق» بتتشرح 3 مرات (Problem + How It Works + Commitments).
2. **التغيير المفاجئ بين الفاتح والداكن:** فقط قسم Score Lab داكن، فيبان كأنه قسم ملصق من موقع تاني.
3. **الأسئلة الشائعة مفتوحة كلها افتراضيًا (`<details open>`):** صفحة طويلة جدًا على الموبايل.
4. **غموض السعر/النقاط:** «استخدام نقطة رصيد يمنحك وصولاً لفرصة» في FAQ متناقض مع 5 (مشترك) و25 (حصري) و1 (زيارة ميدانية).
5. **ثقة متضررة بسبب وعود غير متطابقة مع الكود:** دفع فوري/فيزا/إلغاء بنقرة/نصوص `[قيمة مطلوبة]`.
6. **تشتت داخل `/dashboard` و`/leads`:** الإحصائيات كلها نفس الحجم البصري؛ Logout مش واضح في الـ Topbar مباشرةً؛ شريط الموبايل في الصفحات العامة يفتقر قائمة تنقّل.

### الرحلة الجديدة (أول 10 ثواني واضحة)
```
ثانية 0–2: العنوان HTML فوري + Orb متفاعل من particles + زرار أساسي واحد ("إنشاء حساب") وثانوي ("شوف مثال")
ثانية 3–6: Scroll طبيعي يحوّل نفس سحابة الـ particles:
           متبعترة (المشكلة) ← تندمج (التنقية) ← تتجمّع حلقة 85 (التقييم)
ثانية 7–10: المستخدم يغيّر مواصفات نشاط في المختبر التفاعلي والـ Score Ring بيتحرك فوراً
            → يتأكد إن النظام قواعد ثابتة بدون AI وبدون تخمين
            → يشوف المطابقة (المؤهل يطلع، غير المؤهل يخرج)
            → يشوف الأسعار + "النقطة بتفتحلك إيه" + FAQ مطوية + CTA أخير
```

**الهدف المحقق:** في أول 10 ثواني يفهم:
- **إيه المنتج؟** منصة تجيبلك أنشطة تجارية في مصر محتاجة موقع إلكتروني فعلًا، وتقولك ليه.
- **ليه أصدّقه؟** قواعد ثابتة وقابلة للتفسير (85 = +45 + +21 + +14 + +5)، بدون ذكاء اصطناعي، ومثال توضيحي صريح.
- **أعمل إيه؟** يضغط «إنشاء حساب» أو ينزل يشوف المثال التفاعلي بنفسه.

---

## 5) الـ Sitemap الجديدة

```
Public (Dark Cinematic "Signal" Theme — مع fallback ثابت)
├── /                       Landing Scroll Story (7 محطات مترابطة، Canvas واحد)
├── /pricing                باقات + جدول مقارنة + "النقطة بتفتحلك إيه" + FAQ مطوية + شروط التحويل الحقيقية
├── /leads (logged out)     دليل SEO عام هادئ (بدون 3D)
├── /leads/[id]/[category]  صفحات SEO قطاعية (بدون 3D)
├── /blog, /blog/[slug]     المقالات (تحسين قراءة فقط)
├── /privacy, /terms        السياسات (تحسين قراءة فقط)
└── /login, /register, /forgot-password, /reset-password, /verify-email   Auth بنفس الهوية الداكنة الهادئة

Developer App (Calm Theme — Light & Dark Toggle — بدون 3D أو scroll effects)
├── /onboarding             معالج الإعداد (بدون تغيير خطوات)
├── /dashboard              نظرة مركزة: رصيدك + أفضل الفرص المطابقة + آخر الصفقات
├── /dashboard/analytics    تحليلات الأداء
├── /leads                  قائمة/كروت هادئة + فلترة سريعة + سعر الفتح وسببه عند الزرار
├── /leads/[id]             تفاصيل الفرصة + Score Ring هادئ (SVG) + سبب السعر + حوار الشراء + timeline
├── /my-leads               Kanban نظيف (مع إصلاح تكرار العداد + تمرير سلس)
├── /subscription           باقتك + شحن الرصيد (توضيح التحويل اليدوي) + سجل الحركات
└── /settings               الملف الشخصي + التفضيلات + تغيير كلمة المرور + Logout واضح

Admin (Unified Components Only — Light & Dark متاح عبر نفس tokens)
└── /admin, /admin/leads, /admin/duplicates, /admin/quality, /admin/matching,
    /admin/rules, /admin/sources, /admin/users, /admin/plans, /admin/payments,
    /admin/reports, /admin/analytics

Internal
└── /design-system          Living Style Guide (Dark + Light + RTL + LTR + كل الحالات)
```

---

## 6) Wireframes نصية لكل صفحة رئيسية

### 6.1 Landing (`/`) — 7 Sections فقط (دمجنا Problem + How It Works + Commitments المتكررة)

> **خلفية صفحة واحدة متصلة:** Canvas واحد `fixed` / `sticky` للـ particles (`#061312`) يتغيّر شكله مع الـ scroll من Section 1 لـ 6، ثم يهدأ تمامًا عند الأسعار والـ FAQ.

```
[Sticky Glass-Dark Navbar: Leads4dev | كيف يعمل · الأسعار · استكشف | AR/EN | دخول | إنشاء حساب (1 primary)]
   (على الموبايل: [Leads4dev] [AR/EN] [Menu drawer] — كل الروابط متاحة!)

┌─ 1. HERO (100svh, بدون انتظار الـ 3D) ──────────────────────────────────┐
│  [HTML فوري فوق سحابة Particles عاملة شكل Orb]                          │
│  اعرف أي نشاط تجاري يحتاج موقعاً، ولماذا.                               │
│  تجمع Leads4dev بيانات الأنشطة التجارية في مصر، وتنقيها وتقيّمها        │
│  بقواعد ثابتة، ثم تطابقها مع تخصصك ومدينتك.                            │
│  [ إنشاء حساب ]   ( شوف مثال ↓ )                                        │
│  سطر ثقة صغير: قواعد ثابتة وشفافة. بدون ذكاء اصطناعي.                   │
│  (Optional subtle glass hint داخل الـ orb — لو اعتمدنا Solenne/Three)    │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 2. المشكلة (Noise) ────────────────────────────────────────────────────┐
│  [Particles تتبعتر وتكرر نقط متباعدة ومتشابهة في الخلفية]               │
│  قوائم العملاء المعتادة مليانة ضوضاء.                                   │
│  3 جمل قصيرة فقط (بدون 3 كروت متشابهة ثقيلة):                           │
│   • نفس النشاط متكرر بأسماء وأرقام مختلفة                               │
│   • أرقام قديمة أو مغلقة                                                │
│   • أنشطة عندها مواقع حديثة بالفعل                                      │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 3. التنقية (Deduplication) ────────────────────────────────────────────┐
│  [Particles بتتجمع؛ زوجين من السجلات المتشابهة يندمجوا في سجل واحد]    │
│  سجلّان لنفس العيادة → فرصة واحدة موثّقة.                              │
│  [بطاقة مثال توضيحي قبل الدمج: أ + ب]  ──دمج──►  [بطاقة موحّدة واحدة]   │
│  شارة صريحة: «مثال توضيحي»                                              │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 4. التقييم (Score Ring = 85) ──────────────────────────────────────────┐
│  [Particles تترتب على محيط حلقة]                                        │
│  ليه الفرصة دي واخدة 85؟                                                │
│        ╭──── 85 / 100 ────╮      +45  لا يوجد موقع إلكتروني             │
│        │  [4 قطع مضيئة]   │      +21  120 تقييماً على جوجل              │
│        ╰──────────────────╯      +14  3 فروع                            │
│         ساخنة · مثال توضيحي       +5  تطابق القطاع والنطاق الجغرافي     │
│  سطر واحد: جودة البيانات (مُحدّثة منذ 3 أيام) منفصلة عن درجة الفرصة.    │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 5. المختبر التفاعلي (Score Lab — منطق demoRules كما هو) ──────────────┐
│  جرّب القواعد بنفسك                                                     │
│  [Presets: عيادة أسنان | مطعم | مركز تدريب]                             │
│  ┌─ Controls ───────────────┐  ┌─ Live Result (aria-live) ────────────┐ │
│  │ لديه موقع إلكتروني [o ]  │  │  [Score Ring حي بيتحرّك مع كل تغيير] │ │
│  │ التقييمات  [-] 120 [+]   │  │   فرصة البيع: 85 (ساخنة)             │ │
│  │ الفروع     [-]   3 [+]   │  │   جودة البيانات: 95 (حديث)           │ │
│  │ آخر تحقق   [===•===] 3ي  │  │   تفكيك الأوزان (+45/+21/+14/+5)     │ │
│  └──────────────────────────┘  └──────────────────────────────────────┘ │
│  «مثال توضيحي — نفس المدخلات تعطي نفس النتيجة دائماً»                   │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 6. المطابقة (Matching) ────────────────────────────────────────────────┐
│  [Particles تصفّي؛ نقط غير المؤهلة تخفت وتخرج بره الإطار]               │
│  الفرصة المناسبة لتخصصك بس.                                            │
│  [ملف مطور: القاهرة · مواقع طبية · حد أدنى 10,000 ج.م]  (مثال توضيحي)   │
│  ✓ عيادة النور — مطابقة 94% (مؤهلة)                                     │
│  ✓ معمل دلتا   — مطابقة 86% (مؤهلة)                                     │
│  ✕ مصنع الإسكندرية — خارج النطاق الجغرافي (خارج القائمة)                │
└─────────────────────────────────────────────────────────────────────────┘

┌─ 7. الأسعار → FAQ (مطوية) → CTA أخير + Footer ─────────────────────────┐
│  الأسعار: شريط سريع "النقطة بتفتحلك إيه؟" (1 زيارة · 5 مشترك · 25 حصري)│
│           4 باقات (Pro مميزة بحد واضح + سبب) + رابط "قارن كل التفاصيل" │
│  FAQ: Accordion مطوية افتراضياً (أهم 6 أسئلة حقيقية وموثقة من الكود)   │
│  CTA أخير: ابدأ بحساب مجاني (3 نقاط للتجربة) + [ إنشاء حساب ]          │
│  (لو `stats` الحقيقية > 0 نعرض سطر أرقام صغير موثّق «إطلاق تجريبي» فقط) │
└─────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Pricing (`/pricing`)
```
Navbar (Dark Signal)
Header: باقات بسيطة برصيد نقاط واضح (بدون skeleton flicker لو غير مسجل!)
Strip: "النقطة بتفتحلك إيه؟"
  [ 1 نقطة  → زيارة ميدانية (بدون هاتف) ]
  [ 5 نقاط  → فرصة مشتركة (حتى 3 مطورين) ]
  [ 25 نقطة → فرصة حصرية (لك وحدك وتُغلق فوراً) ]
4 Package Cards (Pro highlighted) — مع توضيح صادق للدفع (تحويل إنستاباي/محفظة ومراجعة)
Compact Comparison Table (المجانية / البداية / الاحترافية / الشركات)
Policies Grid (سياسات موثّقة فقط — بدون [TODO] وبدون وعود غير منفذة!)
FAQ Accordion (مطوية افتراضياً) + Link لـ /privacy
Footer
```

### 6.3 `/leads` (Authenticated — Calm Light/Dark, NO 3D)
```
AppShell [Sidebar | TopBar: عنوان · رصيد النقاط · Theme Toggle · AR/EN · إشعارات · Logout واضح]
PageHeader: استكشاف الفرص + زر مسار صفقاتي
Compact FilterBar (بحث + chips سريعة + فلاتر متقدمة drawer + Grid/Table toggle)
Lead Card Grid (2–3 cols max):
  ┌──────────────────────────────────────────┐
  │ اسم النشاط (بـ <bdi> نظيف، بدون قصّ سيئ) │
  │ التصنيف · المدينة/الحي         [85 ساخنة]│
  │ [مشترك: متبقي 2/3]   [مُحدّث منذ 4 أيام] │
  │ سبب واحد أو اتنين متمايزين فقط (لا تكرار)│
  │ ──────────────────────────────────────── │
  │ 5 نقاط (فرصة مشتركة)       [ عرض الفرصة ]│
  │ (tooltip/why عند السعر يوضح القاعدة)     │
  └──────────────────────────────────────────┘
Empty / Skeleton / Error Banner مع زر Retry لكل حالة
```

### 6.4 `/dashboard` (Calm Light/Dark, NO 3D)
```
AppShell
PageHeader: مرحباً + زر أساسي واحد (استكشاف الفرص)
Primary KPIs (3 فقط بحجم واضح، بدل 6 متزاحمة):
  [رصيد النقاط]   [فرص مطابقة لك]   [صفقاتك المفتوحة]
2-column layout (8/4):
  Start (8): أبرز الفرص المطابقة (MatchRow هادئة + سعر الفتح وسببه + معاينة)
  End   (4): ملخص الباقة والرصيد + آخر الصفقات (Stages واضحة)
Empty / Skeleton / Error States كاملة
```

### 6.5 `/admin/*` (توحيد Components فقط)
```
AppShell (Admin nav بدون تكرار، Logout واضح، Theme Toggle)
استخدام نفس: PageHeader, StatTile, Table, FilterBar, Badge, Dialog, EmptyState, Skeleton
تصحيح تسربات اللغة في /admin/duplicates (مثل MEDIUM → متوسط)
لا 3D، لا scroll effects، لا تعديل منطق APIs.
```

---

## 7) الـ Design Tokens المقترحة واختبار Contrast (WCAG AA)

### 7.1 Dark Cinematic Palette (`[data-theme="dark"]` — الافتراضي للـ Landing/Pricing/Auth، واختياري في التطبيق)

| Token | Hex | الاستخدام |
|---|---|---|
| `--bg-canvas` | `#061312` | خلفية الصفحة الأساسية |
| `--bg-surface` | `#0C201F` | سطح الكروت والأقسام المرتفعة |
| `--bg-surface-elevated` | `#122D2B` | hover / dialogs / popovers |
| `--brand-primary` | `#62C0BE` | الأزرار الأساسية والروابط والـ accents |
| `--brand-light` | `#CBF5F4` | hover / highlights / أطراف الـ particles |
| `--brand-deep` | `#1D5857` | خلفيات ناعمة وأزرار ثانوية مملوءة |
| `--text-primary` | `#EAF6F5` | العناوين والنص الأساسي |
| `--text-secondary` | `#9FC2C0` | النص المساعد |
| `--text-muted` | `#729997` | placeholders/metadata (AA+) |
| `--border-subtle` | `rgba(98,192,190,0.14)` | حدود رفيعة |
| `--border-strong` | `rgba(98,192,190,0.28)` | حدود hover/focus |
| `--accent-hot` | `#F4B266` | **اللون الدافئ الوحيد** — لشارة `HOT` ونقطة التمييز الساخن فقط |
| `--danger-bg` / `--danger-fg` | `#2A1212` / `#F2A3A3` | أخطاء وإجراءات حذف فقط |

### 7.2 نتائج قياس Contrast الفعلية (محسوبة رياضيًا)

| الزوج (Foreground على Background) | النسبة | WCAG AA (4.5:1) |
|---|---|---|
| `#EAF6F5` على `#061312` (نص أساسي على خلفية) | **17.12:1** | ✅ AAA |
| `#EAF6F5` على `#0C201F` (نص أساسي على سطح) | **15.30:1** | ✅ AAA |
| `#9FC2C0` على `#061312` (نص ثانوي) | **9.87:1** | ✅ AAA |
| `#9FC2C0` على `#0C201F` (نص ثانوي على سطح) | **8.82:1** | ✅ AAA |
| `#729997` على `#061312` (muted) | **6.06:1** | ✅ AA |
| `#729997` على `#0C201F` (muted على سطح) | **5.41:1** | ✅ AA |
| `#061312` على `#62C0BE` (زرار أساسي) | **8.83:1** | ✅ AAA |
| `#061312` على `#CBF5F4` (hover زرار) | **16.14:1** | ✅ AAA |
| `#62C0BE` على `#061312` (روابط) | **8.83:1** | ✅ AAA |
| `#62C0BE` على `#0C201F` (روابط على سطح) | **7.89:1** | ✅ AAA |
| `#CBF5F4` على `#1D5857` (نص على brand-deep) | **6.93:1** | ✅ AA+ |
| `#F4B266` على `#061312` (HOT badge نص) | **10.28:1** | ✅ AAA |
| `#061312` على `#F4B266` (HOT badge خلفية) | **10.28:1** | ✅ AAA |
| `#F2A3A3` على `#2A1212` (danger) | **8.83:1** | ✅ AAA |
| `#FFFFFF` على `#1D5857` (زرار Light Mode) | **8.12:1** | ✅ AAA |
| ⚠️ `#FFFFFF` على `#62C0BE` *(ممنوع)* | **2.14:1** | ❌ FAIL |

### 7.3 Light Mode Palette (`[data-theme="light"]` لـ `/leads` و`/dashboard` و`/admin`)
نحتفظ بالـ tokens الفاتحة الموجودة حاليًا في `src/styles/tokens.css` (`--n-25: #F5F8F8`, `--n-0: #FFFFFF`, `--teal-700: #1D5857`, `--n-800: #1B2B2B`) لأنها متوازنة وAA+ بالفعل، ونضيف مفتاح تبديل `Light / Dark` في `TopBar` يتحفظ في `localStorage` بدون تعديل الـ backend.

### 7.4 Typography
- **IBM Plex Sans Arabic** (موجود ومحمل عبر `next/font/google`) لكل النصوص العربية والإنجليزية.
- **IBM Plex Mono** فقط للـ IDs/codes.
- **Western digits (0–9)** + `tabular-nums` + `.ltr-iso` للأرقام والإيميلات والأسعار والدلتا (`+45`).
- لا `letter-spacing` على العربي، لا ALL-CAPS، لا `truncate` بدون `title`.

---

## 8) المكتبات والخطة التقنية والأداء

### المكتبات المطلوبة (لـ Phase 1/2 — بدون upgrade لـ Next 14 أو Tailwind 3)

| المكتبة | الإصدار | السبب |
|---|---|---|
| `three` | `^0.169.0` | محرك WebGL خفيف مع `ShaderMaterial` للـ particles (متوافق مع drei v9) |
| `@types/three` | `^0.169.0` | TypeScript types |
| `@react-three/fiber` | `^8.17.10` | ربط Three.js بـ **React 18.3.1** |
| `@react-three/drei` | `^9.114.0` | أدوات مساعدة خفيفة (لو احتجنا) |
| `gsap` | `^3.12.5` | `ScrollTrigger` + timeline بدون scroll-jacking |
| `@gsap/react` | `^2.1.1` | `useGSAP` + cleanup آمن في Next.js |
| `@splinetool/react-spline` *(مؤجّلة)* | فقط إذا قررت توريد `.splinecode` | غير مطلوبة إذا نفذنا Orb/Ring بالكامل بـ Three.js |

### استراتيجية الأداء (شروط القبول)
1. **LCP ≤ 2.5s / CLS ≤ 0.1 على موبايل:**
   - عنوان الـ Hero والأزرار HTML/CSS خالص يظهر في أول paint قبل أي JS للـ 3D.
   - تحميل `SignalCanvas` بـ `next/dynamic(..., { ssr: false })` + `requestIdleCallback` بعد أول رسم.
   - حجز مساحة الـ container بأبعاد ثابتة (`min-h-[100svh]` أو `aspect`) لمنع CLS.
2. **صورة Fallback + إيقاف خارج الشاشة:**
   - Fallback SVG/WebP خفيف يظهر فورًا أثناء التحميل، أو لو WebGL فشل، أو مع `prefers-reduced-motion: reduce`.
   - `IntersectionObserver` + `document.visibilitychange` يوقف الـ render loop لما الـ canvas يخرج من الشاشة أو التاب يتخبّى.
3. **ميزانية الـ GPU:**
   - Desktop: `12,000 – 15,000` particle في **draw call واحد** (`THREE.Points` + `BufferGeometry` بـ attributes للـ morph targets).
   - Mobile (`< 768px`): `~4,000` particle، و`dpr={[1, 1.5]}`.
   - Shader يحسب الـ interpolation (`uMorphNoise → uMorphMerge → uMorphRing → uMorphMatch`) + حركة الماوس على **GPU مباشرةً** (صفر تحديث array على CPU كل frame).
4. **No Scroll-Jacking:**
   - Scroll طبيعي 100% للمتصفح؛ `ScrollTrigger` يقرأ `progress` فقط (`scrub: 0.6` ناعم) بدون hijacking للـ wheel أو `scroll-behavior` قسري.
   - `ScrollTrigger.config({ ignoreMobileResize: true })` لمنع القفز مع شريط عنوان الموبايل.
5. **أثر الـ CSP في `next.config.mjs`:**
   - لو استخدمنا `.splinecode` مستضاف على `prod.spline.design` هنحتاج نعدّل `connect-src` (وده ملف config — هنستأذنك فيه). لو Three.js فقط: **لا نحتاج أي دومين خارجي في CSP**!

---

## 9) قائمة الوعود في الـ Copy اللي الكود مش بينفذها (أو متناقضة)

تم التحقق مباشرة من `src/messages/ar.json`, `src/messages/en.json`, `src/app/api/`, `src/lib/payment/provider.ts`, `src/lib/claims/pricing.ts`, `src/lib/claims/refund-service.ts`:

| # | النص / المفتاح الحالي | الوعد المذكور | الواقع في الكود | التوصية في الـ Redesign |
|---|---|---|---|---|
| 1 | `pricing.paidPlanNotice` & `subscription` page | «تُضاف النقاط **فوراً** بعد الدفع» | في الإنتاج (`NODE_ENV=production`) `POST /api/subscription` يرفض الباقات المدفوعة بـ `SANDBOX_PAYMENT_FORBIDDEN`. المتاح فعليًا هو رفع إيصال تحويل (`POST /api/subscription/transfer`) بحالة **`PENDING`** حتى يوافق الأدمن يدويًا (`POST /api/admin/payments/[id]/approve`). | غيّر النص لـ: «تُضاف النقاط بعد مراجعة وتأكيد التحويل». |
| 2 | `pricing.transferReceiptSuccess` | «جاري مراجعته وتفعيل باقتك **فوراً**» | المراجعة يدوية وليست فورية (نفس النقطة 1). | غيّرها لـ: «تم استلام الإيصال، وتُفعّل باقتك بعد المراجعة». |
| 3 | `pricing.paymentMethodsDesc` | «نقبل إنستاباي، محافظ المحمول، **فوري، وبطاقات فيزا/ماستركارد**» | الكود فيه `INSTAPAY_WALLET` فقط (لا يوجد تكامل Fawry أو Visa/Mastercard حي). | اذكر فقط: «إنستاباي ومحافظ الهاتف (تحويل يدوي)» أو أوضح إن الكروت قادمة لاحقًا. |
| 4 | `pricing.cancellationPolicyDesc`, `landing.faqA9`, `pricing.faqA9` | «إلغاء الاشتراك **بنقرة واحدة** من صفحة الإعدادات» | **لا يوجد** endpoint إلغاء اشتراك ولا زرار إلغاء في `src/app/settings/page.tsx`! | شيل الوعد من الـ copy لحد ما يتنفذ في الـ backend، أو اذكر «تواصل معنا لإلغاء أو تعديل الباقة». |
| 5 | `pricing.faqA4` | «يقوم النظام **تلقائياً وبشكل فوري** برد نقاطك كاملة» | يتناقض مع `refund-service.ts` سطر 715 (`submitClaimRefundReport` يُنشئ `PENDING_MANUAL_REVIEW` بمراجعة يدوية هدفها 24 ساعة — **لا يوجد auto-refund**). | وحّد النص في `/` و`/pricing` ليقول: «تُراجع بلاغات الرقم الخاطئ يدويًا وتُرد النقاط بعد تأكيد عدم الصلاحية». |
| 6 | `pricing.taxPolicyDesc` & `pricing.pointsRolloverDesc` | **نصوص داخلية مسرّبة للـ UI!** `[قيمة مطلوبة: تأكيد شمول ضريبة 14 بالمائة مع المحاسبة]` و`[TODO: real value - ...]` | ظاهرة فعلًا في `ar.json` و`en.json` وتُعرض للزوار! | لازم تتنظف بقيمة حقيقية منك قبل الإطلاق. |
| 7 | `landing.faqA3` | «استخدام نقطة رصيد يمنحك وصولاً كاملاً لفرصة بيعية واحدة» | غلط/مضلل: النقطة الواحدة فقط لفرصة الزيارة الميدانية بدون هاتف؛ المشترك **5 نقاط**، الحصري **25 نقطة** (`src/lib/claims/pricing.ts`). | عدّل النص ليوضح الأسعار الـ 3 بالظبط. |
| 8 | `/subscription` (`StatTile`) | «**تجديد تلقائي**» تحت تاريخ انتهاء الفترة | لا يوجد recurring auto-charge في نظام التحويل اليدوي. | غيّرها لـ: «نهاية الفترة الحالية». |
| 9 | `landing.heroCardQuality` في الـ Hero | يظهر `• ساخنة` بجانب «حديث، تم التحقق منذ 3 أيام» | يخلط بين **جودة/حداثة البيانات** (`FRESH` / حديث) وبين **درجة الفرصة** (`HOT` / ساخنة). | اعرض `حديث` فقط في صف الجودة و`ساخنة` لشارة الفرصة. |
| 10 | `src/app/settings/page.tsx` & `TopBar.tsx` | رسائل hardcoded عربية (تغيير كلمة المرور + الإشعارات) | تتسرب عربي لما المستخدم يفتح بالإنجليزي! | انقلها لـ `ar.json` و`en.json` في Phase 4 (توحيد i18n نظيف 100%). |

*(بالإضافة إلى: bug `"5 5 عملاء"` في `/my-leads`، وبيانات `Phase 8 Test Directory Source` في `/admin/duplicates` — الأولى UI bug نصلحها في Phase 4، الثانية DB seed data لا نمسها التزامًا بتجميد الـ backend.)*

---

## 10) تعارضات مع القواعد القديمة + أسئلة محتاج قرارك فيها قبل Phase 1

### افتراضات وتعارضات مهمة (Surfacing Conflicts Explicitly)
1. **تعارض `LEADFORGE_DESIGN_SYSTEM.md` & `scripts/check-conformance.mjs` مع الـ Brief الجديد:**
   - القواعد القديمة في `AGENTS.md` / `check-conformance.mjs` تمنع تمامًا: الوضع الداكن في صفحات التسويق، أي glow/blur/backdrop-blur، أي خام hex/rgba خارج `tokens.css`، إلخ.
   - الـ Brief الجديد (`redesign/signal`) بيطلب اتجاه Vesper الداكن + particles بـ shader + زجاج خفيف/depth على الـ Landing + وضع light وdark في التطبيق.
   - **السؤال 1:** هل نعتمد `redesign/signal` كنسخة v2 من نظام التصميم (مع تحديث `tokens.css` وقواعد `check-conformance.mjs` فقط للـ landing/glass tokens المسموح بها، مع **الاستمرار الكامل** في منع: AI/sparkles، البنفسجي/الأخضر، الخصائص الفيزيائية `ml/mr/left/right`، وتسربات i18n)؟ أم تفضل نسيب `check-conformance.mjs` زي ما هو بدون تعديل (وقتها أي shader/canvas هيتعزل داخل ملفات مخصصة أو يُستثنى)؟

2. **Spline مقابل Three.js الخالص:**
   - بعد الفحص الحي، مشاهد Spline فيها حاجز `"Press on the canvas to focus and interact"`، وتحتاج `connect-src` خارجي في CSP، و`Percentage Glass Column` بعيد عن مزاج الموقع.
   - **السؤال 2:** موافق ننفّذ **Vesper particles + Solenne-inspired glass orb ring + Score Ring** بالكامل بـ Three.js + SVG (صفر خارجي، تفاعل مباشر مع الماوس بدون كليك، وأخف على الموبايل)، ولا عندك نية تعمل remix لـ **Solenne Orb** وتبعتلي رابط `.splinecode`؟

3. **اللون الدافئ الوحيد للفرص الساخنة (`HOT`):**
   - **السؤال 3:** هل موافق على `--accent-hot: #F4B266` (warm amber/sand — تباين 10.28:1 على `#061312` ومش برتقالي فاقع)، ولا تفضل درجة أهدأ زي clay/copper؟

4. **الوضع الافتراضي جوه التطبيق (`/leads`, `/dashboard`, `/admin`):**
   - **السؤال 4:** المستخدم لما يدخل `/leads` أو `/dashboard` لأول مرة، يفتح على **Light** (أريح لقراءة الجداول اليومية) مع زرار تبديل لـ **Dark**، ولا يفتح على **Dark** عشان يستمر نفس مزاج الـ Landing؟

5. **قيم الـ `[TODO]` والوعود في `/pricing` و`/`:**
   - **السؤال 5:** إيه الرد النهائي بخصوص:
     - ضريبة 14% (الأسعار شاملة ولا غير شاملة ضريبة؟)
     - ترحيل النقاط (بتترحّل فعليًا ولا بتنتهي بنهاية الشهر؟)
     - هل أعدّل نصوص الوعود الـ 5 في جدول قسم 9 (الدفع اليدوي / عدم وجود إلغاء بنقرة / المراجعة اليدوية للاسترداد / توضيح 1-5-25 نقطة)؟

6. **أقسام الـ Landing:**
   - **السؤال 6:** هل نحتفظ بشريط `Stats` الحقيقية (لو > 0) كسطر رشيق أسفل الـ Hero أو فوق الـ Footer مع شارة «إطلاق تجريبي» (عشان نحافظ على `tests/landing-truthful-claims.test.ts` أخضر)، ولا نشيله خالص؟ *(توصيتي: نخليه رشيق جدًا وتحت القصة قبل الأسعار حتى يظل الـ Hero هادئ).*

---

## 11) خطة التنفيذ المرحلية (كل phase بتخلص وتوقف عندها بمراجعة وscreenshots)

| Phase | المهام الأساسية | شروط القبول / التحقق | نقطة توقف |
|---|---|---|---|
| **Phase 0** *(تم)* | فحص المراجع الـ 3، Audit لكل الـ routes، مقارنة الوعود بالكود، `REDESIGN_PLAN.md` | كل الملفات والـ screenshots موثّقة بدون تعديل كود | ⏸ **نحن هنا** |
| **Phase 1** | تحديث `src/styles/tokens.css` + `tailwind.config.ts` (Dark/Light tokens، IBM Plex Sans Arabic، `--accent-hot`)، تحديث UI primitives (`Button`, `Card`, `Badge`, `Dialog`, `Skeleton`, `EmptyState`, `ThemeToggle`, `ScoreRing` SVG، `PublicNavbar` بمينيو موبايل، `TopBar`/`Sidebar` مع Logout واضح) + `/design-system` | `npm run typecheck`, `npm run check:i18n`, Contrast verified، لقطات `/design-system` بـ Dark/Light وRTL/LTR | ⏸ تقرير + screenshots |
| **Phase 2** | تثبيت `three`, `@react-three/fiber@8`, `@react-three/drei@9`, `gsap`, `@gsap/react` + بناء **Hero Prototype لوحده** (`SignalCanvas` + particle orb GLSL morph shader + mouse reactive + lazy load + fallback + `prefers-reduced-motion` + mobile 4k / DPR 1.5) | HTML يظهر فورًا، WebGL smooth، zero errors، لقطات Desktop + Mobile + Reduced Motion | ⏸ موافقتك على الـ Hero |
| **Phase 3** | باقي الـ Landing Scroll Story (المشكلة → التنقية → التقييم 85 → المختبر التفاعلي بـ ring حي → المطابقة → الأسعار + "النقطة بتفتحلك إيه" → FAQ مطوية → CTA أخير) + تنظيف `ar.json`/`en.json` وتعديل الوعود بعد موافقتك | `tests/landing-truthful-claims.test.ts` + `score-lab-accessibility.test.ts` + `check:i18n` عدّوا، scroll طبيعي بدون jacking | ⏸ تقرير + screenshots |
| **Phase 4** | `/pricing` (إصلاح 401/skeleton flicker للزائر + جدول مقارنة + توضيح النقاط) + `/leads` + `/leads/[id]` + `/dashboard` + `/my-leads` (إصلاح `5 5`) + `/subscription` + `/settings` + Auth + توحيد components في `/admin` + إزالة النصوص العربية hardcoded من `settings`/`TopBar` | كل الحالات empty/loading/error موجودة، Light & Dark شغالين، logout واضح، كل وظائف التطبيق شغالة | ⏸ تقرير + screenshots |
| **Phase 5** | QA شامل: `npm run build` + `npm run lint` + `npm run check:i18n` + `vitest` + قياس LCP/CLS على موبايل + screenshots قبل وبعد لكل route رئيسية (`ar`/`en`, `390px`/`1440px`) + مراجعة `code-review-and-quality` | LCP ≤ 2.5s، CLS ≤ 0.1، كل الاختبارات والـ build خضراء، صفر أخطاء كونسول | ⏸ تسليم نهائي على `redesign/signal` |
