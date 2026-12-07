export const supabase = {
  from: () => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: null, error: null }),
      }),
    }),
    insert: async () => ({ data: null, error: null }),
    update: () => ({
      eq: async () => ({ data: null, error: null }),
    }),
    delete: () => ({
      eq: async () => ({ data: null, error: null }),
    }),
  }),
};

interface CartProps {
  onBack: () => void;
  onOrderPlaced: () => void;
}

export default function Cart({ onBack, onOrderPlaced }: CartProps) {
  const { cart, cartTotal, updateQuantity, removeFromCart, clearCart } = useShop();
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const commission = Math.round(cartTotal * COMMISSION_RATE);
  const empty = cart.length === 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (empty || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          buyer_name: buyerName.trim(),
          buyer_phone: buyerPhone.trim(),
          delivery_address: deliveryAddress.trim(),
          total_fcfa: cartTotal,
          commission_fcfa: commission,
          seller_payout_fcfa: cartTotal - commission,
        })
        .select('id')
        .single();
      if (orderError) throw orderError;

      const items = cart.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        seller_id: item.product.seller_id,
        product_name: item.product.name,
        unit_price_fcfa: item.product.price_fcfa,
        quantity: item.quantity,
        commission_fcfa: Math.round(item.product.price_fcfa * item.quantity * COMMISSION_RATE),
      }));
      const { error: itemsError } = await supabase.from('order_items').insert(items);
      if (itemsError) throw itemsError;

      clearCart();
      setOrderId(order.id);
      onOrderPlaced();
    } catch (err) {
      console.error(err);
      setError('Une erreur est survenue lors de la commande. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderId) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400" />
        <h1 className="mt-6 font-display text-3xl font-bold text-white">Merci pour votre commande !</h1>
        <p className="mt-3 text-neutral-300">
          Votre commande <span className="font-mono text-amber-300">#{orderId.slice(0, 8)}</span> a été enregistrée.
          Le vendeur vous contactera pour la livraison.
        </p>
        <button onClick={onBack} className="btn-gold mt-8">
          Continuer mes achats
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-amber-300">
        <ArrowLeft className="h-4 w-4" /> Continuer mes achats
      </button>
      <h1 className="mb-8 font-display text-3xl font-bold text-white">Mon panier</h1>

      {empty ? (
        <div className="py-20 text-center text-neutral-400">
          <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-neutral-700" />
          <p>Votre panier est vide. Découvrez nos articles ivoiriens !</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Items */}
          <div className="flex flex-col gap-4">
            {cart.map((item) => (
              <div key={item.product.id} className="card-dark flex gap-4 p-4">
                <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-800">
                  {item.product.image_url && (
                    <img src={item.product.image_url} alt={item.product.name} className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400/80">
                        {item.product.seller.shop_name}
                      </p>
                      <h3 className="font-display font-semibold text-white">{item.product.name}</h3>
                      {item.product.size && <p className="text-xs text-neutral-400">Taille {item.product.size}</p>}
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-neutral-500 transition-colors hover:text-red-400"
                      aria-label={`Retirer ${item.product.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-lg border border-neutral-700">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="px-2.5 py-1.5 text-neutral-300 hover:text-amber-300"
                        aria-label="Réduire"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="px-2.5 py-1.5 text-neutral-300 hover:text-amber-300 disabled:opacity-30"
                        disabled={item.quantity >= item.product.stock}
                        aria-label="Augmenter"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-bold text-amber-300">{formatFcfa(item.product.price_fcfa * item.quantity)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary + checkout */}
          <aside className="h-fit rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold text-white">Récapitulatif</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-neutral-300">
                <dt>Sous-total</dt>
                <dd>{formatFcfa(cartTotal)}</dd>
              </div>
              <div className="flex justify-between text-neutral-300">
                <dt>Livraison</dt>
                <dd className="text-emerald-400">À la livraison</dd>
              </div>
              <div className="mt-3 flex justify-between border-t border-neutral-800 pt-3 text-base font-bold">
                <dt className="text-white">Total</dt>
                <dd className="text-amber-300">{formatFcfa(cartTotal)}</dd>
              </div>
            </dl>

            <form onSubmit={handleSubmit} className="mt-6 space-y-3">
              <input
                className="input-dark"
                placeholder="Votre nom complet"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                required
              />
              <input
                className="input-dark"
                placeholder="Téléphone (ex: 07 00 00 00 00)"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                required
              />
              <textarea
                className="input-dark min-h-20 resize-y"
                placeholder="Adresse de livraison (quartier, commune, ville)"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                required
              />
              {error && <p className="text-sm text-red-400">{error}</p>}
              <button type="submit" disabled={submitting} className="btn-gold w-full">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {submitting ? 'Envoi en cours…' : 'Confirmer la commande'}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
                <BadgePercent className="h-3.5 w-3.5 text-amber-400/70" />
                Paiement à la livraison, en espèces ou Mobile Money.
              </p>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
