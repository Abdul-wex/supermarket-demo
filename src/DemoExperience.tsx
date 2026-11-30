import { useState } from 'react';
import App from './App.tsx';
import { ShoppingAssistant } from './features/assistant/ShoppingAssistant';

export default function DemoExperience() {
  const [cart, setCart] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem('maji-cart') || '{}') } catch { return {} }
  });
  const add = (id: string) => {
    const next = { ...cart, [id]: (cart[id] || 0) + 1 };
    setCart(next);
    localStorage.setItem('maji-cart', JSON.stringify(next));
    window.location.reload();
  };
  return <><App /><ShoppingAssistant cart={cart} onAdd={add} /></>;
}
