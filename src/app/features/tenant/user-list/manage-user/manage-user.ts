import { Component, inject, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { ProductRequest } from '../../../../api-services/models/product-request';
import { ValidationError } from '../../../../shared/models/validation-error';
import { CategoryResponse } from '../../../../api-services/models/category-response';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../../api-services/services/product.service';
import { MessageService } from 'primeng/api';
import { CategoryService } from '../../../../api-services/services/category.service';
import { UserRequest } from '../../../../api-services/models/user-request';
import { UserService } from '../../../../api-services/services';

@Component({
  selector: 'app-manage-user',
  imports: [Button, FloatLabel, InputText, ReactiveFormsModule, FormsModule, Select],
  templateUrl: './manage-user.html',
  styleUrl: './manage-user.scss',
  providers: [MessageService],
})
export class ManageUser implements OnInit {
  protected userRequest = signal<UserRequest>({
    email: '',
    firstName: '',
    lastName: '',
    password: '',
    role: 'ROLE_USER',
    username: '',
  });

  private validationErros: Array<ValidationError> = [];

  protected userId: string | null = null;

  protected roles: string[] = [
    'ROLE_COMPANY_ADMIN',
    'ROLE_ADMINISTRATOR',
    'ROLE_USER',
    'ROLE_SALES_OPERATOR',
  ];

  protected selectedRole: 'ROLE_PLATFORM_ADMIN' | 'ROLE_COMPANY_ADMIN' | 'ROLE_ADMINISTRATOR' | 'ROLE_USER' | 'ROLE_SALES_OPERATOR'  = 'ROLE_USER';

  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    this.userId = this.activatedRoute.snapshot.paramMap.get('userId');
    if (this.userId) {
      this.loadUserById();
    }
  }

  protected hasError(username: string): boolean {
    return this.validationErros.some((error) => error.field === username);
  }

  protected getErrorMsg(username: string): string {
    return this.validationErros.find((error) => error.field === username)?.message || '';
  }

  protected saveUser() {
    this.userRequest.set({
      //nouvel objet complet avec seulement role modifié
      ...this.userRequest(),  // ← garde tout
      role: this.selectedRole, // ← modifie uniquement role
    })
    if (this.userId) {
      this.updateUser(); //mode EDITION
    } else {
      this.createUser(); //mode CREATION
    }
  }

  //Créer (POST)
  private createUser() {
    this.userService.createUser({ body: this.userRequest() }).subscribe({
      next: (res) => {
        this.backToUsers();
      },
      error: (err) => {
        const error = err.error as any;
        this.validationErros = error?.validationErrors || [];
      },
    });
  }

  //Modifier (PUT)
  private updateUser() {
    this.userService
      .updateUser({
        'user-id': this.userId as string,
        body: this.userRequest(),
      })
      .subscribe({
        next: () => this.backToUsers(),
        error: (err) => {
          this.validationErros = err.error?.validationErrors || [];
        },
      });
  }

  protected backToUsers() {
    this.router.navigate(['app', 'user-list']);
  }

  private loadUserById() {
    this.userService
      .getUserById({
        'user-id': this.userId as string,
      })
      .subscribe({
        next: (res) => {
          //Avec signal
          this.userRequest.set({
            firstName: res.firstName!,
            lastName: res.lastName!,
            role: res.role!,
            email: res.email!,
            username: res.username!,
            password: res.password!,
          });
          this.selectedRole = this.userRequest().role;
        },
        error: (err) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to load product',
          });
        },
      });
  }
}
