import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, Minus, Plus, ShoppingBag, Store, MessageCircle, MapPin, Ruler, BadgeCheck, Boxes, ShieldAlert, Snowflake, Truck, Clock, Flag, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { categoryLabel, formatFcfa, SALE_TYPE_LABELS, type ProductWithSeller, type SaleType } from '@/lib/types';
import { useShop } from '@/context/ShopContext';

interface ProductDetailProps {
  productId: string;
  onBack: () => void;
  onGoToCart: () => void;
}

export default function ProductDetail({ productId, onBack, onGoToCart }: ProductDetailProps) {
  const { addToCart } = useShop();
  const [product, setProduct] = useState<ProductWithSeller | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportSent, setReportSent] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('products')
        .select('id, seller_id, name, description, category, subcategory, location, area_m2, sale_type, conservation, delivery_info, price_fcfa, size, image_url, stock, created_at, seller:sellers(id, shop_name, whatsapp, phone, hours, location, verified)')
        .eq('id', productId)
        .maybeSingle();
      if (err || !data) {
        setError("Cet article n'existe plus ou est indisponible.");
        setProduct(null);
      } else {
        setProduct(data as unknown as ProductWithSeller);
        setQuantity(1);
      }
      setLoading(false);
    })();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 text-amber-300">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-neutral-300">{error ?? 'Article introuvable.'}</p>
        <button onClick={onBack} className="btn-outline-gold mt-6">
          <ArrowLeft className="h-4 w-4" /> Retour à la boutique
        </button>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  };

  const submitReport = async () => {
    if (!reportReason.trim()) return;
    setReportError(null);
    const { error: err } = await supabase
      .from('reports')
      .insert({ product_id: product.id, reason: reportReason.trim() });
    if (err) {
      setReportError("Impossible d'envoyer le signalement. Réessayez.");
      return;
    }
    setReportSent(true);
    setReportReason('');
    window.setTimeout(() => {
      setShowReport(false);
      setReportSent(false);
    }, 2500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm text-neutral-400 transition-colors hover:text-amber-300">
        <ArrowLeft className="h-4 w-4" /> Retour à la boutique
      </button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="aspect-[4/5] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/5] items-center justify-center text-neutral-600">Sans image</div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-400 flex items-center gap-1.5">
            {product.seller.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                <BadgeCheck className="h-3.5 w-3.5" /> Vendeur vérifié
              </span>
            )}
            {product.seller.shop_name}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-3xl font-bold text-amber-300">{formatFcfa(product.price_fcfa)}</p>
          {product.sale_type && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
              <Boxes className="h-3.5 w-3.5" /> {SALE_TYPE_LABELS[product.sale_type as SaleType] ?? 'Au détail'}
            </p>
          )}

          {product.description && (
            <p className="mt-5 leading-relaxed text-neutral-300">{product.description}</p>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
            <div className="card-dark p-3">
              <dt className="text-neutral-500">Catégorie</dt>
              <dd className="font-semibold text-white">{product.subcategory ?? categoryLabel(product.category)}</dd>
            </div>
            {product.location && (
              <div className="card-dark p-3">
                <dt className="flex items-center gap-1 text-neutral-500"><MapPin className="h-3.5 w-3.5" /> Localisation</dt>
                <dd className="font-semibold text-white">{product.location}</dd>
              </div>
            )}
            {product.area_m2 != null && (
              <div className="card-dark p-3">
                <dt className="flex items-center gap-1 text-neutral-500"><Ruler className="h-3.5 w-3.5" /> Surface</dt>
                <dd className="font-semibold text-white">{product.area_m2} m²</dd>
              </div>
            )}
            {product.size && (
              <div className="card-dark p-3">
                <dt className="text-neutral-500">Taille</dt>
                <dd className="font-semibold text-white">{product.size}</dd>
              </div>
            )}
            <div className="card-dark p-3">
              <dt className="text-neutral-500">Disponibilité</dt>
              <dd className={`font-semibold ${outOfStock ? 'text-red-400' : 'text-emerald-400'}`}>
                {outOfStock ? 'Épuisé' : `${product.stock} en stock`}
              </dd>
            </div>
            {product.conservation && (
              <div className="card-dark col-span-2 border-sky-400/25 bg-sky-400/5 p-3">
                <dt className="flex items-center gap-1.5 text-sky-300"><Snowflake className="h-3.5 w-3.5" /> Conservation</dt>
                <dd className="mt-1 text-neutral-300">{product.conservation}</dd>
              </div>
            )}
            {product.delivery_info && (
              <div className="card-dark col-span-2 border-emerald-400/25 bg-emerald-400/5 p-3">
                <dt className="flex items-center gap-1.5 text-emerald-300"><Truck className="h-3.5 w-3.5" /> Livraison</dt>
                <dd className="mt-1 text-neutral-300">{product.delivery_info}</dd>
              </div>
            )}
          </dl>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-lg border border-neutral-700">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-neutral-300 transition-colors hover:text-amber-300 disabled:opacity-30"
                disabled={quantity <= 1}
                aria-label="Réduire la quantité"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="px-3 py-2.5 text-neutral-300 transition-colors hover:text-amber-300 disabled:opacity-30"
                disabled={quantity >= product.stock}
                aria-label="Augmenter la quantité"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={handleAdd} disabled={outOfStock} className="btn-gold flex-1 sm:flex-none">
              <ShoppingBag className="h-4 w-4" />
              {added ? 'Ajouté au panier' : 'Ajouter au panier'}
            </button>
            <button onClick={onGoToCart} disabled={outOfStock} className="btn-outline-gold">
              Voir le panier
            </button>
          </div>

          {(product.seller.whatsapp || product.seller.phone) && (
            <div className="mt-6 flex flex-wrap gap-4">
              {product.seller.whatsapp && (
                <a
                  href={`https://wa.me/${product.seller.whatsapp.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-fit items-center gap-2 text-sm text-emerald-400 transition-colors hover:text-emerald-300"
                >
                  <MessageCircle className="h-4 w-4" /> Contacter {product.seller.shop_name} sur WhatsApp
                </a>
              )}
              {product.seller.phone && (
                <span className="inline-flex items-center gap-2 text-sm text-neutral-300">
                  <MessageCircle className="h-4 w-4 text-amber-400" /> {product.seller.phone}
                </span>
              )}
            </div>
          )}

          {product.seller.hours && (
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-400">
              <Clock className="h-4 w-4 text-amber-400" /> Disponible : {product.seller.hours}
            </p>
          )}

          <div className="mt-8 flex items-center gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-neutral-300">
            <Store className="h-5 w-5 shrink-0 text-amber-400" />
            Vendu par <span className="font-semibold text-amber-300">{product.seller.shop_name}</span>
            {product.seller.location ? ` — ${product.seller.location}` : ' — chaque achat soutient un commerce ivoirien.'}
          </div>

          <div className="mt-4">
            {showReport ? (
              <div className="rounded-xl border border-red-400/30 bg-red-400/5 p-4">
                {reportSent ? (
                  <p className="flex items-center gap-2 text-sm text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> Signalement envoyé. Merci, notre équipe va examiner cette annonce.
                  </p>
                ) : (
                  <>
                    <p className="flex items-center gap-2 text-sm font-semibold text-red-300">
                      <Flag className="h-4 w-4" /> Signaler cette annonce
                    </p>
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      placeholder="Décrivez le problème (prix suspect, produit inexistant…)"
                      className="input-dark mt-3 min-h-16 resize-y"
                    />
                    {reportError && <p className="mt-2 text-sm text-red-400">{reportError}</p>}
                    <div className="mt-3 flex gap-2">
                      <button onClick={submitReport} disabled={!reportReason.trim()} className="btn-gold !py-2">
                        Envoyer
                      </button>
                      <button onClick={() => setShowReport(false)} className="btn-outline-gold !py-2">
                        Annuler
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => setShowReport(true)}
                className="inline-flex items-center gap-1.5 text-xs text-neutral-500 transition-colors hover:text-red-400"
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Signaler cette annonce
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
