// "Expenses by category": where did this month's money go? One bar per category, the biggest first, all in one color:
// the categories are names, not series, so each takes the same first color and the bar LENGTH carries the amount.
import type { ChartOptions } from 'chart.js'
import { Bar } from 'react-chartjs-2'
import '../charts/chartSetup'
import { INK, SERIES } from '../charts/palette'
import { valueLabels } from '../charts/valueLabels'
import type { Money } from '../types/dashboard'
import { categoryInfo, money as fullMoney } from '../utils/expense'
import ChartCard from './ChartCard'
import { t } from '../i18n'

const ROW_HEIGHT = 44 // one bar and its air

export default function ExpensesByCategoryChart({ money }: { money: Money }) {
  const items = money.expensesByCategory // already the biggest first
  const total = money.expensesThisMonth
  const share = (amount: number) => (total > 0 ? Math.round((amount / total) * 100) : 0)

  const data = {
    labels: items.map((i) => categoryInfo(i.category).label),
    datasets: [
      {
        label: t('Spent'),
        data: items.map((i) => i.amount),
        backgroundColor: SERIES.first,
        hoverBackgroundColor: `${SERIES.first}cc`, // the hovered bar lifts a little
        borderRadius: 4, // rounded at the tip...
        borderSkipped: 'start' as const, // ...and square where the bar starts
        maxBarThickness: 24,
      },
    ],
  }

  const options: ChartOptions<'bar'> = {
    indexAxis: 'y', // horizontal: the category names read easily
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { right: 56 } }, // room for the value printed at the tip of the longest bar
    interaction: { mode: 'nearest', axis: 'y', intersect: false },
    plugins: {
      legend: { display: false }, // one series: the title names it
      tooltip: {
        footerColor: INK.secondary,
        footerFont: { weight: 600, size: 12 },
        footerMarginTop: 6,
        callbacks: {
          title: (rows) => items[rows[0].dataIndex] && categoryInfo(items[rows[0].dataIndex].category).label,
          label: (row) => ` ${t('Spent')}: ${fullMoney(Number(row.parsed.x))}`,
          footer: (rows) => t('{{percent}}% of this month’s expenses', { percent: share(items[rows[0].dataIndex].amount) }),
        },
      },
    },
    scales: {
      // Every bar carries its number, so the value axis and its grid are not needed
      x: { display: false, beginAtZero: true },
      y: {
        grid: { display: false },
        border: { color: INK.baseline },
        ticks: { color: INK.secondary, font: { size: 13 } },
      },
    },
  }

  return (
    <ChartCard
      title={t('Expenses by category')}
      question={t('Where does the money go this month?')}
      description={t('Bars, the biggest first, of this month’s {{total}} of expenses by category: {{list}}.', {
        total: fullMoney(total),
        list: items.map((i) => `${categoryInfo(i.category).label} ${fullMoney(i.amount)}`).join(', '),
      })}
      table={{
        columns: [t('Category'), t('Spent (MRU)'), t('Share (%)')],
        rows: items.map((i) => [categoryInfo(i.category).label, i.amount, share(i.amount)]),
      }}
      empty={items.length === 0}
      emptyText={t('No expenses recorded this month.')}
      height={Math.max(140, items.length * ROW_HEIGHT + 16)}
    >
      <Bar data={data} options={options} plugins={[valueLabels]} />
    </ChartCard>
  )
}
