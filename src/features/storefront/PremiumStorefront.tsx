import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, Search, Sparkles, Truck } from 'lucide-react';
import { categories, formatTZS, products } from '../../data/products';
import type { Category, Product } from '../../data/products';

type Cart = Record<string, number>;
type Props = { cart: Cart };
type Campaign = { id: string; eyebrow: string; title: string; copy: string; productIds: string[]; tone: 'emerald' | 'terracotta' };

const campaigns: Campaign[] = [
  { id: 'fresh-edit', eyebrow: 'Weekly fresh edit · Demo campaign', title: 'A brighter way to shop the week.', copy: 'Colourful produce, pantry staples and small pleasures, thoughtfully gathered for your table.', productIds: ['mangoes', 'avocado', 'tomatoes'], tone: 'emerald' },
  { id: 'weekend-table', eyebrow: 'Weekend table · Demo campaign', title: 'Good things are better shared.', copy: 'Build a relaxed spread with considered picks from the current catalogue.', productIds: ['soda', 'cashews', 'bread'], tone: 'terracotta' },
  { id: 'home-reset', eyebrow: 'Home reset · Demo campaign', title: 'A softer start to the week.', copy: 'Everyday essentials for a home that feels looked after.', productIds: ['detergent', 'soap', 'coffee'], tone: 'emerald' },
];

const storedCart = (): Cart => { try { return JSON.parse(localStorage.getItem('maji-cart') || '{}'); } catch { return {}; } };
const addToStoredCart = (id: string) => { const cart = storedCart(); localStorage.setItem('maji-cart', JSON.stringify({ ...cart, [id]: (cart[id] || 0) + 1 })); window.location.reload(); };
const productById = (id: string) => products.find(product => product.id === id) as Product;

function PremiumProduct({ product, cart }: { product: Product; cart: Cart }) { return <article className="premium-product"><div className="premium-product-image"><img src={product.image} alt={product.name} />{product.badge && <span>{product.badge}</span>}</div><div className="premium-product-meta"><div><b>{product.name}</b><small>{product.unit} · {product.category}</small></div><div className="premium-product-price">{product.promoPrice ? <><strong>{formatTZS(product.promoPrice)}</strong><del>{formatTZS(product.price)}</del></> : <strong>{formatTZS(product.price)}</strong>}</div></div><button className={`premium-add ${cart[product.id] ? 'added' : ''}`} aria-label={`Add ${product.name}`} onClick={() => addToStoredCart(product.id)}>{cart[product.id] ? 'Added' : 'Add to basket'}</button></article>; }

export function PremiumStorefront({ cart }: Props) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category>('All');
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const campaign = campaigns[active];
  const filtered = useMemo(() => products.filter(product => (category === 'All' || product.category === category) && `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
  // The catalogue view must render the complete filtered catalogue; offers remain marked on each product card.
  const offers: Product[] = filtered;
  const campaignProducts = campaign.productIds.map(productById);
  const move = (direction: number) => setActive(current => (current + direction + campaigns.length) % campaigns.length);
  useEffect(() => { if (paused) return; const timer = window.setInterval(() => move(1), 6500); return () => window.clearInterval(timer); }, [paused]);
  const chooseCategory = (next: Category) => { setCategory(next); document.getElementById('premium-catalogue')?.scrollIntoView({ behavior: 'smooth' }); };
  return <motion.main className="premium-storefront" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <section className={`premium-hero premium-hero-${campaign.tone}`} aria-label="Promotional campaigns" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} onTouchStart={event => setTouchStart(event.touches[0].clientX)} onTouchEnd={event => { if (touchStart === null) return; const delta = event.changedTouches[0].clientX - touchStart; if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1); setTouchStart(null); }}>
      <div className="premium-hero-bar"><span className="eyebrow"><Sparkles size={14} /> {campaign.eyebrow}</span><div className="premium-hero-controls"><button aria-label="Previous campaign" onClick={() => move(-1)}>←</button><span>{String(active + 1).padStart(2, '0')} / {String(campaigns.length).padStart(2, '0')}</span><button aria-label="Next campaign" onClick={() => move(1)}>→</button></div></div>
      <AnimatePresence mode="wait"><motion.div className="premium-hero-content" key={campaign.id} initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -22 }} transition={{ duration: .45 }}><div className="premium-hero-copy"><p className="eyebrow">A considered everyday shop</p><h1>{campaign.title}</h1><p>{campaign.copy}</p><button className="primary-button" onClick={() => document.getElementById('premium-catalogue')?.scrollIntoView({ behavior: 'smooth' })}>Shop this edit <ArrowRight size={17} /></button></div><div className="premium-hero-products">{campaignProducts.map(product => <div className="premium-hero-product" key={product.id}><img src={product.image} alt={product.name} /><b>{product.shortName}</b><span>{formatTZS(product.promoPrice || product.price)}</span></div>)}</div></motion.div></AnimatePresence>
      <div className="premium-hero-dots">{campaigns.map((item, index) => <button key={item.id} aria-label={`Show campaign ${index + 1}`} aria-current={index === active} className={index === active ? 'active' : ''} onClick={() => setActive(index)} />)}</div>
    </section>
    <section className="premium-quick-categories"><div className="section-heading"><div><p className="eyebrow">Find your next good thing</p><h2>Shop by mood.</h2></div><Heart size={22} /></div><div className="premium-category-grid">{categories.filter(item => item.label !== 'All').slice(0, 6).map(item => <button key={item.label} onClick={() => chooseCategory(item.label)}><span>{item.icon}</span><b>{item.label}</b><small>{item.note}</small></button>)}</div></section>
    <section className="premium-catalogue" id="premium-catalogue"><div className="section-heading"><div><p className="eyebrow">Only when it is good</p><h2>Offers worth pausing for.</h2></div><div className="search-box"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the shelves..." /><kbd>⌘ K</kbd></div></div><div className="category-row">{categories.map(item => <button className={category === item.label ? 'active' : ''} key={item.label} onClick={() => setCategory(item.label)}><span>{item.icon}</span>{item.label}</button>)}</div><div className="premium-product-grid">{(offers.length ? offers : filtered).map(product => <PremiumProduct key={product.id} product={product} cart={cart} />)}</div>{filtered.length === 0 && <div className="premium-empty">No products match that search. Try another shelf.</div>}</section>
    <section className="premium-editorial-banner"><div><p className="eyebrow">The Sunday table</p><h2>Make a meal<br /><em>of it.</em></h2><p>A little inspiration for slow mornings, loud tables and everything in between.</p><button className="text-button" onClick={() => chooseCategory('Fresh produce')}>Explore fresh picks <ArrowRight size={17} /></button></div><img src="https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=1100&q=85" alt="Fresh vegetables on a table" /></section>
    <section className="premium-service-strip"><div><Truck /><b>Fresh to your door</b><small>Picked and packed with care</small></div><div><Truck /><b>Delivery on your time</b><small>Choose a 60 min window</small></div><div><Heart /><b>Made for your good days</b><small>Thoughtful products, always</small></div></section>
  </motion.main>;
}
