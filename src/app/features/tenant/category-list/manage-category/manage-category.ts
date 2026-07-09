import { Component, inject, OnInit, signal } from '@angular/core';
import { FloatLabel } from 'primeng/floatlabel';
import { InputText } from 'primeng/inputtext';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CategoryRequest } from '../../../../api-services/models/category-request';
import { Button } from 'primeng/button';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../../../api-services/services';
import { ValidationError } from '../../../../shared/models/validation-error';
import { MessageService } from 'primeng/api';
@Component({
  selector: 'app-manage-category',
  imports: [FloatLabel, InputText, ReactiveFormsModule, FormsModule, Button],
  templateUrl: './manage-category.html',
  styleUrl: './manage-category.scss',
  providers: [MessageService],
})
export class ManageCategory implements OnInit {

  // ↑ Objet lié au formulaire via [(ngModel)]
  // → name est REQUIS (NotBlank côté backend)
  // → description est OPTIONNEL (?  dans l'interface)
  // → Initialisé vide

  //Sans signal
  // protected categoryRequest: CategoryRequest = { name: '' };

  //Avec signal
  // Utiliser un signal pour categoryRequest
  // Angular détecte le changement correctement
  protected categoryRequest = signal<CategoryRequest>({ name: '' });

  private validationErros: Array<ValidationError> = [];
  protected categoryId: string | null = null;

  private readonly router = inject(Router);
  private readonly categoryService = inject(CategoryService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    //console.log(this.activatedRoute.snapshot.params['id']);
    //snapshot = valeur au moment du chargement
    this.categoryId = this.activatedRoute.snapshot.paramMap.get('categoryId');
    if(this.categoryId) {
      this.loadCategoryById();
    }
  }

  protected hasError(username: string): boolean {
    return this.validationErros.some((error) => error.field === username);
  }

  protected getErrorMsg(username: string): string {
    return this.validationErros.find((error) => error.field === username)?.message || '';
  }

  protected saveCategory() {

    if(this.categoryId) {
      this.updateCategory();  //mode EDITION
    } else {
      this.createCategory(); //mode CREATION
    }
}

//Créer (POST)
private createCategory() {
  this.categoryService.createCategory({ body: this.categoryRequest() }).subscribe({
    next: (res) => {
      this.backToCategories();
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
private updateCategory() {
    this.categoryService.updateCategory({
      'category-id': this.categoryId as string,
      body: this.categoryRequest()
    }).subscribe({
      next: () => this.backToCategories(),
      error: (err) => {
        this.validationErros = err.error?.validationErrors || [];
      }
    })
}


  protected backToCategories() {
    // ↑ Retour à /app/categories
    // → Utilisé par :
    //   - next() après création réussie ✅
    //   - Bouton "Cancel" ✅
    this.router.navigate(['app', 'categories']);
  }

  private loadCategoryById() {
    this.categoryService.findCategoryById({
      'category-id': this.categoryId as string
    }).subscribe({
      next: (res) => {

        //sans les signals
        // this.categoryRequest = {
        //   name: res.name || '',
        //   description: res.description
        // }

        //Avec signal
        this.categoryRequest.set({
          name: res.name || '',
          description: res.description
        })
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load Category' });
      }
    })
  }
}
