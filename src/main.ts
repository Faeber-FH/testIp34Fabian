import {bootstrapApplication} from '@angular/platform-browser';
import {AppComponent} from './app/app.component';
import {provideAnimations} from '@angular/platform-browser/animations';
import {provideHttpClient} from '@angular/common/http';
import {routes} from './app/app.routes';
import {provideRouter} from '@angular/router';

/**
 * Bootstraps the Angular application.
 *
 * This function initializes the Angular application with the root component `AppComponent`
 * and sets up the necessary providers for routing, HTTP client, and animations.
 */
bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes), // Configures the application's routes.
    provideHttpClient(),   // Provides the HttpClient for making HTTP requests.
    provideAnimations()    // Enables animations for Angular Material components.
  ]
}).catch(err => console.error(err)); // Logs any errors that occur during bootstrapping to the console.
