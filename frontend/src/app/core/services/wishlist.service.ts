import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WishlistItemRequest, WishlistItemResponse } from '../../models/wishlist-item.model';
import { WishlistHistoryResponse } from '../../models/wishlist-history.model';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly API_URL = '/api/wishlist';

  constructor(private http: HttpClient) {}

  getItems(): Observable<WishlistItemResponse[]> {
    return this.http.get<WishlistItemResponse[]>(this.API_URL);
  }

  addItem(request: WishlistItemRequest): Observable<WishlistItemResponse> {
    return this.http.post<WishlistItemResponse>(`${this.API_URL}/items`, request);
  }

  updateItem(productId: number, request: WishlistItemRequest): Observable<WishlistItemResponse> {
    return this.http.put<WishlistItemResponse>(`${this.API_URL}/items/${productId}`, request);
  }

  removeItem(productId: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/items/${productId}`);
  }

  getHistory(): Observable<WishlistHistoryResponse[]> {
    return this.http.get<WishlistHistoryResponse[]>(`${this.API_URL}/history`);
  }
}
