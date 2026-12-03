import { Component, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminAuditLog, AuditAdminService } from './audit-admin.service';

@Component({
  imports: [DatePipe],
  selector: 'app-audit-log',
  styleUrl: './audit-log.css',
  templateUrl: './audit-log.html',
  standalone: true,
})
export class AuditLog {
  readonly logs = signal<AdminAuditLog[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly currentPage = signal(1);
  readonly pageSize = 10;

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.logs().length / this.pageSize))
  );

  readonly paginatedLogs = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.logs().slice(start, start + this.pageSize);
  });

  readonly pageNumbers = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i + 1)
  );

  constructor(private readonly auditService: AuditAdminService) {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    this.auditService.getAll().subscribe({
      next: (res) => {
        this.logs.set(res ?? []);
        this.currentPage.set(1);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(
          err?.error?.message ||
          err?.error?.title ||
          'Unable to load the activity log. Please try again.'
        );
      },
    });
  }

  actionLabel(action: string): string {
    return action.replace(/([a-z])([A-Z])/g, '$1 $2');
  }

  isAlert(log: AdminAuditLog): boolean {
    return (
      log.action.includes('Deleted') ||
      log.action.includes('Failed') ||
      log.action.includes('Deactivated')
    );
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((page) => page + 1);
    }
  }

  previousPage(): void {
    if (this.currentPage() > 1) {
      this.currentPage.update((page) => page - 1);
    }
  }
}
