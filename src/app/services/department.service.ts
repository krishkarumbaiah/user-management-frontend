import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DepartmentService {

  private baseUrl = 'http://localhost:5280/api/Departments';

  constructor(private http: HttpClient) {}

  // Get all departments
  getDepartments(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}?includeRelations=false`);
  }

  // Get department types
  getDepartmentTypes(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/types`);
  }

  // Add a new department
  createDepartment(dept: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}`, dept);
  }

  //update
  updateDepartment(id: number, deptData: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, deptData);
  }

  // Delete a department
  deleteDepartment(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}
