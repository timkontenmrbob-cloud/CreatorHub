/** Kartu putih di tengah untuk semua halaman masuk. */
export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="muncul rounded-[28px] bg-card-surface border border-border-subtle px-5 py-6.5 sm:p-8 flex flex-col gap-4 shadow-[0_24px_60px_-34px_rgba(var(--bayang),.35)] [&_input]:rounded-full [&_input]:px-5">
      <h1 className="text-[25px] leading-tight font-extrabold tracking-tight text-center">{title}</h1>
      {children}
    </div>
  );
}

export function AuthCardLoading() {
  return <div className="sk h-96 !rounded-[28px]" />;
}
