// A thin vertical line that follows the pointer on a line or area chart, snapped to the nearest day.
// The reader aims at a DAY, never at a 2px line: the tooltip opens for that day and this hairline shows which one.
// Use it on charts where the X is time: <Line plugins={[crosshair]} />. Bar charts do not need it (the bar is the target).
import type { Plugin } from 'chart.js'
import { INK } from './palette'

export const crosshair: Plugin<'line'> = {
  id: 'crosshair',
  afterDatasetsDraw(chart) {
    const active = chart.tooltip?.getActiveElements()
    if (!active || active.length === 0) return

    const x = active[0].element.x
    const { top, bottom } = chart.chartArea
    const ctx = chart.ctx

    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x, top)
    ctx.lineTo(x, bottom)
    ctx.lineWidth = 1
    ctx.strokeStyle = INK.baseline
    ctx.stroke()
    ctx.restore()
  },
}
