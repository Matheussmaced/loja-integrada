'use client'

import { useState } from 'react'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { Button, Field, Modal, inputCls, useAction } from '@/components/ui/kit'
import { api, revalidate } from '@/lib/api'
import { channel, dateTime, money, orderStatus, shortId } from '@/lib/format'
import type { OrderDto } from '@/types/api'

type Address = { street?: string; number?: string; complement?: string; district?: string; city?: string; state?: string; zip?: string }

/** Detalhe do pedido com ações de fluxo (enviar, entregar, cancelar). */
export function OrderModal({ order, onClose }: { order: OrderDto; onClose: () => void }) {
  const [tracking, setTracking] = useState(order.trackingCode ?? '')
  const { run, busy } = useAction()
  const a = (order.shippingAddress ?? {}) as Address

  async function refund() {
    if (!confirm(`Reembolsar ${money(order.totalCents)} para ${order.customerName}? O valor volta ao cliente, os repasses são estornados e o estoque é reposto. Não dá para desfazer.`)) return
    const ok = await run(() => api.post(`/orders/${order.id}/refund`), 'Reembolso solicitado ao Stripe')
    if (ok) {
      revalidate('/orders', '/dashboard', '/customers', '/stock', '/products')
      onClose()
    }
  }

  async function update(status: 'SHIPPED' | 'DELIVERED' | 'CANCELED') {
    if (status === 'CANCELED' && !confirm('Cancelar este pedido?')) return
    const ok = await run(() => api.patch(`/orders/${order.id}`, { status, trackingCode: tracking || undefined }), 'Pedido atualizado')
    if (ok) {
      revalidate('/orders', '/dashboard', '/customers')
      onClose()
    }
  }

  return (
    <Modal title={`Pedido ${shortId(order.id)}`} onClose={onClose} wide>
      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge label={orderStatus[order.status][0]} variant={orderStatus[order.status][1]} />
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {channel[order.source]?.label} · {dateTime(order.createdAt)}
        </span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <p className="font-label text-label-sm text-light-on-surface-variant">Cliente</p>
          <p className="font-body text-body-md text-light-on-surface">{order.customerName}</p>
          <p className="font-body text-body-sm text-light-on-surface-variant">{order.customerEmail}</p>
        </div>
        <div>
          <p className="font-label text-label-sm text-light-on-surface-variant">Entrega</p>
          <p className="font-body text-body-sm text-light-on-surface">
            {a.street ? `${a.street}, ${a.number}${a.complement ? ` - ${a.complement}` : ''} · ${a.district} · ${a.city}/${a.state} · ${a.zip}` : '—'}
          </p>
        </div>
      </div>
      <div className="flex flex-col divide-y divide-light-outline-variant border-y border-light-outline-variant">
        {order.items.map((i) => (
          <div key={i.id} className="flex justify-between py-2 font-body text-body-md">
            <span className="text-light-on-surface">{i.quantity}× {i.title}</span>
            <span className="tabular-nums">{money(i.unitPriceCents * i.quantity)}</span>
          </div>
        ))}
        <div className="flex justify-between py-2 font-title text-title-md">
          <span>Total</span>
          <span className="tabular-nums">{money(order.totalCents)}</span>
        </div>
      </div>
      {order.status === 'PAID' && (
        <Field label="Código de rastreio" hint="Informe ao marcar como enviado.">
          <input className={`${inputCls} font-mono`} value={tracking} onChange={(e) => setTracking(e.target.value)} />
        </Field>
      )}
      {order.trackingCode && order.status !== 'PAID' && (
        <p className="font-body text-body-md">Rastreio: <span className="font-mono">{order.trackingCode}</span></p>
      )}
      {order.paidAt && (
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Pago em {dateTime(order.paidAt)}
          {order.platformFeeCents != null && ` · comissão da plataforma ${money(order.platformFeeCents)} · você recebe ${money(order.totalCents - order.platformFeeCents - order.items.reduce((s, i) => s + (i.supplierCents ?? 0), 0))}`}
        </p>
      )}
      <div className="flex flex-wrap gap-2 justify-end">
        {['PAID', 'SHIPPED', 'DELIVERED'].includes(order.status) && order.stripePaymentIntentId && (
          <Button variant="danger" icon="currency_exchange" loading={busy} onClick={refund}>Reembolsar</Button>
        )}
        {order.status === 'PENDING' && <Button variant="danger" loading={busy} onClick={() => update('CANCELED')}>Cancelar pedido</Button>}
        {order.status === 'PAID' && <Button icon="local_shipping" loading={busy} onClick={() => update('SHIPPED')}>Marcar como enviado</Button>}
        {order.status === 'SHIPPED' && <Button icon="check" loading={busy} onClick={() => update('DELIVERED')}>Marcar como entregue</Button>}
      </div>
    </Modal>
  )
}
