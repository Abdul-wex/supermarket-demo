import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatTZS, products } from '../../data/products';
import type { Product } from '../../data/products';

type Cart = Record<string, number>;

type ShoppingAssistantProps = {
  cart: Cart;
  onAdd: (id: string) => void;
};

type AssistantState = 'idle' | 'listening' | 'thinking' | 'speaking';

const suggestionPrompts = ['Build a Sunday breakfast', 'What is on offer?', 'Find a thoughtful household pick'];

function findProducts(prompt: string): Product[] {
  const normalized = prompt.toLowerCase();
  if (normalized.includes('budget') || normalized.includes('10,000') || normalized.includes('10000')) {
    return products.filter(product => (product.promoPrice || product.price) <= 10000 && product.available).slice(0, 4);
  }
  if (normalized.includes('fresh') || normalized.includes('produce')) {
    return products.filter(product => product.category === 'Fresh produce' && product.available);
  }
  if (normalized.includes('available') || normalized.includes('in stock')) {
    return products.filter(product => product.available).slice(0, 4);
  }
  if (normalized.includes('alternative')) {
    const source = products.find(product => normalized.includes(product.name.toLowerCase()) || normalized.includes(product.shortName.toLowerCase()));
    return products.filter(product => product.available && product.category === source?.category && product.id !== source.id).slice(0, 4);
  }
  const terms = normalized.includes('breakfast') ? ['bread', 'milk', 'coffee', 'mangoes'] : normalized.includes('offer') ? products.filter(product => product.promoPrice).map(product => product.id) : normalized.includes('household') ? ['detergent', 'soap'] : [];
  const matches = terms.map(id => products.find(product => product.id === id)).filter((product): product is Product => Boolean(product));
  return matches.length ? matches.slice(0, 4) : products.filter(product => product.available).slice(0, 4);
}

export function ShoppingAssistant({ cart, onAdd }: ShoppingAssistantProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [pending, setPending] = useState<Product | null>(null);
  const [assistantState, setAssistantState] = useState<AssistantState>('idle');
  const [processing, setProcessing] = useState(false);
  const recommendations = useMemo(() => findProducts(submitted), [submitted]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  const ask = (value = prompt) => {
    const next = value.trim();
    if (!next) return;
    setSubmitted(next);
    setPrompt('');
    setProcessing(true);
    setAssistantState('thinking');
    window.setTimeout(() => { setProcessing(false); setAssistantState('speaking'); }, 420);
    window.setTimeout(() => setAssistantState('idle'), 2200);
  };

  const stateLabel = assistantState === 'listening' ? 'Listening preview' : assistantState === 'thinking' ? 'Considering your request' : assistantState === 'speaking' ? 'Sharing a considered pick' : 'Ready to help';

  return <>
    <button className="assistant-trigger" aria-label="Open Shopping Companion" onClick={() => setOpen(true)}><Sparkles size={16} /><span>Shopping Companion</span></button>
    <AnimatePresence>{open && <motion.div className="assistant-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
      <motion.aside className="assistant-panel" role="dialog" aria-modal="true" aria-labelledby="assistant-title" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ duration: .32, ease: 'easeOut' }} onClick={event => event.stopPropagation()}>
        <div className="assistant-head"><div><p className="eyebrow"><Sparkles size={13} /> One catalogue companion</p><h2 id="assistant-title">Your Shopping Companion</h2></div><button aria-label="Close Shopping Companion" onClick={() => setOpen(false)}><X size={18} /></button></div>
        <p className="assistant-note">A guided demo using this store’s catalogue. It never places an order or changes your basket without confirmation.</p>
        <div className={`assistant-orb assistant-orb-${assistantState}`} aria-label={`Assistant state: ${stateLabel}`}><span className="assistant-orb-ring" /><span className="assistant-orb-core"><Sparkles size={20} /></span><div><strong>{stateLabel}</strong><small>Catalogue-led shopping guidance</small></div></div>
        <div className="assistant-prompts">{suggestionPrompts.map(value => <button key={value} onClick={() => ask(value)}>{value}</button>)}</div>
        {submitted ? <div className="assistant-answer"><div className="assistant-user-message"><span>You</span><p>{submitted}</p></div><div className="assistant-message"><Sparkles size={16} /><span>These are the strongest matches from the current catalogue.</span></div><div className="assistant-results">{recommendations.map(product => <div className="assistant-result" key={product.id}><img src={product.image} alt="" /><div><b>{product.name}</b><small>{product.unit} · {formatTZS(product.promoPrice || product.price)}</small></div><button aria-label={`Add ${product.name}`} onClick={() => setPending(product)}>{cart[product.id] ? <Check size={15} /> : <ShoppingBag size={15} />}</button></div>)}</div></div> : <div className="assistant-empty"><Sparkles size={27} /><div><b>Welcome — I’m your Shopping Companion.</b><p>I can help find products, discover catalogue offers, and build your basket with confirmation.</p></div></div>}
        <div className="assistant-voice-note"><Sparkles size={14} /><span>Voice mode is a prototype. Speech recognition is not connected.</span><button type="button" onClick={() => setAssistantState('listening')}>Preview listening state</button></div>
        {submitted && processing && <div className="assistant-thinking" role="status"><Sparkles size={15} /><span>Looking through the current catalogue...</span></div>}
        <form className="assistant-form" onSubmit={event => { event.preventDefault(); ask(); }}><input value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask about the catalogue..." /><button aria-label="Send question" type="submit"><ArrowRight size={16} /></button></form>
        {pending && <div className="assistant-confirm"><div><b>Add {pending.name}?</b><small>This is a demo basket change.</small></div><button onClick={() => { onAdd(pending.id); setPending(null); }}>Confirm</button><button onClick={() => setPending(null)}>Cancel</button></div>}
      </motion.aside>
    </motion.div>}</AnimatePresence>
  </>;
}
