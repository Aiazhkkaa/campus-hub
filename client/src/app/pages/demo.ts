import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n';
import { LangSwitch } from '../shared/lang-switch';

const ITEMS = [
  { id: 'event', icon: '🎤', category: 'nav.events', initialCount: 21 },
  { id: 'activity', icon: '📚', category: 'nav.activities', initialCount: 3 },
  { id: 'club', icon: '✳', category: 'nav.clubs', initialCount: 74 },
] as const;
type ItemId = (typeof ITEMS)[number]['id'];

const POLL_OPTIONS = [
  { id: 'pitch', initialVotes: 12 },
  { id: 'design', initialVotes: 8 },
  { id: 'mentoring', initialVotes: 5 },
] as const;
type VoteId = (typeof POLL_OPTIONS)[number]['id'];

@Component({
  selector: 'app-demo',
  imports: [RouterLink, LangSwitch],
  styleUrl: './demo.scss',
  template: `
    <div class="demo">
      <header class="demo-header">
        <div class="container header-inner">
          <a routerLink="/" class="logo" aria-label="CampusHub"><span class="logo-mark" aria-hidden="true">🎓</span>Campus<span>Hub</span></a>
          <div class="row controls">
            <app-lang-switch />
            <button type="button" class="btn btn-secondary btn-sm" (click)="reset()" [disabled]="!hasChanges()">
              {{ t('demo.reset') }}
            </button>
          </div>
        </div>
      </header>

      <main class="container demo-main">
        <div class="welcome">
          <p class="demo-label">{{ t('demo.label') }}</p>
          <h1>{{ t('demo.title') }}</h1>
          <p>{{ t('demo.subtitle') }}</p>
        </div>

        <div class="dashboard">
          <section aria-labelledby="discover">
            <h2 id="discover">{{ t('demo.discover') }}</h2>
            <div class="examples">
              @for (item of items; track item.id) {
                <article class="example">
                  <span class="example-icon" [attr.data-kind]="item.id" aria-hidden="true">{{ item.icon }}</span>
                  <div class="example-copy">
                    <p class="category">{{ t(item.category) }}</p>
                    <h3>{{ t('demo.' + item.id + '.title') }}</h3>
                    <p>{{ t('demo.' + item.id + '.detail') }}</p>
                    <p class="count">{{ t('demo.' + item.id + '.count', { count: item.initialCount + (selected()[item.id] ? 1 : 0) }) }}</p>
                  </div>
                  <button type="button" class="btn action" [class.selected]="selected()[item.id]" (click)="toggle(item.id)">
                    {{ t('demo.' + item.id + (selected()[item.id] ? '.undo' : '.action')) }}
                  </button>
                </article>
              }
            </div>
          </section>

          <div class="side">
            <section class="panel" aria-labelledby="plans">
              <h2 id="plans">{{ t('demo.plans') }}</h2>
              @if (savedItems().length) {
                <ul class="saved">
                  @for (item of savedItems(); track item.id) {
                    <li><span aria-hidden="true">✓</span> {{ t('demo.' + item.id + '.title') }}</li>
                  }
                </ul>
              } @else {
                <p>{{ t('demo.empty') }}</p>
              }
            </section>

            <section class="panel" aria-labelledby="poll">
              <p class="category">{{ t('nav.polls') }}</p>
              <h2 id="poll">{{ t('demo.poll.title') }}</h2>
              <div class="options">
                @for (option of options; track option.id) {
                  <button
                    type="button" class="option" [attr.aria-pressed]="vote() === option.id"
                    (click)="selectVote(option.id)"
                  >
                    <span>{{ t('demo.poll.' + option.id) }}</span>
                    <span>{{ voteCount(option) }}</span>
                  </button>
                }
              </div>
              <p class="count" aria-live="polite">{{ t('demo.poll.total', { count: totalVotes() }) }}</p>
            </section>
          </div>
        </div>

        <p class="sr-only" role="status">{{ status() ? t(status()) : '' }}</p>
      </main>
    </div>
  `,
})
export class DemoPage {
  protected readonly t = inject(I18n).t;
  protected readonly items = ITEMS;
  protected readonly options = POLL_OPTIONS;
  protected readonly selected = signal<Partial<Record<ItemId, boolean>>>({});
  protected readonly vote = signal<VoteId | null>(null);
  protected readonly status = signal('');
  protected readonly savedItems = computed(() => this.items.filter((item) => this.selected()[item.id]));
  protected readonly hasChanges = computed(() => this.savedItems().length > 0 || this.vote() !== null);
  protected readonly totalVotes = computed(() =>
    this.options.reduce((total, option) => total + this.voteCount(option), 0),
  );

  protected toggle(id: ItemId): void {
    const selected = !this.selected()[id];
    this.selected.update((current) => ({ ...current, [id]: selected }));
    this.status.set(selected ? 'demo.saved' : 'demo.removed');
  }

  protected selectVote(id: VoteId): void {
    this.vote.update((current) => (current === id ? null : id));
  }

  protected voteCount(option: (typeof POLL_OPTIONS)[number]): number {
    return option.initialVotes + (this.vote() === option.id ? 1 : 0);
  }

  protected reset(): void {
    this.selected.set({});
    this.vote.set(null);
    this.status.set('demo.resetDone');
  }
}
