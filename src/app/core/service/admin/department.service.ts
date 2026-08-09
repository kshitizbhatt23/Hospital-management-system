import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private apiUrl = environment.api_url;

  constructor(private http: HttpClient) { }

  private getHeaders() {
  const token = localStorage.getItem('token');

  console.log("Department Service Token =", token);

  return new HttpHeaders({
    Authorization: `Bearer ${token}`
  });
}

  postDepartment(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}addDepartment`, data, { headers: this.getHeaders() });
  }

  getDepartment(): Observable<any> {
    return this.http.get(`${this.apiUrl}getDepartment`, { headers: this.getHeaders() });
  }

  updateDepartment(id: string, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}putDepartment/${id}`, data, { headers: this.getHeaders() });
  }

  deleteDepartment(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}delDepartment/${id}`, { headers: this.getHeaders() });
  }
}
