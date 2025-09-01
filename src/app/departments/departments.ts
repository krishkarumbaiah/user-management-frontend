import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DepartmentService } from '../services/department.service';
import { AuthService } from '../services/auth.service';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './departments.html',
  styleUrls: ['./departments.css']
})
export class DepartmentsComponent implements OnInit {
  departments: any[] = [];
  newDept = { name: '', departmentTypeId: 1, isActive: true, createdBy: 'System' };
  activeView: 'view' | 'insert' | 'delete' | null = null;

  isEditing = false;
  editingId: number | null = null;

  constructor(
    private departmentService: DepartmentService,
    private authService: AuthService,
    private toastr: ToastrService,
    private router: Router
  ) {}

    goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  ngOnInit(): void {
    this.loadDepartments();
    this.activeView = 'view';
  }

  get isHR(): boolean {
    return this.authService.isHR();
  }

  get canManageDepartments(): boolean {
    return this.isHR;
  }

  loadDepartments() {
    this.departmentService.getDepartments().subscribe({
      next: (res: any) => {
        if (res && res.data) {
          this.departments = res.data;
        } else if (Array.isArray(res)) {
          this.departments = res;
        } else {
          this.departments = [];
        }
      },
      error: (err) => {
        console.error('Error fetching departments', err);
        this.departments = [];
      }
    });
  }

  // ---------------- Add / Update ----------------
  onSubmit() {
    if (!this.canManageDepartments) {
      alert('Access denied. Only HR users can manage departments.');
      return;
    }

    if (!this.newDept.name.trim()) {
      alert('Please enter a department name.');
      return;
    }

    if (this.isEditing && this.editingId !== null) {
      this.departmentService.updateDepartment(this.editingId, this.newDept).subscribe({
        next: () => {
          this.toastr.success('Department updated successfully!');
          this.resetForm();
          this.loadDepartments();
        },
        error: (err) => {
          console.error('Error updating department', err);
          this.toastr.error('Failed to update department. Please try again.');
        }
      });
    } else {
      this.departmentService.createDepartment(this.newDept).subscribe({
        next: () => {
          this.toastr.success('Department added successfully!');
          this.resetForm();
          this.loadDepartments();
        },
        error: (err) => {
          console.error('Error adding department', err);
          this.toastr.error('Failed to add department.');
        }
      });
    }
  }

  openEditForm(dept: any) {
    if (!this.canManageDepartments) {
      alert('Access denied. Only HR users can edit departments.');
      return;
    }

    this.isEditing = true;
    this.editingId = dept.id;
    this.newDept = { ...dept };
    this.activeView = 'insert';
  }

  deleteDepartment(id: number) {
    if (!this.canManageDepartments) {
      alert('Access denied. Only HR users can delete departments.');
      return;
    }

    if (confirm('Are you sure you want to delete this department?')) {
      this.departmentService.deleteDepartment(id).subscribe({
        next: () => {
          this.toastr.success('Department deleted successfully!');
          this.loadDepartments();
        },
        error: (err) => {
          console.error('Error deleting department', err);
          this.toastr.error('Failed to delete department. Please try again.');
        }
      });
    }
  }

  resetForm() {
    this.newDept = { name: '', departmentTypeId: 1, isActive: true, createdBy: 'System' };
    this.isEditing = false;
    this.editingId = null;
  }

  // ---------------- Export functionality ----------------
  exportToCSV() {
    const csvData = this.convertToCSV(this.departments);
    this.downloadFile(csvData, 'departments.csv', 'text/csv');
  }

  exportToExcel() {
    const excelData = this.convertToExcel(this.departments);
    this.downloadFile(excelData, 'departments.csv', 'text/csv');
  }

  exportToPDF() {
    const doc = new jsPDF();
    doc.text('Departments Report', 14, 10);
    autoTable(doc, {
      head: [['ID', 'Name', 'Type ID', 'Status', 'Created By']],
      body: this.departments.map(dept => [
        dept.id,
        dept.name,
        dept.departmentTypeId,
        dept.isActive ? 'Active' : 'Inactive',
        dept.createdBy || 'System'
      ]),
    });
    doc.save('departments-report.pdf');
  }

  // ---------------- Helpers ----------------
  private convertToCSV(data: any[]): string {
    const headers = ['ID', 'Name', 'Type ID', 'Status', 'Created By'];
    const csvContent = [
      headers.join(','),
      ...data.map(dept => [
        dept.id,
        `"${dept.name}"`,
        dept.departmentTypeId,
        dept.isActive ? 'Active' : 'Inactive',
        `"${dept.createdBy || 'System'}"`
      ].join(','))
    ].join('\n');
    return csvContent;
  }

  private convertToExcel(data: any[]): string {
    const headers = ['ID', 'Name', 'Type ID', 'Status', 'Created By', 'Created Date'];
    const csvContent = [
      headers.join(','),
      ...data.map(dept => [
        dept.id,
        `"${dept.name}"`,
        dept.departmentTypeId,
        dept.isActive ? 'Active' : 'Inactive',
        `"${dept.createdBy || 'System'}"`,
        dept.createdDate ? `"${new Date(dept.createdDate).toLocaleDateString()}"` : 'N/A'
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
