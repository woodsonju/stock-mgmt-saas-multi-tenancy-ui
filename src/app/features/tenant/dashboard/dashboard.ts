import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { Button } from 'primeng/button';
import { TokenService } from '../../../core/token/token-service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterOutlet, Button],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {

  private readonly roouter = inject(Router);

  protected tokenService = inject(TokenService);

  protected navigateTo(c: string) {
    if(c === 'product') {
      // → navigue vers /app/categories
      this.roouter.navigate(['app/products']);
    }else if(c === 'category') {
      // → navigue vers /app/products
      this.roouter.navigate(['app', 'categories']); //On peut aussi passer des segments de notre url (route)
    }else if(c === 'stock-mvt') {
      // → navigue vers /app/stock-mvt
      this.roouter.navigate(['app', 'stock-mvts']);
    } else if(c === 'user-list') {
      // → navigue vers /app/user-list
      this.roouter.navigate(['app', 'user-list']);
    }
  }

  protected async logout() {
    await this.tokenService.logout();
  }
}
