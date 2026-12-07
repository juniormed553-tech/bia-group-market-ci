export type Category =
  | 'immobilier'
  | 'vehicules'
  | 'telephones_informatique'
  | 'electromenager'
  | 'meubles_decoration'
  | 'alimentation_agricole'
  | 'vetements_chaussures'
  | 'accessoires_beaute'
  | 'materiel_equipements'
  | 'services'
  | 'elevage_volailles'
  | 'poissonnerie'
  | 'boucherie'
  | 'agriculture'
  | 'alimentation_restauration';

export interface CategoryDef {
  value: Category;
  label: string;
  subcategories: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    value: 'elevage_volailles',
    label: 'Élevage et volailles',
    subcategories: [
      'Fermes de poulets',
      'Poulets de chair',
      'Poulets locaux',
      'Poules pondeuses',
      'Œufs',
      'Poussins',
      'Aliments pour volailles',
      "Matériel d'élevage",
    ],
  },
  {
    value: 'poissonnerie',
    label: 'Poissonnerie',
    subcategories: [
      'Poissons frais',
      'Poissons congelés',
      'Poissons vendus en cartons',
      'Poissons fumés',
      'Poissons séchés',
      'Vente en gros et au détail',
    ],
  },
  {
    value: 'boucherie',
    label: 'Boucherie',
    subcategories: [
      'Viande de bœuf',
      'Viande de mouton',
      'Viande de porc',
      'Viande de chèvre',
      'Viande fraîche',
      'Viande congelée',
      'Vente en gros et au détail',
    ],
  },
  {
    value: 'agriculture',
    label: 'Agriculture',
    subcategories: [
      'Cacao',
      'Café',
      'Riz',
      'Maïs',
      'Manioc',
      'Igname',
      'Banane plantain',
      'Ananas',
      'Mangues',
      'Oranges',
      'Légumes',
      'Autres produits agricoles',
    ],
  },
  {
    value: 'alimentation_restauration',
    label: 'Alimentation et restauration',
    subcategories: [
      'Tchêp',
      'Poulet braisé',
      'Poulet frit',
      'Attiéké',
      'Alloco',
      'Plats ivoiriens',
      'Restaurants',
      'Jus naturels',
      'Boissons',
      'Épiceries',
    ],
  },
  {
    value: 'immobilier',
    label: 'Immobilier',
    subcategories: ['Terrains', 'Maisons', 'Appartements'],
  },
  {
    value: 'vehicules',
    label: 'Véhicules',
    subcategories: ['Voitures', 'Motos'],
  },
  {
    value: 'telephones_informatique',
    label: 'Téléphones et informatique',
    subcategories: ['Téléphones', 'Ordinateurs', 'Accessoires informatiques'],
  },
  {
    value: 'electromenager',
    label: 'Électroménager',
    subcategories: ['Cuisine', 'Froid', 'Lavage', 'Autres'],
  },
  {
    value: 'meubles_decoration',
    label: 'Meubles et décoration',
    subcategories: ['Meubles', 'Décoration', 'Literie'],
  },
  {
    value: 'alimentation_agricole',
    label: 'Alimentation et produits agricoles',
    subcategories: ['Alimentation', 'Produits agricoles', 'Boissons'],
  },
  {
    value: 'vetements_chaussures',
    label: 'Vêtements et chaussures',
    subcategories: ['Vêtements', 'Chaussures'],
  },
  {
    value: 'accessoires_beaute',
    label: 'Accessoires et beauté',
    subcategories: ['Accessoires', 'Beauté'],
  },
  {
    value: 'materiel_equipements',
    label: 'Matériel et équipements',
    subcategories: ['BTP', 'Agricole', 'Professionnel'],
  },
  {
    value: 'services',
    label: 'Services et prestations',
    subcategories: ['Services'],
  },
];

export type SaleType = 'detail' | 'gros' | 'les_deux';

export const SALE_TYPE_LABELS: Record<SaleType, string> = {
  detail: 'Au détail',
  gros: 'En gros',
  les_deux: 'Gros et détail',
};

export const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.value, c]));

export function categoryLabel(value: string): string {
  return CATEGORY_MAP.get(value as Category)?.label ?? value;
}

export interface Seller {
  id: string;
  shop_name: string;
  whatsapp: string | null;
  commission_rate: number;
  phone: string | null;
  hours: string | null;
  location: string | null;
  verified: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  seller_id: string;
  name: string;
  description: string | null;
  category: Category | string;
  subcategory: string | null;
  location: string | null;
  area_m2: number | null;
  sale_type: SaleType | string;
  conservation: string | null;
  delivery_info: string | null;
  price_fcfa: number;
  size: string | null;
  image_url: string | null;
  stock: number;
  created_at: string;
}

export interface ProductWithSeller extends Product {
  seller: Pick<Seller, 'id' | 'shop_name' | 'whatsapp' | 'phone' | 'hours' | 'location' | 'verified'>;
}

export interface CartItem {
  product: ProductWithSeller;
  quantity: number;
}

export interface Order {
  id: string;
  buyer_name: string;
  buyer_phone: string;
  delivery_address: string;
  total_fcfa: number;
  commission_fcfa: number;
  seller_payout_fcfa: number;
  status: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  seller_id: string;
  product_name: string;
  unit_price_fcfa: number;
  quantity: number;
  commission_fcfa: number;
  created_at: string;
}

export const COMMISSION_RATE = 0.1;

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString('fr-FR')} FCFA`;
}
