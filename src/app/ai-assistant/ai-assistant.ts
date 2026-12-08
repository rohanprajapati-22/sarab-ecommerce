import { Component, inject, signal } from '@angular/core';
import { AiRecommendation, AiRecommendResponse, AiService } from '../ai.service';
import { MenuService } from '../menu.service';
import { MenuItem, UiService } from '../ui.service';
import { ToastService } from '../toast.service';

@Component({
  imports: [],
  selector: 'app-ai-assistant',
  styleUrl: './ai-assistant.css',
  templateUrl: './ai-assistant.html',
  standalone: true,
})
export class AiAssistant {
  private readonly aiService = inject(AiService);
  private readonly menuService = inject(MenuService);
  private readonly toaster = inject(ToastService);
  readonly ui = inject(UiService);

  readonly query = signal('');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly result = signal<AiRecommendResponse | null>(null);
  readonly hasSearched = signal(false);
  readonly menuById = signal<Map<number, MenuItem>>(new Map());

  readonly examples = [
    'Spicy chicken under 15',
    'Vegetarian pasta',
    'Something sweet with chocolate',
    'High protein, low calories',
  ];

  constructor() {
    this.menuService.getMenuItems().subscribe({
      next: (items) => {
        const map = new Map<number, MenuItem>();
        for (const item of items) {
          if (item.id != null) map.set(item.id, item);
        }
        this.menuById.set(map);
      },
    });
  }

  onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    if (this.error()) this.error.set('');
  }

  useExample(text: string): void {
    if (this.loading()) return;
    this.query.set(text);
    this.ask();
  }

  ask(): void {
    const query = this.query().trim();
    if (!query) {
      this.error.set('Tell me what you are craving first.');
      return;
    }
    if (this.loading()) return;

    this.loading.set(true);
    this.error.set('');

    const cartMenuIds = this.ui
      .cartItems()
      .map((cartItem) => cartItem.item.id)
      .filter((id): id is number => typeof id === 'number');

    this.aiService.recommend({ query, cartMenuIds, maxResults: 4 }).subscribe({
      next: (response) => {
        this.result.set(response);
        this.hasSearched.set(true);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.hasSearched.set(true);
        this.result.set(null);
        this.error.set(
          err?.status === 429
            ? 'Too many AI requests. Please wait a minute and try again.'
            : 'The AI assistant is unavailable right now. Please try the regular menu below.'
        );
      },
    });
  }

  itemFor(recommendation: AiRecommendation): MenuItem | undefined {
    return this.menuById().get(recommendation.menuId);
  }

  categoryFor(recommendation: AiRecommendation): string {
    return this.itemFor(recommendation)?.category ?? '';
  }

  priceFor(recommendation: AiRecommendation): string {
    const item = this.itemFor(recommendation);
    return item ? this.ui.formatPrice(item.price) : '';
  }

  addToCart(recommendation: AiRecommendation): void {
    const item = this.itemFor(recommendation);
    if (!item) {
      this.toaster.error('This dish is no longer available.');
      return;
    }
    this.ui.addToCart(item, 1);
    this.toaster.success(`${item.title} added to cart.`);
  }

  openItem(recommendation: AiRecommendation): void {
    const item = this.itemFor(recommendation);
    if (item) this.ui.openMenu(item);
  }
}
