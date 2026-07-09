import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

//HttpInterceptorFn  → Fonction qui s'exécute pour CHAQUE requête HTTP
// req                → La requête sortante
// next(req)          → Continue la chaîne / envoie réellement la requête
// .pipe()            → Chaîne des opérateurs RxJS sur le flux
// catchError()        → Intercepte les erreurs du flux
// typeof === 'string' → Vérifie le type avant de parser
// JSON.parse()        → Transforme une string JSON en objet
// throwError()         → Relance une erreur (modifiée) vers le composant
// try/catch            → Sécurité si le parsing échoue


//req = HttpRequest<unknown>
//   → La requête qui PART vers le backend
//   → Contient l'URL, les headers, le body...
//
// next(req) = "envoie cette requête et continue"
//   → Retourne un Observable<HttpEvent<unknown>>
//   → C'est le FLUX de la réponse (succès ou erreur)
//
// next(req) = passer la main à l'interceptor SUIVANT
//             (ou au vrai HttpClient si c'est le dernier)
export const errorParserInterceptor: HttpInterceptorFn = (
  req,   //La requête HTTP sortante
  next         //Fonction pour continuer la chaine
) => {
  //.pipe() = "Chaîne d'opérateurs RxJS
  //→ Permet de TRANSFORMER le flux Observable
  //   avant qu'il arrive au composant
  //next(req) retourne un Observable
  // .pipe(catchError(...)) = "Si ça plante, fais quelque chose"
  //catchError = Opérateur RxJS qui intercepte
  //              les erreurs du flux
  //→ Si la requête échoue (400, 401, 404...) :
  //   catchError SE DÉCLENCHE
  //   → On peut MODIFIER l'erreur
  //   → ou la relancer différemment
    return next(req).pipe(
      catchError((err: HttpErrorResponse) => {
        //→ Double sécurité : c'est une string ET ça ressemble à du JSON
        // Si err.error est une string JSON valide, on la parse
        //err.error.trim().startsWith('{')
        // → .trim() : enlève les espaces avant/après
        // → .startsWith('{') : vérifie que ça RESSEMBLE à du JSON
        // → Évite de tenter un parsing sur n'importe quelle string
        if (typeof err.error === 'string' && err.error.trim().startsWith('{')) {
          try {
            //transforme la STRING JSON en véritable OBJET JavaScript
            const parsedError = JSON.parse(err.error);
            // ③ Créer une NOUVELLE erreur avec l'objet parsé
            return throwError(
              () =>
                //HttpErrorResponse est un objet IMMUABLE
                // (comme la plupart des objets Angular HTTP)
                //
                // → On ne peut PAS faire :
                //   err.error = parsedError;
                //   // ❌ Erreur : propriété readonly !
                //
                // → On DOIT créer un NOUVEL objet HttpErrorResponse
                //   avec les MÊMES infos mais error remplacé

                //?? undefined :
                // → err.url peut être null en TypeScript
                // → Le constructeur HttpErrorResponse attend
                //   string | undefined (pas null)
                // → ?? convertit null en undefine
                new HttpErrorResponse({
                  error: parsedError,        // ← MODIFIÉ : string → objet
                  headers: err.headers,      // ← gardé tel quel
                  status: err.status,        // ← gardé tel quel (400, 404...)
                  url: err.url ?? undefined  // ← gardé, avec fallback si null
                }),
            );
          } catch {
            //throwError() = Crée un Observable qui ÉCHOUE
            //
            // → Permet de continuer à propager l'erreur
            //   vers le composant qui a fait subscribe()
            // → Le composant recevra cette NOUVELLE erreur
            //   (avec error en objet) dans son error: (err) => {}
            return throwError(() => err); // pas du JSON valide → on laisse tel quel
            // → Si JSON.parse() plante (JSON malformé)
            // → On renvoie l'erreur ORIGINALE, non modifiée
            // → Évite de CRASHER l'application
          }
        }
        // Si err.error n'était PAS une string JSON :
        // → Renvoyer l'erreur TELLE QUELLE, sans modification
        // → Cas où err.error est déjà un objet (Content-Type
        //   correctement configuré côté backend)
        return throwError(() => err); // déjà un objet → on laisse tel quel
      })
    );
};
