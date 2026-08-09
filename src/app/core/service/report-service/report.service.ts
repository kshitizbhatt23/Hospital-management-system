import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  constructor(private http: HttpClient) { }

  apiUrl: String = environment.api_url

  private postHospitalReportApiUrl = environment.api_url + "hospitalDischargeReport"
  private postDoctorReportApiUrl = environment.api_url + 'doctorDischargeReport'
  private getDoctorReportApiUrl = environment.api_url + 'doctorDischargeReport'
  private getHospitalReportApiUrl = environment.api_url + 'gethospitalDischargeReport'
  private admittedpatientbyDepartmentApiUrl = environment.api_url + 'admittedpatientbyDepartment'

  // Helper method to get headers with token
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  postDoctorReport(data: any): Observable<any> {
    return this.http.post(this.postDoctorReportApiUrl, data, { headers: this.getHeaders() })
  }
  
  postHospitalReport(data: any): Observable<any> {
    return this.http.post(this.postHospitalReportApiUrl, data, { headers: this.getHeaders() })
  }
  
  getHospitalDischargeReports(): Observable<any> {
    return this.http.get<any>(this.getHospitalReportApiUrl, { headers: this.getHeaders() });
  }
  
  getDischargeReportsByDoctor(): Observable<any> {
    return this.http.get<any>(this.getDoctorReportApiUrl, { headers: this.getHeaders() });
  }
  
  getAdmnittedPatientReports(): Observable<any> {
    return this.http.get<any>(this.admittedpatientbyDepartmentApiUrl, { headers: this.getHeaders() });
  }

  getPatientById(patientId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/patient/${patientId}`, { headers: this.getHeaders() });
  }

  dischargePatient(patientId: string, dischargeData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/dischargePatient/${patientId}`, dischargeData, { headers: this.getHeaders() });
  }
}
