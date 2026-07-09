import { Component, inject } from '@angular/core';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Toast } from 'primeng/toast';
import { RegisterTenantRequest } from '../../../api-services/models/register-tenant-request';
import { MessageService } from 'primeng/api';
import { Divider } from 'primeng/divider';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../api-services/services';
import { ValidationError } from '../../../shared/models/validation-error';
import { ErrorResponse } from '../../../shared/models/error-response';


@Component({
  selector: 'app-register',
  imports: [Button, FloatLabel, FormsModule, InputText, Toast, Divider],
  templateUrl: './register.html',
  styleUrl: './register.scss',
  providers: [MessageService],
})
export class Register {
  private validationErros: Array<ValidationError> = [];
  private readonly messageService = inject(MessageService);
  private readonly router = inject(Router);

  private readonly authService = inject(AuthenticationService);

  registerTenantRequest: RegisterTenantRequest = {
    adminEmail: '',
    adminFullName: '',
    adminPassword: '',
    adminUsername: '',
    companyCode: '',
    companyName: '',
    email: '',
  };

  protected hasError(fieldName: string): boolean {
    // → Cherche dans le tableau validationErrors
    //   si un élément a field === fieldName
    // → "username" → true si username a une erreur
    // → .some() retourne true dès qu'un élément match
    return this.validationErros.some((error) => error.field === fieldName);
  }

  protected getErrorMsg(fieldName: string): string {
    // → .find() retourne le premier élément qui match
    // → ?.message = optional chaining (si undefined → pas d'erreur)
    // → || '' = si pas de message → chaîne vide
    return this.validationErros.find((error) => error.field === fieldName)?.message || '';
  }

  protected navigateToLogin() {
    this.router.navigate(['/login']);
  }

  protected register() {
    this.authService
      .register({
        body: this.registerTenantRequest,
      })
      .subscribe({
        next: (res) => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Registration successful. Please check your email for verification.' });
          this.router.navigate(['']);
        },
        error: (err) => {
          const error = err.error as ErrorResponse;
          console.log('typeof err.error:', typeof err.error);
          console.log('err.error:', err.error);          // → Si validationErrors existe → la stocker
          // → Sinon → tableau vide
          this.validationErros = error.validationErrors || [];
          console.log(this.validationErros);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Registration failed. Please check your input.' });
        }
      })
  }


}
