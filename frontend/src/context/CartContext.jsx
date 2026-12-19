import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    const handleLogout = () => setItems([]);
    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const add = (product, qty = 1) => {
    if (!product || product.quantity < 1) return;
    setItems((list) => {
      const existing = list.find((i) => i._id === product._id);
      if (existing) {
        const nextQty = Math.min(existing.qty + qty, product.quantity);
        return list.map((i) =>
          i._id === product._id ? { ...i, qty: nextQty, quantity: product.quantity } : i
        );
      }
      return [
        ...list,
        {
          _id: product._id,
          name: product.name,
          price: product.price,
          quantity: product.quantity,
          image: product.image,
          category: product.category,
          qty: Math.min(Math.max(1, qty), product.quantity),
        },
      ];
    });
  };

  const setQty = (id, qty) => {
    setItems((list) =>
      list.map((i) =>
        i._id === id
          ? { ...i, qty: Math.max(1, Math.min(qty, i.quantity)) }
          : i
      )
    );
  };

  const remove = (id) => {
    setItems((list) => list.filter((i) => i._id !== id));
  };

  const clear = () => setItems([]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total =
    Math.round(items.reduce((sum, i) => sum + i.price * i.qty, 0) * 100) / 100;

  return (
    <CartContext.Provider
      value={{ items, add, setQty, remove, clear, count, total }}
    >
      {children}
    </CartContext.Provider>
  );
}
