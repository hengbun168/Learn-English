export default function AppLoading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading page">
      <div className="space-y-3">
        <div className="h-7 w-56 rounded-xl bg-soft" />
        <div className="h-4 w-full max-w-xl rounded-lg bg-soft" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-36 rounded-2xl border border-line bg-card shadow-card" />
        ))}
      </div>
    </div>
  );
}
