# تشغيل الحسابات ولوحة المالك — إعداد مجاني

أُضيفت إلى التطبيق واجهة تسجيل البريد وكلمة المرور وGoogle، وواجهة لوحة المالك. تظل الميزات غير متصلة حتى تنشئ مشروع Supabase وتضيف إعداداته في Render.

## الخدمات والتكلفة
- Supabase Free هو خيار البداية للمصادقة وقاعدة البيانات؛ راجع حدود الخطة الحالية قبل الفعاليات الكبيرة.
- لا توجد مكتبات مدفوعة مطلوبة.
- Google OAuth لا يتطلب عادة رسومًا لاستخدام تسجيل الدخول، لكن يلزم إعداد OAuth في Google Cloud.
- تسجيل Apple مستبعد من نطاق صفر ريال؛ يتطلب عادة عضوية Apple Developer مدفوعة.
- لا نستخدم مفتاح Service Role في التطبيق الحالي.

## أ) إنشاء مشروع Supabase
1. أنشئ مشروعًا مجانيًا في Supabase.
2. من **SQL Editor** شغّل \`database/schema.sql\`.
3. شغّل بعده \`database/admin-feedback.sql\` لتفعيل عرض أحدث التعليقات في لوحة المالك.
4. من **Project Settings → API** انسخ Project URL وPublishable/anon key.

## ب) إضافة إعدادات Render
في Render افتح خدمة \`buzzer-system\` ثم **Environment** وأضف:
- \`SUPABASE_URL\` = Project URL
- \`SUPABASE_ANON_KEY\` = Publishable/anon key

احفظ الإعدادات وانتظر إعادة النشر. المفتاح العام anon/publishable مصمم للاستخدام مع سياسات RLS، لكنه لا يمنح صلاحية المالك. لا تضع أبدًا مفتاح \`service_role\` في الواجهة أو المستودع.

## ج) إعداد روابط الدخول
في Supabase افتح **Authentication → URL Configuration** واضبط:
- Site URL: \`https://buzzer-system-r57i.onrender.com\`
- Redirect URLs: \`https://buzzer-system-r57i.onrender.com/\` و \`http://localhost:3000/\` للتطوير المحلي.

فعّل Email من **Authentication → Providers**. قد يطلب Supabase تأكيد البريد قبل أول دخول؛ هذا طبيعي.

## د) إعداد Google (اختياري)
1. أنشئ OAuth Client من نوع Web application في Google Cloud Console.
2. في Supabase افتح **Authentication → Providers → Google** والصق Client ID وClient Secret هناك.
3. أضف رابط Callback الذي يعرضه Supabase إلى Authorized redirect URIs في Google Cloud. غالبًا يكون بالشكل \`https://PROJECT_REF.supabase.co/auth/v1/callback\`؛ انسخ القيمة الفعلية من لوحة مشروعك ولا تخمّنها.
4. احفظ إعدادات Google في Supabase، ثم جرّب زر Google في \`/login\`.
لا تشارك Client Secret في المحادثة أو GitHub.

## هـ) إنشاء حساب المالك
1. افتح \`https://buzzer-system-r57i.onrender.com/login\`.
2. أنشئ حسابك بالبريد وكلمة المرور، أو Google بعد إعداده.
3. من Supabase افتح **Authentication → Users** وانسخ UUID لحسابك.
4. في SQL Editor نفّذ، بعد استبدال النص بالـ UUID الحقيقي:
\`\`\`sql
insert into public.platform_admins (user_id)
values ('ضع-UUID-حسابك-هنا')
on conflict (user_id) do nothing;
\`\`\`
5. افتح \`https://buzzer-system-r57i.onrender.com/admin\` بعد تسجيل الدخول. إن لم تكن قد أضفت UUID إلى \`platform_admins\` فستُرفض الصلاحية.

## ما يعمل بعد الإعداد
- إنشاء حساب بالبريد وكلمة المرور وتسجيل الدخول.
- تسجيل الدخول عبر Google بعد إعداد مزوده.
- الاستمرار كضيف من الصفحة الرئيسية.
- واجهة لوحة المالك لعرض أعداد الحسابات والمباريات والتقييمات ومتوسطاتها وآخر التعليقات، بعد إدخال البيانات.

## ما لم يكتمل بعد
- لم يتم ربط غرف Socket.IO الحالية بالمباريات والمشاركين الدائمين؛ لذلك قد تبقى أعداد المباريات والنشاط صفرًا حتى تنفيذ مرحلة ربط أحداث اللعب بقاعدة البيانات.
- واجهات إرسال تقييم الحكم والمنصة بعد المباراة لم تُدمج بعد في تدفق اللعب.
- لا يمكن استعادة حسابات أو بيانات فعلية قبل إعداد مشروع Supabase.
- تسجيل Apple غير مفعّل ضمن هدف عدم دفع أي رسوم.

## حماية البيانات
- الخادم يتحقق من رمز دخول المستخدم عبر Supabase قبل طلب إحصاءات المالك.
- صلاحية المالك تُحسم في قاعدة البيانات عبر \`platform_admins\`، ولا تعتمد على واجهة المتصفح.
- دوال المالك لا تعرض البيانات إلا إذا نجح تحقق الصلاحية.
- لا تجمع المنصة عناوين IP عبر سجل النشاط الحالي.
- اجعل بيانات اعتماد Google وبيانات مشروع Supabase سرية، ولا تضعها في GitHub.
