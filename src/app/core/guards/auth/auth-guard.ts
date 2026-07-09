import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { TokenService } from '../../token/token-service';

// authGuard — Vérifier si l'user est connecté
export const authGuard: CanActivateFn = async (
  route,     // ← La route qu'on essaie d'activer
  state         // ← L'état du router
) => {

  const tokenService = inject(TokenService);

  if(!tokenService.isTokenValid) {
    // Navigue vers /login
    // Nettoie le localStorage
    // await car logout() est async
    await tokenService.logout();

    // Accès REFUSÉ
    // La route n'est PAS activée
    return false;
  }

  return true;   // Token valide → Accès AUTORISÉ
};

/*
    // CE QUE ÇA FAIT :
    // User essaie d'accéder à /administration
    //          │
    //          ▼
    // authGuard s'exécute
    //   isTokenValid = false (pas connecté)
    //          │
    //          ▼
    // logout() → navigate('/login')
    // return false → /administration bloquée
 */


/*
    C'est quoi un Guard ?
      Guard = Une fonction qui s'exécute AVANT qu'une route soit activée

        → Retourne true  → l'accès est AUTORISÉ ✅
        → Retourne false → l'accès est REFUSÉ ❌
        → Peut rediriger vers une autre page

        ANALOGIE :
          C'est comme un videur devant une boîte de nuit
          → Il vérifie ton identité AVANT de te laisser entrer
          → Pas d'identité → tu restes dehors ❌
          → Bonne identité → tu entres ✅


  Les types de Guards

    canActivate :
    → Protège UNE ROUTE globale
    → Ex: /administration, /app
    → Vérifie avant d'entrer dans la route

  canActivateChild :
    → Protège les routes ENFANTS (children)
    → Ex: /app/categories, /app/products
    → Vérifie avant d'entrer dans une sous-route

  canDeactivate :
    → Protège la SORTIE d'une route (en cliquant sur la fleche de retour du navigateur par exemple)
    → Ex: formulaire en cours de modification
    → "Voulez-vous vraiment quitter ?"
    → Affiche une pop-up de confirmation

  canMatch :
    → Vérifie si une route peut être matchée
    → Plus avancé, utilisé moins souvent

 */
