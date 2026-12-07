export function findTargetMarks(
  predict,
  input,
  assessment,
  targetPoints
) {
  function testMarks(marks) {
    const score = marks / 100

    const candidate =
      assessment === 'final'
        ? {
            ...input,
            final: score,
            finalAbsent: false,
          }
        : {
            ...input,
            quizzes: [input.quizzes[0], score],
          }

    return predict(candidate)
  }

  const maximum = testMarks(10000)

  for (let marks = 0; marks <= 10000; marks++) {
    const result = testMarks(marks)

    if (
      typeof result.points === 'number' &&
      result.points >= targetPoints
    ) {
      return {
        marks,
        result,
      }
    }
  }

  return {
    maximum,
  }
}