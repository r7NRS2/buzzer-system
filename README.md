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


## Windows desktop application (Beta)

The project can be packaged for Windows in two modes:

- **Desktop window:** runs the local server on `127.0.0.1:3137` and opens the application in an Electron window.
- **Browser launcher:** starts the same local server, opens the default browser, and leaves a tray icon with an explicit stop/quit action.

Requirements: Windows 10/11, Node.js 20 or newer, and npm.

Build locally:

```powershell
npm install
npm run check
npm run build:win
```

Artifacts are written to `release\\`:
- `Buzzer-Arena-2.0.0-...-setup.exe` (installer; creates the desktop shortcut for the desktop-window mode).
- `Buzzer-Arena-2.0.0-...-portable.exe` (portable executable).

To run the browser-launcher mode from source:

```powershell
npm run desktop:browser
```

For an installed build, create a second shortcut to the installed `Buzzer Arena.exe` and add `--browser` to its Target field. The tray menu includes **إيقاف الخادم والخروج**. The desktop-window mode exits and stops the local server when its window is closed.

The desktop package binds only to loopback and removes inherited Supabase URL/anon-key environment variables. Therefore account features requiring Supabase are intentionally unavailable in this local desktop build; do not use production credentials or production data. This is a local game build, not a replacement for the hosted multiplayer service. Other players can only connect to this desktop host if the networking model is deliberately changed and secured.

This packaging configuration is experimental until a Windows build and manual smoke test pass.
