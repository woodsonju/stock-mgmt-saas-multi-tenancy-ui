import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { Button, ButtonDirective } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';
import { ProductResponse } from '../../../api-services/models/product-response';
import { PageResponseCategoryResponse } from '../../../api-services/models/page-response-category-response';
import { ProductService } from '../../../api-services/services/product.service';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { PageResponseProductResponse } from '../../../api-services/models/page-response-product-response';
import { StockMvtResponse } from '../../../api-services/models/stock-mvt-response';
import { PageResponseStockMvtResponse } from '../../../api-services/models/page-response-stock-mvt-response';
import { StockMvtService } from '../../../api-services/services';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { StockMvtRequest } from '../../../api-services/models/stock-mvt-request';
import { Select } from 'primeng/select';
import { updateStockMvt } from '../../../api-services/functions';

@Component({
  selector: 'app-stock-mvt',
  imports: [Button, TableModule, Toast, Dialog, InputText, FormsModule, Select, Tooltip],
  templateUrl: './stock-mvt.html',
  styleUrl: './stock-mvt.scss',
  providers: [MessageService],
})
export class StockMvt implements OnInit {
  protected stockMvts = signal<StockMvtResponse[]>([]);
  private stockMvtPage: PageResponseStockMvtResponse = {};

  protected products = signal<ProductResponse[]>([]);

  private productPage: PageResponseCategoryResponse = {};
  private readonly productService = inject(ProductService);

  private readonly stockMvtService = inject(StockMvtService);
  private readonly messageService = inject(MessageService);

  private readonly router = inject(Router);

  protected selectedProduct: ProductResponse | null = {};
  protected visible: boolean = false;

  protected stockMvtRequest: StockMvtRequest = { dateMvt: '', productId: '', typeMvt: 'IN' };
  protected typeMvt: string[] = ['IN', 'OUT'];
  protected selectedTypeMvt: string = 'IN';

  // Ajouter un identifiant du mouvement en cours d'édition
  private selectedStockMvtId: string | null = null;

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

  protected loadStockMvtsByProductId(product: ProductResponse) {
    this.selectedProduct = product;
    if (this.selectedProduct) {
      this.stockMvtService
        .findAllStockMvtsByProductId({
          'product-id': product.id as string,
          page: 0,
          size: 10,
        })
        .subscribe({
          next: (res) => {
            this.stockMvtPage = res;
            this.stockMvts.set(res.content || []);
          },
          error: (e) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Error to load stock movements for the selected product',
            });
          },
        });
    }
  }

  protected addStockMvt() {
    // ⚠️ selectedStockMvtId PAS remis à null !
    // → Si l'user a cliqué sur modifier AVANT
    //   selectedStockMvtId = "abc-123"
    // → Puis clique sur "Add Mvt"
    // → selectedStockMvtId reste "abc-123"
    // → saveStockMvt() → updateStockMvt() au lieu de create !

    // ✅ CORRECTION :
    this.selectedStockMvtId = null; // ← RESET
    this.stockMvtRequest = {   // ← RESET formulaire
      dateMvt: '',
      productId: '',
      typeMvt: 'IN'
    };
    this.selectedTypeMvt = 'IN';  // ← RESET p-select

    //Seule ligne Avant CORRECTION (voir ci-dessous)
    this.visible = true;
  }

  protected saveStockMvt() {
    if (this.selectedStockMvtId) {
      this.updateStockMvt();   // mode EDITION
    } else {
      this.createStockMvt();

    }
  }

  private createStockMvt() {
    this.stockMvtRequest.productId = this.selectedProduct?.id || '';
    // @ts-ignore
    this.stockMvtRequest.typeMvt = this.selectedTypeMvt;
    this.stockMvtService.createStockMvt({ body: this.stockMvtRequest }).subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Stock movements created successfully.',
        });
        this.visible = false;
        this.loadStockMvtsByProductId(this.selectedProduct as ProductResponse);
        // Reset formulaire
        this.stockMvtRequest = { dateMvt: '', productId: '', typeMvt: 'IN' };
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error to create stock movements',
        });
      },
    });
  }

  protected modifyStockMvt(stockMvt: StockMvtResponse) {
    this.stockMvtRequest = {
      dateMvt: '',
      //productId du produit sélectionné
      productId: this.selectedProduct?.id as string,
      //typeMvt du mouvement existant
      typeMvt: stockMvt.typeMvt as 'IN' | 'OUT',
      // comment pré-rempli
      comment: stockMvt.comment,
      //quantity pré-remplie
      quantity: stockMvt.quantity,
    };

    // Stocker l'id du mouvement à modifier
    this.selectedStockMvtId = stockMvt.id as string;

    // ⚠️ selectedTypeMvt PAS mis à jour !
    // → reste "IN" (valeur par défaut)
    this.selectedTypeMvt = stockMvt.typeMvt as string;
    // ↑ AJOUTER cette ligne ✅
    // → selectedTypeMvt = "OUT"
    // → p-select affiche "OUT" ✅

   this.visible = true;
  }

  private updateStockMvt() {
    this.stockMvtService.updateStockMvt({
      'stock-mvt-id': this.selectedStockMvtId as string,
      body: this.stockMvtRequest,
    }).subscribe({
      next: (res) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Success',
          detail: 'Stock movements updated successfully.',
        });
        this.visible = false;
        this.loadStockMvtsByProductId(this.selectedProduct as ProductResponse);
        this.stockMvtRequest = { dateMvt: '', productId: '', typeMvt: 'IN' };
      }, error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error to update stock movements',
        });
      }
    })
  }
}
