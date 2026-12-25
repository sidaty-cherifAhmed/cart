// Registers the parts of Chart.js we use, and sets the look every chart shares (fonts, grid, tooltip, legend).
// Import this file once, for its side effect, from the file that draws charts: `import '../charts/chartSetup'`.
// Importing only what we use keeps the bundle small (Chart.js can drop the rest).
import { BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js'
import { INK } from './palette'

Chart.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler, Tooltip, Legend)

// Text: the same font as the app, in the secondary ink. Values and titles use the primary ink where we draw them.
Chart.defaults.font.family = "'Archivo Variable', system-ui, sans-serif"
Chart.defaults.font.size = 12
Chart.defaults.color = INK.secondary
Chart.defaults.borderColor = INK.grid

// Marks come in gently, unless the person asked their system for less motion.
const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
// Change only the duration. Replacing the whole `animation` object removes Chart.js settings it needs while it animates.
if (reduceMotion) Chart.defaults.animation = false
else if (Chart.defaults.animation) Chart.defaults.animation.duration = 350

// Hover: find the nearest X, so the reader aims at a day or a month, never at a thin line. One tooltip lists every series.
Chart.defaults.interaction.mode = 'index'
Chart.defaults.interaction.intersect = false

// Legend: a small rounded square per series, text in the secondary ink (the colored swatch carries the identity).
Chart.defaults.plugins.legend.labels.usePointStyle = true
Chart.defaults.plugins.legend.labels.pointStyle = 'rectRounded'
Chart.defaults.plugins.legend.labels.boxWidth = 10
Chart.defaults.plugins.legend.labels.boxHeight = 10
Chart.defaults.plugins.legend.labels.padding = 16

// Tooltip: a white card with a hairline border, like the cards of the app. The value is the strong line.
const tooltip = Chart.defaults.plugins.tooltip
tooltip.backgroundColor = INK.surface
tooltip.borderColor = INK.baseline
tooltip.borderWidth = 1
tooltip.titleColor = INK.secondary
tooltip.bodyColor = INK.primary
tooltip.titleFont = { weight: 600, size: 12 }
tooltip.bodyFont = { weight: 700, size: 13 }
tooltip.padding = 10
tooltip.cornerRadius = 10
tooltip.boxPadding = 4
tooltip.usePointStyle = true // a small mark in the series color beside each value, not a big box
