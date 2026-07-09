import { Component, inject, OnInit, signal } from '@angular/core';
import { Button } from 'primeng/button';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CategoryRequest } from '../../../../api-services/models/category-request';
import { ValidationError } from '../../../../shared/models/validation-error';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../../../api-services/services/category.service';
import { MessageService } from 'primeng/api';
import { ProductRequest } from '../../../../api-services/models/product-request';
import { ProductService } from '../../../../api-services/services';
import { Select } from 'primeng/select';
import { CategoryResponse } from '../../../../api-services/models/category-response';

@Component({
  selector: 'app-manage-product',
  imports: [Button, FloatLabel, InputText, ReactiveFormsModule, FormsModule, Select],
  templateUrl: './manage-product.html',
  styleUrl: './manage-product.scss',
  providers: [MessageService],
})
export class ManageProduct implements OnInit {
  protected productRequest = signal<ProductRequest>({
    categoryId: '',
    reference: '',
    name: '',
    description: '',
  });

  private validationErros: Array<ValidationError> = [];
  protected productId: string | null = null;
  //protected categories: CategoryResponse[] = [];
  protected categories = signal<CategoryResponse[]>([]);
  protected selectedCategory: CategoryResponse | null = null;

  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);
  private readonly categoryService = inject(CategoryService);

  ngOnInit(): void {
    this.loadCategories();
    this.productId = this.activatedRoute.snapshot.paramMap.get('productId');
    if (this.productId) {
      this.loadProductById();
    }
  }

  protected hasError(username: string): boolean {
    return this.validationErros.some((error) => error.field === username);
  }

  protected getErrorMsg(username: string): string {
    return this.validationErros.find((error) => error.field === username)?.message || '';
  }

  protected saveProduct() {
    if (this.productId) {
      this.updateProduct(); //mode EDITION
    } else {
      this.createProduct(); //mode CREATION
    }
  }

  //Créer (POST)
  private createProduct() {
    this.productRequest().categoryId = this.selectedCategory?.id || '';
    this.productService.createProduct({ body: this.productRequest() }).subscribe({
      next: (res) => {
        this.backToProducts();
      },
      error: (err) => {
        const error = err.error as any;
        // ↑ Stocke les erreurs pour les afficher
        //   sous les champs via hasError/getErrorMsg
        this.validationErros = error?.validationErrors || [];
      },
    });
  }

  //Modifier (PUT)
  private updateProduct() {
    this.productRequest().categoryId = this.selectedCategory?.id || '';
    this.productService
      .updateProduct({
        'product-id': this.productId as string,
        body: this.productRequest(),
      })
      .subscribe({
        next: () => this.backToProducts(),
        error: (err) => {
          this.validationErros = err.error?.validationErrors || [];
        },
      });
  }

  protected backToProducts() {
    this.router.navigate(['app', 'products']);
  }

  private loadProductById() {
    this.productService
      .findProductById({
        'product-id': this.productId as string,
      })
      .subscribe({
        next: (res) => {
          //Avec signal
          this.productRequest.set({
            name: res.name!,
            description: res.description,
            categoryId: res.categoryId!,
            reference: res.reference!,
            price: res.price,
            alertThreshold: res.alertThreshold,
          });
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

  private loadCategories() {
    this.categoryService.findAllCategories({
      page: 0,
      size: 100,
    }).subscribe({
      next: (res) => {
        //this.categories = res.content || [];
        this.categories.set(res.content || []);
        if(this.productId) {
         const cat = this.categories()
           .find(c => c.id === this.productRequest().categoryId);
         this.selectedCategory = cat!;
        }
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load categories',
        });
      },
    })
  }


}
