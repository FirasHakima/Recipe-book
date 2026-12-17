import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { addShoppingItem, deleteShoppingItem, getShoppingItems, setItemDone } from '../services/shoppingService'

const ShoppingContext = createContext(null)

// Global state: the shopping list is needed by the navbar (counter), the recipe page (add) and the shopping page.
export function ShoppingProvider({ children }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    getShoppingItems(controller.signal).then(setItems).catch(() => {})
    return () => controller.abort()
  }, [])

  const addItems = useCallback(async (newItems) => {
    const created = await Promise.all(newItems.map(addShoppingItem))
    setItems((current) => [...current, ...created])
  }, [])

  const toggleItem = useCallback(async (item) => {
    const updated = await setItemDone(item.id, !item.done)
    setItems((current) => current.map((i) => (i.id === item.id ? updated : i)))
  }, [])

  const removeItem = useCallback(async (id) => {
    await deleteShoppingItem(id)
    setItems((current) => current.filter((i) => i.id !== id))
  }, [])

  const clearDone = useCallback(async () => {
    const done = items.filter((i) => i.done)
    await Promise.all(done.map((i) => deleteShoppingItem(i.id)))
    setItems((current) => current.filter((i) => !i.done))
  }, [items])

  const value = useMemo(
    () => ({ items, addItems, toggleItem, removeItem, clearDone }),
    [items, addItems, toggleItem, removeItem, clearDone],
  )
  return <ShoppingContext.Provider value={value}>{children}</ShoppingContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useShopping() {
  const context = useContext(ShoppingContext)
  if (!context) throw new Error('useShopping must be used inside ShoppingProvider')
  return context
}
