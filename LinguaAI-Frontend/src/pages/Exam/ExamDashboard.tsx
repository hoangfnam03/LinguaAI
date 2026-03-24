export default function ExamDashboard() {
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Mock Exam</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">Simulate test conditions with timed sections and instant feedback.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-sm text-slate-500 dark:text-slate-400">Listening</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">25 mins</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-sm text-slate-500 dark:text-slate-400">Reading</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">30 mins</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-sm text-slate-500 dark:text-slate-400">Grammar</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">20 mins</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <p className="text-sm text-slate-500 dark:text-slate-400">Speaking</p>
          <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-white">15 mins</p>
        </div>
      </div>
    </section>
  );
}
