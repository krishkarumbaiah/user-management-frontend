import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { AuthService } from '../../services/auth.service';
import { FileUploadService } from '../../services/file-upload.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule
  ],
  template: `
    <div class="register-wrapper">
      <mat-card class="register-card">
        <mat-card-header>
          <mat-card-title>✨ Create Account</mat-card-title>
          <mat-card-subtitle>Fill in your details below</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">

            <!-- Username -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" placeholder="Enter username">
              <mat-error *ngIf="registerForm.get('username')?.hasError('required')">
                Username is required
              </mat-error>
              <mat-error *ngIf="registerForm.get('username')?.hasError('minlength')">
                Username must be at least 3 characters
              </mat-error>
            </mat-form-field>

            <!-- Email -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" placeholder="Enter email">
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
                Email is required
              </mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
                Please enter a valid email
              </mat-error>
            </mat-form-field>

            <!-- Password -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Password</mat-label>
              <input matInput [type]="hidePassword ? 'password' : 'text'" 
                     formControlName="password" placeholder="Enter password">
              <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
                <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('password')?.hasError('required')">
                Password is required
              </mat-error>
              <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">
                Password must be at least 6 characters
              </mat-error>
            </mat-form-field>

            <!-- Confirm Password -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Confirm Password</mat-label>
              <input matInput [type]="hideConfirmPassword ? 'password' : 'text'" 
                     formControlName="confirmPassword" placeholder="Confirm password">
              <button mat-icon-button matSuffix (click)="hideConfirmPassword = !hideConfirmPassword" type="button">
                <mat-icon>{{hideConfirmPassword ? 'visibility_off' : 'visibility'}}</mat-icon>
              </button>
              <mat-error *ngIf="registerForm.get('confirmPassword')?.hasError('required')">
                Please confirm your password
              </mat-error>
              <mat-error *ngIf="registerForm.hasError('passwordMismatch')">
                Passwords do not match
              </mat-error>
            </mat-form-field>

            <!-- Role -->
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Role</mat-label>
              <mat-select formControlName="role">
                <mat-option value="User">User</mat-option>
                <mat-option value="HR">HR</mat-option>
              </mat-select>
              <mat-error *ngIf="registerForm.get('role')?.hasError('required')">
                Please select your role
              </mat-error>
            </mat-form-field>

            <!-- Profile Image -->
            <div class="profile-section">
              <label class="profile-label">Profile Picture (Optional)</label>
              <div class="profile-upload">
                <div class="preview-box" *ngIf="imagePreview">
                  <img [src]="imagePreview" alt="Profile preview" class="preview-image">
                  <button mat-icon-button class="remove-btn" (click)="removeImage()" type="button">
                    <mat-icon>close</mat-icon>
                  </button>
                </div>
                <div class="placeholder" *ngIf="!imagePreview">
                  <mat-icon>person</mat-icon>
                  <p>Upload profile picture</p>
                </div>
                <input #fileInput type="file" accept="image/*" (change)="onImageSelected($event)" hidden>
                <button mat-stroked-button type="button" (click)="fileInput.click()">
                  <mat-icon>upload</mat-icon>
                  {{ imagePreview ? 'Change Picture' : 'Upload Picture' }}
                </button>
              </div>
              <div *ngIf="imageError" class="error-message">{{ imageError }}</div>
            </div>

            <!-- Error / Success -->
            <div *ngIf="errorMessage" class="error-message">{{ errorMessage }}</div>
            <div *ngIf="successMessage" class="success-message">{{ successMessage }}</div>

            <!-- Submit -->
            <button mat-raised-button color="primary" type="submit" 
                    [disabled]="registerForm.invalid || loading" class="submit-btn">
              {{ loading ? 'Registering...' : 'Register' }}
            </button>
          </form>
        </mat-card-content>

        <mat-card-actions>
          <p>Already registered? <a routerLink="/login">Login here</a></p>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .register-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 90vh;
      background: linear-gradient(135deg, #ece9e6, #ffffff);
      padding: 20px;
    }

    .register-card {
      width: 100%;
      max-width: 420px;
      border-radius: 16px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.08);
      padding: 10px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .profile-section {
      margin: 20px 0;
      text-align: center;
    }

    .profile-label {
      font-weight: 500;
      color: #666;
      margin-bottom: 8px;
      display: block;
    }

    .profile-upload {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .preview-box {
      position: relative;
      width: 110px;
      height: 110px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid #ccc;
    }

    .preview-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .remove-btn {
      position: absolute;
      top: -6px;
      right: -6px;
      background: #f44336;
      color: #fff;
    }

    .placeholder {
      width: 110px;
      height: 110px;
      border: 2px dashed #aaa;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #888;
    }

    .placeholder mat-icon {
      font-size: 42px;
    }

    .error-message {
      color: #e53935;
      margin-top: 10px;
      text-align: center;
      font-size: 14px;
    }

    .success-message {
      color: #43a047;
      margin-top: 10px;
      text-align: center;
      font-size: 14px;
    }

    .submit-btn {
      width: 100%;
      margin-top: 12px;
      padding: 12px 0;
      border-radius: 8px;
      font-weight: bold;
    }

    mat-card-actions {
      text-align: center;
      margin-top: 10px;
    }
  `]
})

export class RegisterComponent {
  registerForm: FormGroup;
  hidePassword = true;
  hideConfirmPassword = true;
  loading = false;
  errorMessage = '';
  successMessage = '';
  imagePreview: string | null = null;
  selectedFile: File | null = null;
  imageError = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private fileUploadService: FileUploadService
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      role: ['User', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const validation = this.fileUploadService.validateImageFile(file);
      if (!validation.valid) {
        this.imageError = validation.error || '';
        return;
      }

      this.imageError = '';
      this.selectedFile = file;

      // Create preview
      this.fileUploadService.convertToBase64(file).then(base64 => {
        this.imagePreview = base64;
      }).catch(error => {
        console.error('Error converting image:', error);
        this.imageError = 'Error processing image';
      });
    }
  }

  removeImage(): void {
    this.imagePreview = null;
    this.selectedFile = null;
    this.imageError = '';
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';

      // If there's an image, upload it first
      if (this.selectedFile) {
        this.fileUploadService.uploadProfileImage(this.selectedFile).subscribe({
          next: (uploadResponse) => {
            if (uploadResponse.success) {
              // Add image URL to form data
              const formData = { ...this.registerForm.value, profileImage: uploadResponse.imageUrl };
              this.registerUser(formData);
            } else {
              this.loading = false;
              this.errorMessage = uploadResponse.message || 'Failed to upload image';
            }
          },
          error: (error) => {
            this.loading = false;
            this.errorMessage = 'Failed to upload image. Please try again.';
            console.error('Image upload error:', error);
          }
        });
      } else {
        // Register without image
        this.registerUser(this.registerForm.value);
      }
    }
  }

  private registerUser(userData: any): void {
    this.authService.register(userData).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success) {
          this.successMessage = 'Registration successful! You can now login.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.errorMessage = response.message;
        }
      },
      error: (error) => {
        this.loading = false;
        if (error.status === 409) {
          this.errorMessage = 'Username or email already exists. Please choose different ones.';
        } else {
          this.errorMessage = 'Registration failed. Please try again.';
        }
        console.error('Registration error:', error);
      }
    });
  }
}