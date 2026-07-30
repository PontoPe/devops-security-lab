const RISK_LIMITS = Object.freeze({
  likelihood: { min: 1, max: 5 },
  impact: { min: 1, max: 5 },
  controlEffectiveness: { min: 0, max: 100 },
})

function requireNumber(value, fieldName) {
  const parsedValue = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsedValue)) {
    throw new TypeError(`${fieldName} deve ser um número válido.`)
  }

  return parsedValue
}

function requireRange(value, fieldName, range) {
  const parsedValue = requireNumber(value, fieldName)

  if (parsedValue < range.min || parsedValue > range.max) {
    throw new RangeError(
      `${fieldName} deve estar entre ${range.min} e ${range.max}.`,
    )
  }

  return parsedValue
}

export function calculateRisk({
  likelihood,
  impact,
  controlEffectiveness = 0,
}) {
  const safeLikelihood = requireRange(
    likelihood,
    'Probabilidade',
    RISK_LIMITS.likelihood,
  )
  const safeImpact = requireRange(impact, 'Impacto', RISK_LIMITS.impact)
  const safeControls = requireRange(
    controlEffectiveness,
    'Efetividade dos controles',
    RISK_LIMITS.controlEffectiveness,
  )

  const residualFactor = 1 - safeControls / 100
  return Math.round(safeLikelihood * safeImpact * residualFactor * 10) / 10
}

export function classifyRisk(scoreInput) {
  const score = requireRange(scoreInput, 'Pontuação', { min: 0, max: 25 })

  if (score <= 5) return 'Baixo'
  if (score <= 12) return 'Moderado'
  if (score <= 19) return 'Alto'
  return 'Crítico'
}

export function getRecommendation(level) {
  const recommendations = {
    Baixo: 'Monitore o risco e mantenha os controles existentes.',
    Moderado: 'Planeje melhorias e defina um responsável pelo tratamento.',
    Alto: 'Priorize a mitigação e acompanhe um plano de ação.',
    Crítico: 'Interrompa a exposição e trate o risco imediatamente.',
  }

  if (!Object.hasOwn(recommendations, level)) {
    throw new TypeError('Classificação de risco desconhecida.')
  }

  return recommendations[level]
}

// TODO(Pedro): incluir pesos diferentes por categoria de ativo caso o projeto
// seja expandido para um inventário corporativo.
