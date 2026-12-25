// Route /sales/:id/edit: the "Edit sale" window, on top of the sale's page.
// A sale that is not reserved any more is closed: the backend refuses changes, so the window says so instead.
import { Lock } from 'lucide-react'
import { Link, useNavigate, useOutletContext } from 'react-router'
import { updateSale } from '../api/sales'
import Modal from '../components/Modal'
import SaleForm from '../components/SaleForm'
import type { SaleOutlet, UpdateSaleRequest } from '../types/sale'
import { statusLabel } from '../utils/sale'
import { saleToFormValues } from '../utils/saleForm'
import { t } from '../i18n'

export default function EditSalePage() {
  const { sale, reload } = useOutletContext<SaleOutlet>()
  const navigate = useNavigate()
  const back = `/sales/${sale.id}`

  async function handleSubmit(request: UpdateSaleRequest) {
    await updateSale(sale.id, request)
    reload()
    navigate(back)
  }

  return (
    <Modal title={t('Edit sale')} subtitle={`${sale.carName} · ${sale.customerName}`} closeTo={back}>
      {sale.status !== 'RESERVED' ? (
        <div className="state">
          <span className="state__icon">
            <Lock size={26} />
          </span>
          <h2>{t('This sale is closed')}</h2>
          <p>{t('A {{status}} sale cannot be edited.', { status: statusLabel(sale.status) })}</p>
          <Link to={back} className="btn">
            {t('Back to the sale')}
          </Link>
        </div>
      ) : (
        <SaleForm
          mode="edit"
          initial={saleToFormValues(sale)}
          paidSoFar={sale.paidAmount}
          submitLabel="Save changes"
          cancelTo={back}
          onSubmit={handleSubmit}
        />
      )}
    </Modal>
  )
}
