import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LeadPayload } from './lead-form.model';

@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly http = inject(HttpClient);

  send(payload: LeadPayload): Observable<{ ok: true; id: string }> {
    return this.http.post<{ ok: true; id: string }>(`${environment.apiUrl}/leads`, payload).pipe(timeout(15000));
  }
}
