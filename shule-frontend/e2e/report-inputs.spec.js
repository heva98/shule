// The report card inputs page (/exams/:id/report-card): the class teacher
// fills skills & conduct and their remark; academic / head teacher remarks
// belong to those roles. The API is mocked; it echoes what the page saves.
import { test, expect } from '@playwright/test'

const SKILLS = [
  ['CREATIVITY', 'Creativity'], ['DISCIPLINE', 'Discipline'], ['SPORT', 'Sport'],
  ['SMARTNESS', 'Smartness'], ['SPEAKING_SKILLS', 'Speaking Skills'], ['WRITING_SKILLS', 'Writing Skills'],
].map(([code, label]) => ({ code, label }))

const BANDS = [
  { grade: 'A', low: 81, high: 100 }, { grade: 'B', low: 61, high: 80 }, { grade: 'C', low: 41, high: 60 },
  { grade: 'D', low: 21, high: 40 }, { grade: 'E', low: 0, high: 20 },
]

const emptyRemarks = () => ({
  class_teacher: { text: '', name: '', date: null },
  academic: { text: '', name: '', date: null },
  head_teacher: { text: '', name: '', date: null },
})

function sheet(permissions) {
  return {
    exam: { id: 7, name: 'Midterm', level: 'STD4', level_display: 'Standard 4', stream: '' },
    stream: 'A',
    permissions,
    skills: SKILLS,
    grade_bands: BANDS,
    students: [
      { public_id: 'p-amani', student_id: 'ADM-001', full_name: 'Amani Mushi', stream: 'A', average: 76.6, skills: {}, remarks: emptyRemarks() },
      { public_id: 'p-baraka', student_id: 'ADM-002', full_name: 'Baraka Juma', stream: 'A', average: 61.2,
        skills: { SPORT: { marks: null, grade: 'A', remarks: '' } }, remarks: emptyRemarks() },
    ],
  }
}

const CLASS_TEACHER = { skills: true, class_teacher: true, academic: false, head_teacher: false }
const HEAD_TEACHER = { skills: false, class_teacher: false, academic: false, head_teacher: true }

async function mockBackend(page, { role, permissions, status = 200 }) {
  const saved = []
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route((url) => url.hostname !== 'localhost', (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' }))
  await page.route((url) => url.pathname.startsWith('/api/'), (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (url.pathname === '/api/auth/me/') {
      return route.fulfill({ json: {
        id: 1, email: 'teacher@school.tz', role, full_name: 'Grace Mollel',
        enabled_modules: ['exams', 'reports'],
      } })
    }
    if (url.pathname === '/api/exams/7/report-inputs/') {
      if (status !== 200) return route.fulfill({ status, json: { detail: 'Forbidden' } })
      if (req.method() === 'POST') saved.push(req.postDataJSON())
      return route.fulfill({ json: sheet(permissions) })
    }
    if (url.pathname === '/api/students/streams/') return route.fulfill({ json: [{ name: 'A' }, { name: 'B' }] })
    return route.fulfill({ json: [] })
  })
  await page.addInitScript(() => localStorage.setItem('shule_access', 'test-token'))
  return { saved, errors }
}

const marksInput = (page, skill, pupil) => page.getByLabel(`${skill} marks for ${pupil}`)
const gradeSelect = (page, skill, pupil) => page.getByLabel(`${skill} grade for ${pupil}`)

test('class teacher enters skills and their remark; save sends only their sections', async ({ page }) => {
  const backend = await mockBackend(page, { role: 'CLASS_TEACHER', permissions: CLASS_TEACHER })
  await page.goto('/exams/7/report-card')

  await expect(page.getByText('Midterm · Standard 4 · Stream A · 2 pupils')).toBeVisible()
  await expect(gradeSelect(page, 'Sport', 'Baraka Juma')).toHaveValue('A')

  // Marks decide the grade and lock the grade picker.
  await marksInput(page, 'Speaking Skills', 'Amani Mushi').fill('74')
  await expect(gradeSelect(page, 'Speaking Skills', 'Amani Mushi')).toHaveValue('B')
  await expect(gradeSelect(page, 'Speaking Skills', 'Amani Mushi')).toBeDisabled()
  // Without marks the teacher picks the grade.
  await gradeSelect(page, 'Creativity', 'Amani Mushi').selectOption('A')

  await page.getByRole('button', { name: /Remarks/ }).click()
  await expect(page.getByPlaceholder('Filled by the academic teacher').first()).toBeDisabled()
  await expect(page.getByPlaceholder('Filled by the head teacher').first()).toBeDisabled()
  await page.getByPlaceholder('Write a remark…').first().fill('Hardworking pupil.')

  await page.getByRole('button', { name: 'Save 1 change' }).click()
  await expect(page.getByText('Report card inputs saved')).toBeVisible()

  expect(backend.saved).toHaveLength(1)
  const body = backend.saved[0]
  expect(body.stream).toBe('A')
  expect(body.students).toHaveLength(1) // only the edited pupil
  const row = body.students[0]
  expect(row.public_id).toBe('p-amani')
  expect(row.skills.SPEAKING_SKILLS).toEqual({ marks: 74, grade: 'B' })
  expect(row.skills.CREATIVITY).toEqual({ marks: null, grade: 'A' })
  expect(row.class_teacher_text).toBe('Hardworking pupil.')
  expect(row).not.toHaveProperty('academic_text')
  expect(row).not.toHaveProperty('head_teacher_text')
  expect(backend.errors).toEqual([])
})

test('head teacher lands on remarks and can only write the head teacher remark', async ({ page }) => {
  const backend = await mockBackend(page, { role: 'HEADTEACHER', permissions: HEAD_TEACHER })
  await page.goto('/exams/7/report-card')

  await expect(page.getByPlaceholder('Filled by the class teacher').first()).toBeDisabled()
  await expect(page.getByPlaceholder('Filled by the academic teacher').first()).toBeDisabled()
  await page.getByPlaceholder('Write a remark…').nth(1).fill('Well done.')

  await page.getByRole('button', { name: /Skills & Conduct/ }).click()
  await expect(marksInput(page, 'Sport', 'Amani Mushi')).toBeDisabled()

  await page.getByRole('button', { name: 'Save 1 change' }).click()
  await expect(page.getByText('Report card inputs saved')).toBeVisible()
  const row = backend.saved[0].students[0]
  expect(row).toEqual({ public_id: 'p-baraka', head_teacher_text: 'Well done.' })
  expect(backend.errors).toEqual([])
})

test('a teacher who is not the class teacher is told who fills the card', async ({ page }) => {
  await mockBackend(page, { role: 'SUBJECT_TEACHER', permissions: {}, status: 403 })
  await page.goto('/exams/7/report-card')
  await expect(page.getByText(/Only the class teacher of this class/)).toBeVisible()
})
