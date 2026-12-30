import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock3,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';

type Category = 'Todos' | 'Hambúrgueres' | 'Fahitas';
type OrderMode = 'levantamento' | 'entrega';

type Product = {
  id: string;
  name: string;
  description: string;
  category: Exclude<Category, 'Todos'>;
  image: string;
  price: number | null;
  featured?: boolean;
  addons: string[];
};

type CartItem = {
  id: string;
  productId: string;
  quantity: number;
  notes: string;
  addons: string[];
};


const products: Product[] = [
  {
    id: 'big-flavour',
    name: 'Big Flavour',
    description: '• 180g de carne bovina;\n• Queijo cheddar;\n• Cenoura;\n• Tomate;\n• Bacon;\n• Cebola caramelizada;\n• Ovo;\n• Molho especial da casa.',
    category: 'Hambúrgueres',
    image: '/foto_hamburguer_big_flavour.jpg',
    price: 5600,
    featured: true,
    addons: [],
  },
  {
    id: 'smash-flavour',
    name: 'Smash Flavour',
    description: '• 100g de carne bovina;\n• Bacon;\n• Cebola caramelizada;\n• Batata palha;\n• Molho especial da casa.',
    category: 'Hambúrgueres',
    image: '/foto_hamburguer_smash_flavour.jpg',
    price: 3000,
    featured: true,
    addons: [],
  },
  {
    id: 'fahita-carne-moida',
    name: 'Fahita de Carne Moída',
    description: '• Carne moída;\n• Cebola picada;\n• Salsa;\n• Temperos especiais.',
    category: 'Fahitas',
    image: '/foto_fahita_de_carne_moida.jpg',
    price: 4400,
    featured: true,
    addons: [],
  },
  {
    id: 'fahita-brisa',
    name: 'Fahita Brisa',
    description: '• Carne moída;\n• Frango;\n• Batata;\n• Molho especial.',
    category: 'Fahitas',
    image: '/foto_fahita_brisa.jpg',
    price: 4400,
    featured: false,
    addons: [],
  },
  {
    id: 'fahita-vege',
    name: 'Fahita Vege',
    description: '• Pimenta;\n• Cebola;\n• Tomate;\n• Cogumelo;\n• Milho doce;\n• Salsinha.',
    category: 'Fahitas',
    image: '/foto_fahita_vege.jpg',
    price: 3400,
    featured: false,
    addons: [],
  },
  {
    id: 'batata-mexicana',
    name: 'Batata Mexicana',
    description: '• Chouriço caseiro;\n• Molhos especiais;\n• Batata.',
    category: 'Fahitas',
    image: '/foto_batata_mexicana.jpg',
    price: 1700,
    featured: false,
    addons: [],
  },
];

    id: 'smash-flavour',
    name: 'Smash Flavour',
    description: '• 100g de carne bovina;\n• Bacon;\n• Cebola caramelizada;\n• Batata palha;\n• Molho especial da casa.',
    category: 'Hambúrgueres',
    image: '/foto_hamburguer_smash_flavour.jpg',
    price: null,
    featured: true,
    addons: [],
  },
  {
    id: 'fahita-carne-moida',
    name: 'Fahita de Carne Moída',
    description: '• Carne moída;\n• Cebola picada;\n• Salsa;\n• Temperos especiais.',
    category: 'Fahitas',
    image: '/foto_fahita_de_carne_moida.jpg',
    price: null,
    featured: true,
    addons: [],
  },
];

const categories: { label: Category; eyebrow: string }[] = [
  { label: 'Todos', eyebrow: 'A casa toda' },
  { label: 'Hambúrgueres', eyebrow: 'Feitos para marcar' },
  { label: 'Fahitas', eyebrow: 'Sabor para partilhar' },
];

function formatPrice(price: number | null): string {
  if (price === null) return 'Preço em atualização';
  return `${new Intl.NumberFormat('pt-AO').format(price)} Kz`;
}

function App() {
  const [activeCategory, setActiveCategory] = useState<Category>('Todos');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [addedProduct, setAddedProduct] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderMode, setOrderMode] = useState<OrderMode>('levantamento');
  const [deliveryZone, setDeliveryZone] = useState('');
  const [address, setAddress] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const visibleProducts = useMemo(
    () => activeCategory === 'Todos' ? products : products.filter((product) => product.category === activeCategory),
    [activeCategory],
  );

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartSubtotal = cartItems.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    if (total === null || product?.price === null || product === undefined) return null;
    return total + product.price * item.quantity;
  }, 0 as number | null);

  function addToCart(product: Product): void {
    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === product.id && item.addons.length === 0);
      if (existingItem) {
        return currentItems.map((item) => item.id === existingItem.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...currentItems, { id: `${product.id}-${Date.now()}`, productId: product.id, quantity: 1, notes: '', addons: [] }];
    });
    setAddedProduct(product.id);
    window.setTimeout(() => setAddedProduct((current) => current === product.id ? null : current), 1800);
  }

  function updateQuantity(itemId: string, direction: 'increase' | 'decrease'): void {
    setCartItems((currentItems) => currentItems.flatMap((item) => {
      if (item.id !== itemId) return [item];
      const quantity = direction === 'increase' ? item.quantity + 1 : item.quantity - 1;
      return quantity > 0 ? [{ ...item, quantity }] : [];
    }));
  }

  function updateNotes(itemId: string, notes: string): void {
    setCartItems((currentItems) => currentItems.map((item) => item.id === itemId ? { ...item, notes } : item));
  }

  function removeItem(itemId: string): void {
    setCartItems((currentItems) => currentItems.filter((item) => item.id !== itemId));
  }

  function openCheckout(): void {
    setCheckoutError('');
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }

  function submitOrder(): void {
    if (!customerName.trim() || !customerPhone.trim()) {
      setCheckoutError('Preencha o seu nome e número de telefone para continuar.');
      return;
    }
    if (orderMode === 'entrega' && (!deliveryZone.trim() || !address.trim())) {
      setCheckoutError('Indique a zona e o endereço completo para a entrega.');
      return;
    }
    if (cartItems.length === 0) {
      setCheckoutError('Adicione pelo menos um produto ao carrinho.');
      return;
    }

    const productLines = cartItems.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) return '';
      const itemPrice = formatPrice(product.price);
      const itemSubtotal = product.price === null ? 'A confirmar' : formatPrice(product.price * item.quantity);
      const extras = item.addons.length > 0 ? `\nAdicionais: ${item.addons.join(', ')}` : '';
      const note = item.notes.trim() ? `\nObservação: ${item.notes.trim()}` : '';
      return `${product.name}\nQuantidade: ${item.quantity}\nPreço unitário: ${itemPrice}${extras}${note}\nSubtotal: ${itemSubtotal}`;
    }).join('\n\n');

    const subtotal = cartSubtotal === null ? 'A confirmar' : formatPrice(cartSubtotal);
    const mode = orderMode === 'entrega' ? 'Entrega' : 'Levantamento';
    const deliveryDetails = orderMode === 'entrega'
      ? `\nZona: ${deliveryZone.trim()}\nEndereço completo: ${address.trim()}`
      : '\nLocal: A confirmar com a equipa';
    const message = [
      'FLAVOUR — NOVA ENCOMENDA',
      '',
      `Nome do cliente: ${customerName.trim()}`,
      `Telefone: ${customerPhone.trim()}`,
      `Modalidade do pedido: ${mode}`,
      '',
      'PRODUTOS:',
      productLines,
      '',
      'RESUMO:',
      `Subtotal dos produtos: ${subtotal}`,
      'Taxa de entrega: A confirmar pela equipa',
      `TOTAL A PAGAR: ${subtotal === 'A confirmar' ? 'A confirmar' : `${subtotal} + taxa de entrega`}`,
      '',
      'ENDEREÇO:',
      deliveryDetails,
      `Observações: ${generalNotes.trim() || 'Sem observações'}`,
    ].join('\n');

    const whatsappUrl = `https://wa.me/244943952195?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  }

  function scrollToMenu(): void {
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-mark" href="#inicio" aria-label="Flavour, início">
          <img src="/logotipo_hamburgueria_flavour_no_talatona.jpg" alt="Flavour — O sabor além da carne" />
        </a>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <a href="#inicio">Início</a>
          <a href="#menu">Menu</a>
          <a href="#a-casa">A casa</a>
        </nav>
        <button className="cart-button" type="button" onClick={() => setIsCartOpen(true)} aria-label={`Abrir carrinho com ${cartCount} produtos`}>
          <ShoppingBag size={19} strokeWidth={1.8} />
          <span>Carrinho</span>
          <b>{cartCount}</b>
        </button>
      </header>

      <main>
        <section className="hero-section" id="inicio">
          <div className="hero-image-wrap">
            <img src="/Banner_Premium_de_Hamburgueres_Flavour.png" alt="Hambúrgueres Flavour em Talatona, Luanda" />
            <div className="hero-overlay" />
            <div className="hero-copy">
              <p className="kicker">Talatona · Luanda</p>
              <h1>O sabor além<br /><em>da carne.</em></h1>
              <p className="hero-description">Hambúrgueres irresistíveis, feitos para transformar qualquer momento numa experiência Flavour.</p>
              <button className="gold-button" type="button" onClick={scrollToMenu}>Ver menu <ArrowRight size={17} /></button>
            </div>
          </div>
          <div className="hero-meta">
            <span><MapPin size={16} /> Talatona, Luanda</span>
            <span className="meta-divider" />
            <span><Clock3 size={16} /> Pedidos pelo WhatsApp</span>
          </div>
        </section>

        <section className="intro-section" id="a-casa">
          <div>
            <p className="section-label">A nossa assinatura</p>
            <h2>Feito com atitude.<br /><span>Servido com sabor.</span></h2>
          </div>
          <p className="intro-text">Na Flavour, cada mordida tem personalidade. Escolha o seu favorito, monte o seu pedido e deixe o resto connosco.</p>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <p className="section-label">Explore o menu</p>
              <h2>Escolha o seu <span>momento.</span></h2>
            </div>
            <div className="category-tabs" role="tablist" aria-label="Categorias do menu">
              {categories.map((category) => (
                <button
                  className={activeCategory === category.label ? 'category-tab active' : 'category-tab'}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category.label}
                  key={category.label}
                  onClick={() => setActiveCategory(category.label)}
                >
                  <small>{category.eyebrow}</small>
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image-wrap">
                  <img src={product.image} alt={product.name} />
                  {product.featured && <span className="featured-tag">Favorito da casa</span>}
                </div>
                <div className="product-content">
                  <div className="product-title-row">
                    <div>
                      <p className="product-category">{product.category}</p>
                      <h3>{product.name}</h3>
                    </div>
                    <span className="product-price">{formatPrice(product.price)}</span>
                  </div>
                  <p className="product-description">{product.description}</p>
                  <div className="product-actions">
                    <span className="price-note">{product.price === null ? 'Preço em atualização' : 'Preço oficial'}</span>
                    <button className={addedProduct === product.id ? 'add-button added' : 'add-button'} type="button" onClick={() => addToCart(product)}>
                      {addedProduct === product.id ? <><Check size={16} /> Adicionado</> : <><Plus size={16} /> Adicionar</>}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="catalog-note">
            <Utensils size={18} />
            <p>O catálogo será actualizado com a tabela oficial de preços e os restantes materiais originais da casa.</p>
          </div>
        </section>

        <section className="trust-section">
          <div className="trust-item"><strong>01</strong><span>Escolha o<br />seu favorito</span></div>
          <div className="trust-line" />
          <div className="trust-item"><strong>02</strong><span>Monte o<br />seu pedido</span></div>
          <div className="trust-line" />
          <div className="trust-item"><strong>03</strong><span>Receba pelo<br />WhatsApp</span></div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-logo"><img src="/logotipo_hamburgueria_flavour_no_talatona.jpg" alt="Flavour" /></div>
        <p>O SABOR ALÉM DA CARNE</p>
        <a href="https://wa.me/244943952195" target="_blank" rel="noreferrer"><Phone size={15} /> +244 943 952 195</a>
      </footer>

      <div className="fixed-footer-bar">
        <div className="fixed-logo"><img src="/logotipo_hamburgueria_flavour_no_talatona.jpg" alt="Flavour" /></div>
        <span>Pedidos simples. Sabor memorável.</span>
        <button className="fixed-cart" type="button" onClick={() => setIsCartOpen(true)}><ShoppingBag size={17} /> Ver carrinho <b>{cartCount}</b></button>
      </div>

      {isCartOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setIsCartOpen(false)}>
          <aside className="cart-drawer" aria-label="Carrinho de compras">
            <div className="drawer-header">
              <div><p className="section-label">O seu pedido</p><h2>Carrinho <span>({cartCount})</span></h2></div>
              <button className="icon-button" type="button" onClick={() => setIsCartOpen(false)} aria-label="Fechar carrinho"><X size={20} /></button>
            </div>
            {cartItems.length === 0 ? (
              <div className="empty-cart"><ShoppingBag size={36} strokeWidth={1.3} /><h3>O carrinho está vazio</h3><p>Escolha os seus favoritos no menu para começar.</p><button className="gold-button" type="button" onClick={() => { setIsCartOpen(false); scrollToMenu(); }}>Explorar menu <ArrowRight size={16} /></button></div>
            ) : (
              <>
                <div className="cart-list">
                  {cartItems.map((item) => {
                    const product = products.find((entry) => entry.id === item.productId);
                    if (!product) return null;
                    return (
                      <div className="cart-item" key={item.id}>
                        <img src={product.image} alt="" />
                        <div className="cart-item-main">
                          <div className="cart-item-heading"><div><span>{product.category}</span><h3>{product.name}</h3></div><button className="remove-button" type="button" onClick={() => removeItem(item.id)} aria-label={`Remover ${product.name}`}><Trash2 size={16} /></button></div>
                          <p className="cart-item-price">{formatPrice(product.price)}</p>
                          <div className="quantity-row"><div className="quantity-control"><button type="button" onClick={() => updateQuantity(item.id, 'decrease')} aria-label="Diminuir quantidade"><Minus size={14} /></button><b>{item.quantity}</b><button type="button" onClick={() => updateQuantity(item.id, 'increase')} aria-label="Aumentar quantidade"><Plus size={14} /></button></div><strong>{product.price === null ? 'A confirmar' : formatPrice(product.price * item.quantity)}</strong></div>
                          <input className="notes-input" value={item.notes} onChange={(event) => updateNotes(item.id, event.target.value)} placeholder="Adicionar observação (opcional)" aria-label={`Observação para ${product.name}`} />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="cart-summary"><div><span>Subtotal</span><strong>{cartSubtotal === null ? 'A confirmar' : formatPrice(cartSubtotal)}</strong></div><p>Taxa de entrega calculada pela equipa conforme a zona.</p><button className="gold-button checkout-button" type="button" onClick={openCheckout}>Finalizar pedido <ArrowRight size={17} /></button></div>
              </>
            )}
          </aside>
        </div>
      )}

      {isCheckoutOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setIsCheckoutOpen(false)}>
          <section className="checkout-modal" aria-label="Dados do pedido">
            <div className="drawer-header"><div><p className="section-label">Último passo</p><h2>Enviar pedido <span>pelo WhatsApp</span></h2></div><button className="icon-button" type="button" onClick={() => setIsCheckoutOpen(false)} aria-label="Fechar formulário"><X size={20} /></button></div>
            <p className="checkout-intro">Deixe os seus dados para a equipa confirmar disponibilidade, preços e entrega directamente consigo.</p>
            <div className="checkout-form">
              <label>Nome completo<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Como devemos chamar?" /></label>
              <label>Número de telefone<input value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} placeholder="Ex.: 955 534 292" inputMode="tel" /></label>
              <fieldset><legend>Como prefere receber?</legend><div className="mode-options"><button className={orderMode === 'levantamento' ? 'mode-option active' : 'mode-option'} type="button" onClick={() => setOrderMode('levantamento')}><ShoppingBag size={17} /><span>Levantamento<small>Na Flavour, Talatona</small></span></button><button className={orderMode === 'entrega' ? 'mode-option active' : 'mode-option'} type="button" onClick={() => setOrderMode('entrega')}><MapPin size={17} /><span>Entrega<small>Taxa a confirmar</small></span></button></div></fieldset>
              {orderMode === 'entrega' && <><label>Zona de entrega<input value={deliveryZone} onChange={(event) => setDeliveryZone(event.target.value)} placeholder="Indique a sua zona" /></label><label>Endereço completo<textarea value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Rua, número, referência..." rows={3} /></label></>}
              <label>Observações gerais<textarea value={generalNotes} onChange={(event) => setGeneralNotes(event.target.value)} placeholder="Algum detalhe para a equipa?" rows={3} /></label>
            </div>
            {checkoutError && <p className="form-error">{checkoutError}</p>}
            <div className="checkout-actions"><button className="text-button" type="button" onClick={() => { setIsCheckoutOpen(false); setIsCartOpen(true); }}>Voltar ao carrinho</button><button className="gold-button" type="button" onClick={submitOrder}>Abrir WhatsApp <ArrowRight size={17} /></button></div>
            <p className="whatsapp-note">O pedido só será enviado depois de confirmar e carregar em “Enviar” no WhatsApp.</p>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
