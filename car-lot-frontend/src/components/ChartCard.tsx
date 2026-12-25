// The frame every dashboard chart sits in: a title, a short question under it, the chart, and a Chart / Table switch.
// The table shows the same numbers as text, so no value is reachable only by hovering or by color.
import { ChartColumn, Table2 } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import './ChartCard.css'
import { num } from '../i18n/format'
import { t } from '../i18n'

export interface ChartTable {
  columns: string[] // the header cells; the first column is the row name (the day, the month, the status)
  rows: (string | number)[][]
}

interface Props {
  title: string
  question: string // what this chart answers, in a few words ("Are we earning more than we spend?")
  description: string // read aloud by screen readers instead of the picture; say what the chart shows
  table: ChartTable
  empty?: boolean // true = nothing to draw yet: show `emptyText` instead of a flat chart
  emptyText?: string
  height?: number | 'auto' // height of the chart area in px; 'auto' for a chart made of HTML that sizes itself
  footer?: ReactNode // extra content under the chart (figures, a list): it is NOT part of the picture, so it stays readable
  children: ReactNode // the chart itself
}

export default function ChartCard({ title, question, description, table, empty, emptyText, height = 240, footer, children }: Props) {
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const captionId = useId()
  const px = typeof height === 'number' ? height : undefined // undefined = let the content decide

  return (
    <section className="card chart" aria-labelledby={captionId}>
      <header className="chart__head">
        <div>
          <h2 id={captionId}>{title}</h2>
          <p>{question}</p>
        </div>

        {/* A chart with nothing to draw has no table to show either */}
        {!empty && (
          <div className="chart__switch" role="group" aria-label={t('{{title}}: how to show the numbers', { title })}>
            <button
              type="button"
              className={view === 'chart' ? 'is-on' : ''}
              aria-pressed={view === 'chart'}
              onClick={() => setView('chart')}
              title={t('Chart')}
            >
              <ChartColumn size={16} />
              <span className="sr-only">{t('Chart')}</span>
            </button>
            <button
              type="button"
              className={view === 'table' ? 'is-on' : ''}
              aria-pressed={view === 'table'}
              onClick={() => setView('table')}
              title={t('Table')}
            >
              <Table2 size={16} />
              <span className="sr-only">{t('Table')}</span>
            </button>
          </div>
        )}
      </header>

      {empty ? (
        <p className="chart__empty" style={{ minHeight: px ?? 120 }}>
          {emptyText ?? t('Nothing to show yet.')}
        </p>
      ) : view === 'chart' ? (
        <div className="chart__body" style={{ height: px }} role="img" aria-label={description}>
          {children}
        </div>
      ) : (
        <div className="chart__tablewrap" style={{ maxHeight: px ? px + 40 : 320 }}>
          <table className="chart__table">
            <thead>
              <tr>
                {table.columns.map((column, index) => (
                  <th key={column} scope="col" className={index === 0 ? '' : 'is-num'}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={String(row[0])}>
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th key={index} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={index} className="is-num">
                        {typeof cell === 'number' ? num(cell) : cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {footer}
    </section>
  )
}
