import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { TokenService } from '../../token/token-service';

export const platformAdminGuard: CanActivateFn = async (
  route,
  state
) => {

  // authGuard a DÉJÀ vérifié que le token est valide
  // Ici on vérifie UNIQUEMENT le rôle
  const tokenService = inject(TokenService);

  // L'user n'est PAS PLATFORM_ADMIN ?
  // Un COMPANY_ADMIN ne doit pas accéder à /admin !
  if(!tokenService.isPlatformAdmin) {
    // Déconnexion + redirection vers /login
    await tokenService.logout();
    return false; //Accès refusé
  }
  return true; // Est PLATFORM_ADMIN → Accès AUTORISÉ
};

/*
    // POURQUOI logout() au lieu d'une simple redirection ?
    // → On choisit d'être STRICT :
    //Un user qui tente d'accéder à une page interdite
    //est directement déconnecté (comportement de sécurité radical)
    // → On pourrait aussi rediriger vers /home
    //sans déconnecter (moins radical)
 */
