export interface WishlistItemRequest {
  productId: number;
  desiredQuantity: number;
}

export interface WishlistItemResponse {
  id: number;
  productId: number;
  productName: string;
  productPrice: number;
  desiredQuantity: number;
  availableStock: number;
  outOfStock: boolean;
  stockStatus: string;
  addedAt: string;
}
