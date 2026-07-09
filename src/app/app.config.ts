import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeuix/themes/aura'
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { errorParserInterceptor } from './core/interceptors/error-parser.interceptor';
import { httpInterceptorInterceptor } from './core/interceptors/http/http-interceptor-interceptor';

export const appConfig: ApplicationConfig = {
  // Tableau contenant TOUS les services/configurations globales de l'application
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Remplace le RouterModule.forRoot(routes) des anciens AppModule
    // → Active le routing Angular
    // → routes vient de app.routes.ts
    // → Définit les pages (login, dashboard, users...)
    provideRouter(routes),

    provideHttpClient(
      withInterceptors([
        httpInterceptorInterceptor,  // → ajoute le token (requête sortante)
        errorParserInterceptor      //→ parse les erreurs (réponse entrante)
      ])
    ),

    // → Active PrimeNG dans toute l'app
    // → Configure le THÈME visuel
    // → preset: Aura = thème par défaut moderne
    providePrimeNG({
      theme: {
        preset: Aura
      }
    })
  ]
};
