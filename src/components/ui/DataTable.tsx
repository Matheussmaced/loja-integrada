type Column = {
  key: string
  header: string
  align?: 'left' | 'right'
}

type DataTableProps = {
  columns: Column[]
  children: React.ReactNode
}

export function DataTable({ columns, children }: DataTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`py-3 px-4 font-label text-label-sm text-light-on-surface-variant ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant">{children}</tbody>
      </table>
    </div>
  )
}
