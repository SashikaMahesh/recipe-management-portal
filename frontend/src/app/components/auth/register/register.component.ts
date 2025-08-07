import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isLoading = false;
  hidePassword = true;
  hideConfirmPassword = true;

  // Password strength indicators
  hasLengthRequirement = false;
  hasUppercaseRequirement = false;
  hasNumberRequirement = false;
  hasSpecialCharRequirement = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        username: ['', [Validators.required, Validators.minLength(3)]],
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(
              /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/
            ),
          ],
        ],
        confirmPassword: ['', [Validators.required]],
        acceptTerms: [false, [Validators.requiredTrue]],
        profile: this.fb.group({
          firstName: ['', [Validators.required]],
          lastName: ['', [Validators.required]],
          bio: [''],
        }),
      },
      { validators: this.passwordMatchValidator }
    );

    // Subscribe to password changes to update strength indicators
    this.registerForm.get('password')?.valueChanges.subscribe((password) => {
      this.updatePasswordStrength(password);
    });
  }

  updatePasswordStrength(password: string): void {
    this.hasLengthRequirement = password.length >= 8;
    this.hasUppercaseRequirement = /[A-Z]/.test(password);
    this.hasNumberRequirement = /\d/.test(password);
    this.hasSpecialCharRequirement = /[@$!%*?&]/.test(password);
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (
      password &&
      confirmPassword &&
      password.value !== confirmPassword.value
    ) {
      confirmPassword.setErrors({ mismatch: true });
    } else if (confirmPassword?.hasError('mismatch')) {
      confirmPassword.setErrors(null);
    }

    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;

      const formData = { ...this.registerForm.value };
      delete formData.confirmPassword;
      delete formData.acceptTerms;

      this.authService.register(formData).subscribe({
        next: () => {
          this.snackBar.open(
            'Registration successful! Welcome to our recipe community.',
            'Close',
            {
              duration: 5000,
              panelClass: ['success-snackbar'],
            }
          );
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.snackBar.open(
            error.error.message || 'Registration failed. Please try again.',
            'Close',
            {
              duration: 5000,
              panelClass: ['error-snackbar'],
            }
          );
          this.isLoading = false;
        },
      });
    } else {
      // Mark all fields as touched to trigger validation messages
      this.markFormGroupTouched(this.registerForm);
    }
  }
  markFormGroupTouched(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);

    if (!control) return '';

    if (control.hasError('required')) {
      return `${this.getFieldName(field)} is required`;
    }

    if (control.hasError('email')) {
      return 'Please enter a valid email address';
    }

    if (control.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `${this.getFieldName(
        field
      )} must be at least ${minLength} characters`;
    }

    if (control.hasError('pattern')) {
      return 'Password must contain at least 8 characters, one uppercase letter, one number, and one special character';
    }

    if (control.hasError('mismatch')) {
      return 'Passwords do not match';
    }
    return '';
  }

  getProfileErrorMessage(field: string): string {
    const control = this.registerForm.get(`profile.${field}`);

    if (!control) return '';

    if (control.hasError('required')) {
      return `${this.getFieldName(field)} is required`;
    }

    return '';
  }

  getFieldName(field: string): string {
    switch (field) {
      case 'username':
        return 'Username';
      case 'email':
        return 'Email';
      case 'password':
        return 'Password';
      case 'confirmPassword':
        return 'Confirm Password';
      case 'firstName':
        return 'First Name';
      case 'lastName':
        return 'Last Name';
      default:
        return field.charAt(0).toUpperCase() + field.slice(1);
    }
  }
}
