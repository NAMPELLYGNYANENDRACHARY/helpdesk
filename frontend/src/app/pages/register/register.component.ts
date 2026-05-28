import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/toast/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private fb     = inject(FormBuilder);
  private auth   = inject(AuthService);
  private toast  = inject(ToastService);
  private router = inject(Router);

  loading = false;
  registrationErrors: { [key: string]: string[] } = {};

  bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'UNKNOWN'];
  roles       = [
    { value: 'PATIENT', label: 'Patient' },
    { value: 'DOCTOR',  label: 'Doctor' },
    { value: 'DONOR',   label: 'Blood Donor' },
  ];

  form = this.fb.group({
    first_name:  ['', [Validators.required, Validators.maxLength(100)]],
    last_name:   ['', [Validators.required, Validators.maxLength(100)]],
    email:       ['', [Validators.required, Validators.email]],
    phone:       [''],
    blood_group: ['UNKNOWN'],
    role:        ['PATIENT'],
    password:    ['', [Validators.required, Validators.minLength(8)]],
    password2:   ['', Validators.required],
  }, { validators: this.passwordMatch });

  passwordMatch(group: any) {
    const p1 = group.get('password')?.value;
    const p2 = group.get('password2')?.value;
    return p1 === p2 ? null : { mismatch: true };
  }

  submit() {
    // Clear previous errors
    this.registrationErrors = {};

    if (this.form.invalid || this.loading) {
      this.toast.error('Please fill in all required fields correctly.');
      return;
    }

    this.loading = true;
    this.auth.register(this.form.value).subscribe({
      next: (res) => {
        this.loading = false;
        this.toast.success(res.message || 'Account created successfully!');
        setTimeout(() => this.router.navigate(['/dashboard']), 500);
      },
      error: (err) => {
        this.loading = false;

        // Handle different error responses
        if (err.error?.errors) {
          // Field-specific errors from backend
          this.registrationErrors = err.error.errors;
          Object.values(this.registrationErrors).forEach((errors: any) => {
            if (Array.isArray(errors)) {
              this.toast.error(errors[0]);
            } else {
              this.toast.error(errors);
            }
          });
        } else if (err.error?.message) {
          this.toast.error(err.error.message);
        } else if (err.status === 0) {
          this.toast.error('Cannot reach server. Is Django running on http://localhost:8000?');
        } else {
          this.toast.error('Registration failed. Please try again.');
        }
      }
    });
  }

  // Get error message for a field
  getFieldError(fieldName: string): string {
    const control = this.form.get(fieldName);
    const serverErrors = this.registrationErrors[fieldName];

    if (serverErrors && Array.isArray(serverErrors)) {
      return serverErrors[0];
    }

    if (control?.invalid && control?.touched) {
      if (control?.errors?.['required']) return `${this.fieldLabel(fieldName)} is required.`;
      if (control?.errors?.['email']) return 'Enter a valid email address.';
      if (control?.errors?.['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} characters.`;
      if (control?.errors?.['maxlength']) return `Maximum ${control.errors['maxlength'].requiredLength} characters.`;
    }

    return '';
  }

  // Friendly field labels
  fieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      'first_name': 'First name',
      'last_name': 'Last name',
      'email': 'Email',
      'phone': 'Phone',
      'password': 'Password',
      'password2': 'Confirm password',
    };
    return labels[fieldName] || fieldName;
  }

  get passwordMismatch() {
    return this.form.hasError('mismatch') && this.form.get('password2')?.touched;
  }

  hasError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return (control?.invalid && control?.touched) || !!this.registrationErrors[fieldName];
  }
}
