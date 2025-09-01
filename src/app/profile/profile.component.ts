import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { AuthService } from '../services/auth.service';
import { FileUploadService } from '../services/file-upload.service';
import { User } from '../models/auth.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule
  ],
  template: `
    <div class="profile-container">
      <mat-card class="profile-card">
        <mat-card-header>
          <mat-card-title>My Profile</mat-card-title>
          <mat-card-subtitle>Update your profile information</mat-card-subtitle>
        </mat-card-header>
        
        <mat-card-content>
          <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
            <!-- Profile Image Section -->
            <div class="profile-image-section">
              <label class="profile-image-label">Profile Picture</label>
              <div class="image-upload-container">
                @if (imagePreview || currentUser?.profileImage) {
                  <div class="image-preview">
                    <img [src]="imagePreview || currentUser?.profileImage" alt="Profile" class="preview-image">
                    <button mat-icon-button class="remove-image" (click)="removeImage()" type="button">
                      <mat-icon>close</mat-icon>
                    </button>
                  </div>
                } @else {
                  <div class="upload-placeholder" (click)="fileInput.click()">
                    <mat-icon>person</mat-icon>
                    <p>Click to upload profile picture</p>
                  </div>
                }
                <input #fileInput type="file" accept="image/*" (change)="onImageSelected($event)" 
                       style="display: none;">
                <div class="upload-actions">
                  <button mat-stroked-button type="button" (click)="fileInput.click()">
                    <mat-icon>upload</mat-icon>
                    {{ imagePreview || currentUser?.profileImage ? 'Change Picture' : 'Upload Picture' }}
                  </button>
                </div>
                @if (imageError) {
                  <div class="image-error">
                    {{ imageError }}
                  </div>
                }
              </div>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Username</mat-label>
              <input matInput formControlName="username" placeholder="Enter username">
              @if (profileForm.get('username')?.hasError('required')) {
                <mat-error>Username is required</mat-error>
              }
              @if (profileForm.get('username')?.hasError('minlength')) {
                <mat-error>Username must be at least 3 characters</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" placeholder="Enter email">
              @if (profileForm.get('email')?.hasError('required')) {
                <mat-error>Email is required</mat-error>
              }
              @if (profileForm.get('email')?.hasError('email')) {
                <mat-error>Please enter a valid email</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Role</mat-label>
              <input matInput [value]="currentUser?.role" readonly>
            </mat-form-field>

            @if (errorMessage) {
              <div class="error-message">
                {{ errorMessage }}
              </div>
            }

            @if (successMessage) {
              <div class="success-message">
                {{ successMessage }}
              </div>
            }

            <div class="form-actions">
              <button mat-raised-button color="primary" type="submit" 
                      [disabled]="profileForm.invalid || loading">
                {{ loading ? 'Updating...' : 'Update Profile' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-container {
      display: flex;
      justify-content: center;
      padding: 20px;
    }
    
    .profile-card {
      width: 100%;
      max-width: 500px;
    }
    
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .profile-image-section {
      margin-bottom: 24px;
      padding: 16px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background-color: #fafafa;
    }
    
    .profile-image-label {
      display: block;
      margin-bottom: 12px;
      font-weight: 500;
      color: rgba(0, 0, 0, 0.6);
      font-size: 14px;
    }
    
    .image-upload-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    
    .image-preview {
      position: relative;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid #e0e0e0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .preview-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .remove-image {
      position: absolute;
      top: -8px;
      right: -8px;
      background: #f44336 !important;
      color: white !important;
      width: 28px !important;
      height: 28px !important;
      min-width: 28px !important;
    }
    
    .upload-placeholder {
      width: 150px;
      height: 150px;
      border: 2px dashed #ccc;
      border-radius: 50%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: #999;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    
    .upload-placeholder:hover {
      border-color: #2196f3;
      color: #2196f3;
      background-color: rgba(33, 150, 243, 0.05);
    }
    
    .upload-placeholder mat-icon {
      font-size: 60px;
      width: 60px;
      height: 60px;
      margin-bottom: 8px;
    }
    
    .upload-placeholder p {
      margin: 0;
      font-size: 12px;
      text-align: center;
      line-height: 1.2;
    }
    
    .upload-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    
    .image-error {
      color: #f44336;
      font-size: 12px;
      text-align: center;
      margin-top: 8px;
      padding: 8px;
      background-color: #ffebee;
      border-radius: 4px;
      border: 1px solid #ffcdd2;
    }
    
    .error-message {
      color: #f44336;
      margin-bottom: 16px;
      text-align: center;
    }
    
    .success-message {
      color: #4caf50;
      margin-bottom: 16px;
      text-align: center;
    }
    
    .form-actions {
      display: flex;
      justify-content: center;
      margin-top: 20px;
    }
  `]
})
export class ProfileComponent implements OnInit {
  profileForm: FormGroup;
  currentUser: User | null = null;
  loading = false;
  errorMessage = '';
  successMessage = '';
  imagePreview: string | null = null;
  selectedFile: File | null = null;
  imageError = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private fileUploadService: FileUploadService
  ) {
    this.profileForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.profileForm.patchValue({
        username: this.currentUser.username,
        email: this.currentUser.email
      });
    }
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
    if (this.profileForm.valid) {
      this.loading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      // If there's a new image, upload it first
      if (this.selectedFile) {
        this.fileUploadService.uploadProfileImage(this.selectedFile).subscribe({
          next: (uploadResponse) => {
            if (uploadResponse.success) {
              // Update profile with new image URL
              const formData = { ...this.profileForm.value, profileImage: uploadResponse.imageUrl };
              this.updateProfile(formData);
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
        // Update profile without changing image
        this.updateProfile(this.profileForm.value);
      }
    }
  }

  private updateProfile(userData: any): void {
    // Here you would call a user service to update the profile
    // For now, we'll just simulate success
    setTimeout(() => {
      this.loading = false;
      this.successMessage = 'Profile updated successfully!';
      
      // Update current user data
      if (this.currentUser) {
        this.currentUser.username = userData.username;
        this.currentUser.email = userData.email;
        if (userData.profileImage) {
          this.currentUser.profileImage = userData.profileImage;
        }
        localStorage.setItem('user', JSON.stringify(this.currentUser));
      }
      
      // Clear the selected file and preview after successful update
      this.selectedFile = null;
      this.imagePreview = null;
    }, 1000);
  }
}