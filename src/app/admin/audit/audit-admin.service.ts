import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface AdminAuditLog {
  id: number;
  action: string;
  entityType: string;
  entityId: number | null;
  performedBy: string | null;
  details: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuditAdminService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/AuditLog';

  getAll(): Observable<AdminAuditLog[]> {
    return this.http.get<AdminAuditLog[]>(this.apiUrl);
  }
}
