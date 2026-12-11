export function PageHeader({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <h1 className="flex items-center gap-2.5 text-2xl font-black tracking-tight md:text-3xl">
        {icon}
        {title}
      </h1>
      {subtitle && (
        <p className="mt-1 max-w-xl text-sm text-white/55">{subtitle}</p>
      )}
    </div>
  );
}

export function PageWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:px-8 md:pt-10">
      {children}
    </div>
  );
}
