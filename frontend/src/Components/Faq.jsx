import { useState } from 'react'
import { Plus } from 'lucide-react'

const ITEMS = [
  ['How do I pay?', 'At the clinic, on the day of your visit. The fee on the doctor’s page is the consultation fee. Tests and medicines are separate.'],
  ['Can I cancel?', 'Yes, any time before the visit starts. Open My appointments and choose Cancel. The time goes back on the calendar for someone else.'],
  ['How far ahead can I book?', 'Up to seven days. Same-day times close 30 minutes before they start.'],
  ['What should I bring?', 'A photo ID, your current medicines and any recent test results. You can also add a short note for the doctor when you book.'],
]

export default function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="wrap mt-24 grid gap-8 lg:grid-cols-[1fr_1.7fr]">
      <h2 className="text-3xl sm:text-4xl">Before you book</h2>
      <div className="divide-y divide-line border-y border-line">
        {ITEMS.map(([q, a], i) => (
          <div key={q}>
            <h3>
              <button type="button" aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}
                className="flex min-h-16 w-full items-center justify-between gap-4 text-left text-lg transition hover:text-brand">
                {q}<Plus size={20} className={`shrink-0 transition-transform duration-300 ${open === i ? 'rotate-45' : ''}`} />
              </button>
            </h3>
            <div id={`faq-${i}`} inert={open !== i} className={`accordion grid ${open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <p className="overflow-hidden text-soft"><span className="block max-w-prose pb-5">{a}</span></p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
