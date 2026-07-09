import { HttpHeaders, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../../token/token-service';

//Interceptor = Un "middleware" Angular qui
// intercepte TOUTES les requêtes HTTP
// AVANT qu'elles soient envoyées
//
// → Lit le token depuis localStorage
// → Ajoute le header Authorization
// → Laisse passer la requête
// → Automatique pour TOUTES les requêtes
export const httpInterceptorInterceptor: HttpInterceptorFn = (
  req,  //Requête HTTP original
  next         //Passe à la suite
) => {

  const tokenService = inject(TokenService);
  let authReq = req;

  const token = tokenService.token();

  if(token) {

    // Forcer Content-Type application/json
    // pour les requêtes avec body (POST, PUT, PATCH)
    const needsContentType = ['POST', 'PUT', 'PATCH']
      .includes(req.method);

    // Si token disponible → ajouter le header
    authReq = req.clone({
      // ↑ On NE MODIFIE PAS la requête originale
      //   On en crée une COPIE avec le header ajouté
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`,
        // Forcer application/json si POST/PUT/PATCH
        // → évite le text/plain généré par ng-openapi-gen
        //   pour les endpoints qui retournent Void
      ...(needsContentType && {
        'Content-Type': 'application/json'
      }),
      }),
    });
    return next(authReq); // ← envoie la requête modifiée
  }
  return next(req); // ← envoie la requête originale
};


//Ce qui se passe avec l'interceptor

//Angular envoie :
// GET /api/v1/users
//
//          │
//          ▼
// jwtInterceptor intercepte :
//   token = localStorage.getItem('token')
//   = "eyJhbGc..."
//          │
//          ▼
// Ajoute le header :
//   Authorization: Bearer eyJhbGc...
//          │
//          ▼
// Requête MODIFIÉE envoyée au backend :
// GET /api/v1/users
// Authorization: Bearer eyJhbGc... ✅
//          │
//          ▼
// JwtAuthenticationFilter du backend :
//   → Valide le token ✅
//   → Remplit TenantContext ✅
//   → Requête autorisée ✅



//Le spread conditionnel
// ...(condition && { clé: valeur })
// → Si condition = true  → ajoute { 'Content-Type': 'application/json' }
// → Si condition = false → ajoute {} (rien)

// Exemples :
// GET  → needsContentType = false → pas de Content-Type
// POST → needsContentType = true  → Content-Type: application/json ✅
// PUT  → needsContentType = true  → Content-Type: application/json ✅
