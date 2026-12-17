import { Link } from 'react-router-dom'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import { useShopping } from '../context/ShoppingContext'
import { useToast } from '../context/ToastContext'
import useDocumentTitle from '../hooks/useDocumentTitle'

function ShoppingPage() {
  useDocumentTitle('Shopping list')
  const { items, toggleItem, removeItem, clearDone } = useShopping()
  const { showToast } = useToast()
  const doneCount = items.filter((i) => i.done).length

  const run = async (action, failMessage) => {
    try {
      await action()
    } catch {
      showToast(failMessage, 'danger')
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Shopping list</h1>
          <p className="mt-1 text-sm text-muted">{doneCount} of {items.length} items checked</p>
        </div>
        <Button size="sm" variant="secondary" disabled={doneCount === 0} onClick={() => run(clearDone, 'Could not clear the list')}>
          Remove checked
        </Button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-white p-12 text-center">
          <p className="mb-3 text-muted">Your list is empty. Open a recipe and add its ingredients.</p>
          <Link to="/recipes" className="text-sm font-semibold text-primary hover:underline">Browse recipes</Link>
        </div>
      ) : (
        <Card className="p-2">
          <ul>
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 border-b border-border p-3 last:border-0">
                <input
                  type="checkbox"
                  id={`item-${item.id}`}
                  checked={item.done}
                  onChange={() => run(() => toggleItem(item), 'Could not update the item')}
                  className="h-5 w-5 accent-primary"
                />
                <label htmlFor={`item-${item.id}`} className={`flex-1 ${item.done ? 'text-muted line-through' : ''}`}>
                  {item.label}
                  <span className="block text-xs text-muted">for {item.recipeTitle}</span>
                </label>
                <Button size="sm" variant="secondary" aria-label={`Remove ${item.label}`} onClick={() => run(() => removeItem(item.id), 'Could not remove the item')}>×</Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

export default ShoppingPage
