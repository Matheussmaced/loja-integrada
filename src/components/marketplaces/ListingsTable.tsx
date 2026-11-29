'use client'

import Link from 'next/link'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { DataTable } from '@/components/ui/DataTable'
import { TableState } from '@/components/ui/kit'
import { channel, listingStatus, money } from '@/lib/format'
import type { ListingRow } from '@/types/api'

const cols = [
  { key: 'product', header: 'Produto' },
  { key: 'marketplace', header: 'Marketplace' },
  { key: 'adId', header: 'ID do anúncio' },
  { key: 'price', header: 'Preço', align: 'right' as const },
  { key: 'status', header: 'Sincronização' },
]

export function ListingsTable({ rows, loading, error }: { rows?: ListingRow[]; loading?: boolean; error?: Error }) {
  return (
    <DataTable columns={cols}>
      <TableState cols={5} loading={loading} error={error} empty={!rows?.length} emptyText="Nenhum anúncio publicado. Publique pelo cadastro do produto." />
      {rows?.map((l) => (
        <tr key={l.id} className="hover:bg-light-surface-container-low" title={l.error ?? undefined}>
          <td className="py-3.5 px-4 font-body text-body-md">
            <Link href={`/produtos/${l.product.id}`} className="text-light-on-surface hover:text-light-primary">{l.product.title}</Link>
          </td>
          <td className="py-3.5 px-4 font-body text-body-sm text-light-on-surface-variant">{channel[l.account.provider]?.label}</td>
          <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant">
            {l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer" className="hover:text-light-primary">{l.externalId}</a> : l.externalId ?? '—'}
          </td>
          <td className="py-3.5 px-4 font-body text-body-md text-right tabular-nums">{money(l.product.priceCents)}</td>
          <td className="py-3.5 px-4"><StatusBadge label={listingStatus[l.status][0]} variant={listingStatus[l.status][1]} /></td>
        </tr>
      ))}
    </DataTable>
  )
}
