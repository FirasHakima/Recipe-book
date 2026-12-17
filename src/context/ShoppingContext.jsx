import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { addShoppingItem, deleteShoppingItem, getShoppingItems, setItemDone } from '../services/shoppingService'
import { useAuth } from './AuthContext'

const ShoppingContext = createContext(null)
const NO_ITEMS = []

// Each user has their own list; it reloads whenever the signed-in user changes.
export function ShoppingProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id
  // The list remembers whose it is, so another user (or a logout) never sees it.
  const [store, setStore] = useState({ ownerId: null, list: [] })
  const items = store.ownerId === userId ? store.list : NO_ITEMS
  const setItems = useCallback(
    (update) =>
      setStore((current) => {
        const base = current.ownerId === userId ? current.list : []
        return { ownerId: userId, list: typeof update === 'function' ? update(base) : update }
      }),
    [userId],
  )

  useEffect(() => {
    if (!userId) return undefined
    const controller = new AbortController()
    getShoppingItems(userId, controller.signal).then(setItems).catch(() => {})
    return () => controller.abort()
  }, [userId, setItems])

  const addItems = useCallback(
    async (newItems) => {
      const created = await Promise.all(newItems.map((item) => addShoppingItem({ ...item, userId })))
      setItems((current) => [...current, ...created])
    },
    [userId, setItems],
  )

  const toggleItem = useCallback(async (item) => {
    const updated = await setItemDone(item.id, !item.done)
    setItems((current) => current.map((i) => (i.id === item.id ? updated : i)))
  }, [setItems])

  const removeItem = useCallback(async (id) => {
    await deleteShoppingItem(id)
    setItems((current) => current.filter((i) => i.id !== id))
  }, [setItems])

  const clearDone = useCallback(async () => {
    const done = items.filter((i) => i.done)
    await Promise.all(done.map((i) => deleteShoppingItem(i.id)))
    setItems((current) => current.filter((i) => !i.done))
  }, [items, setItems])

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
