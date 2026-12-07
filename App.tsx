import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import Header, { type View } from '@/components/Header';
import Boutique from '@/views/Boutique';
import ProductDetail from '@/views/ProductDetail';
import Cart from '@/views/Cart';
import SellerDashboard from '@/views/SellerDashboard';
import { ShopProvider } from '@/context/ShopContext';

function Shell() {
  const [view, setView] = useState<View>('boutique');
  const [activeProduct, setActiveProduct] = useState<string | null>(null);

  const navigate = (next: View, productId?: string) => {
    setView(next);
    if (productId) setActiveProduct(productId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header view={view} onNavigate={navigate} />

      <main className="flex-1">
        {view === 'boutique' && <Boutique onOpenProduct={(id) => navigate('produit', id)} />}
        {view === 'produit' && activeProduct && (
          <ProductDetail
            productId={activeProduct}
            onBack={() => navigate('boutique')}
            onGoToCart={() => navigate('panier')}
          />
        )}
        {view === 'panier' && (
          <Cart onBack={() => navigate('boutique')} onOrderPlaced={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
        )}
        {view === 'vendeur' && <SellerDashboard />}
      </main>

      <footer className="border-t border-neutral-800 bg-neutral-950">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-300 to-yellow-600">
                <Sparkles className="h-4 w-4 text-neutral-950" />
              </span>
              <div className="leading-tight">
                <p className="font-display font-bold text-white">
                  BIA GROUP <span className="text-amber-400">MARKET</span>
                </p>
                <p className="text-xs text-neutral-500">Côte d'Ivoire — Abidjan, Bouaké, Yamoussoukro</p>
              </div>
            </div>
            <p className="text-xs text-neutral-500">
              © {new Date().getFullYear()} BIA GROUP MARKET CI. Tous droits réservés. Commission de 10 % sur chaque vente.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <Shell />
    </ShopProvider>
  );
}
