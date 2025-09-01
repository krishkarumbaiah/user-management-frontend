import { Routes } from '@angular/router';

// Components
import { HomeComponent } from './home/home';
import { DepartmentsComponent } from './departments/departments';
import { UsersComponent } from './users/users';
import { UsersPrimengTemplateComponent } from './users-primeng-template/users-primeng-template.component';
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ProfileComponent } from './profile/profile.component';
import { DashboardComponent } from './dashboard/dashboard'; 

// Guards
import { AuthGuard, HRGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // Auth
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Protected pages
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] }, 
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'employees', component: UsersComponent, canActivate: [AuthGuard] },
  { path: 'employees-primeng', component: UsersPrimengTemplateComponent, canActivate: [AuthGuard] },
  { path: 'departments', component: DepartmentsComponent, canActivate: [HRGuard] },

  // Wildcard (must be last)
  { path: '**', redirectTo: 'login' }
];
