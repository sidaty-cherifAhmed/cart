// Prints the value of every bar on the chart: at the TIP of a horizontal bar, on the CAP of a column.
// Use it only where there are few bars, so every bar can carry its number. The text wears the primary text ink,
// never the color of the bar. A bar of zero prints nothing (an empty slot already says "none").
// Leave room for the text: on a horizontal chart `layout: { padding: { right: 56 } }`; on a column chart
// the value axis needs `grace: '15%'` so the tallest column does not touch the top.
import { Chart, type Plugin } from 'chart.js'
import { compactAmount } from './format'
import { INK } from './palette'

export const valueLabels: Plugin<'bar'> = {
  id: 'valueLabels',
  afterDatasetsDraw(chart) {
    const meta = chart.getDatasetMeta(0)
    const values = chart.data.datasets[0].data as number[]
    const horizontal = chart.options.indexAxis === 'y'
    const ctx = chart.ctx

    ctx.save()
    ctx.font = `700 12px ${Chart.defaults.font.family}` // the font set once in chartSetup.ts
    ctx.fillStyle = INK.primary
    ctx.textAlign = horizontal ? 'left' : 'center'
    ctx.textBaseline = horizontal ? 'middle' : 'bottom'
    meta.data.forEach((bar, index) => {
      if (!values[index]) return
      if (horizontal) ctx.fillText(compactAmount(values[index]), bar.x + 8, bar.y)
      else ctx.fillText(compactAmount(values[index]), bar.x, bar.y - 6)
    })
    ctx.restore()
  },
}
