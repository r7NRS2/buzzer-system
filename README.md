# Buzzer Arena | نظام الجرس

<pre align="center">
  <a href="https://buzzer-system-r57i.onrender.com"><strong>🌐 افتح الموقع وجربه الآن</strong></a>
</pre>

**الموقع المباشر:** https://buzzer-system-r57i.onrender.com

منصة عربية خفيفة لإنشاء غرف مسابقات مباشرة بين فريقين. أنشئ غرفة عامة تظهر في قائمة الغرف، أو غرفة خاصة لا يدخلها الآخرون إلا برمز الدعوة أو الرابط.


## المزايا الحالية

- إنشاء غرف عامة وخاصة برمز فريد من 6 خانات.
- قائمة بالغرف العامة النشطة وإمكانية الانضمام إليها.
- رابط دعوة مباشر للغرف العامة والخاصة.
- كل غرفة لها حالة مستقلة: اللاعبين، الفرق، الفائز بالضغطة الأولى، والنقاط.
- منشئ الغرفة يحصل على صلاحية الحكم الخاصة بتلك الغرفة فقط.
- لوحة تحكم مستقلة لإدارة النقاط وإعادة الجولة والصندوق الغامض وإغلاق الغرفة.
- واجهة عربية حديثة ومتجاوبة مع الجوال والكمبيوتر.
- تحديث مباشر باستخدام Socket.IO.
- نظام تحكيم مباشر: بعد كل ضغطة يتوقف الجرس حتى يقرر الحكم صحة الإجابة أو خطأها.

## آلية التحكيم والضغط

- عند ضغط أحد الفريقين، يتوقف الجرس للفريقين وتظهر للحكم خيارات «الإجابة صحيحة» و«الإجابة خاطئة».
- إذا كانت الإجابة صحيحة، يختار الحكم «الإجابة صحيحة» ويُعاد فتح الجرس للفريقين لجولة جديدة.
- إذا كانت الإجابة خاطئة، يختار الحكم «الإجابة خاطئة» ويُفتح الجرس للفريق المنافس وحده.
- إذا ضغط الفريق المنافس، يتوقف الجرس مجددًا حتى يصدر الحكم قراره التالي.
- يمكن للحكم إعادة الجولة يدويًا في أي وقت.
- قرار السماح بالضغط والتحقق من صلاحية الحكم يُنفذان على الخادم.

## المتطلبات والتشغيل المحلي

- Node.js 20 أو أحدث.
- npm.

```bash
git clone https://github.com/r7NRS2/buzzer-system.git
cd buzzer-system
npm install
npm start
```

افتح http://localhost:3000

## طريقة الاستخدام

1. افتح الصفحة الرئيسية واضغط «إنشاء غرفة جديدة».
2. اكتب اسم الغرفة وحدد عامة أو خاصة.
3. ستفتح لوحة الحكم تلقائيًا، ويمكنك نسخ رابط الدعوة.
4. أرسل الرابط لأصدقائك. في الغرف العامة يمكنهم أيضًا العثور على الغرفة في القائمة.
5. يفتح اللاعب الرابط، ويكتب اسمه، ثم يختار الفريق A أو B.
6. يدير صاحب الغرفة الجولة والنقاط من لوحة الحكم.

## النشر على Render

يعمل التطبيق كخدمة Node.js طويلة التشغيل بسبب Socket.IO.

- Build Command: `npm install`
- Start Command: `npm start`
- Health Check Path: `/health`

يمكن استخدام ملف `render.yaml` كإعداد Blueprint. لا توجد كلمة مرور حكم عامة؛ صلاحية الحكم ممثلة برمز مالك عشوائي خاص بالغرفة ويُحفظ محليًا في متصفح المنشئ.

## حدود النسخة الحالية

- الغرف محفوظة في ذاكرة عملية الخادم؛ إعادة تشغيل الخدمة أو إعادة نشرها تمسح الغرف النشطة.
- الغرف غير النشطة تُحذف تلقائيًا بعد 3 ساعات.
- حد مبدئي قدره 100 غرفة نشطة لكل عملية خادم.
- لا توجد حسابات مستخدمين أو استعادة ملكية عبر جهاز آخر بعد فقدان رمز المالك.
- للنشر على نطاق أوسع نحتاج قاعدة بيانات دائمة، وتحديد معدل الطلبات، وإدارة جلسات متعددة العمليات.

## الأمان والخصوصية

- لا تُعرض ملفات الخادم أو إعدادات النشر كملفات عامة.
- صلاحيات الحكم تتحقق على الخادم لكل غرفة.
- استخدم HTTPS عند النشر العام، ولا تشارك رابط لوحة الحكم أو بيانات المتصفح مع الآخرين.
- رمز مالك الغرفة بمثابة مفتاح تحكم؛ من يحصل عليه يستطيع إدارة الغرفة.

## المساهمة

نرحب بفتح Issues وPull Requests لتحسين التجربة والاختبارات.

## المرحلة التالية: الحسابات والتقييمات (تأسيس مجاني)

أُضيفت بنية قاعدة بيانات اختيارية في `database/schema.sql` لتجهيز حسابات المستخدمين، وسجل المباريات، وتقييم الحكم والمنصة، وإحصاءات المالك. راجع [دليل الإعداد المجاني](docs/FREE_SETUP.md).

**تنبيه:** هذه ملفات تأسيس وتجهيز فقط؛ تسجيل الدخول والتقييمات ولوحة المالك لم تُفعّل بعد على الموقع المباشر. يلزم إنشاء مشروع Supabase مجاني، تشغيل ملف SQL، ثم ربط مفاتيح المشروع بإعدادات Render قبل تفعيل الواجهات والـ API. لا تضع مفتاح Service Role في المتصفح أو المستودع.


## الحسابات ولوحة المالك

- صفحة الحسابات: `/login` — تسجيل البريد وكلمة المرور، وتسجيل Google بعد إعداد OAuth في Supabase.
- صفحة حساب اللاعب: `/account` — عرض البريد وتسجيل الخروج.
- لوحة المالك: `/admin` — إحصاءات المنصة وآخر التعليقات، محمية بصلاحية `platform_admins` في قاعدة البيانات.
- يمكن للجميع مواصلة اللعب كضيف من الصفحة الرئيسية.
- يلزم إعداد Supabase وتشغيل `database/schema.sql` ثم `database/admin-feedback.sql` وإضافة `SUPABASE_URL` و`SUPABASE_ANON_KEY` إلى Render.
- اتبع [دليل الإعداد المجاني](docs/FREE_SETUP.md). لا توجد حاجة إلى Service Role key في تكامل الواجهة الحالي.

**حالة التكامل:** الواجهات ونقاط إعداد المصادقة ولوحة المالك أضيفت في طلب التطوير، لكن ربط المباريات الحية بقاعدة البيانات ونماذج إرسال التقييمات بعد المباراة ما زالا ضمن المرحلة التالية. لن تظهر إحصاءات حقيقية قبل إعداد Supabase وتسجيل البيانات.


## Windows desktop judge application (Beta)

The Windows EXE is a dedicated judge console that connects to the hosted multiplayer service over HTTPS. The judge creates a room in the EXE, then the judge dashboard displays a QR code and join link for players' phones. Player phones join the hosted room and use the buzzer; the desktop EXE retains the judge controls.

- The desktop app requires an internet connection.
- Players do not install an app; they scan the QR code with their phone camera.
- The QR code contains the hosted room's player join URL, never the judge token.
- The Electron window restricts in-app navigation to the trusted Buzzer Arena origin and keeps context isolation, sandboxing, and disabled Node integration enabled.
- Room state remains in the hosted server's current in-memory store; server restarts/redeployments can end active rooms.
- The `?desktop=1` page mode hides player join and public-room controls in the desktop interface. Server-side owner actions still require the per-room owner token.
- The desktop-mode marker is a product-flow gate, not hardware attestation; it must not be treated as proof that a client is an authentic EXE. A stronger judge-only security policy would require authenticated judge accounts or server-issued tickets.

Build locally on Windows 10/11 with Node.js 22.12 or newer using `npm install`, `npm run check`, then `npm run build:win`. The NSIS installer is written to `release/`.

This is a beta package and requires a successful Windows CI build plus a real-device QR scan test before release.
