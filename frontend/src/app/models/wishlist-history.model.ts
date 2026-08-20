export interface WishlistHistoryResponse {
  id: number;
  productId: number;
  productNameSnapshot: string;
  productPriceSnapshot: number;
  action: 'ADDED' | 'UPDATED' | 'REMOVED';
  actionAt: string;
}
