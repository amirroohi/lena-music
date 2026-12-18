import { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(),
    provideRouter([{ path: '', component: HomeComponent, title: 'آکادمی موسیقی لنا' }]),
  ],
};
