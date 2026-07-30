import {
  calculateRisk,
  classifyRisk,
  getRecommendation,
} from './risk.js'

const elements = {
  form: document.querySelector('#risk-form'),
  likelihood: document.querySelector('#likelihood'),
  impact: document.querySelector('#impact'),
  controls: document.querySelector('#controls'),
  controlOutput: document.querySelector('#control-output'),
  result: document.querySelector('#result'),
  score: document.querySelector('#score'),
  level: document.querySelector('#level'),
  recommendation: document.querySelector('#recommendation'),
}

if (Object.values(elements).some((element) => !element)) {
  throw new Error('A interface não pôde ser inicializada.')
}

elements.controls.addEventListener('input', () => {
  const percentage = Number(elements.controls.value)
  elements.controlOutput.textContent = `${Number.isFinite(percentage) ? percentage : 0}%`
})

elements.form.addEventListener('submit', (event) => {
  event.preventDefault()

  try {
    const score = calculateRisk({
      likelihood: elements.likelihood.value,
      impact: elements.impact.value,
      controlEffectiveness: elements.controls.value,
    })
    const level = classifyRisk(score)

    elements.score.textContent = score.toFixed(1)
    elements.level.textContent = level
    elements.recommendation.textContent = getRecommendation(level)
    elements.result.dataset.level = level.toLowerCase()
    elements.result.hidden = false
  } catch {
    elements.score.textContent = '—'
    elements.level.textContent = 'Entrada inválida'
    elements.recommendation.textContent =
      'Revise os campos e tente novamente.'
    elements.result.removeAttribute('data-level')
    elements.result.hidden = false
  }
})
