import { useState } from 'react';

export default function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  minLength,
  maxLength,
  enforcePolicy = false,
  className = '',
}) {
  const [show, setShow] = useState(false);

  return (
    <label className={`block ${className}`.trim()}>
      {label ? <span className="mb-1 block text-sm font-semibold text-slate-600">{label}</span> : null}
      <div className="relative">
        <input
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 pr-12 text-sm shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          maxLength={maxLength}
          pattern={enforcePolicy ? '(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}' : undefined}
          title={
            enforcePolicy
              ? 'Password must be 8-16 characters and include at least one uppercase letter and one special character.'
              : undefined
          }
        />
        <button
          type="button"
          onClick={() => setShow((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 hover:text-slate-700"
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 3L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M10.58 10.58A2 2 0 0013.42 13.42" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M9.88 5.09A10.94 10.94 0 0112 4.9c5.52 0 9.5 4.25 10.5 6.1a12.45 12.45 0 01-3.18 3.63" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M6.23 6.23C4.25 7.72 2.97 9.56 2.5 11c1 1.85 4.98 6.1 10.5 6.1 1.78 0 3.4-.44 4.82-1.12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M2.5 12C3.5 10.15 7.48 5.9 13 5.9S22.5 10.15 23.5 12C22.5 13.85 18.52 18.1 13 18.1S3.5 13.85 2.5 12z" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="13" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          )}
        </button>
      </div>
    </label>
  );
}
