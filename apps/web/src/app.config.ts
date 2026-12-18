import { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { LoginComponent } from './login.component';
import { AdminComponent, DashboardComponent } from './admin.component';
import { UsersComponent } from './users.component';
import { adminGuard, usersGuard } from './admin.guard';
import { AccountComponent } from './account.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(),
    provideHttpClient(withFetch()),
    provideRouter([
      { path: '', component: HomeComponent, title: 'آکادمی موسیقی لنا' },
      { path: 'login', component: LoginComponent, title: 'ورود | آکادمی لنا' },
      { path: 'account', component: AccountComponent, title: 'حساب کاربری | آکادمی لنا' },
      { path: 'admin', component: AdminComponent, canActivate: [adminGuard], children: [
        { path: '', component: DashboardComponent },
        { path: 'users', component: UsersComponent, canActivate: [usersGuard] },
      ] },
      { path: '**', redirectTo: '' },
    ]),
  ],
};
