// "Money, last 6 months": for every month, the money collected next to the money spent.
// Question it answers: are we earning more than we spend? Two series that must be told apart, so it has a legend,
// hover values (with the net of the month) and a table view.
import type { ChartOptions } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import '../charts/chartSetup'
import { axisNumber, monthLabel } from '../charts/format'
import { INK, SERIES } from '../charts/palette'
import type { Trends } from '../types/dashboard'
import { money } from '../utils/expense'
import ChartCard from './ChartCard'
import { t } from '../i18n'

export default function MoneyTrendChart({ trends }: { trends: Trends }) {
  const months = trends.months
  const isEmpty = months.every((m) => m.collected === 0 && m.expenses === 0)

  const totalCollected = months.reduce((sum, m) => sum + m.collected, 0)
  const totalExpenses = months.reduce((sum, m) => sum + m.expenses, 0)

  // The two series, in the fixed order of the palette: blue first, orange second
  const bar = (label: string, color: string, values: number[]) => ({
    label,
    data: values,
    backgroundColor: color,
    hoverBackgroundColor: `${color}cc`, // the hovered mark lifts a little
    borderColor: INK.surface, // a 2px gap in the surface color between touching bars, never a stroke around a mark
    borderWidth: 2,
    borderRadius: 4, // rounded at the tip of the bar...
    borderSkipped: 'bottom' as const, // ...and square where it sits on the baseline
    maxBarThickness: 24, // a bar never fills its slot: the rest is air
  })

  const data = {
    labels: months.map((m) => monthLabel(m.month)),
    datasets: [
      bar(t('Collected'), SERIES.first, months.map((m) => m.collected)),
      bar(t('Expenses'), SERIES.second, months.map((m) => m.expenses)),
    ],
  }

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 4 } },
    plugins: {
      legend: { position: 'top', align: 'start' }, // two series: the legend is always there
      tooltip: {
        footerColor: INK.secondary,
        footerFont: { weight: 600, size: 12 },
        footerMarginTop: 6,
        callbacks: {
          title: (items) => monthLabel(months[items[0].dataIndex].month, true),
          label: (item) => ` ${item.dataset.label}: ${money(Number(item.parsed.y))}`,
          footer: (items) => {
            const m = months[items[0].dataIndex]
            const net = m.collected - m.expenses
            return `${t('Net')}: ${net > 0 ? '+' : ''}${money(net)}`
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: INK.baseline },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: INK.grid },
        ticks: { maxTicksLimit: 5, callback: (value) => axisNumber(value) },
      },
    },
  }

  return (
    <ChartCard
      title={t('Money, last 6 months')}
      question={t('Are we earning more than we spend?')}
      description={t('Columns for each of the last 6 months, the money collected next to the money spent. In total {{collected}} collected and {{spent}} spent.', { collected: money(totalCollected), spent: money(totalExpenses) })}
      table={{
        columns: [t('Month'), t('Collected (MRU)'), t('Expenses (MRU)'), t('Net (MRU)')],
        rows: months.map((m) => [monthLabel(m.month, true), m.collected, m.expenses, m.collected - m.expenses]),
      }}
      empty={isEmpty}
      emptyText={t('No money collected or spent in the last 6 months yet.')}
      height={260}
    >
      <Bar data={data} options={options} />
    </ChartCard>
  )
}
