export interface ProductImageDetail {
  id: number;
  imageUrl: string;
  primary: boolean;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  quantity: number;
  active: boolean;
  categoryId: number;
  categoryName: string;
  sellerId?: number;
  sellerName?: string;
  averageRating?: number;
  reviewCount?: number;
  images: string[];
  imageDetails?: ProductImageDetail[];
}

export interface ProductFilterParams {
  keyword?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  active?: boolean;
}

export interface CreateProductInput {
  name: string;
  description: string;
  sku: string;
  price: number;
  quantity: number;
  categoryId: number;
  active?: boolean;
}
