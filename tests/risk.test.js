import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  calculateRisk,
  classifyRisk,
  getRecommendation,
} from '../public/risk.js'

describe('calculateRisk', () => {
  it('calcula o risco inerente quando não existem controles', () => {
    const score = calculateRisk({
      likelihood: 5,
      impact: 5,
      controlEffectiveness: 0,
    })

    assert.equal(score, 25)
  })

  it('reduz a pontuação conforme a efetividade dos controles', () => {
    const score = calculateRisk({
      likelihood: 5,
      impact: 5,
      controlEffectiveness: 50,
    })

    assert.equal(score, 12.5)
  })

  it('aceita valores numéricos enviados por campos HTML', () => {
    const score = calculateRisk({
      likelihood: '3',
      impact: '4',
      controlEffectiveness: '25',
    })

    assert.equal(score, 9)
  })

  it('rejeita probabilidade fora da escala permitida', () => {
    assert.throws(
      () =>
        calculateRisk({
          likelihood: 6,
          impact: 3,
          controlEffectiveness: 20,
        }),
      RangeError,
    )
  })

  it('rejeita valores que não podem ser convertidos em números', () => {
    assert.throws(
      () =>
        calculateRisk({
          likelihood: 'provável',
          impact: 3,
          controlEffectiveness: 20,
        }),
      TypeError,
    )
  })
})

describe('classifyRisk', () => {
  it('classifica uma pontuação até 5 como risco baixo', () => {
    assert.equal(classifyRisk(5), 'Baixo')
  })

  it('classifica uma pontuação até 12 como risco moderado', () => {
    assert.equal(classifyRisk(12), 'Moderado')
  })

  it('classifica uma pontuação até 19 como risco alto', () => {
    assert.equal(classifyRisk(19), 'Alto')
  })

  it('classifica uma pontuação acima de 19 como risco crítico', () => {
    assert.equal(classifyRisk(20), 'Crítico')
  })
})

describe('getRecommendation', () => {
  it('retorna uma orientação para uma classificação conhecida', () => {
    assert.match(getRecommendation('Crítico'), /imediatamente/)
  })

  it('rejeita classificações desconhecidas', () => {
    assert.throws(() => getRecommendation('Extremo'), TypeError)
  })
})
