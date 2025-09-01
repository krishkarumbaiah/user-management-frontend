import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private apiUrl = 'http://localhost:5280/api/upload';

  constructor(private http: HttpClient) {}

  uploadProfileImage(file: File): Observable<{success: boolean, imageUrl: string, message: string}> {
    const formData = new FormData();
    formData.append('profileImage', file);
    
    return this.http.post<{success: boolean, imageUrl: string, message: string}>(
      `${this.apiUrl}/profile-image`, 
      formData
    );
  }

  // Convert file to base64 for preview
  convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  }

  // Validate image file
  validateImageFile(file: File): {valid: boolean, error?: string} {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!allowedTypes.includes(file.type)) {
      return {valid: false, error: 'Please select a valid image file (JPEG, PNG, or GIF)'};
    }

    if (file.size > maxSize) {
      return {valid: false, error: 'Image size must be less than 5MB'};
    }

    return {valid: true};
  }
}