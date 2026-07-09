import { Component, inject } from '@angular/core';
import { Button } from 'primeng/button';
import { RouterOutlet } from '@angular/router';
import { TokenService } from '../../../core/token/token-service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [Button, RouterOutlet],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard {

  //Pour appeler logout()
  private readonly tokenService = inject(TokenService);

  // ↑ async/await car logout() retourne un Promise
  protected async logout() {
    await this.tokenService.logout();
  }

}


// Modification 1 — AdminDashboard (espace admin)
//AVANT :
//   /administration → TenantList directement
//   → Pas de menu, pas de bouton logout
//
// APRÈS :
//   /administration → AdminDashboard (layout)
//                       ├── Menu avec bouton Logout
//                       └── router-outlet
//                               └── TenantList (path: '')

