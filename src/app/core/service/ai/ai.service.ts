import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AiService {

  // Change the port if your backend runs on a different one
  private apiUrl = 'http://localhost:3000/ai/chat';

  constructor(private http: HttpClient) {}

  chat(message: string): Observable<any> {

  const token = localStorage.getItem('token');

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  return this.http.post(
    this.apiUrl,
    { message },
    { headers }
  );
}
}
