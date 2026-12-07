
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, ProductWithSeller, Seller } from '@/lib/types';

interface ShopContextValue {
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  addToCart: (product: ProductWithSeller, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  currentSeller: Seller | null;
  setCurrentSeller: (seller: Seller | null) => void;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = 'bia-market-cart';
const SELLER_KEY = 'bia-market-seller';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function loadSeller(): Seller | null {
  try {
    const raw = localStorage.getItem(SELLER_KEY);
    return raw ? (JSON.parse(raw) as Seller) : null;
  } catch {
    return null;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(loadCart);
  const [currentSeller, setCurrentSellerState] = useState<Seller | null>(loadSeller);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (currentSeller) {
      localStorage.setItem(SELLER_KEY, JSON.stringify(currentSeller));
    } else {
      localStorage.removeItem(SELLER_KEY);
    }
  }, [currentSeller]);

  const addToCart = useCallback((product: ProductWithSeller, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
            : item
        );
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setCart((prev) =>
      quantity <= 0
        ? prev.filter((item) => item.product.id !== productId)
        : prev.map((item) =>
            item.product.id === productId
              ? { ...item, quantity: Math.min(quantity, item.product.stock) }
              : item
          )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo<ShopContextValue>(
    () => ({
      cart,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      cartTotal: cart.reduce((sum, item) => sum + item.product.price_fcfa * item.quantity, 0),
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      currentSeller,
      setCurrentSeller: setCurrentSellerState,
    }),
    [cart, addToCart, updateQuantity, removeFromCart, clearCart, currentSeller]
  );

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used within ShopProvider');
  return ctx;
}
