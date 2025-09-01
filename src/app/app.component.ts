import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { User } from './models/auth.models';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent implements OnInit {
  currentUser: User | null = null;
  isLoggedIn = false;
  dropdownOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService   //  Inject Toastr
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      const wasLoggedIn = this.isLoggedIn;

      this.currentUser = user;
      this.isLoggedIn = !!user;

      // ✅ Show toaster only when login state changes
      if (!wasLoggedIn && this.isLoggedIn && user) {
        this.toastr.success(`Welcome back, ${user.username}!`, 'Login Successful');
      }
    });
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeDropdown(): void {
    this.dropdownOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const dropdown = target.closest('.user-dropdown');
    if (!dropdown && this.dropdownOpen) {
      this.closeDropdown();
    }
  }

  logout(): void {
    this.closeDropdown();
    this.authService.logout();

    // ✅ Toastr on logout
    this.toastr.info('You have been logged out successfully.', 'Goodbye!');

    this.router.navigate(['/login']);
  }

  canAccessDepartments(): boolean {
    return this.currentUser?.role === 'HR' || this.currentUser?.role === 'Admin';
  }
}
