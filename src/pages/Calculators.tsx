import { useMemo, useState } from 'react'
import { Glyph } from '../lib/Glyph'
import {
  managementCourses,
  managementFormulas,
  managementGrades,
  predictManagementGrade,
} from '../features/grades/management-grades'
import {
  PYTHON_SCT_BONUS_MAX,
  dataScienceCourses,
  dataScienceFormulas,
  predictDataScienceGrade,
} from '../features/grades/data-science-grades'
import { findTargetMarks } from '../features/grades/target-marks'
import type { GradeInput, GradeResult } from '../features/grades/types'

type Tab = 'predictor' | 'cgpa'
type GradeTool = 'predict' | 'target'
type Section = 'data-science' | 'management'

type CGPARow = {
  id: number
  courseId: string
  credits: string
  points: string
}

// Every grade a student can aim for (U is a fail, so it is not a target).
const gradeTargets = managementGrades.filter(grade => grade.points > 0)

// A score must be a real number inside 0..max. HTML min/max attributes do not
// stop typed values, so this is checked before any calculation runs.
function validScore(value: string, max = 100) {
  if (value.trim() === '') return false

  const number = Number(value)

  return Number.isFinite(number) && number >= 0 && number <= max
}

function runPrediction(
  section: Section,
  courseId: string,
  input: GradeInput,
): GradeResult | null {
  if (section === 'data-science') {
    const course = dataScienceCourses.find(item => item.id === courseId)

    return course ? predictDataScienceGrade(course, input) : null
  }

  const course = managementCourses.find(item => item.id === courseId)

  return course ? predictManagementGrade(course, input) : null
}

export function Calculators() {
  const [tab, setTab] = useState<Tab>('predictor')
  const [gradeTool, setGradeTool] = useState<GradeTool>('predict')
  const [calculated, setCalculated] = useState(false)
  const [section, setSection] = useState<Section>('data-science')
  const [courseId, setCourseId] = useState('math')

  const [eligibilityAverage, setEligibilityAverage] = useState('')
  const [q1, setQ1] = useState('')
  const [q2, setQ2] = useState('')
  const [final, setFinal] = useState('')
  const [finalAbsent, setFinalAbsent] = useState(false)
  const [gaa, setGaa] = useState('60')
  const [bonus, setBonus] = useState('0')
  const [targetPoints, setTargetPoints] = useState(4)

  const [weekly, setWeekly] = useState<string[]>(Array(8).fill('60'))
  const [oppe1, setOppe1] = useState('60')
  const [oppe2, setOppe2] = useState('60')
  const [oppe1Absent, setOppe1Absent] = useState(false)
  const [oppe2Absent, setOppe2Absent] = useState(false)
  const [sct, setSct] = useState(true)

  const [cgpaSection, setCgpaSection] = useState<Section>('data-science')
  const [cgpaCalculated, setCgpaCalculated] = useState(false)
  const [cgpaError, setCgpaError] = useState('')
  const [rows, setRows] = useState<CGPARow[]>([
    { id: 1, courseId: 'other', credits: '4', points: '' },
  ])
  const [nextId, setNextId] = useState(2)

  const dataScienceCourse = dataScienceCourses.find(
    item => item.id === courseId,
  )

  const managementCourse = managementCourses.find(
    item => item.id === courseId,
  )

  const course = section === 'data-science'
    ? dataScienceCourse
    : managementCourse

  const isPython = section === 'data-science' && courseId === 'python'
  const isDiploma =
    section === 'management' && managementCourse?.level === 'Diploma'

  // Programming in Python only uses Quiz 1.
  const usesQuiz2 = !isPython

  const hasStatisticsBonus = course?.formula === 'statistics'
  const hasMath2Bonus =
    section === 'data-science' && course?.formula === 'math2'
  const hasBonus = hasStatisticsBonus || hasMath2Bonus || isPython

  // The Python bonus only exists when the SCT was completed.
  const showBonus = hasBonus && (!isPython || sct)

  const bonusLabel = hasStatisticsBonus
    ? 'Extra-activity bonus (maximum 5)'
    : hasMath2Bonus
      ? 'Extra-activity bonus (maximum 6)'
      : 'SCT bonus marks awarded'

  const bonusMaximum = hasStatisticsBonus
    ? 5
    : hasMath2Bonus
      ? 6
      : PYTHON_SCT_BONUS_MAX

  // A blank quiz means the student missed it; an entered 0 is a real score.
  const quizzesValid =
    (q1.trim() === '' || validScore(q1)) &&
    (!usesQuiz2 || q2.trim() === '' || validScore(q2))

  const pythonValid =
    !isPython ||
    (weekly.every(score => validScore(score)) &&
      (oppe1Absent || validScore(oppe1)) &&
      (oppe2Absent || validScore(oppe2)))

  const scoresValid =
    validScore(eligibilityAverage) &&
    quizzesValid &&
    (!isDiploma || validScore(gaa)) &&
    pythonValid &&
    (!showBonus || validScore(bonus, bonusMaximum))

  const finalValid = finalAbsent || validScore(final)

  const scoreRangeMessage =
    'Enter every score between 0 and 100' +
    (showBonus ? ` (bonus: 0 to ${bonusMaximum}).` : '.')

  const input = useMemo<GradeInput>(() => ({
    eligibilityAverage: Number(eligibilityAverage),
    quizzes: [
      q1.trim() === '' ? null : Number(q1),
      !usesQuiz2 || q2.trim() === '' ? null : Number(q2),
    ],
    final: finalAbsent ? null : Number(final),
    finalAbsent,
    gaa: isDiploma ? Number(gaa) : null,
    bonus: showBonus ? Number(bonus) : 0,
    programmingWeeks: weekly.map(Number),
    oppe: [
      oppe1Absent ? null : Number(oppe1),
      oppe2Absent ? null : Number(oppe2),
    ],
    sct,
    carriedEligibility: false,
    repeatRequiresEligibility: false,
  }), [
    eligibilityAverage,
    q1,
    q2,
    usesQuiz2,
    final,
    finalAbsent,
    gaa,
    isDiploma,
    bonus,
    showBonus,
    weekly,
    oppe1,
    oppe2,
    oppe1Absent,
    oppe2Absent,
    sct,
  ])

  const prediction = useMemo(() => {
    if (!scoresValid || !finalValid) return null

    return runPrediction(section, courseId, input)
  }, [scoresValid, finalValid, section, courseId, input])

  const targetResult = useMemo(() => {
    if (!scoresValid) return null

    return findTargetMarks(
      candidate => runPrediction(section, courseId, candidate) ?? {},
      input,
      'final',
      targetPoints,
    )
  }, [scoresValid, section, courseId, input, targetPoints])

  const targetGrade = gradeTargets.find(
    grade => grade.points === targetPoints,
  )

  const formulas =
    section === 'data-science' ? dataScienceFormulas : managementFormulas
  const formula = course ? formulas[course.formula] : undefined

  const cgpaResult = useMemo(() => {
    const valid = rows.map(row => ({
      credits: Number(row.credits),
      points: Number(row.points),
    })).filter(row =>
      Number.isFinite(row.credits) &&
      row.credits > 0 &&
      Number.isFinite(row.points) &&
      row.points >= 0 &&
      row.points <= 10
    )

    const credits = valid.reduce(
      (sum, row) => sum + row.credits,
      0,
    )

    const weighted = valid.reduce(
      (sum, row) => sum + row.credits * row.points,
      0,
    )

    return credits > 0
      ? { cgpa: weighted / credits, credits }
      : null
  }, [rows])

  function updateWeekly(index: number, value: string) {
    setWeekly(old =>
      old.map((score, i) => i === index ? value : score),
    )
  }

  function numberInput(
    label: string,
    value: string,
    setter: (value: string) => void,
    max = 100,
    disabled = false,
  ) {
    return (
      <label>
        {label}
        <input
          type="number"
          min="0"
          max={max}
          step="any"
          value={value}
          disabled={disabled}
          aria-invalid={!disabled && !validScore(value, max) ? true : undefined}
          onChange={event => setter(event.target.value)}
        />
      </label>
    )
  }

  function checkbox(
    label: string,
    checked: boolean,
    setter: (value: boolean) => void,
  ) {
    return (
      <label className="check-row">
        <input
          type="checkbox"
          checked={checked}
          onChange={event => setter(event.target.checked)}
        />
        {label}
      </label>
    )
  }

  function changeSection(value: Section) {
    setSection(value)
    setCourseId('math')
    setBonus('0')
  }

  const hasAnyPredictionText = Boolean(
    prediction &&
    (prediction.total !== undefined || prediction.letter || prediction.status),
  )

  return (
    <>
      <div className="calculator-banner predictor-theme">
        <span className="calculator-icon"><Glyph name="calc" /></span>
        <div>
          <h1 className="page-title">Calculators</h1>
          <p>
            Grade prediction, end-term marks and CGPA
            for IITM BS programmes.
          </p>
        </div>
      </div>

      <div className="calculator-tabs">
        {([
          ['predictor', 'Grade Predictor', 'chart'],
          ['cgpa', 'CGPA Calculator', 'cap'],
        ] as const).map(([key, label, glyph]) => (
          <button
            key={key}
            type="button"
            className={`calculator-tab ${key === 'cgpa' ? 'cgpa-theme' : 'predictor-theme'}`}
            aria-current={tab === key ? 'page' : undefined}
            onClick={() => setTab(key)}
          >
            <span className="calculator-icon"><Glyph name={glyph} /></span>
            {label}
          </button>
        ))}
      </div>

      {tab === 'predictor' && (
        <section className="panel calculator-panel predictor-theme">
          <h2>Grade Predictor</h2>

          <label>
            Degree
            <select
              value={section}
              onChange={event =>
                changeSection(event.target.value as Section)
              }
            >
              <option value="data-science">Data Science and Applications</option>
              <option value="management">Management</option>
            </select>
          </label>

          <label>
            Select course
            <select
              value={courseId}
              onChange={event => {
                setCourseId(event.target.value)
                setBonus('0')
              }}
            >
              {(section === 'data-science'
                ? dataScienceCourses
                : managementCourses
              ).map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <fieldset className="calculator-tools">
            <legend>Grade tools</legend>
            <label>
              What do you want to calculate?
              <select
                value={gradeTool}
                onChange={event => {
                  setGradeTool(event.target.value as GradeTool)
                  setCalculated(false)
                }}
              >
                <option value="predict">Predict my grade</option>
                <option value="target">Calculate required end-term marks</option>
              </select>
            </label>
          </fieldset>

          <fieldset className="calculator-tools">
            <legend>Weekly assignments</legend>
            {numberInput(
              'Average assignment score / 100',
              eligibilityAverage,
              setEligibilityAverage,
            )}
            <p className="muted">
              Enter the eligibility average shown on your course dashboard
              (best 5 scores from Weeks 1–7).
            </p>
          </fieldset>

          <fieldset className="calculator-tools">
            <legend>Quizzes and end term · scores out of 100</legend>
            <p className="muted">
              Leave a missed quiz blank. Enter 0 if you attended and scored zero.
              Enter an expected end-term score to model your grade before the exam.
            </p>

          <div className={`score-row assessment-row ${usesQuiz2 ? 'has-two-quizzes' : 'has-one-quiz'}`}>
            <div className="score-field">
              {numberInput('Quiz 1', q1, setQ1)}
            </div>

            {usesQuiz2 && (
              <div className="score-field">
                {numberInput('Quiz 2', q2, setQ2)}
              </div>
            )}

            {gradeTool === 'predict' && (
  <div className="score-field">
    {numberInput('End term', final, setFinal, 100, finalAbsent)}
  </div>
)}

         {gradeTool === 'predict' && (
  checkbox(
    'I did not attend the end term',
    finalAbsent,
    setFinalAbsent,
  )
)}
          </div>

          {isPython && (
            <p className="muted">
              Programming in Python uses only Quiz 1.
            </p>
          )}

          {isDiploma && (
            <>
              <h3>General Assessment Average</h3>
              {numberInput('GAA (%)', gaa, setGaa)}
              <p className="muted">
                Diploma course calculations include GAA.
              </p>
            </>
          )}

          {isPython && (
            <>
              <h3>Programming in Python</h3>

              <p className="muted">
                Enter your weekly graded programming assessment scores.
              </p>

              <div className="score-grid">
                {weekly.map((value, index) => (
                  <label key={index}>
                    A{index + 1}
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="any"
                      value={value}
                      aria-invalid={!validScore(value) ? true : undefined}
                      onChange={event =>
                        updateWeekly(index, event.target.value)
                      }
                    />
                  </label>
                ))}
              </div>

              <div className="score-row">
                <div className="score-field">
                  {numberInput('OPPE 1 (%)', oppe1, setOppe1, 100, oppe1Absent)}
                  {checkbox('Absent / did not attempt', oppe1Absent, setOppe1Absent)}
                </div>

                <div className="score-field">
                  {numberInput('OPPE 2 (%)', oppe2, setOppe2, 100, oppe2Absent)}
                  {checkbox('Absent / did not attempt', oppe2Absent, setOppe2Absent)}
                </div>
              </div>

              {checkbox('I have completed the SCT', sct, setSct)}

              <p className="muted">
                Without the SCT you are not eligible for the OPPEs and
                there is no SCT bonus.
              </p>
            </>
          )}

          </fieldset>

          {showBonus && (
            <>
              <h3>Bonus marks</h3>

              {numberInput(bonusLabel, bonus, setBonus, bonusMaximum)}

              <p className="muted">
                Enter only the bonus marks actually awarded or expected.
              </p>
            </>
          )}

          {gradeTool === 'target' && (
            <>
              <h3>Target grade</h3>

              <label>
                Grade you want
                <select
                  value={targetPoints}
                  onChange={event =>
                    setTargetPoints(Number(event.target.value))
                  }
                >
                  {gradeTargets.map(grade => (
                    <option key={grade.letter} value={grade.points}>
                      {grade.letter} ({grade.points} points,
                      total of {grade.minimum} or more)
                    </option>
                  ))}
                </select>
              </label>

              <p className="muted">
                The calculator finds the lowest end-term score (to the nearest
                0.01) that reaches this grade with your other scores.
              </p>
            </>
          )}

          {formula && (
            <details>
              <summary>Formula used for this course</summary>
              <p className="muted">{formula}</p>
              <p className="muted">
                Check it against the latest official IITM grading document
                before relying on the result.
              </p>
            </details>
          )}

          <button type="button" className="primary" onClick={() => setCalculated(true)}>
            Calculate grade
          </button>

          <div className="result">
            {!calculated ? (
              <p>Your result will appear here.</p>
            ) : gradeTool === 'predict' ? (
              prediction ? (
                hasAnyPredictionText ? (
                  <>
                    {prediction.total !== undefined && (
                      <strong>
                        Final score: {prediction.total.toFixed(2)} / 100
                      </strong>
                    )}

                    {prediction.letter && <p>Grade: {prediction.letter}</p>}

                    {prediction.points !== undefined && (
                      <p>Grade points: {prediction.points}</p>
                    )}

                    {prediction.status && <p>Status: {prediction.status}</p>}
                  </>
                ) : (
                  <p>No result for these inputs.</p>
                )
              ) : (
                <p>
                  {scoresValid
                    ? 'Enter end-term marks between 0 and 100, or tick "Absent".'
                    : scoreRangeMessage}
                </p>
              )
            ) : targetResult ? (
              targetResult.marks !== undefined ? (
                <>
                  <strong>
                    Minimum end-term marks: {(targetResult.marks / 100).toFixed(2)} / 100
                  </strong>

                  <p>
                    Target:{' '}
                    {targetGrade
                      ? `${targetGrade.letter} (${targetGrade.points} points)`
                      : 'selected grade'}
                  </p>

                  {targetResult.result?.total !== undefined && (
                    <p>
                      Course total at that score:{' '}
                      {targetResult.result.total.toFixed(2)} / 100
                    </p>
                  )}
                </>
              ) : (
                <>
                  <strong>This target cannot be reached.</strong>

                  <p>
                    Even with 100 / 100 in the end term the outcome is:{' '}
                    {targetResult.maximum?.letter ?? 'no grade'}
                    {targetResult.maximum?.status
                      ? ` (${targetResult.maximum.status})`
                      : ''}
                  </p>
                </>
              )
            ) : (
              <p>{scoreRangeMessage}</p>
            )}
          </div>

          <details>
            <summary>Grade scale</summary>
            <ul>
              {managementGrades.map(grade => (
                <li key={grade.letter}>
                  {grade.letter}: {grade.points} points (minimum score {grade.minimum})
                </li>
              ))}
            </ul>
          </details>

          <p className="muted">
            This is an estimate based on the configured course formula.
            Official eligibility and academic rules still apply.
          </p>
        </section>
      )}

      {tab === 'cgpa' && (
        <section className="panel calculator-panel cgpa-theme">
          <h2>CGPA Calculator</h2>

          <label>
            Degree
            <select
              value={cgpaSection}
              onChange={event => {
                setCgpaSection(event.target.value as Section)
                setRows([{ id: 1, courseId: 'other', credits: '4', points: '' }])
                setNextId(2)
                setCgpaCalculated(false)
                setCgpaError('')
              }}
            >
              <option value="data-science">Data Science and Applications</option>
              <option value="management">Management and Data Science</option>
            </select>
          </label>

          <p className="muted">
            Enter each completed course once. For repeat attempts, use the grade
            that counts toward your transcript.
          </p>

          {rows.map((row, index) => {
            const courseOptions =
              cgpaSection === 'data-science'
                ? dataScienceCourses
                : managementCourses

            return (
              <div className="score-row cgpa-course-row" key={row.id}>
                <label>
                  Course
                  <select
                    value={row.courseId}
                    onChange={event => {
                      const selectedId = event.target.value
                      const selectedCourse = courseOptions.find(
                        item => item.id === selectedId,
                      )
                      setRows(old => old.map(item =>
                        item.id === row.id
                          ? {
                              ...item,
                              courseId: selectedId,
                              credits: String(
                                selectedCourse && 'credits' in selectedCourse
                                  ? selectedCourse.credits
                                  : 4,
                              ),
                            }
                          : item,
                      ))
                      setCgpaCalculated(false)
                      setCgpaError('')
                    }}
                  >
                    <option value="other">Other course</option>
                    {courseOptions.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Credits
                  <input
                    type="number"
                    min="0.01"
                    step="any"
                    value={row.credits}
                    onChange={event => {
                      setRows(old => old.map(item =>
                        item.id === row.id
                          ? { ...item, credits: event.target.value }
                          : item,
                      ))
                      setCgpaCalculated(false)
                      setCgpaError('')
                    }}
                  />
                </label>

                <label>
                  Grade points
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="any"
                    value={row.points}
                    onChange={event => {
                      setRows(old => old.map(item =>
                        item.id === row.id
                          ? { ...item, points: event.target.value }
                          : item,
                      ))
                      setCgpaCalculated(false)
                      setCgpaError('')
                    }}
                  />
                </label>

                <button
                  type="button"
                  className="outline remove"
                  onClick={() => {
                    setRows(old =>
                      old.length > 1
                        ? old.filter(item => item.id !== row.id)
                        : old,
                    )
                    setCgpaCalculated(false)
                    setCgpaError('')
                  }}
                  aria-label={`Remove course ${index + 1}`}
                >
                  ×
                </button>
              </div>
            )
          })}

          <div className="actions">
            <button
              type="button"
              className="outline"
              onClick={() => {
                setRows(old => [
                  ...old,
                  { id: nextId, courseId: 'other', credits: '4', points: '' },
                ])
                setNextId(id => id + 1)
                setCgpaCalculated(false)
                setCgpaError('')
              }}
            >
              + Add course
            </button>
          </div>

          <button
            type="button"
            className="primary cgpa-calculate"
            onClick={() => {
              const allValid = rows.every(row => {
                const credits = Number(row.credits)
                const points = Number(row.points)
                return (
                  row.credits.trim() !== '' &&
                  row.points.trim() !== '' &&
                  Number.isFinite(credits) &&
                  credits > 0 &&
                  Number.isFinite(points) &&
                  points >= 0 &&
                  points <= 10
                )
              })

              if (!allValid) {
                setCgpaCalculated(false)
                setCgpaError('Enter valid credits and grade points (0–10) for every course.')
                return
              }

              setCgpaError('')
              setCgpaCalculated(true)
            }}
          >
            Calculate CGPA
          </button>

          <output className="result" aria-live="polite">
            {cgpaError
              ? cgpaError
              : !cgpaCalculated
                ? 'Your result will appear here.'
                : cgpaResult
                  ? `${cgpaResult.cgpa.toFixed(2)} / 10 CGPA · ${cgpaResult.credits} credits`
                  : 'Enter valid credits and grade points.'}
          </output>

          <a
            className="outline cgpa-academics-link"
            href={
              cgpaSection === 'data-science'
                ? 'https://study.iitm.ac.in/ds/'
                : 'https://study.iitm.ac.in/mg/'
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            Official degree academics
          </a>
        </section>
      )}
    </>
  )
}
