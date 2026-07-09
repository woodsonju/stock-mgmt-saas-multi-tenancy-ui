import { Component, inject, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { CategoryResponse } from '../../../api-services/models/category-response';
import { PageResponseCategoryResponse } from '../../../api-services/models/page-response-category-response';
import { CategoryService } from '../../../api-services/services/category.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { ProductService } from '../../../api-services/services';
import { ProductResponse } from '../../../api-services/models/product-response';
import { PageResponseProductResponse } from '../../../api-services/models/page-response-product-response';

@Component({
  selector: 'app-product-list',
  imports: [Button, TableModule, Toast, Tooltip],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  providers: [MessageService]
})
export class ProductList implements OnInit {
  protected products = signal<ProductResponse[]>([]);
  private productPage: PageResponseCategoryResponse = {};

  private readonly productService = inject(ProductService);
  private readonly messageService = inject(MessageService);

  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadProducts();
  }

  private loadProducts() {
    this.productService
      .findAllProducts({
        page: 0,
        size: 10,
      })
      .subscribe({
        next: (res: PageResponseProductResponse) => {
          this.productPage = res;
          this.products.set(res.content || []); //avec signal
        },
        error: (e) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error to load products',
          });
        },
      });
  }

  protected updateProduct(id: string) {
    this.router.navigate(['app', 'manage-product', id]);
  }

  protected deleteProduct(id: string) {}

  protected addProduct() {
    this.router.navigate(['app', 'manage-product']);
  }
}
