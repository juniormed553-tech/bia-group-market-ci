import { ShoppingBag, MapPin, BadgeCheck, Boxes } from 'lucide-react';
import { categoryLabel, formatFcfa, SALE_TYPE_LABELS, type ProductWithSeller, type SaleType } from '@/lib/types';
import { useShop } from '@/context/ShopContext';

interface ProductCardProps {
  product: ProductWithSeller;
  onOpen: (productId: string) => void;
}

export default function ProductCard({ product, onOpen }: ProductCardProps) {
  const { addToCart } = useShop();
  const outOfStock = product.stock <= 0;

  return (
    <article className="card-dark group flex flex-col overflow-hidden">
      <button
        onClick={() => onOpen(product.id)}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-neutral-800"
        aria-label={`Voir ${product.name}`}
      >
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-neutral-600">Sans image</span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-neutral-950/80 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
          {product.subcategory ?? categoryLabel(product.category)}
        </span>
        {product.location && (
          <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-neutral-950/80 px-2.5 py-1 text-xs text-neutral-200 backdrop-blur">
            <MapPin className="h-3 w-3 text-amber-300" /> {product.location}
          </span>
        )}
        {product.sale_type === 'gros' && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-semibold text-neutral-950">
            <Boxes className="h-3 w-3" /> Gros
          </span>
        )}
        {outOfStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-neutral-950/70 text-sm font-semibold uppercase tracking-widest text-amber-300">
            Épuisé
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-400/80 flex items-center gap-1">
          {product.seller.verified && <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />}
          {product.seller.shop_name}
        </p>
        <button onClick={() => onOpen(product.id)} className="text-left">
          <h3 className="font-display text-base font-semibold text-white group-hover:text-amber-300 transition-colors">
            {product.name}
          </h3>
        </button>
        {product.area_m2 != null && (
          <p className="text-xs text-neutral-400">{product.area_m2} m²</p>
        )}
        <p className="mt-auto pt-2 flex items-baseline justify-between gap-2">
          <span className="text-lg font-bold text-amber-300">{formatFcfa(product.price_fcfa)}</span>
          <button
            onClick={() => addToCart(product)}
            disabled={outOfStock}
            className="btn-outline-gold !px-3 !py-2"
            aria-label={`Ajouter ${product.name} au panier`}
          >
            <ShoppingBag className="h-4 w-4" />
          </button>
        </p>
      </div>
    </article>
  );
}
