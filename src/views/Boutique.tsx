import { useEffect, useMemo, useState } from 'react';
import { Loader2, Search, SlidersHorizontal, ShieldCheck, Truck, BadgePercent } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORIES, type Category, type ProductWithSeller } from '@/lib/types';
import ProductCard from '@/components/ProductCard';

interface BoutiqueProps {
  onOpenProduct: (productId: string) => void;
}

export default function Boutique({ onOpenProduct }: BoutiqueProps) {
  const [products, setProducts] = useState<ProductWithSeller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<Category | 'tous'>('tous');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from('products')
        .select('id, seller_id, name, description, category, subcategory, location, area_m2, sale_type, conservation, delivery_info, price_fcfa, size, image_url, stock, created_at, seller:sellers(id, shop_name, whatsapp, phone, hours, location, verified)')
        .order('created_at', { ascending: false });
      if (err) {
        setError('Impossible de charger les produits. Vérifiez votre connexion.');
        setProducts([]);
      } else {
        setProducts((data ?? []) as unknown as ProductWithSeller[]);
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'tous' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q) ||
        p.seller.shop_name.toLowerCase().includes(q)
      );
    });
  }, [products, category, search]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-neutral-800">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: "url('https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=1600')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/70 via-neutral-950/60 to-neutral-950" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.35em] text-amber-400">
            Le marché en ligne de Côte d'Ivoire
          </p>
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-tight text-white sm:text-6xl">
            L'élégance ivoirienne, <span className="text-amber-400">livrée chez vous</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-neutral-300">
            Immobilier, véhicules, mode, téléphones, électroménager, élevage, pêche, agriculture, restauration et plus — des annonces et produits de nos meilleurs vendeurs, producteurs et éleveurs d'Abidjan et de tout le pays. Commandez en quelques clics, payez à la livraison.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm text-neutral-300">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber-400" /> Achats sécurisés</span>
            <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-amber-400" /> Livraison à Abidjan et en région</span>
            <span className="flex items-center gap-2"><BadgePercent className="h-4 w-4 text-amber-400" /> Paiement à la livraison</span>
          </div>
        </div>
      </section>

      {/* Filters + grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('tous')}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                category === 'tous' ? 'bg-amber-400 text-neutral-950' : 'border border-neutral-700 text-neutral-300 hover:border-amber-400/50 hover:text-amber-300'
              }`}
            >
              Tout
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setCategory(c.value)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  category === c.value ? 'bg-amber-400 text-neutral-950' : 'border border-neutral-700 text-neutral-300 hover:border-amber-400/50 hover:text-amber-300'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un article, une boutique, un service…"
              className="input-dark pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-amber-300">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : error ? (
          <p className="py-24 text-center text-red-400">{error}</p>
        ) : filtered.length === 0 ? (
          <div className="py-24 text-center text-neutral-400">
            <SlidersHorizontal className="mx-auto mb-3 h-8 w-8 text-neutral-600" />
            Aucun article ne correspond à votre recherche.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={onOpenProduct} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
