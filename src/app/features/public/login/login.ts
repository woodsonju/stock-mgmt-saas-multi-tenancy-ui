import { Component, inject } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { PasswordDirective } from 'primeng/password';
import { Button } from 'primeng/button';
import { LoginRequest } from '../../../api-services/models/login-request';
import { FormsModule, ValidationErrors } from '@angular/forms';
import { AuthenticationService } from '../../../api-services/services/authentication.service';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { TokenService } from '../../../core/token/token-service';
import { Router } from '@angular/router';
import { ValidationError } from '../../../shared/models/validation-error';
import { ErrorResponse } from '../../../shared/models/error-response';

@Component({
  selector: 'app-login',
  imports: [FloatLabel, InputText, Button, FormsModule, Toast],
  templateUrl: './login.html',
  styleUrl: './login.scss',
  providers: [MessageService],
})
export class Login {
  loginRequest: LoginRequest = { password: '', username: '' };
  private validationErros: Array<ValidationError> = [];

  private readonly authService = inject(AuthenticationService);
  private readonly tokenService = inject(TokenService);

  private readonly messageService = inject(MessageService);

  private readonly router = inject(Router);

  protected login() {
    this.authService
      .login({
        body: this.loginRequest,
      })
      .subscribe({
        next: (res) => {
          this.tokenService.saveToken(res);
          this.navigateUser();
          console.log('Login successful: ', res);
        },
        error: (err) => {
          const error = err.error as ErrorResponse;
          // → Si validationErrors existe → la stocker
          // → Sinon → tableau vide
          this.validationErros = error.validationErrors || [];
          // Afficher un toast d'erreur
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Login and / or password are incorrect' });
        },
      });
  }

  protected navigateToRegister() {
    this.router.navigate(['/register']);
  }

  protected hasError(username: string) : boolean {
    // → Cherche dans le tableau validationErrors
    //   si un élément a field === fieldName
    // → "username" → true si username a une erreur
    // → .some() retourne true dès qu'un élément match
    return this.validationErros.some((error) => (error.field === username))
  }

  protected getErrorMsg(username: string) : string {
    // → .find() retourne le premier élément qui match
    // → ?.message = optional chaining (si undefined → pas d'erreur)
    // → || '' = si pas de message → chaîne vide
    return this.validationErros.find((error) => (error.field === username))?.message || '';
  }

  private navigateUser() {
    if(this.tokenService.isPlatformAdmin) {
      this.router.navigate(['administration']);
    } else if(this.tokenService.isCompanyAdmin ||
    this.tokenService.isAdministrator ||
    this.tokenService.isSalesOperator ||
    this.tokenService.isUser) {
      this.router.navigate(['app']);
    }

  }

}
