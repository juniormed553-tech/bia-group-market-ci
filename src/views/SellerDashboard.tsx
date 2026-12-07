import { useEffect, useState } from 'react';
import { Loader2, Store, Plus, Trash2, BadgePercent, LogOut, PackageOpen, ImageIcon, X, Settings, Clock, MapPin, Phone, BadgeCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CATEGORIES, CATEGORY_MAP, COMMISSION_RATE, categoryLabel, formatFcfa, SALE_TYPE_LABELS, type Category, type OrderItem, type Product, type SaleType, type Seller } from '@/lib/types';
import { useShop } from '@/context/ShopContext';

export default function SellerDashboard() {
  const { currentSeller, setCurrentSeller } = useShop();
  const [shopNameInput, setShopNameInput] = useState('');
  const [whatsappInput, setWhatsappInput] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const loadSellerData = async (seller: Seller) => {
    setLoading(true);
    const [prodRes, itemRes] = await Promise.all([
      supabase.from('products').select('*').eq('seller_id', seller.id).order('created_at', { ascending: false }),
      supabase.from('order_items').select('*').eq('seller_id', seller.id).order('created_at', { ascending: false }),
    ]);
    setProducts(prodRes.data ?? []);
    setItems(itemRes.data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    if (currentSeller) loadSellerData(currentSeller);
  }, [currentSeller]);

  const handleEnterShop = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = shopNameInput.trim();
    if (!name) return;
    setSigningIn(true);
    setSignInError(null);

    const { data: existing } = await supabase
      .from('sellers')
      .select('*')
      .ilike('shop_name', name)
      .maybeSingle();

    let seller = existing;
    if (!seller) {
      const { data: created, error } = await supabase
        .from('sellers')
        .insert({ shop_name: name, whatsapp: whatsappInput.trim() || null })
        .select()
        .single();
      if (error) {
        setSignInError("Impossible d'ouvrir la boutique. Réessayez.");
        setSigningIn(false);
        return;
      }
      seller = created;
    }
    setCurrentSeller(seller as Seller);
    setSigningIn(false);
  };

  const handleSignOut = () => {
    setCurrentSeller(null);
    setProducts([]);
    setItems([]);
    setShowForm(false);
  };

  if (!currentSeller) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="card-dark p-8">
          <span className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-yellow-600">
            <Store className="h-7 w-7 text-neutral-950" />
          </span>
          <h1 className="text-center font-display text-2xl font-bold text-white">Espace vendeur</h1>
          <p className="mt-2 text-center text-sm text-neutral-400">
            Entrez le nom de votre boutique pour la gérer. Nouveau ici ? Votre boutique est créée automatiquement.
          </p>
          <form onSubmit={handleEnterShop} className="mt-6 space-y-3">
            <input
              className="input-dark"
              placeholder="Nom de votre boutique"
              value={shopNameInput}
              onChange={(e) => setShopNameInput(e.target.value)}
              required
            />
            <input
              className="input-dark"
              placeholder="WhatsApp (optionnel)"
              value={whatsappInput}
              onChange={(e) => setWhatsappInput(e.target.value)}
            />
            {signInError && <p className="text-sm text-red-400">{signInError}</p>}
            <button type="submit" disabled={signingIn} className="btn-gold w-full">
              {signingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
              {signingIn ? 'Ouverture…' : 'Accéder à ma boutique'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const grossSales = items.reduce((sum, i) => sum + i.unit_price_fcfa * i.quantity, 0);
  const commissionOwed = items.reduce((sum, i) => sum + i.commission_fcfa, 0);
  const netPayout = grossSales - commissionOwed;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">{currentSeller.shop_name}</h1>
          <p className="mt-1 text-sm text-neutral-400">Tableau de bord vendeur</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowForm((s) => !s)} className="btn-gold">
            <Plus className="h-4 w-4" /> Ajouter un article
          </button>
          <button onClick={handleSignOut} className="btn-outline-gold">
            <LogOut className="h-4 w-4" /> Quitter
          </button>
        </div>
      </div>

      {/* Earnings */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card-dark p-5">
          <p className="text-sm text-neutral-400">Ventes totales</p>
          <p className="mt-1 text-2xl font-bold text-white">{formatFcfa(grossSales)}</p>
        </div>
        <div className="card-dark border-amber-400/30 p-5">
          <p className="flex items-center gap-1.5 text-sm text-amber-300/90">
            <BadgePercent className="h-4 w-4" /> Commission BIA ({COMMISSION_RATE * 100}%)
          </p>
          <p className="mt-1 text-2xl font-bold text-amber-300">{formatFcfa(commissionOwed)}</p>
        </div>
        <div className="card-dark p-5">
          <p className="text-sm text-neutral-400">Revenu vendeur</p>
          <p className="mt-1 text-2xl font-bold text-emerald-400">{formatFcfa(netPayout)}</p>
        </div>
      </div>

      {/* Product form */}
      {showForm && (
        <ProductForm
          sellerId={currentSeller.id}
          onDone={() => {
            setShowForm(false);
            loadSellerData(currentSeller);
          }}
        />
      )}

      {/* Shop settings */}
      <ShopSettings seller={currentSeller} onSaved={(s) => setCurrentSeller(s)} />

      {/* Product list */}
      <h2 className="mt-10 font-display text-xl font-bold text-white">Mes articles</h2>
      {loading ? (
        <div className="flex justify-center py-16 text-amber-300">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-neutral-400">
          <PackageOpen className="mx-auto mb-3 h-10 w-10 text-neutral-700" />
          Vous n'avez encore aucun article. Ajoutez votre premier produit !
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800">
          <table className="w-full text-sm">
            <thead className="bg-neutral-900 text-left text-neutral-400">
              <tr>
                <th className="px-4 py-3 font-medium">Article</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Catégorie</th>
                <th className="px-4 py-3 font-medium">Prix</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800 bg-neutral-950/40">
              {products.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-neutral-900/60">
                  <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                  <td className="hidden px-4 py-3 text-neutral-400 sm:table-cell">{p.subcategory ?? categoryLabel(p.category)}</td>
                  <td className="px-4 py-3 text-amber-300">{formatFcfa(p.price_fcfa)}</td>
                  <td className="px-4 py-3">
                    <span className={p.stock > 0 ? 'text-emerald-400' : 'text-red-400'}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={async () => {
                        await supabase.from('products').delete().eq('id', p.id);
                        loadSellerData(currentSeller);
                      }}
                      className="text-neutral-500 transition-colors hover:text-red-400"
                      aria-label={`Supprimer ${p.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Recent sales */}
      {items.length > 0 && (
        <>
          <h2 className="mt-10 font-display text-xl font-bold text-white">Ventes récentes</h2>
          <div className="mt-4 space-y-2">
            {items.slice(0, 8).map((i) => (
              <div key={i.id} className="card-dark flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                <div>
                  <p className="font-medium text-white">{i.product_name} × {i.quantity}</p>
                  <p className="text-xs text-neutral-500">{new Date(i.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                <div className="flex gap-4">
                  <span className="text-neutral-300">{formatFcfa(i.unit_price_fcfa * i.quantity)}</span>
                  <span className="text-amber-300">-{formatFcfa(i.commission_fcfa)} commission</span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ShopSettings({ seller, onSaved }: { seller: Seller; onSaved: (s: Seller) => void }) {
  const [phone, setPhone] = useState(seller.phone ?? '');
  const [hours, setHours] = useState(seller.hours ?? '');
  const [location, setLocation] = useState(seller.location ?? '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const { data, error } = await supabase
      .from('sellers')
      .update({
        phone: phone.trim() || null,
        hours: hours.trim() || null,
        location: location.trim() || null,
      })
      .eq('id', seller.id)
      .select()
      .single();
    setSaving(false);
    if (!error && data) {
      onSaved(data as Seller);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/60">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-6 py-4 text-left"
      >
        <span className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <Settings className="h-5 w-5 text-amber-400" /> Paramètres de la boutique
        </span>
        <span className="flex items-center gap-2 text-xs text-neutral-400">
          {seller.verified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 font-semibold text-emerald-400">
              <BadgeCheck className="h-3.5 w-3.5" /> Vendeur vérifié
            </span>
          )}
          {open ? 'Réduire' : 'Modifier'}
        </span>
      </button>
      {open && (
        <form onSubmit={handleSave} className="grid gap-3 border-t border-neutral-800 p-6 sm:grid-cols-3">
          <label className="text-sm text-neutral-300">
            <span className="mb-1 flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-amber-400" /> Téléphone</span>
            <input className="input-dark" placeholder="Ex: 07 00 00 00 00" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label className="text-sm text-neutral-300">
            <span className="mb-1 flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-amber-400" /> Horaires</span>
            <input className="input-dark" placeholder="Ex: Lun–Sam, 8h–18h" value={hours} onChange={(e) => setHours(e.target.value)} />
          </label>
          <label className="text-sm text-neutral-300">
            <span className="mb-1 flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-amber-400" /> Localisation</span>
            <input className="input-dark" placeholder="Ex: Adjamé, Abidjan" value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
          <div className="sm:col-span-3 flex items-center gap-3">
            <button type="submit" disabled={saving} className="btn-gold">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Settings className="h-4 w-4" />}
              {saving ? 'Enregistrement…' : 'Enregistrer'}
            </button>
            {saved && <span className="text-sm text-emerald-400">Informations mises à jour.</span>}
          </div>
        </form>
      )}
    </div>
  );
}

function ProductForm({ sellerId, onDone }: { sellerId: string; onDone: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('immobilier');
  const [subcategory, setSubcategory] = useState('');
  const [location, setLocation] = useState('');
  const [area, setArea] = useState('');
  const [price, setPrice] = useState('');
  const [size, setSize] = useState('');
  const [stock, setStock] = useState('1');
  const [saleType, setSaleType] = useState<SaleType>('detail');
  const [conservation, setConservation] = useState('');
  const [deliveryInfo, setDeliveryInfo] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file && !file.type.startsWith('image/')) {
      setError('Le fichier choisi n\'est pas une image.');
      e.target.value = '';
      return;
    }
    setError(null);
    setPhoto(file);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const clearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhoto(null);
    setPhotoPreview(null);
  };

  const uploadPhoto = async (file: File): Promise<string | null> => {
    const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase();
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(path, file, { contentType: file.type });
    if (uploadError) throw uploadError;
    return supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl;
  };

  const isImmobilier = category === 'immobilier';
  const categoryDef = CATEGORY_MAP.get(category);

  const handleCategoryChange = (value: Category) => {
    setCategory(value);
    setSubcategory('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseInt(price, 10);
    const stockNum = parseInt(stock, 10);
    const areaNum = area.trim() ? parseFloat(area.replace(',', '.')) : NaN;
    if (!name.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      setError('Vérifiez le nom et le prix de l\'article.');
      return;
    }
    if (isImmobilier && (!location.trim() || Number.isNaN(areaNum) || areaNum <= 0)) {
      setError('Pour une annonce immobilière, indiquez la localisation et la surface.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const uploadedUrl = photo ? await uploadPhoto(photo) : null;
      const { error: err } = await supabase.from('products').insert({
        seller_id: sellerId,
        name: name.trim(),
        description: description.trim() || null,
        category,
        subcategory: subcategory || categoryDef?.subcategories[0] || null,
        location: isImmobilier ? location.trim() : location.trim() || null,
        area_m2: isImmobilier && !Number.isNaN(areaNum) ? areaNum : null,
        sale_type: saleType,
        conservation: conservation.trim() || null,
        delivery_info: deliveryInfo.trim() || null,
        price_fcfa: priceNum,
        size: size.trim() || null,
        image_url: uploadedUrl,
        stock: Number.isNaN(stockNum) ? 1 : Math.max(0, stockNum),
      });
      if (err) throw err;
      clearPhoto();
      setName(''); setDescription(''); setPrice(''); setSize(''); setStock('1');
      setLocation(''); setArea(''); setSubcategory('');
      setConservation(''); setDeliveryInfo(''); setSaleType('detail');
      onDone();
    } catch {
      setError("Impossible d'ajouter l'article. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-amber-400/25 bg-neutral-900/80 p-6">
      <h3 className="font-display text-lg font-bold text-white">Nouvel article</h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input className="input-dark sm:col-span-2" placeholder="Nom de l'article (ex: Robe wax)" value={name} onChange={(e) => setName(e.target.value)} required />
        <textarea className="input-dark min-h-20 resize-y sm:col-span-2" placeholder="Description (optionnel)" value={description} onChange={(e) => setDescription(e.target.value)} />
        <select className="input-dark" value={category} onChange={(e) => handleCategoryChange(e.target.value as Category)}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value} className="bg-neutral-900">{c.label}</option>
          ))}
        </select>
        {categoryDef && categoryDef.subcategories.length > 1 && (
          <select className="input-dark" value={subcategory} onChange={(e) => setSubcategory(e.target.value)}>
            <option value="" className="bg-neutral-900">Type (optionnel)</option>
            {categoryDef.subcategories.map((s) => (
              <option key={s} value={s} className="bg-neutral-900">{s}</option>
            ))}
          </select>
        )}
        <input className="input-dark" placeholder="Prix en FCFA (ex: 15000)" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ''))} required />
        {isImmobilier && (
          <>
            <input className="input-dark" placeholder="Localisation (ex: Cocody, Abidjan)" value={location} onChange={(e) => setLocation(e.target.value)} required />
            <input className="input-dark" placeholder="Surface en m² (ex: 500)" inputMode="decimal" value={area} onChange={(e) => setArea(e.target.value)} required />
          </>
        )}
        {!isImmobilier && (
          <input className="input-dark" placeholder="Taille (optionnel, ex: M, 42)" value={size} onChange={(e) => setSize(e.target.value)} />
        )}
        {!isImmobilier && (
          <input className="input-dark" placeholder="Quantité disponible (ex: 50 kg, 10 cartons)" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/[^0-9]/g, ''))} />
        )}
        <select className="input-dark" value={saleType} onChange={(e) => setSaleType(e.target.value as SaleType)}>
          {(Object.keys(SALE_TYPE_LABELS) as SaleType[]).map((t) => (
            <option key={t} value={t} className="bg-neutral-900">{SALE_TYPE_LABELS[t]}</option>
          ))}
        </select>
        <input className="input-dark" placeholder="Localisation de vente (ex: Adjamé, Abidjan) (optionnel)" value={location} onChange={(e) => setLocation(e.target.value)} disabled={isImmobilier} />
        <textarea className="input-dark min-h-16 resize-y sm:col-span-2" placeholder="Conservation (ex: À conserver au frais, consommer sous 48h) (optionnel)" value={conservation} onChange={(e) => setConservation(e.target.value)} />
        <textarea className="input-dark min-h-16 resize-y sm:col-span-2" placeholder="Livraison (ex: Livraison Abidjan, frais selon la distance) (optionnel)" value={deliveryInfo} onChange={(e) => setDeliveryInfo(e.target.value)} />
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-neutral-300">Photo de l'article (optionnel)</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn-outline-gold cursor-pointer">
              <ImageIcon className="h-4 w-4" />
              Choisir une photo
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
            {photo && (
              <button type="button" onClick={clearPhoto} className="inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-red-400">
                <X className="h-4 w-4" /> Retirer
              </button>
            )}
          </div>
          {photoPreview && (
            <img src={photoPreview} alt="Aperçu de l'article" className="mt-3 h-28 w-28 rounded-lg border border-neutral-700 object-cover" />
          )}
        </div>
      </div>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <div className="mt-4 flex gap-2">
        <button type="submit" disabled={saving} className="btn-gold">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {saving ? 'Enregistrement…' : 'Publier l\'article'}
        </button>
      </div>
      <p className="mt-3 text-xs text-neutral-500">
        Une commission de {COMMISSION_RATE * 100}% sera retenue par BIA GROUP MARKET sur chaque vente.
      </p>
    </form>
  );
}
