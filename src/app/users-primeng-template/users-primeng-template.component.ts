import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { FileUploadModule } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { UserService } from '../services/user.service';
import { AuthService } from '../services/auth.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-users-primeng-template',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TableModule,
    DialogModule,
    ToastModule,
    FileUploadModule
  ],
  providers: [MessageService],
  template: `
    <div class="dashboard-wrapper">
      <div class="page-header">
        <div class="title-block">
          <h2 class="page-title">Employee Management</h2>
          <div class="accent-line"></div>
          <p class="page-sub">Clean, modern view — manage users efficiently.</p>
        </div>
        <div class="header-actions">
          <p-button *ngIf="canEdit"
            label="Add Employee"
            icon="pi pi-plus"
            (onClick)="openAddForm()"
            class="p-button-rounded btn-cta">
          </p-button>

          <div class="export-group">
            <p-button label="CSV" icon="pi pi-file" (onClick)="exportToCSV()" class="p-button-rounded btn-export"></p-button>
            <p-button label="Excel" icon="pi pi-file-excel" (onClick)="exportToExcel()" class="p-button-rounded btn-export"></p-button>
            <p-button label="PDF" icon="pi pi-file-pdf" (onClick)="exportToPDF()" class="p-button-rounded btn-export"></p-button>
          </div>
        </div>
      </div>

      <p-card>
        <div class="card-inner">

          <!-- Dialog: Add/Edit -->
          <p-dialog
            header="{{ isEditing ? 'Edit Employee' : 'Add Employee' }}"
            [(visible)]="showForm"
            [modal]="true"
            [style]="{width: '720px', maxWidth: '95vw'}"
            [closable]="true"
            [resizable]="false">
            
            <form #employeeForm="ngForm" (ngSubmit)="onSubmit(employeeForm)" class="dialog-form">
              <div class="form-grid">
                <div class="form-field">
                  <label for="username">Username *</label>
                  <input pInputText id="username" [(ngModel)]="employee.username" name="username" #username="ngModel" required minlength="3" placeholder="Enter username" />
                  <small class="p-error" *ngIf="username.hasError('required') && username.touched">Username is required</small>
                  <small class="p-error" *ngIf="username.hasError('minlength') && username.touched">At least 3 characters</small>
                </div>

                <div class="form-field">
                  <label for="email">Email *</label>
                  <input pInputText id="email" [(ngModel)]="employee.email" name="email" #email="ngModel" required email placeholder="Enter email" />
                  <small class="p-error" *ngIf="email.hasError('required') && email.touched">Email is required</small>
                  <small class="p-error" *ngIf="email.hasError('email') && email.touched">Invalid email</small>
                </div>

                <div class="form-field">
                  <label for="role">Role</label>
                  <select id="role" [(ngModel)]="employee.role" name="role" class="p-inputtext p-component">
                    <option value="User">User</option>
                    <option value="HR">HR</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div class="form-field">
                  <label for="status">Status</label>
                  <select id="status" [(ngModel)]="employee.isActive" name="isActive" class="p-inputtext p-component">
                    <option [value]="true">Active</option>
                    <option [value]="false">Inactive</option>
                  </select>
                </div>

                <div class="form-field file-upload-field">
                  <label>Profile Image</label>
                  <div class="upload-row">
                    <p-fileUpload mode="basic" chooseLabel="Choose" accept="image/*" maxFileSize="1000000" (onSelect)="onFileSelected($event)"></p-fileUpload>
                    <p-button *ngIf="selectedFile" label="Upload" icon="pi pi-upload" (onClick)="uploadFile()" class="btn-upload"></p-button>
                  </div>
                  <div *ngIf="employee.profileImage" class="selected-name">Selected: {{ employee.profileImage }}</div>
                </div>
              </div>

              <div class="form-actions">
                <p-button type="submit" [label]="isEditing ? 'Update' : 'Create'" icon="pi pi-check" [disabled]="employeeForm.invalid" class="btn-cta"></p-button>
                <p-button type="button" label="Cancel" icon="pi pi-times" severity="secondary" (onClick)="closeForm()" class="btn-cancel"></p-button>
              </div>
            </form>
          </p-dialog>

          <!-- Table -->
          <p-table [value]="users" [paginator]="true" [rows]="10" [showCurrentPageReport]="true" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr>
                <th style="width:6%">ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th style="width:12%">Actions</th>
              </tr>
            </ng-template>

            <ng-template pTemplate="body" let-user>
              <tr>
                <td>{{ user.id }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <span class="role-badge" [ngClass]="user.role?.toLowerCase()">{{ user.role }}</span>
                </td>
                <td>
                  <span class="status-badge" [ngClass]="user.isActive ? 'active' : 'inactive'">
                    {{ user.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                    <td>
                      <div class="action-cell">
                        <ng-container *ngIf="canEdit || canDelete; else viewOnly">
                          <p-button *ngIf="canEdit" icon="pi pi-pencil" (onClick)="openEditForm(user)" class="icon-btn edit"></p-button>
                          <p-button *ngIf="canDelete" icon="pi pi-trash" (onClick)="deleteUser(user.id)" class="icon-btn delete"></p-button>
                        </ng-container>
                        <ng-template #viewOnly>
                          <span class="view-only-text">View Only</span>
                        </ng-template>
                      </div>
                    </td>
              </tr>
            </ng-template>

            <ng-template pTemplate="emptymessage">
              <tr>
                <td colspan="6" class="empty-state">
                  <i class="pi pi-users big-icon"></i>
                  <div>No employees found</div>
                </td>
              </tr>
            </ng-template>
          </p-table>

          <p-toast></p-toast>
        </div>
      </p-card>
    </div>
  `,
  styles: [`
    :host { display:block; font-family: "Inter", "Segoe UI", Roboto, sans-serif; color: #263238; }

    /* Layout */
    .dashboard-wrapper {
      min-height: 100vh;
      padding: 28px;
      background: linear-gradient(180deg, #f7fafc 0%, #eef3f8 100%);
    }

.page-header {
  background: linear-gradient(135deg, #4facfe, #00f2fe);
  padding: 40px 20px;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
  color: white;
  text-align: center;
  margin-bottom: 30px;
}

    .title-block {
      display: flex;
      flex-direction: column;
    }
    .page-title {
  font-size: 2.2rem;
  font-weight: 700;
  margin: 0;
  letter-spacing: 1px;
}

.accent-line {
  width: 80px;
  height: 4px;
  background: #ffffff;
  margin: 15px auto;
  border-radius: 2px;
}

.page-sub {
  font-size: 1.1rem;
  margin-top: 10px;
  opacity: 0.9;
}

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .export-group {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    /* Card inner spacing */
    .card-inner { padding: 6px; }

    /* Buttons - primary CTA */
    :host ::ng-deep .btn-cta.p-button {
      background: linear-gradient(90deg, #2563eb, #6d28d9);
      color: #fff !important;
      border: none !important;
      box-shadow: 0 8px 20px rgba(37,99,235,0.18);
      padding: 10px 18px;
      border-radius: 999px;
      font-weight: 600;
      transition: transform .18s ease, box-shadow .18s ease;
    }
    :host ::ng-deep .btn-cta.p-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 28px rgba(37,99,235,0.22);
    }

    :host ::ng-deep .btn-export.p-button {
      background: #ffffff;
      color: #374151;
      border: 1px solid #e6edf8;
      box-shadow: 0 6px 16px rgba(14,30,37,0.06);
      border-radius: 999px;
      padding: 8px 12px;
    }

    :host ::ng-deep .btn-upload.p-button {
      margin-left: 8px;
      border-radius: 12px;
      padding: 8px 12px;
      background: linear-gradient(90deg, #06b6d4, #3b82f6);
      color: #fff;
      border: none;
    }

    :host ::ng-deep .btn-cancel.p-button {
      border-radius: 12px;
      background: #f3f4f6;
      color: #374151;
    }

    /* Dialog form */
    .dialog-form { padding: 6px 4px; }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      align-items: start;
    }
    .form-field label {
      display:block;
      margin-bottom:6px;
      font-weight:600;
      color:#374151;
      font-size:13px;
    }
    :host ::ng-deep .p-inputtext {
      height: 40px;
      padding: 8px 12px;
      border-radius: 10px;
      border: 1px solid #e6eef6;
      background: #fff;
      transition: box-shadow .15s, border-color .15s;
    }
    :host ::ng-deep .p-inputtext:focus {
      box-shadow: 0 6px 16px rgba(37,99,235,0.08);
      border-color: #2563eb;
      outline: none;
    }

    .file-upload-field {
      grid-column: 1 / -1;
      padding: 12px;
      background: #ffffff;
      border-radius: 10px;
      border: 1px dashed #dbeafe;
      display:flex;
      flex-direction:column;
      gap:8px;
    }
    .upload-row { display:flex; gap:10px; align-items:center; }

    .selected-name { font-size: 13px; color: #4b5563; margin-top:6px; }

    .form-actions {
      margin-top: 18px;
      display:flex;
      gap:12px;
      justify-content: center;
    }

    /* Table visuals */
    :host ::ng-deep .p-datatable {
      background: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
    }
    :host ::ng-deep .p-datatable-thead > tr > th {
      background: linear-gradient(90deg,#f1f5f9,#eef2ff);
      color: #111827;
      font-weight:700;
      font-size:12px;
      text-transform:uppercase;
      padding: 12px 14px;
      border-bottom: none;
    }
    :host ::ng-deep .p-datatable-tbody > tr > td {
      padding: 12px 14px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }
    :host ::ng-deep .p-datatable-tbody > tr:nth-child(odd) {
      background: #ffffff;
    }
    :host ::ng-deep .p-datatable-tbody > tr:hover {
      background: #f8fcff;
      transform: translateY(0);
    }

    /* Action cell */
    .action-cell { display:flex; gap:8px; justify-content:flex-end; }
    :host ::ng-deep .icon-btn.p-button {
      width:36px;
      height:36px;
      border-radius:8px;
      padding:0;
      display:flex;
      align-items:center;
      justify-content:center;
    }
    :host ::ng-deep .icon-btn.edit {
      background: linear-gradient(90deg,#34d399,#06b6d4);
      color:#fff;
      border:none;
    }
    :host ::ng-deep .icon-btn.delete {
      background: linear-gradient(90deg,#fb7185,#ef4444);
      color:#fff;
      border:none;
    }

    /* Badges */
    .role-badge, .status-badge {
      display:inline-block;
      padding:6px 10px;
      border-radius:999px;
      font-weight:700;
      font-size:12px;
      line-height:1;
      color:#fff;
    }
    .role-badge.hr { background: #2563eb; }
    .role-badge.admin { background: #6d28d9; }
    .role-badge.user { background: #f97316; }

    .status-badge.active { background: #10b981; }
    .status-badge.inactive { background: #ef4444; }

    /* Empty state */
    .empty-state { text-align:center; padding:30px; color:#6b7280; }
    .big-icon { font-size:2.4rem; color:#9ca3af; display:block; margin-bottom:8px; }

    /* Responsive */
    @media (max-width: 880px) {
      .form-grid { grid-template-columns: 1fr; }
      .header-actions { flex-direction: column; align-items:flex-end; gap:10px; }
    }
  `]
})
export class UsersPrimengTemplateComponent implements OnInit {
  users: any[] = [];
  employee = {
    username: '',
    email: '',
    role: 'User',
    isActive: true,
    profileImage: ''
  };
  isEditing = false;
  editingId: number | null = null;
  showForm = false;
  selectedFile: File | null = null;

  roleOptions = [
    { label: 'User', value: 'User' },
    { label: 'HR', value: 'HR' },
    { label: 'Admin', value: 'Admin' }
  ];

  statusOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false }
  ];

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getUsers().subscribe({
      next: (res: any) => {
        // Handle different API response structures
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
        this.users = []; // Clear users on error
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load users. Please check if the API server is running.'
        });
      }
    });
  }

  get isHR(): boolean {
    return this.authService.isHR();
  }

  get canEdit(): boolean {
    return this.isHR;
  }

get canDelete(): boolean {
  return this.authService.isHR() || this.authService.isAdmin(); // HR or Admin
}


  

  openAddForm() {
    this.isEditing = false;
    this.editingId = null;
    this.employee = {
      username: '',
      email: '',
      role: 'User',
      isActive: true,
      profileImage: ''
    };
    this.showForm = true;
  }

  openEditForm(user: any) {
    this.isEditing = true;
    this.editingId = user.id;
    this.employee = { ...user };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.employee = {
      username: '',
      email: '',
      role: 'User',
      isActive: true,
      profileImage: ''
    };
    this.selectedFile = null;
  }

  onFileSelected(event: any) {
    const file = event.files[0];
    if (file) {
      this.selectedFile = file;
      this.employee.profileImage = file.name;
    }
  }

  uploadFile() {
    if (this.selectedFile) {
      this.messageService.add({
        severity: 'success',
        summary: 'Success',
        detail: `File "${this.selectedFile.name}" uploaded successfully!`
      });
    }
  }

  onSubmit(form: any) {
    if (form.valid) {
      if (this.isEditing && this.editingId) {
        this.userService.updateUser(this.editingId, this.employee).subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Employee updated successfully'
            });
          },
          error: (err) => console.error('Error updating user', err)
        });
      } else {
        this.userService.createUser(this.employee).subscribe({
          next: () => {
            this.loadUsers();
            this.closeForm();
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Employee created successfully'
            });
          },
          error: (err) => console.error('Error creating user', err)
        });
      }
    }
  }

  deleteUser(id: number) {
    if (confirm('Are you sure you want to delete this employee?')) {
      this.userService.deleteUser(id).subscribe({
        next: () => {
          this.loadUsers();
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Employee deleted successfully'
          });
        },
        error: (err) => console.error('Error deleting user', err)
      });
    }
  }

  exportToCSV() {
    const csvData = this.convertToCSV(this.users);
    this.downloadFile(csvData, 'employees-primeng-template.csv', 'text/csv');
  }

  exportToExcel() {
    const excelData = this.convertToExcel(this.users);
    this.downloadFile(excelData, 'employees-primeng-template.csv', 'text/csv');
  }

    //  Export proper PDF
  exportToPDF() {
    const doc = new jsPDF()
    // Title
    doc.setFontSize(18);
    doc.text('Employee Report - PrimeNG Template-driven', 14, 20);

    // Table
    autoTable(doc, {
      startY: 30,
      head: [['ID', 'Username', 'Email', 'Role', 'Status']],
      body: this.users.map(user => [
        user.id,
        user.username,
        user.email,
        user.role,
        user.isActive ? 'Active' : 'Inactive'
      ])
    });

    doc.save('employees-primeng-template-report.pdf');
  }


  private convertToCSV(data: any[]): string {
    const headers = ['ID', 'Username', 'Email', 'Role', 'Active'];
    return [headers.join(','), ...data.map(user => [
      user.id, `"${user.username}"`, `"${user.email}"`, `"${user.role}"`, user.isActive ? 'Active' : 'Inactive'
    ].join(','))].join('\n');
  }

  private convertToExcel(data: any[]): string {
    return this.convertToCSV(data);
  }

  private convertToPDF(data: any[]): string {
    return `<!DOCTYPE html>
<html>
<head>
    <title>Employee Report - PrimeNG Template-driven</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; text-align: center; }
        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f2f2f2; }
        .active { color: green; font-weight: bold; }
        .inactive { color: red; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Employee Report - PrimeNG Template-driven Forms</h1>
    <table>
        <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
        <tbody>
            ${data.map(user => `<tr><td>${user.id}</td><td>${user.username}</td><td>${user.email}</td><td>${user.role}</td><td class="${user.isActive ? 'active' : 'inactive'}">${user.isActive ? 'Active' : 'Inactive'}</td></tr>`).join('')}
        </tbody>
    </table>
</body>
</html>`;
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
