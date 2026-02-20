export interface Product {
  id: string;
  name: string;
  type: string;
  style: string;
  materials: string;
  colors: string;
  seasonality: string;
  usage: string;
  status: string;
  created_at: string;
  images: ProductImage[];
  content?: GeneratedContentEntry[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  is_primary: number;
}

export interface GeneratedContentEntry {
  id: string;
  product_id: string;
  type: 'ecommerce' | 'lookbook';
  content: string; // JSON string
  status: string;
}

export interface Preset {
  id: string;
  name: string;
  description: string;
  config: {
    typography: string;
    primaryColor: string;
    layout: 'technical' | 'minimal' | 'urban';
    features: { icon: string; label: string }[];
  };
  created_at: string;
}

export type ViewType = 'dashboard' | 'products' | 'upload' | 'styles' | 'pages' | 'catalog' | 'settings';
