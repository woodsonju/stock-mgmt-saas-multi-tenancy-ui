import { Component, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { CategoryResponse } from '../../../api-services/models/category-response';
import { PageResponseCategoryResponse } from '../../../api-services/models/page-response-category-response';
import { CategoryService } from '../../../api-services/services';
import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { Router } from '@angular/router';

@Component({
  selector: 'app-category-list',
  imports: [TableModule, Toast, Tooltip, Button],
  templateUrl: './category-list.html',
  styleUrl: './category-list.scss',
  providers: [MessageService],
})
export class CategoryList implements OnInit {
  protected categories = signal<CategoryResponse[]>([]);
  private categoryPage: PageResponseCategoryResponse = {};

  private readonly categorieService = inject(CategoryService);
  private readonly messageService = inject(MessageService);

  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadCategories();
  }

  private loadCategories() {
    this.categorieService
      .findAllCategories({
        page: 0,
        size: 10,
      })
      .subscribe({
        next: (res: PageResponseCategoryResponse) => {
          this.categoryPage = res;
          this.categories.set(res.content || []); //avec signal
        },
        error: (e) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error to load categories',
          });
        },
      });
  }

  protected updateCategory(id: string) {
    this.router.navigate(['app', 'manage-category', id]);
  }

  protected deleteCategory(id: string) {}

  protected addCategory() {
    this.router.navigate(['app', 'manage-category']);
  }
}
