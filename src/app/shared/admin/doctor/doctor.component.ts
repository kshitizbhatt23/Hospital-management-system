import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DoctorService } from '../../../core/service/admin/doctor.service';
import * as alertify from 'alertifyjs';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/service/user/user.service';
import { DepartmentService } from '../../../core/service/admin/department.service';
import { ConfirmationService } from '../../confirmation/confirmation.service';

@Component({
  selector: 'app-doctor',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './doctor.component.html',
  styleUrl: './doctor.component.css'
})
export class DoctorComponent implements OnInit {
  doctorForm!: FormGroup;
  doctorList: any[] = [];
  departmentList: any[] = [];
  editingDoctor: any = null;

  constructor(
    private formBuilder: FormBuilder,
    private http: HttpClient,
    private doctorService: DoctorService,
    private departmentService: DepartmentService,
    private userService: UserService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.doctorForm = this.formBuilder.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', Validators.required],
      password: [''],
      confirmPassword: [''],
      department: [''],
      image: [''],
      dob: ['', Validators.required],
      sex: ['', Validators.required],
      bloodGroup: ['', Validators.required],
      designation: ['', Validators.required],
      address: ['', Validators.required],
      phoneNo: [''],
      mobileNo: ['', Validators.required],
      careerTitle: ['', Validators.required],
      biography: ['', Validators.required],
      status: ['active', Validators.required],
      role: ['doctor']
    });

    this.getDoctorList();
    this.getDepartmentListData();
  }

  getDepartmentListData() {
    this.departmentService.getDepartment().subscribe((data) => {
      console.log(data);
      this.departmentList = data.departments;
    });
  }

  getDoctorList() {
    this.doctorService.getDoctor().subscribe(
      (data) => {
        console.log("FULL RESPONSE:", data);
        this.doctorList = data.doctors;
      },
      (error) => {
        console.log("ERROR:", error);
      }
    );
  }

  onSubmit(): void {
    if (this.editingDoctor) {
      this.doctorForm.get('password')?.clearValidators();
      this.doctorForm.get('confirmPassword')?.clearValidators();
      this.doctorForm.get('password')?.updateValueAndValidity();
      this.doctorForm.get('confirmPassword')?.updateValueAndValidity();
    } else {
      this.doctorForm.get('password')?.setValidators([Validators.required]);
      this.doctorForm.get('confirmPassword')?.setValidators([Validators.required]);
      this.doctorForm.get('password')?.updateValueAndValidity();
      this.doctorForm.get('confirmPassword')?.updateValueAndValidity();
    }

    if (this.doctorForm.valid) {
      if (this.editingDoctor) {
        this.updateDoctor();
      } else {
        this.createDoctor();
      }
    } else {
      alertify.error('Invalid Form - Please fill all required fields');
    }
  }

  createDoctor(): void {
    this.doctorService.addDoctor(this.doctorForm.value).subscribe(
      (data) => {
        alertify.success('Doctor Added Successfully');
        this.doctorForm.reset();
        this.getDoctorList();
        this.editingDoctor = null;
        this.doctorForm.get('password')?.setValidators([Validators.required]);
        this.doctorForm.get('confirmPassword')?.setValidators([Validators.required]);
      },
      (error) => {
        console.error('Error creating doctor:', error);
        alertify.error('Failed to create doctor');
      }
    );
  }

  updateDoctor(): void {
    const formValue = { ...this.doctorForm.value };

    delete formValue.confirmPassword;
    delete formValue.role;

    if (!formValue.password || formValue.password === '') {
      delete formValue.password;
    }

    this.doctorService.updateDoctor(this.editingDoctor._id, formValue).subscribe(
      (data) => {
        alertify.success('Doctor updated successfully');
        this.editingDoctor = null;
        this.doctorForm.reset();
        this.getDoctorList();
        this.doctorForm.get('password')?.setValidators([Validators.required]);
        this.doctorForm.get('confirmPassword')?.setValidators([Validators.required]);
      },
      (error) => {
        console.error('Error updating doctor:', error);
        alertify.error('Failed to update doctor');
      }
    );
  }

  editDoctor(doctor: any): void {
    this.editingDoctor = doctor;
    this.doctorForm.patchValue({
      firstName: doctor.firstName || '',
      lastName: doctor.lastName || '',
      email: doctor.email || '',
      department: doctor.department || '',
      image: doctor.image || '',
      dob: doctor.dob || '',
      sex: doctor.sex || '',
      bloodGroup: doctor.bloodGroup || '',
      designation: doctor.designation || '',
      address: doctor.address || '',
      phoneNo: doctor.phoneNo || '',
      mobileNo: doctor.mobileNo || '',
      careerTitle: doctor.careerTitle || '',
      biography: doctor.biography || '',
      status: doctor.status || 'active',
      role: doctor.role || 'doctor',
      password: '',
      confirmPassword: ''
    });

    this.doctorForm.get('password')?.clearValidators();
    this.doctorForm.get('confirmPassword')?.clearValidators();
    this.doctorForm.get('password')?.updateValueAndValidity();
    this.doctorForm.get('confirmPassword')?.updateValueAndValidity();
  }

  async delete(id: string): Promise<void> {
    const confirm = await this.confirmationService.showConfirmationPopup();
    if (confirm) {
      this.doctorService.deleteDoctor(id).subscribe(
        (res) => {
          this.confirmationService.showSuccessMessage('Delete Successfully');
          console.log('Doctor Deleted:', res);
          this.getDoctorList();
        },
        (error) => {
          console.error('Error deleting doctor:', error);
          this.confirmationService.showErrorMessage('Sorry, cannot be deleted');
          this.getDoctorList();
        }
      );
    } else {
      this.confirmationService.showErrorMessage('Delete operation cancelled.');
    }
  }
}