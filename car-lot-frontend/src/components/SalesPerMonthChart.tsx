// "Sales per month": how many sales were completed in each of the last 6 months. Question: are sales growing?
// One series, so no legend: the title names it. Each column carries its number on the cap.
import type { ChartOptions } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import '../charts/chartSetup'
import { monthLabel } from '../charts/format'
import { INK, SERIES } from '../charts/palette'
import { valueLabels } from '../charts/valueLabels'
import type { Trends } from '../types/dashboard'
import { plural } from '../utils/text'
import ChartCard from './ChartCard'
import { t } from '../i18n'

export default function SalesPerMonthChart({ trends }: { trends: Trends }) {
  const months = trends.months
  const total = months.reduce((sum, m) => sum + m.sales, 0)

  const data = {
    labels: months.map((m) => monthLabel(m.month)),
    datasets: [
      {
        label: t('Sales completed'),
        data: months.map((m) => m.sales),
        backgroundColor: SERIES.first,
        hoverBackgroundColor: `${SERIES.first}cc`, // the hovered column lifts a little
        borderRadius: 4, // rounded at the cap...
        borderSkipped: 'bottom' as const, // ...and square on the baseline
        maxBarThickness: 24,
      },
    ],
  }

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 4 } },
    plugins: {
      legend: { display: false }, // one series: the title names it
      tooltip: {
        callbacks: {
          title: (rows) => monthLabel(months[rows[0].dataIndex].month, true),
          label: (row) => ` ${t('Sales completed')}: ${row.parsed.y}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { color: INK.baseline },
      },
      // Every column carries its number, so the value axis is not needed. `grace` leaves room above the tallest column.
      y: { display: false, beginAtZero: true, grace: '20%' },
    },
  }

  return (
    <ChartCard
      title={t('Sales per month')}
      question={t('Are sales growing?')}
      description={t('Columns, one for each of the last 6 months, with the number of sales completed. {{total}} in total.', { total: plural(total, 'sale') })}
      table={{
        columns: [t('Month'), t('Sales completed')],
        rows: months.map((m) => [monthLabel(m.month, true), m.sales]),
      }}
      empty={total === 0}
      emptyText={t('No sale completed in the last 6 months yet.')}
      height={200}
    >
      <Bar data={data} options={options} plugins={[valueLabels]} />
    </ChartCard>
  )
}
