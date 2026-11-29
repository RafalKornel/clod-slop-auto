import { describe, expect, it } from 'vitest'
import { deriveLayout, deriveZoom } from './layout-model'

const desktop = { width: 1920, height: 1080, touch: false }
const upright = { width: 390, height: 844, touch: true }
const sideways = { width: 844, height: 390, touch: true }
const tablet = { width: 1366, height: 1024, touch: true }

describe('deriveLayout', () => {
  it('keeps the desktop layout without a touch screen, however narrow the window', () => {
    expect(deriveLayout('auto', desktop)).toEqual({ kind: 'desktop' })
    expect(deriveLayout('auto', { ...upright, touch: false })).toEqual({ kind: 'desktop' })
  })

  it('gives every touch screen the touch layout, however it is held', () => {
    expect(deriveLayout('auto', upright)).toEqual({ kind: 'touch', phoneView: true })
    expect(deriveLayout('auto', sideways)).toEqual({ kind: 'touch', phoneView: true })
    expect(deriveLayout('auto', tablet)).toEqual({ kind: 'touch', phoneView: false })
  })

  it('forces the vertical layout on any device', () => {
    expect(deriveLayout('vertical', desktop)).toEqual({ kind: 'touch', phoneView: true })
    expect(deriveLayout('vertical', tablet)).toEqual({ kind: 'touch', phoneView: true })
  })
})

describe('deriveZoom', () => {
  it('applies the phone zoom only to a phone view', () => {
    expect(deriveZoom(deriveLayout('auto', upright), 2)).toEqual({ kind: 'fixed', zoom: 2 })
    expect(deriveZoom(deriveLayout('auto', sideways), 1)).toEqual({ kind: 'fixed', zoom: 1 })
    expect(deriveZoom(deriveLayout('auto', tablet), 2)).toEqual({ kind: 'auto' })
    expect(deriveZoom(deriveLayout('auto', desktop), 2)).toEqual({ kind: 'auto' })
  })
})
