export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Header skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="h-9 w-56 rounded-full bg-[#dcebe5]" />
          <div className="h-11 w-40 rounded-full bg-[#dcebe5]" />
        </div>
        <div className="h-10 w-full rounded-full bg-white sm:w-64" />
      </div>

      {/* Content columns skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((col) => (
          <div
            key={col}
            className="flex min-h-[260px] flex-col gap-3 rounded-[16px] bg-white p-4 xl:min-h-[420px]"
          >
            <div className="flex items-center justify-between">
              <div className="h-6 w-24 rounded-full bg-[#dcebe5]" />
              <div className="h-6 w-8 rounded-full bg-[#f1f7f4]" />
            </div>
            <div className="h-24 w-full rounded-[12px] bg-[#f1f7f4]" />
            <div className="h-24 w-full rounded-[12px] bg-[#f1f7f4]" />
          </div>
        ))}
      </div>
    </div>
  );
}
