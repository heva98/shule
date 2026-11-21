import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronLeft, FileDown, Info, Loader2, Lock, Save } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { downloadStudentReportCardPdf, getReportInputs, saveReportInputs } from '../../api/exams'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Skeleton from '../../components/ui/Skeleton'
import StreamSelect from '../../components/ui/StreamSelect'

// Report-card grade from marks, using the bands the server sends
// (exams/report_card.py REPORT_GRADE_BANDS: A 81-100 … E 0-20).
function gradeFromMarks(marks, bands) {
  if (marks === '' || marks == null) return ''
  const m = Number(marks)
  if (Number.isNaN(m)) return ''
  return bands.find((b) => m >= b.low)?.grade ?? ''
}

const REMARK_SECTIONS = [
  { key: 'class_teacher', label: 'Class teacher', who: 'the class teacher' },
  { key: 'academic',      label: 'Academic',      who: 'the academic teacher' },
  { key: 'head_teacher',  label: 'Head teacher',  who: 'the head teacher' },
]

const cellInput = `w-12 text-center border border-gray-200 rounded-md px-1 py-1 text-sm font-mono
  focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-white
  disabled:bg-gray-50 disabled:text-gray-500`
const cellSelect = `w-14 border border-gray-200 rounded-md px-1 py-1 text-sm
  focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-white
  disabled:bg-gray-50 disabled:text-gray-500`

/** Editable copy of the server sheet: { [public_id]: { skills: {CODE: {marks, grade}}, remarks: {section: text} } } */
function toDraft(sheet) {
  const draft = {}
  for (const s of sheet.students) {
    const skills = {}
    for (const { code } of sheet.skills) {
      const v = s.skills[code]
      skills[code] = { marks: v?.marks ?? '', grade: v?.grade ?? '' }
    }
    const remarks = {}
    for (const { key } of REMARK_SECTIONS) remarks[key] = s.remarks[key]?.text ?? ''
    draft[s.public_id] = { skills, remarks }
  }
  return draft
}

export default function ReportInputsPage() {
  const { id: examId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [stream, setStream] = useState(undefined) // senior staff only; undefined = exam default
  const [chosenTab, setTab] = useState(null)
  const [draft, setDraft] = useState({})
  const [dirty, setDirty] = useState(() => new Set())
  const [draftSource, setDraftSource] = useState(null)

  const queryKey = ['report-inputs', examId, stream ?? null]
  const { data: sheet, isLoading, error } = useQuery({
    queryKey,
    queryFn: () => getReportInputs(examId, stream === undefined ? {} : { stream }),
    retry: false,
  })

  // Fresh server data (load, stream change, save) resets the editable copy.
  // Done during render rather than in an effect, per React's
  // "adjusting state when a prop changes" pattern.
  if (sheet && sheet !== draftSource) {
    setDraftSource(sheet)
    setDraft(toDraft(sheet))
    setDirty(new Set())
  }

  const perms = sheet?.permissions ?? {}
  const canEditRemarks = perms.class_teacher || perms.academic || perms.head_teacher
  const canEditAnything = perms.skills || canEditRemarks
  const bands = sheet?.grade_bands ?? []
  const isClassTeacher = perms.skills
  // Someone who can't enter skills (academic / head teacher) lands on remarks.
  const tab = chosenTab ?? (!perms.skills && canEditRemarks ? 'remarks' : 'skills')

  const markDirty = (pid) => setDirty((prev) => new Set(prev).add(pid))

  const setSkill = (pid, code, field, value) => {
    setDraft((d) => {
      const cur = d[pid].skills[code]
      const next = { ...cur, [field]: value }
      if (field === 'marks') next.grade = gradeFromMarks(value, bands) || (value === '' ? cur.grade : '')
      return { ...d, [pid]: { ...d[pid], skills: { ...d[pid].skills, [code]: next } } }
    })
    markDirty(pid)
  }

  const setRemark = (pid, section, text) => {
    setDraft((d) => ({ ...d, [pid]: { ...d[pid], remarks: { ...d[pid].remarks, [section]: text } } }))
    markDirty(pid)
  }

  const save = useMutation({
    mutationFn: () => {
      const students = [...dirty].map((pid) => {
        const row = { public_id: pid }
        if (perms.skills) {
          row.skills = Object.fromEntries(
            Object.entries(draft[pid].skills).map(([code, v]) => [
              code,
              { marks: v.marks === '' ? null : Number(v.marks), grade: v.grade },
            ])
          )
        }
        for (const { key } of REMARK_SECTIONS) {
          if (perms[key]) row[`${key}_text`] = draft[pid].remarks[key]
        }
        return row
      })
      return saveReportInputs(examId, { stream: sheet.stream, students })
    },
    onSuccess: (fresh) => {
      queryClient.setQueryData(queryKey, fresh)
      toast.success('Report card inputs saved')
    },
    onError: (err) => {
      const data = err?.response?.data
      const msg = data?.detail || (data && Object.values(data).flat().join(' ')) || 'Could not save.'
      toast.error(String(msg))
    },
  })

  const progress = useMemo(() => {
    if (!sheet) return null
    const total = sheet.students.length
    const skillsDone = sheet.students.filter((s) => Object.keys(s.skills).length === sheet.skills.length).length
    const remarksDone = Object.fromEntries(
      REMARK_SECTIONS.map(({ key }) => [key, sheet.students.filter((s) => s.remarks[key]?.text).length])
    )
    return { total, skillsDone, remarksDone }
  }, [sheet])

  // ── Render ────────────────────────────────────────────────────────────────

  const status = error?.response?.status
  if (error) {
    return (
      <div className="space-y-4">
        <BackLink onClick={() => navigate('/exams')} />
        <Card padding="p-10" className="text-center">
          <Lock size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm text-gray-600">
            {status === 403
              ? 'Only the class teacher of this class, the academic teacher and the head teacher can fill these report cards.'
              : error?.response?.data?.detail || error?.response?.data?.stream || 'Failed to load report card inputs.'}
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <BackLink onClick={() => navigate('/exams')} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Report Card Inputs</h1>
          {sheet ? (
            <p className="text-sm text-gray-500">
              {sheet.exam.name} · {sheet.exam.level_display}
              {sheet.stream ? ` · Stream ${sheet.stream}` : ' · All streams'} · {sheet.students.length} pupils
            </p>
          ) : (
            <Skeleton className="h-4 w-64 mt-1" />
          )}
        </div>
        <div className="flex items-center gap-2">
          {sheet && !isClassTeacher && !sheet.exam.stream && (
            <StreamSelect
              value={stream ?? sheet.stream}
              onChange={(e) => setStream(e.target.value)}
              emptyLabel="All streams"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
            />
          )}
          {canEditAnything && (
            <Button
              icon={save.isPending ? Loader2 : Save}
              onClick={() => save.mutate()}
              disabled={dirty.size === 0 || save.isPending}
            >
              {dirty.size ? `Save ${dirty.size} change${dirty.size > 1 ? 's' : ''}` : 'Saved'}
            </Button>
          )}
        </div>
      </div>

      {sheet && (
        <div className="flex items-start gap-2 text-xs text-gray-500 bg-blue-50/60 border border-blue-100 rounded-lg px-3 py-2">
          <Info size={14} className="text-blue-500 mt-0.5 shrink-0" />
          <span>
            Skills &amp; conduct and the class teacher remark are filled by the class teacher.
            The academic and head teacher remarks are filled by those teachers. Your name and
            today&apos;s date are printed with any remark you save.
            {!canEditAnything && ' You can view these inputs but not change them.'}
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200">
        {[
          { key: 'skills', label: 'Skills & Conduct', note: progress && `${progress.skillsDone}/${progress.total} complete` },
          { key: 'remarks', label: 'Remarks', note: progress && `${progress.remarksDone.class_teacher}/${progress.total} class teacher` },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.key ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
            {t.note && <span className="ml-2 text-[11px] font-normal text-gray-400">{t.note}</span>}
          </button>
        ))}
      </div>

      {isLoading || !sheet ? (
        <Card><Skeleton className="h-64 w-full" /></Card>
      ) : sheet.students.length === 0 ? (
        <Card padding="p-12" className="text-center text-sm text-gray-400">No active pupils in this class.</Card>
      ) : tab === 'skills' ? (
        <SkillsGrid sheet={sheet} draft={draft} editable={perms.skills} onChange={setSkill} examId={examId} />
      ) : (
        <RemarksList sheet={sheet} draft={draft} perms={perms} onChange={setRemark} examId={examId} />
      )}
    </div>
  )
}

function BackLink({ onClick }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1 text-sm text-gray-500 hover:text-primary">
      <ChevronLeft size={16} /> Exams
    </button>
  )
}

function PdfButton({ student, examId }) {
  const [busy, setBusy] = useState(false)
  return (
    <button
      title="Preview this pupil's report card (PDF)"
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        try {
          await downloadStudentReportCardPdf(student.public_id, examId, `${student.student_id || 'report-card'}.pdf`)
        } catch {
          toast.error('Could not generate the report card.')
        } finally {
          setBusy(false)
        }
      }}
      className="p-1.5 rounded-md text-gray-400 hover:text-primary hover:bg-primary/5 disabled:opacity-50"
    >
      {busy ? <Loader2 size={14} className="animate-spin" /> : <FileDown size={14} />}
    </button>
  )
}

function SkillsGrid({ sheet, draft, editable, onChange, examId }) {
  const grades = sheet.grade_bands.map((b) => b.grade)
  return (
    <Card padding="p-0" className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="bg-gray-50 text-xs text-gray-500">
            <th className="sticky left-0 z-10 bg-gray-50 px-4 py-2 text-left font-medium">Pupil</th>
            {sheet.skills.map((s) => (
              <th key={s.code} className="px-2 py-2 font-medium text-center whitespace-nowrap border-l border-gray-100">
                {s.label}
                <div className="text-[10px] font-normal text-gray-400">marks · grade</div>
              </th>
            ))}
            <th className="px-2 py-2" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sheet.students.map((st) => (
            <tr key={st.public_id} className="hover:bg-gray-50/50">
              <td className="sticky left-0 z-10 bg-white px-4 py-2 whitespace-nowrap">
                <div className="font-medium text-gray-900 text-xs">{st.full_name}</div>
                <div className="text-[10px] text-gray-400 font-mono">{st.student_id}</div>
              </td>
              {sheet.skills.map(({ code, label }) => {
                const v = draft[st.public_id]?.skills[code] ?? { marks: '', grade: '' }
                const fromMarks = v.marks !== '' && v.marks != null
                return (
                  <td key={code} className="px-2 py-2 border-l border-gray-100">
                    <div className="flex items-center justify-center gap-1">
                      <input
                        aria-label={`${label} marks for ${st.full_name}`}
                        type="text"
                        inputMode="numeric"
                        placeholder="—"
                        value={v.marks ?? ''}
                        disabled={!editable}
                        onChange={(e) => onChange(st.public_id, code, 'marks', e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
                        className={cellInput}
                      />
                      <select
                        aria-label={`${label} grade for ${st.full_name}`}
                        value={v.grade}
                        disabled={!editable || fromMarks}
                        title={fromMarks ? 'Set from the marks' : undefined}
                        onChange={(e) => onChange(st.public_id, code, 'grade', e.target.value)}
                        className={cellSelect}
                      >
                        <option value="">–</option>
                        {grades.map((g) => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </td>
                )
              })}
              <td className="px-2 py-2"><PdfButton student={st} examId={examId} /></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-2 text-[11px] text-gray-400 border-t border-gray-100">
        Marks are optional. When marks are entered the grade follows the report card key
        ({sheet.grade_bands.map((b) => `${b.grade} ${b.low}–${b.high}`).join(', ')}); otherwise pick a grade.
      </p>
    </Card>
  )
}

function RemarksList({ sheet, draft, perms, onChange, examId }) {
  return (
    <div className="space-y-3">
      {sheet.students.map((st) => (
        <Card key={st.public_id}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="font-medium text-gray-900 text-sm">{st.full_name}</span>
              <span className="ml-2 text-[11px] text-gray-400 font-mono">{st.student_id}</span>
              {st.average != null && (
                <span className="ml-3 text-xs text-gray-500">Average {Number(st.average).toFixed(1)}</span>
              )}
            </div>
            <PdfButton student={st} examId={examId} />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {REMARK_SECTIONS.map(({ key, label, who }) => {
              const saved = st.remarks[key]
              return (
                <label key={key} className="block">
                  <span className="text-xs font-medium text-gray-600">{label} remark</span>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={draft[st.public_id]?.remarks[key] ?? ''}
                    disabled={!perms[key]}
                    placeholder={perms[key] ? 'Write a remark…' : `Filled by ${who}`}
                    onChange={(e) => onChange(st.public_id, key, e.target.value)}
                    className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-y
                      focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary
                      disabled:bg-gray-50 disabled:text-gray-500"
                  />
                  {saved?.text && (saved.name || saved.date) && (
                    <span className="text-[10px] text-gray-400">
                      {[saved.name, saved.date].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </Card>
      ))}
    </div>
  )
}
