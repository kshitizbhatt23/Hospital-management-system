import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {

  constructor(private http: HttpClient) { }

  apiUrl: string = environment.api_url;

  private addDoctorApi = environment.api_url + "addDoctor";
  private getDoctorApi = environment.api_url + "getDoctors";

  addDoctor(data: any): Observable<any> {
    return this.http.post(this.addDoctorApi, data);
  }

  getDoctor(): Observable<any> {
    // Try both token keys
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    
    return this.http.get(this.getDoctorApi, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  deleteDoctor(id: string): Observable<any> {
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    return this.http.delete<any>(`${environment.api_url}delDoctor/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  updateDoctor(id: string, data: any): Observable<any> {
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    return this.http.put<any>(`${this.apiUrl}updateDoctor/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  }
}