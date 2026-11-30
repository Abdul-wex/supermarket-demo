import { useMemo, useState } from 'react';
import { ArrowRight, Check, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatTZS, products } from '../../data/products';
import type { Product } from '../../data/products';

type Cart = Record<string, number>;

type ShoppingAssistantProps = {
  cart: Cart;
  onAdd: (id: string) => void;
};

const suggestionPrompts = ['Build a Sunday breakfast', 'What is on offer?', 'Find a thoughtful household pick'];

function findProducts(prompt: string): Product[] {
  const normalized = prompt.toLowerCase();
  const terms = normalized.includes('breakfast') ? ['bread', 'milk', 'coffee', 'mangoes'] : normalized.includes('offer') ? products.filter(product => product.promoPrice).map(product => product.id) : normalized.includes('household') ? ['detergent', 'soap'] : [];
  const matches = terms.map(id => products.find(product => product.id === id)).filter((product): product is Product => Boolean(product));
  return matches.length ? matches.slice(0, 4) : products.filter(product => product.available).slice(0, 4);
}

export function ShoppingAssistant({ cart, onAdd }: ShoppingAssistantProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [submitted, setSubmitted] = useState('');
  const [pending, setPending] = useState<Product | null>(null);
  const recommendations = useMemo(() => findProducts(submitted), [submitted]);

  const ask = (value = prompt) => {
    const next = value.trim();
    if (!next) return;
    setSubmitted(next);
    setPrompt('');
  };

  return <>
    <button className="assistant-trigger" aria-label="Open shopping companion" onClick={() => setOpen(true)}><Sparkles size={16} /><span>Shopping companion</span></button>
    {open && <div className="assistant-backdrop" onClick={() => setOpen(false)}>
      <aside className="assistant-panel" onClick={event => event.stopPropagation()}>
        <div className="assistant-head"><div><p className="eyebrow"><Sparkles size={13} /> Catalogue companion</p><h2>A little help, well considered.</h2></div><button aria-label="Close shopping companion" onClick={() => setOpen(false)}><X size={18} /></button></div>
        <p className="assistant-note">A guided demo using this store’s catalogue. It never places an order or changes your basket without confirmation.</p>
        <div className="assistant-prompts">{suggestionPrompts.map(value => <button key={value} onClick={() => ask(value)}>{value}</button>)}</div>
        {submitted ? <div className="assistant-answer"><div className="assistant-message"><Sparkles size={16} /><span>For “{submitted}”, these are the strongest matches from the current catalogue.</span></div><div className="assistant-results">{recommendations.map(product => <div className="assistant-result" key={product.id}><img src={product.image} alt="" /><div><b>{product.name}</b><small>{product.unit} · {formatTZS(product.promoPrice || product.price)}</small></div><button aria-label={`Add ${product.name}`} onClick={() => setPending(product)}>{cart[product.id] ? <Check size={15} /> : <ShoppingBag size={15} />}</button></div>)}</div></div> : <div className="assistant-empty"><Sparkles size={27} /><p>Ask for a meal idea, an offer, or a category to explore.</p></div>}
        <form className="assistant-form" onSubmit={event => { event.preventDefault(); ask(); }}><input value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Ask about the catalogue..." /><button aria-label="Send question" type="submit"><ArrowRight size={16} /></button></form>
        {pending && <div className="assistant-confirm"><div><b>Add {pending.name}?</b><small>This is a demo basket change.</small></div><button onClick={() => { onAdd(pending.id); setPending(null); }}>Confirm</button><button onClick={() => setPending(null)}>Cancel</button></div>}
      </aside>
    </div>}
  </>;
}
