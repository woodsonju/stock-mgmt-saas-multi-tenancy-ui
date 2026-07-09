import { Component, inject, OnInit, signal } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TenantResponse } from '../../../api-services/models/tenant-response';
import { PageResponseTenantResponse } from '../../../api-services/models/page-response-tenant-response';
import { TenantService } from '../../../api-services/services';
import { MessageService } from 'primeng/api';
import { Toast } from 'primeng/toast';
import { Tooltip } from 'primeng/tooltip';

@Component({
  selector: 'app-tenant-list',
  imports: [TableModule, Toast, Tooltip],
  templateUrl: './tenant-list.html',
  styleUrl: './tenant-list.scss',
  providers: [MessageService],
})
export class TenantList implements OnInit {
  // protected tenants: TenantResponse[] = [];  //Sans signal
  // Utilisations des signals
  protected tenants = signal<TenantResponse[]>([]);

  private tenantPage: PageResponseTenantResponse = {};

  private readonly tenantService = inject(TenantService);

  private readonly messageService = inject(MessageService);

  ngOnInit(): void {
    this.loadTenants();
  }

  private loadTenants() {
    this.tenantService
      .findAllTenants({
        page: 0,
        size: 10,
      })
      .subscribe({
        next: (res: PageResponseTenantResponse) => {
          this.tenantPage = res;
          // this.tenants = res.content || [];  //sans signal
          this.tenants.set(res.content || []); //avec signal
          // ↑ .set() au lieu de this.tenants = ...
        },
        error: (e) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error loading tenants',
          });
        },
      });
  }

  protected approveTenant(tenantId: string) {
    this.tenantService.approveTenant({
      'tenant-id': tenantId,
    }).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Tenant approved successfully' });
        this.loadTenants();
      },
      error: (e) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error approving tenant' });
      }
    })
  }

  protected deactivateTenant(tenantId: string) {
    this.tenantService.deactivateTenant({
      'tenant-id': tenantId,
    }).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Tenant deactivated successfully' });
        this.loadTenants();
      },
      error: (e) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error deactivating tenant' });
      }
    })
  }

  protected suspendTenant(tenantId: string) {
    this.tenantService.suspendTenant({
      'tenant-id': tenantId,
    }).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Tenant suspended successfully' });
        this.loadTenants();
      },
      error: (e) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error suspending tenant' });
      }
    })
  }

  protected activateTenant(tenantId: string) {
      this.tenantService.activateTenant({
        'tenant-id': tenantId,
      }).subscribe({
        next: (res) => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Tenant activated successfully' });
          this.loadTenants();
        },
        error: (e) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error activating tenant' });
        }
      })
  }
}
