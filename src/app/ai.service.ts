import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface AiRecommendRequest {
  query: string;
  cartMenuIds?: number[];
  maxResults?: number;
}

export interface AiRecommendation {
  menuId: number;
  title: string;
  reason: string;
}

export interface AiRecommendResponse {
  reply: string;
  recommendations: AiRecommendation[];
  usedFallback: boolean;
}

@Injectable({ providedIn: 'root' })
export class AiService {
  private http = inject(HttpClient);
  private readonly apiUrl = '/api/ai/recommend';

  recommend(request: AiRecommendRequest): Observable<AiRecommendResponse> {
    return this.http.post<AiRecommendResponse>(this.apiUrl, request);
  }
}
