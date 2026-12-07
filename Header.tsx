import { useEffect, useState } from 'react';
import { ShoppingBag, Store, LayoutDashboard, Sparkles } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export type View = 'boutique' | 'panier' | 'vendeur' | 'produit';

interface HeaderProps {
  view: View;
  onNavigate: (view: View, productId?: string) => void;
}

export default function Header({ view, onNavigate }: HeaderProps) {
  const { cartCount, currentSeller } = useShop();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navButton = (
    active: boolean,
    label: string,
    icon: React.ReactNode,
    onClick: () => void,
    badge?: number
  ) => (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active ? 'bg-amber-400/10 text-amber-300' : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-neutral-950">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? 'border-neutral-800 bg-neutral-950/90 backdrop-blur-md shadow-lg shadow-black/40'
          : 'border-transparent bg-neutral-950/60 backdrop-blur'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          onClick={() => onNavigate('boutique')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-yellow-600 shadow-[0_0_18px_rgba(245,192,80,0.35)]">
            <Sparkles className="h-5 w-5 text-neutral-950" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-wide text-white">
              BIA GROUP <span className="text-amber-400">MARKET</span>
            </span>
            <span className="block text-[11px] font-medium uppercase tracking-[0.25em] text-neutral-400">
              Côte d'Ivoire
            </span>
          </span>
        </button>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navButton(view === 'boutique', 'Boutique', <Store className="h-4 w-4" />, () => onNavigate('boutique'))}
          {navButton(
            view === 'panier',
            'Panier',
            <ShoppingBag className="h-4 w-4" />,
            () => onNavigate('panier'),
            cartCount
          )}
          {navButton(
            view === 'vendeur',
            currentSeller ? currentSeller.shop_name : 'Espace vendeur',
            <LayoutDashboard className="h-4 w-4" />,
            () => onNavigate('vendeur')
          )}
        </nav>
      </div>
    </header>
  );
}
