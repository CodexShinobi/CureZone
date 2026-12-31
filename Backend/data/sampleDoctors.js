// Fictional doctors for previews and first-time setup. `npm run seed` copies them into the database.
const rows = [
  ['Richard James', 'General physician', 4, 50, 'Sees adults for fevers, infections, blood pressure and routine check-ups. Explains test results in plain language and follows up on anything unusual.'],
  ['Emily Larson', 'Gynecologist', 3, 60, 'Covers pregnancy care, irregular periods, contraception and routine screening, with time set aside for questions.'],
  ['Sarah Patel', 'Dermatologist', 1, 30, 'Treats acne, eczema, rashes and hair loss. Starts with simple routines before moving to stronger treatment.'],
  ['Christopher Lee', 'Pediatrician', 2, 40, 'Looks after newborns to teenagers: vaccinations, growth checks, coughs, fevers and feeding concerns.'],
  ['Jennifer Garcia', 'Neurologist', 4, 50, 'Works with people who have migraines, dizziness, numbness or sleep problems, and plans scans only when they help.'],
  ['Andrew Williams', 'Gastroenterologist', 4, 50, 'Helps with acidity, bloating, stomach pain and long-running digestion trouble, including diet planning.'],
  ['Christopher Davis', 'General physician', 4, 50, 'A first stop for most everyday health problems, long-term conditions such as diabetes, and referrals.'],
  ['Timothy White', 'Gynecologist', 3, 60, 'Focuses on PCOS, fertility questions and menopause, and coordinates care before and after surgery.'],
  ['Ava Mitchell', 'Dermatologist', 1, 30, 'Checks moles, treats skin infections and allergies, and advises on daily care for sensitive skin.'],
  ['Jeffrey King', 'Pediatrician', 2, 40, 'Handles childhood asthma, allergies and recurring infections, and keeps vaccination plans on track.'],
  ['Zoe Kelly', 'Neurologist', 4, 50, 'Sees people with recurring headaches, tremors and memory concerns, and supports recovery after a stroke.'],
  ['Patrick Harris', 'Gastroenterologist', 4, 50, 'Treats reflux, liver problems and irritable bowel, and explains what each test is for before booking it.'],
  ['Chloe Evans', 'General physician', 4, 50, 'Offers full check-ups, travel advice and help managing blood pressure, thyroid and cholesterol.'],
  ['Ryan Martinez', 'Gynecologist', 3, 60, 'Provides antenatal visits, routine screening and treatment for painful or heavy periods.'],
  ['Amelia Hill', 'Dermatologist', 1, 30, 'Works on pigmentation, psoriasis and scalp conditions with step-by-step treatment plans.'],
]
const STREETS = ['17th', '27th', '37th', '47th', '57th']

export default rows.map(([name, speciality, experience, fees, about], i) => ({
  _id: `doc${i + 1}`,
  name: `Dr. ${name}`,
  image: `/samples/doc${i + 1}.webp`,
  speciality,
  degree: 'MBBS',
  experience,
  fees,
  about,
  available: true,
  address: { line1: `${STREETS[i % 5]} Cross, Richmond`, line2: 'Circle, Ring Road, London' },
}))
