import { inject, Injectable } from '@angular/core';
import { LoginResponse } from '../../api-services/models/login-response';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Router } from '@angular/router';


//Il fait 5 choses :
// ① Sauvegarder le token après login
// ② Lire le token depuis localStorage
// ③ Décoder le token pour extraire les infos
// ④ Vérifier les rôles de l'utilisateur
// ⑤ Gérer la déconnexion


// providedIn: 'root' signifie :
// → UNE SEULE instance pour toute l'app (Singleton)
// → Disponible PARTOUT sans l'ajouter dans providers[]
// → Angular crée l'instance au démarrage
// → Toujours le même objet, peu importe qui l'injecte

// Différence avec providers: [MessageService] dans Login :
// MessageService → instance locale (par composant)
// TokenService   → instance globale (toute l'app)

@Injectable({
  providedIn: 'root',
})
export class TokenService {

  private readonly router = inject(Router);

  saveToken(loginResponse: LoginResponse) {
    // Ce qui est stocké dans localStorage :
    // key   : "token"
    // value : "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
     localStorage.setItem('token', loginResponse.accessToken || '');
   }

   token() {
    return localStorage.getItem('token');
   }

   get userRole(): string {
    const token = this.token();
    if(token) {
      // ↑ Crée une instance de la librairie @auth0/angular-jwt
      // → Pas injectée, instanciée directement
      // → JwtHelperService ne nécessite pas de dépendances
      const jwtHelper = new JwtHelperService();
      // ↑ Décode le JWT sans appel serveur !
      // → Lit simplement la partie PAYLOAD (base64)
      // → Retourne un objet JavaScript :
      // {
      //   sub: "user-abc-123",
      //   tenant_id: "woodev-tenant-id",
      //   role: "ROLE_COMPANY_ADMIN",
      //   iat: 1716900000,
      //   exp: 1716986400,
      //   iss: "stock-saas-app"
      // }
      const decodedToken = jwtHelper.decodeToken(token);
      // ↑ Extrait le rôle du payload
      // → "ROLE_COMPANY_ADMIN"
      // → "ROLE_PLATFORM_ADMIN"
      // → etc.
      return decodedToken['role'];
      }
    return '';// → Si pas de token → rôle vide
    }
      // Correspondance avec le backend :
      // JwtTokenService.generateAccessToken() :
      //   .subject(userId)    → sub dans le JWT
      //   .claim("role", ...) → role dans le JWT
      //   .claim("tenant_id", ...) → tenant_id dans le JWT

   get userId(): string {
    const token = this.token();
    if(token) {
      const jwtHelper = new JwtHelperService();
      const decodedToken = jwtHelper.decodeToken(token);
      // ↑ "sub" = subject (standard JWT)
      // → Contient l'ID de l'utilisateur
      // → Ex: "user-abc-123-uuid"
      return decodedToken['sub'];
      }
    return '';
    }



    get isPlatformAdmin(): boolean {
      return this.userRole === 'ROLE_PLATFORM_ADMIN';
    }

    get isCompanyAdmin() : boolean {
      return this.userRole === 'ROLE_COMPANY_ADMIN';
    }

    get isAdministrator() : boolean {
      return this.userRole === 'ROLE_ADMINISTRATOR';
    }

    get isUser() : boolean {
      return this.userRole === 'ROLE_USER';
    }

    get isSalesOperator() : boolean {
      return this.userRole === 'ROLE_SALES_OPERATOR';
    }

    get isTenantUser() : boolean {
      // TOUT SAUF PLATFORM_ADMIN
      // PLATFORM_ADMIN ne doit PAS accéder
      // aux pages tenant (impersonation interdite)
      // POURQUOI ?
        // → PLATFORM_ADMIN gère les tenants
        // → Il ne doit PAS voir les données
        //   d'un tenant spécifique
        // → C'est ce qu'on appelle "impersonation"
        //   (utiliser son super-rôle pour espionner
        //    les données des autres)
      return this.isCompanyAdmin || this.isAdministrator || this.isUser || this.isSalesOperator;
    }


    //Validation du token
    get isTokenValid(): boolean {
      const token = this.token();
      if(token) {
        const jwtHelper = new JwtHelperService();
        // ↑ Vérifie si la date "exp" du JWT
        //   est dans le passé
        // → true  : token expiré (24h écoulées dans notre cas)
        // → false : token encore valide
        const isExpired = jwtHelper.isTokenExpired(token);
        if(isExpired) {
          this.logout(); // ↑ Token expiré → déconnecter automatiquement
          return false;
        }
        return true;     // ↑ Token présent ET valide
      }
      return false; // ↑ Pas de token = non connecté
    }


    // ↑ 1. Rediriger vers la page login D'ABORD
    // → await = attendre que la navigation soit terminée
    //   avant de passer à l'étape suivante

    // POURQUOI async/await ?
    // ────────────────────────────────────────────────
    // router.navigate() est ASYNCHRONE
    // → Retourne une Promise
    // → Sans await : localStorage.clear() pourrait
    //   s'exécuter AVANT la navigation
    // → Avec await : on est sûr que la navigation
    //   est terminée avant de nettoyer

    // POURQUOI nettoyer APRÈS navigation ?
    // → Si on nettoie avant, le composant de destination
    //   pourrait tenter de lire le token (guard, etc.)
    //   et le trouver vide → comportement inattendu
    // → En nettoyant après → état cohérent
    async logout() {
      await this.router.navigate(['/login']);
      // ↑ 2. Nettoyer le localStorage APRÈS la navigation
      // → Supprime TOUT : token, autres données...
      localStorage.clear();
    }

    cleanToken() {
      localStorage.removeItem('token');
    }

}
