export default function Dashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Welcome to your Study Hub
      </h1>
      <p className="text-slate-500">
        Review your progress, upcoming exams, and active practice modules.
      </p>
      
      {/* We will swap these out with shadcn/ui cards later */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="p-6 border rounded-xl bg-white shadow-sm">
          <h3 className="font-semibold text-lg">Daily Goal</h3>
          <p className="text-sm text-slate-500 mt-2">15 / 50 XP Earned</p>
        </div>
      </div>
    </div>
  );
}