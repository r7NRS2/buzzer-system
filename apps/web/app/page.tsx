export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-sm text-cyan-300">الجيل الجديد من Buzzer Arena</p>
      <h1 className="text-5xl font-bold">ساحة التحدّي</h1>
      <p className="max-w-xl text-slate-300">واجهة Next.js الجديدة قيد البناء. النسخة الحالية مستمرة دون تغيير أثناء نقل الميزات واختبارها.</p>
      <a className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-950" href="https://buzzer-system-r57i.onrender.com">افتح النسخة الحالية</a>
    </main>
  );
}
