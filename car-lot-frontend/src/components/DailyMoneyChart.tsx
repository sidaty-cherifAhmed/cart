// "Collected each day this month": the money received on every day of the month, up to today.
// Question it answers: is this month going well? One series, so no legend: the title says what is drawn.
import type { ChartOptions } from 'chart.js'
import { Line } from 'react-chartjs-2'
import '../charts/chartSetup'
import { crosshair } from '../charts/crosshair'
import { axisNumber, dayLabel } from '../charts/format'
import { INK, SERIES } from '../charts/palette'
import type { Money } from '../types/dashboard'
import { money as fullMoney } from '../utils/expense'
import ChartCard from './ChartCard'
import { t } from '../i18n'

export default function DailyMoneyChart({ money }: { money: Money }) {
  const days = money.collectedByDay
  const isEmpty = days.every((d) => d.amount === 0)
  const last = days.length - 1

  // The running total after each day: it goes in the tooltip and in the table ("so far this month")
  const runningTotals = days.reduce<number[]>((totals, d) => [...totals, (totals.at(-1) ?? 0) + d.amount], [])
  const best = days.reduce((top, d) => (d.amount > top.amount ? d : top), days[0])

  const data = {
    labels: days.map((d) => String(Number(d.date.slice(8)))), // "2026-12-01" -> "1": the day of the month
    datasets: [
      {
        label: t('Collected'),
        data: days.map((d) => d.amount),
        borderColor: SERIES.first,
        borderWidth: 2, // a line is 2px
        borderJoinStyle: 'round' as const,
        backgroundColor: `${SERIES.first}1a`, // the area is a wash (about 10%), never a saturated block
        fill: true,
        tension: 0, // straight segments: a curve would invent values between the days
        // A dot only at the end (today), at least 8px, with a 2px ring in the surface color so it stays clear of the line
        pointRadius: (ctx: { dataIndex: number }) => (ctx.dataIndex === last ? 5 : 0),
        pointHoverRadius: 6,
        pointBackgroundColor: SERIES.first,
        pointBorderColor: INK.surface,
        pointBorderWidth: 2,
        pointHitRadius: 24, // the hover area is much bigger than the dot
      },
    ],
  }

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 4, right: 8 } },
    plugins: {
      legend: { display: false }, // one series: the title names it
      tooltip: {
        footerColor: INK.secondary,
        footerFont: { weight: 600, size: 12 },
        footerMarginTop: 6,
        callbacks: {
          title: (items) => dayLabel(days[items[0].dataIndex].date),
          label: (item) => ` ${t('Collected')}: ${fullMoney(Number(item.parsed.y))}`,
          footer: (items) => t('This month so far: {{amount}}', { amount: fullMoney(runningTotals[items[0].dataIndex]) }),
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: INK.baseline },
        ticks: { maxTicksLimit: 8, maxRotation: 0 },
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
      title={t('Collected each day')}
      question={t('Is this month going well?')}
      description={
        t('Line chart of the money collected on each day of this month. {{amount}} so far.', { amount: fullMoney(runningTotals[last] ?? 0) }) +
        (isEmpty ? '' : ' ' + t('The best day was {{day}} with {{amount}}.', { day: dayLabel(best.date), amount: fullMoney(best.amount) }))
      }
      table={{
        columns: [t('Day'), t('Collected (MRU)'), t('Total so far (MRU)')],
        rows: days.map((d, i) => [dayLabel(d.date), d.amount, runningTotals[i]]),
      }}
      empty={isEmpty}
      emptyText={t('Nothing collected yet this month.')}
      height={240}
    >
      <Line data={data} options={options} plugins={[crosshair]} />
    </ChartCard>
  )
}
