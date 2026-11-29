'use client'

import { useState } from 'react'
import { PageTour } from './PageTour'

export function TourButton() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        aria-label="Tutorial desta página"
        title="Tutorial desta página"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-[120ms]"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">help</span>
      </button>
      {open && <PageTour onClose={() => setOpen(false)} />}
    </>
  )
}
