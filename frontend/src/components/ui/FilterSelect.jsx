import { useEffect, useMemo, useRef, useState } from 'react';

export default function FilterSelect({ label, value, onChange, children, className = '', hideLabel = false }) {
  const options = useMemo(() => {
    const flat = Array.isArray(children) ? children.flat(Infinity) : [children];
    return flat
      .filter((child) => child != null && typeof child === 'object' && child.props != null)
      .map((child) => ({
        value: child.props.value,
        label: typeof child.props.children === 'string' ? child.props.children : String(child.props.children ?? ''),
      }));
  }, [children]);

  const selected = options.find((option) => option.value === value);
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    const onDocumentClick = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocumentClick);
    return () => document.removeEventListener('mousedown', onDocumentClick);
  }, []);

  const choose = (nextValue) => {
    onChange({ target: { value: nextValue } });
    setOpen(false);
  };

  return (
    <div className={`relative min-w-0 ${className}`.trim()} ref={rootRef}>
      {!hideLabel ? (
        <label className="mb-1 block text-xs font-semibold tracking-wide text-slate-600">{label}</label>
      ) : null}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-xl border bg-white px-3 py-2.5 text-left text-sm font-medium text-slate-900 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-200 ${
          open ? 'border-blue-400 ring-2 ring-blue-200' : 'border-slate-300 hover:border-slate-400'
        }`}
      >
        <span className="truncate">{selected?.label ?? 'Select'}</span>
        <svg
          className={`ml-3 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open ? (
        <div className="absolute left-0 right-0 z-50 mt-1.5 max-h-60 overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-xl">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => choose(option.value)}
                className={`mb-0.5 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition last:mb-0 ${
                  isSelected
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected ? (
                  <svg className="ml-2 h-4 w-4 shrink-0 text-blue-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                  </svg>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
