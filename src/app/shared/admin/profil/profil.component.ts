import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../core/service/user/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.css'
})
export class ProfilComponent implements OnInit {
  userProfile: any = {};
  userRole: string = '';

  constructor(private profileService: UserService) {}

  ngOnInit(): void {
    this.userRole = localStorage.getItem('userRole') || 'Patient';
    this.fetchUserProfile();
  }

  fetchUserProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (data) => {
        console.log('Profile data:', data);
        this.userProfile = data;
        
        // If the response is wrapped in a data property
        if (data && data.data) {
          this.userProfile = data.data;
        }
        
        // Update role from profile data if available
        if (this.userProfile.role) {
          this.userRole = this.userProfile.role;
        }
      },
      error: (error) => {
        console.error('Error fetching profile:', error);
        // Try to get user data from localStorage as fallback
        const storedUser = localStorage.getItem('userData');
        if (storedUser) {
          try {
            this.userProfile = JSON.parse(storedUser);
            console.log('Using stored user data:', this.userProfile);
          } catch (e) {
            console.error('Error parsing stored user data:', e);
          }
        }
      }
    });
  }
}
