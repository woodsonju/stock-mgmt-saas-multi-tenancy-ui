import { ValidationError } from './validation-error';

export interface ErrorResponse
{

  // Code HTTP ou code métier
  // Ex: "BAD_REQUEST", "CONFLICT"
  code?: string;

  // Message d'erreur global
  // Ex: "Login and/or password incorrect"
  message?: string;
  // URL qui a causé l'erreur
  // Ex: "/api/v1/auth/login"
  path?: string;

  // ↑Liste des erreurs de validation
  // Remplie si @Valid échoue (400)
  // Vide pour les autres erreurs
  validationErrors: Array<ValidationError>;
}
