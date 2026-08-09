import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NavbarComponent } from '../navbar/navbar.component';
import { FooterComponent } from '../../shared/footer/footer.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true, 
  imports: [CommonModule, MatIconModule, NavbarComponent, FooterComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  features = [
    { title: 'APPOINTMENT MANAGEMENT', description: 'Allow patients to schedule and book appointments with the available doctors with a single click.', icon: 'fas fa-calendar-alt', public: false },
    { title: 'DOCTOR RECORDS', description: 'Make a complete profile of doctors and manage their availability and schedule their meetings.', icon: ' fas fa-user-md', public: true },
    { title: 'IN-PATIENT MANAGEMENT', description: 'Manage records of in-patients along with their admission details, bed number and payments and case scenario.', icon: 'fas fa-file-invoice-dollar', public: false },
    { title: 'OUTPATIENT MANAGEMENT', description: 'Manage payments, services received, medicines and lab reports of patients who are not admitted to the hospital.', icon: 'fas fa-pills', public: false },
    { title: 'BILLINGS', description: 'Manage all transactions related to payments and invoices.', icon: 'fas fa-chart-line', public: false },
    { title: 'BED MANAGEMENT SYSTEM', description: 'Allocate and ensure a unique bed number for each patient.', icon: 'fas fa-bed', public: false },
    { title: 'LABORATORY MANAGEMENT', description: 'Keep detailed records of the tests performed on each patient.', icon: 'fas fa-flask', public: false },
    { title: 'PRESCRIPTION SYSTEM', description: 'Doctors give prescription to patients.', icon: 'fas fa-prescription-bottle-alt', public: false },
    { title: 'Emergency Services', description: 'Streamline emergency care processes.', icon: 'fas fa-ambulance', public: false }
  ];

  constructor(private router: Router) {}

  goToFeature(feature: string): void {
    // Define routes
    const routes: { [key: string]: string } = {
      'APPOINTMENT MANAGEMENT': '/appointment',
      'DOCTOR RECORDS': '/doctors',
      'IN-PATIENT MANAGEMENT': '/admit-patient',
      'OUTPATIENT MANAGEMENT': '/patient',
      'BILLINGS': '/billing',
      'BED MANAGEMENT SYSTEM': '/bed-management',
      'LABORATORY MANAGEMENT': '/lab',
      'PRESCRIPTION SYSTEM': '/prescription',
      'Emergency Services': '/emergency'
    };
    
    const route = routes[feature];
    if (!route) {
      alert('Feature not available');
      return;
    }

    // Check if feature is public (no login required)
    const featureData = this.features.find(f => f.title === feature);
    
    if (featureData?.public) {
      // Public feature - redirect directly
      this.router.navigate([route]);
      return;
    }

    // Protected feature - check login
    const token = localStorage.getItem('userToken') || localStorage.getItem('token');
    
    if (!token) {
      alert('Please login first to access this feature.');
      this.router.navigate(['/login']);
      return;
    }

    // User is logged in - redirect
    this.router.navigate([route]);
  }
}