import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth/auth-guard';
import { platformAdminGuard } from './core/guards/platform-admin/platform-admin-guard';
import { tenantCheckerGuard } from './core/guards/tenant/tenant-checker-guard';

export const routes: Routes = [
  // Routes PUBLIQUES
  {
    path: '',
    loadComponent: () => import('./features/public/home/home').then(m=> m.Home),

  },
  // Route ADMIN
  {
    path: 'login',
    loadComponent: () => import('./features/public/login/login').then(m=> m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/public/register/register').then(m=> m.Register)

  },
  {
    path: 'administration',
    //il faut que l'utilisateur soit authentifié et un role plateforme admin
    canActivate: [authGuard, platformAdminGuard],
    // AdminDashboard = nouveau layout parent avec menu + router-outlet
    loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard').then(m => m.AdminDashboard),
    children: [
      {
        // path vide = route par défaut
        // /administration → affiche TenantList
        // dans le router-outlet du AdminDashboard
        path: '',
        loadComponent: () => import('./features/admin/tenant-list/tenant-list').then(m=> m.TenantList)
      }
    ]
  },
  // Route TENANT — avec enfants imbriqués
  {
    path: 'app',
    canActivate: [authGuard, tenantCheckerGuard],
    loadComponent: () => import('./features/tenant/dashboard/dashboard').then(m=> m.Dashboard),
    children: [
      // ↑ Routes ENFANTS chargées dans le router-outlet
      //   du Dashboard

      // Catégories
      {
        path: 'categories',
        loadComponent: () =>import('./features/tenant/category-list/category-list').then(m=> m.CategoryList)
      },
      {
        // créer une category
        path: 'manage-category',
        loadComponent: () => import('./features/tenant/category-list/manage-category/manage-category').then(m=> m.ManageCategory),
      },
      {
        //modifier une category
        path: 'manage-category/:categoryId',
        loadComponent: () => import('./features/tenant/category-list/manage-category/manage-category').then(m=> m.ManageCategory),
      },
      // Produits
      {
        path: 'products',
        loadComponent: () =>import('./features/tenant/product-list/product-list').then(m=> m.ProductList)
      },
      {
        path: 'manage-product',
        loadComponent: () => import('./features/tenant/product-list/manage-product/manage-product').then(m=> m.ManageProduct),
      },
      {
        path: 'manage-product/:productId',
        loadComponent: () => import('./features/tenant/product-list/manage-product/manage-product').then(m=> m.ManageProduct),
      },
      // Mouvements de stock
      {
        path: 'stock-mvts',
        loadComponent: () => import('./features/tenant/stock-mvt/stock-mvt').then(m=> m.StockMvt)
      },
      {
        path: 'manage-stock-mvt',
        loadComponent: () => import('./features/tenant/stock-mvt/manage-stock-mvt/manage-stock-mvt').then(m=> m.ManageStockMvt),
      },
      {
        path: 'manage-stock-mvt/:stockMvtId',
        loadComponent: () => import('./features/tenant/stock-mvt/manage-stock-mvt/manage-stock-mvt').then(m=> m.ManageStockMvt),
      },
      {
        path: 'user-list',
        loadComponent: () => import('./features/tenant/user-list/user-list').then(m => m.UserList),
      },
      {
        path: 'manage-user',
        loadComponent: () => import('./features/tenant/user-list/manage-user/manage-user').then(m => m.ManageUser)
      },
      {
        path: 'manage-user/:userId',
        loadComponent: () => import('./features/tenant/user-list/manage-user/manage-user').then(m => m.ManageUser)
      }
    ]
  }
];

/*
Architecture finale des routes
    /                    → Home (public)
    /login               → Login (public)
    /register            → Register (public)

    /administration      → AdminDashboard
      canActivate: [authGuard, platformAdminGuard]
      ├── Menu + bouton Logout
      └── router-outlet
            └── / (path: '') → TenantList

    /app                 → Dashboard (tenant)
      canActivate: [authGuard, tenantGuard]
      ├── Menu (Categories, Products, Stock, Users)
      ├── Bouton Logout
      └── router-outlet
            ├── /categories    → CategoryList
            ├── /products      → ProductList
            ├── /stock-mvts    → StockMvt
            ├── /user-list     → UserList
            └── /manage-xxx    → Formulaires
 */
