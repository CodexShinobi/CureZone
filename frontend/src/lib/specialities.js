import { Stethoscope, Venus, ScanFace, Baby, Brain, Salad } from 'lucide-react'

export const SPECIALITIES = [
  { name: 'General physician', icon: Stethoscope, hue: 265, reasons: ['Fever', 'Cough or cold', 'Blood pressure', 'Check-up'] },
  { name: 'Gynecologist', icon: Venus, hue: 0, reasons: ['Pregnancy', 'Period problems', 'PCOS', 'Menopause'] },
  { name: 'Dermatologist', icon: ScanFace, hue: 50, reasons: ['Acne', 'Rash', 'Hair loss', 'Eczema'] },
  { name: 'Pediatrician', icon: Baby, hue: 95, reasons: ['Child fever', 'Vaccination', 'Growth check', 'Child allergies'] },
  { name: 'Neurologist', icon: Brain, hue: 315, reasons: ['Migraine', 'Headache', 'Dizziness', 'Numbness'] },
  { name: 'Gastroenterologist', icon: Salad, hue: 165, reasons: ['Acidity', 'Stomach pain', 'Bloating', 'Constipation'] },
]

export const specialityOf = (name) => SPECIALITIES.find((s) => s.name === name) || SPECIALITIES[0]

export const matches = (doctor, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const haystack = [doctor.name, doctor.speciality, doctor.about, ...specialityOf(doctor.speciality).reasons].join(' ').toLowerCase()
  return words.every((w) => haystack.includes(w))
}

/** Doctors with the earliest opening first; those without one go last. */
export const bySoonest = (a, b) => {
  const key = (d) => (d.nextSlot ? `${d.nextSlot.date} ${d.nextSlot.time}` : '9')
  return key(a).localeCompare(key(b)) || a.fees - b.fees
}
