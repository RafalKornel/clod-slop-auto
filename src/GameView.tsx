import { useEffect, useRef, useState } from 'react'
import { createEngine } from './engine'
import type { Engine } from './engine'
import { Hud } from './ui'

const containerStyle = { position: 'relative', width: '100%', height: '100%' } as const
const canvasStyle = {
  display: 'block',
  width: '100%',
  height: '100%',
  touchAction: 'none',
} as const

/** Full-window canvas with the HUD on top. The engine lives for the life of the mount. */
export function GameView() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [engine, setEngine] = useState<Engine | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (canvas === null) return
    const created = createEngine(canvas, window)
    created.start()
    setEngine(created)
    return () => {
      created.teardown()
      setEngine(null)
    }
  }, [])

  return (
    <div style={containerStyle}>
      <canvas ref={canvasRef} style={canvasStyle} />
      {engine === null ? null : (
        <Hud
          reader={engine.reader}
          dispatch={engine.dispatch}
          menu={engine.menu}
          touch={engine.touch}
          onZoomChange={engine.setZoom}
          interactionRange={engine.interactionRange}
          clodReach={engine.clodReach}
          hitInterval={engine.hitInterval}
          tokenRates={engine.tokenRates}
          incomeMultiplier={engine.incomeMultiplier}
          frenzyIncomeMultiplier={engine.frenzyIncomeMultiplier}
          tokenProgressRate={engine.tokenProgressRate}
          progressStealRate={engine.progressStealRate}
          worldToScreen={engine.worldToScreen}
        />
      )}
    </div>
  )
}
