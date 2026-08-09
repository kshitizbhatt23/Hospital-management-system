import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import * as alertify from 'alertifyjs';
import { UserService } from '../../core/service/user/user.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;

  constructor(
    private userService: UserService,
    private router: Router,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit() {
    console.log('Login button clicked');
    
    if (this.loginForm.valid) {
      this.userService.postUserLogin(this.loginForm.value).subscribe({
        next: (res: any) => {
          console.log('Login response:', res);
          
          if (res && res.token) {
            // Save ALL required fields
            localStorage.setItem('userToken', res.token);
            localStorage.setItem('token', res.token);
            localStorage.setItem('userRole', res.role);
            localStorage.setItem('userEmail', res.email || this.loginForm.value.email);
            localStorage.setItem('userData', JSON.stringify(res.user || this.loginForm.value));
            
            alertify.success('Login Successful!');
            this.router.navigate(['/dashboard']);
          } else {
            alertify.error(res?.message || 'Invalid username or password');
          }
        },
        error: (error) => {
          console.error('Login error:', error);
          alertify.error('Login failed. Please try again.');
        }
      });
    } else {
      alertify.error('Please fill all fields correctly');
    }
  }
}