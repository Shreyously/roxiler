export function TableLoading({ columns = 4, rows = 5 }) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-slate-200 bg-white" role="status" aria-label="Loading table">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, index) => (
              <th key={`header-${index}`} className="border-b border-slate-200 px-3 py-2 text-left">
                <span className="skeleton inline-block h-3 w-24" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={`row-${rowIndex}`}>
              {Array.from({ length: columns }).map((__, colIndex) => (
                <td key={`cell-${rowIndex}-${colIndex}`} className="border-b border-slate-100 px-3 py-3">
                  <span className="skeleton inline-block h-3 w-full" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableEmpty({ message }) {
  return (
    <div className="my-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-600">
      {message}
    </div>
  );
}

