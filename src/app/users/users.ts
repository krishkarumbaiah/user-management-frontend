import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatOptionModule } from '@angular/material/core';
import { UserService } from '../services/user.service';
import { AuthService } from '../services/auth.service';
import { FileUploadService } from '../services/file-upload.service';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';


import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTableModule,
    MatDialogModule,
    MatTooltipModule
  ],
  templateUrl: './users.html',
  styleUrls: ['./users.css']
})
export class UsersComponent implements OnInit {
  users: any[] = [];
  employeeForm: FormGroup;
  userForm!: FormGroup;  
  isEditing = false;
  editingId: number | null = null;
  showForm = false;
  selectedFile: File | null = null;
  imagePreview: string | null = null;
  imageError = '';
  uploadingImage = false;

  displayedColumns: string[] = ['profileImage', 'id', 'username', 'email', 'role', 'isActive', 'actions'];

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private fileUploadService: FileUploadService
  ) {
    this.employeeForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['User', Validators.required],
      isActive: [true],
      profileImage: ['']
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.users = res.data;
        } else if (Array.isArray(res)) {
          this.users = res;
        } else {
          this.users = [];
          console.warn('Unexpected API response structure:', res);
        }
      },
      error: (err) => {
        console.error('Error fetching users', err);
        this.users = [];
      }
    });
  }

  // Role-based access
  get isHR(): boolean {
    return this.authService.isHR();
  }
  get canEdit(): boolean {
    return this.isHR;
  }
  get canDelete(): boolean {
    return this.isHR;
  }

  // CRUD
  openAddForm() {
    this.isEditing = false;
    this.editingId = null;
    this.employeeForm.reset({
      username: '',
      email: '',
      role: 'User',
      isActive: true
    });
    this.showForm = true;
  }

  openEditForm(user: any) {
    this.isEditing = true;
    this.editingId = user.id;
    this.employeeForm.patchValue(user);
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.employeeForm.reset();
    this.selectedFile = null;
    this.imagePreview = null;
    this.imageError = '';
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const validation = this.fileUploadService.validateImageFile(file);
      if (!validation.valid) {
        this.imageError = validation.error || '';
        return;
      }

      this.imageError = '';
      this.selectedFile = file;

      this.fileUploadService.convertToBase64(file).then(base64 => {
        this.imagePreview = base64;
        this.employeeForm.patchValue({
          profileImage: file.name
        });
      }).catch(error => {
        console.error('Error converting image:', error);
        this.imageError = 'Error processing image';
      });
    }
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.imageError = '';
    this.employeeForm.patchValue({
      profileImage: ''
    });
  }

  uploadFile() {
    if (this.selectedFile) {
      this.uploadingImage = true;
      this.fileUploadService.uploadProfileImage(this.selectedFile).subscribe({
        next: (response) => {
          this.uploadingImage = false;
          if (response.success) {
            this.employeeForm.patchValue({
              profileImage: response.imageUrl
            });
            alert(`Image uploaded successfully!`);
          } else {
            this.imageError = response.message || 'Upload failed';
          }
        },
        error: (error) => {
          this.uploadingImage = false;
          this.imageError = 'Failed to upload image. Please try again.';
          console.error('Upload error:', error);
        }
      });
    }
  }

  onSubmit() {
    if (this.employeeForm.valid) {
      const formData = this.employeeForm.value;

      if (this.isEditing && this.editingId) {
        this.userService.updateUser(this.editingId, formData).subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
          },
          error: (err) => console.error('Error updating user', err)
        });
      } else {
        this.userService.createUser(formData).subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
          },
          error: (err) => console.error('Error creating user', err)
        });
      }
    }
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this user?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
        },
        error: (err) => console.error('Error deleting user', err)
      });
    }
  }

  drop(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.users, event.previousIndex, event.currentIndex);
    this.users = this.users.map((user, index) => ({
      ...user,
      sortOrder: index
    })); // refresh UI

    // Save updated order to backend
    this.userService.updateUserOrder(this.users).subscribe(() => {
      console.log("Order saved!");
    });
  }

  // ---------------- Export ----------------
  exportToCSV() {
    const csvData = this.convertToCSV(this.users);
    this.downloadFile(csvData, 'users.csv', 'text/csv');
  }

  exportToExcel() {
    const excelData = this.convertToExcel(this.users);
    this.downloadFile(excelData, 'users.csv', 'text/csv');
  }

  exportToPDF() {
    const doc = new jsPDF();

    // Title
    doc.text('Users Report', 14, 10);

    // Table
    autoTable(doc, {
      head: [['ID', 'Username', 'Email', 'Role', 'Status']],
      body: this.users.map(user => [
        user.id,
        user.username,
        user.email,
        user.role,
        user.isActive ? 'Active' : 'Inactive'
      ]),
    });

    doc.save('users-report.pdf');
  }

  // ---------------- Helpers ----------------
  private convertToCSV(data: any[]): string {
    const headers = ['ID', 'Username', 'Email', 'Role', 'Active'];
    const csvContent = [
      headers.join(','),
      ...data.map(user => [
        user.id,
        `"${user.username}"`,
        `"${user.email}"`,
        `"${user.role}"`,
        user.isActive ? 'Active' : 'Inactive'
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  private convertToExcel(data: any[]): string {
    const headers = ['ID', 'Username', 'Email', 'Role', 'Active', 'Created Date'];
    const csvContent = [
      headers.join(','),
      ...data.map(user => [
        user.id,
        `"${user.username}"`,
        `"${user.email}"`,
        `"${user.role}"`,
        user.isActive ? 'Active' : 'Inactive',
        user.createdDate ? `"${new Date(user.createdDate).toLocaleDateString()}"` : 'N/A'
      ].join(','))
    ].join('\n');

    return csvContent;
  }

  private downloadFile(content: string, fileName: string, contentType: string) {
    const blob = new Blob([content], { type: contentType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
