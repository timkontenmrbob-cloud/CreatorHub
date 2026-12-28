export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 min-h-11">
      <h1 className="text-[28px] lg:text-[32px] leading-tight font-extrabold tracking-tight">{children}</h1>
      {action}
    </div>
  );
}
