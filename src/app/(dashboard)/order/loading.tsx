export default function CustomerOrderLoading() {
  return (
    <div className="fixed inset-x-0 bottom-0 top-[52px] z-10 flex flex-col overflow-hidden bg-[#BE185D] md:left-[240px] md:top-0 md:border-l md:border-white/20 md:bg-[#9D174D]">
      <div className="mx-auto flex h-full w-full max-w-[760px] animate-pulse flex-col justify-between px-4 pb-20 pt-6 sm:px-6 md:justify-center md:pb-8">
        <div className="flex flex-col gap-3.5">
          {/* Bot bubble */}
          <div className="flex justify-start">
            <div className="h-12 w-64 rounded-[20px] rounded-bl-[6px] bg-white/80" />
          </div>

          {/* Service chips */}
          <div className="flex flex-wrap justify-end gap-2">
            <div className="h-10 w-36 rounded-full bg-white/25" />
            <div className="h-10 w-40 rounded-full bg-white/25" />
            <div className="h-10 w-32 rounded-full bg-white/25" />
          </div>

          {/* Bot reply */}
          <div className="flex justify-start">
            <div className="h-16 w-72 rounded-[20px] rounded-bl-[6px] bg-white/80" />
          </div>

          {/* Input bubbles */}
          <div className="flex flex-col items-end gap-2">
            <div className="h-11 w-64 rounded-[20px] rounded-br-[6px] bg-white/75" />
            <div className="h-11 w-72 rounded-[20px] rounded-br-[6px] bg-white/60" />
          </div>
        </div>

        {/* Send button */}
        <div className="flex justify-end pt-4">
          <div className="h-12 w-full rounded-full bg-[#FCE7F3]/60 sm:w-28" />
        </div>
      </div>
    </div>
  );
}
