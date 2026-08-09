import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  constructor(private http: HttpClient) { }

  apiUrl = environment.api_url

 private postAppointmentApiUrl = this.apiUrl   + 'postAppointment'
 private getAppointmentApiUrl = this.apiUrl + 'getAppointment'
 private getAppointmentatAdminApiUrl =this.apiUrl + 'appointments'
 private getAppointmentHistoryApiUrl = this.apiUrl + 'docAppointmentsEmail'
 private getAppointmentEmailApiUrl = this.apiUrl + 'appointmentsByEmail'
 private paidAppointmentsApiUrl = this.apiUrl + 'paidAppointments'
 private updatePaymentStatusApiUrl = this.apiUrl + 'updatePaymentStatus';
 private updateAppointmentsApiUrl = `${this.apiUrl}updateAppointment/`; // Ensure there's a trailing slash if needed
 private getDoctorsByDepartmentApiUrl = this.apiUrl + 'getDoctorsByDepartment';
//  private deleteDoctorApiUrl = this.apiUrl + 'delAppointment/'

//  private getAppointmentsByDoctorEmailApiUrl = this.apiUrl + 'getAppointmentsByDoctorEmail'


 postAppointment(data :any):Observable<any>{
  return this.http.post(this.postAppointmentApiUrl, data)
 }
 getAppointmentatAdmin():Observable<any>{
  return this.http.get(this.getAppointmentatAdminApiUrl)
 }
getAppointment():Observable<any>{
return this.http.get(this.getAppointmentApiUrl)
}
getAppointmentByEmail():Observable<any>{
return this.http.get(this.getAppointmentEmailApiUrl)
}
getAppointmentHistory():Observable<any>{
return this.http.get(this.getAppointmentHistoryApiUrl)
}
paidAppointmentsHistory():Observable<any>{
return this.http.get(this.paidAppointmentsApiUrl)
}
getAppointmentsByDoctorEmail():Observable<any>{
return this.http.get(this.getAppointmentHistoryApiUrl)
}
updatePaymentStatus(id: string, payload: any): Observable<any> {
  return this.http.post(this.updatePaymentStatusApiUrl, { id, payload });
}
getDoctorsByDepartment(department: string): Observable<any> {
  return this.http.get(`${this.getDoctorsByDepartmentApiUrl}/${department}`);
}
deleteAppointment(id:string):Observable<any>{
  return this.http.delete<any>(environment.api_url+(`delAppointment/${id}`))
}

updateAppointment(id: string, appointmentData: any): Observable<any> {
  return this.http.put(`${this.updateAppointmentsApiUrl}${id}`, appointmentData);
}

updateAppointmentStatus(id: string, status: string): Observable<any> {
  return this.http.put(
    `${this.apiUrl}updateAppointmentStatus/${id}`,
    { status }
  );
}

}
