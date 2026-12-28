import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { isDevMode } from '@angular/core';

declare const TouchEmulator: () => void;

if (isDevMode() && typeof TouchEmulator === 'function') {
  TouchEmulator();
}

bootstrapApplication(AppComponent, appConfig)
  .catch((err) => console.error(err));
