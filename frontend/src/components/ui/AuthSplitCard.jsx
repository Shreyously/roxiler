export default function AuthSplitCard({
  sideTitle,
  sideText,
  sideHint,
  title,
  subtitle,
  children,
  footer,
  fullHeight = false,
  cardClassName = '',
}) {
  return (
    <div className={fullHeight ? 'grid min-h-[calc(100vh-72px)] place-items-center py-6' : 'grid place-items-center py-2'}>
      <section className={`grid w-full max-w-5xl overflow-visible rounded-2xl border border-slate-200 bg-white shadow-xl md:grid-cols-[1.05fr_1fr] ${cardClassName}`.trim()}>
        <aside className="grid content-center gap-3 rounded-t-2xl bg-gradient-to-br from-brand to-sky-700 px-7 py-10 text-white md:rounded-l-2xl md:rounded-tr-none">
          <h2 className="m-0 text-3xl font-extrabold">{sideTitle}</h2>
          <p className="m-0 text-sm text-blue-100">{sideText}</p>
          {sideHint ? (
            <div className="mt-1 rounded-xl border border-white/30 bg-white/10 px-3 py-2 text-xs text-blue-50">
              {sideHint}
            </div>
          ) : null}
        </aside>

        <div className="grid content-center p-7">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h1 className="m-0 text-2xl font-bold text-slate-800">{title}</h1>
            {subtitle ? <span className="text-sm text-slate-500">{subtitle}</span> : null}
          </div>
          {children}
          {footer ? <div className="mt-4 text-sm text-slate-500">{footer}</div> : null}
        </div>
      </section>
    </div>
  );
}
