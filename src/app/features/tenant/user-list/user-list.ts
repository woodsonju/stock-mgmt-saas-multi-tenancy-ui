import { Component, inject, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { ProductResponse } from '../../../api-services/models/product-response';
import { PageResponseCategoryResponse } from '../../../api-services/models/page-response-category-response';
import { ProductService } from '../../../api-services/services/product.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { PageResponseProductResponse } from '../../../api-services/models/page-response-product-response';
import { UserResponse } from '../../../api-services/models/user-response';
import { PageResponseUserResponse } from '../../../api-services/models/page-response-user-response';
import { UserService } from '../../../api-services/services';

@Component({
  selector: 'app-user-list',
  imports: [Button, TableModule, Toast, Tooltip],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
  providers: [MessageService]
})
export class UserList implements OnInit{
  protected users = signal<UserResponse[]>([]);
  private userPage: PageResponseUserResponse = {};

  private readonly userService = inject(UserService);
  private readonly messageService = inject(MessageService);

  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers() {
    this.userService
      .getAllUsers({
        page: 0,
        size: 10,
      })
      .subscribe({
        next: (res: PageResponseProductResponse) => {
          this.userPage = res;
          this.users.set(res.content || []); //avec signal
        },
        error: (e) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error to load users',
          });
        },
      });
  }

  protected updateUser(id: string) {
    this.router.navigate(['app', 'manage-user', id]);
  }

  protected deleteUser(id: string) {}

  protected addUser() {
    this.router.navigate(['app', 'manage-user']);
  }

}
