export default function SearchBar({ label, placeholder, value, onChange, className = '' }) {
  return (
    <label className={`block min-w-0 ${className}`.trim()}>
      <span className="mb-1 block text-xs font-semibold tracking-wide text-slate-600">{label}</span>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200"
      />
    </label>
  );
}
