import { cn } from '../../utils/cn.js';

export function Table({ columns = [], data = [], onRowClick, emptyState, keyField = '_id' }) {
  if (!data.length && emptyState) {
    return emptyState;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-vettora-border bg-white shadow-card">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-vettora-border bg-slate-50/70">
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  'px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-vettora-slate',
                  col.headerClassName
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-vettora-border">
          {data.map((row) => (
            <tr
              key={row[keyField]}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                'transition-colors',
                onRowClick ? 'cursor-pointer hover:bg-slate-50/80' : 'hover:bg-slate-50/50'
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={cn('px-4 py-3.5 text-sm text-vettora-navy', col.cellClassName)}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
