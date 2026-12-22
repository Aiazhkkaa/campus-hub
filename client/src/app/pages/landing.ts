import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n';
import { LangSwitch } from '../shared/lang-switch';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, LangSwitch],
  styleUrl: './landing.scss',
  template: `
    <div class="site">
      <div class="container">
        <header class="site-header">
          <a class="logo" routerLink="/" aria-label="CampusHub"><span class="logo-mark" aria-hidden="true">🎓</span>Campus<span>Hub</span></a>
          <div class="row account">
            <app-lang-switch />
            <a routerLink="/login" class="btn btn-ghost">{{ t('landing.login') }}</a>
          </div>
        </header>

        <main>
          <section class="intro" aria-labelledby="intro-title">
            <div class="intro-copy">
              <p class="eyebrow">{{ t('landing.pill') }}</p>
              <h1 id="intro-title">{{ t('landing.title1') }} <span>{{ t('landing.title2') }}</span></h1>
              <p class="intro-lead">{{ t('landing.lead') }}</p>
              <div class="row">
                <a routerLink="/demo" class="btn btn-lg primary">{{ t('landing.demo') }} <span aria-hidden="true">↗</span></a>
                <a routerLink="/register" class="btn btn-lg btn-secondary">{{ t('landing.start') }}</a>
              </div>
            </div>
            <div class="intro-visual">
              <img src="campus-life.webp" alt="" width="1400" height="1050" fetchpriority="high" />
            </div>
          </section>

          <section class="features" aria-labelledby="features-title">
            <h2 id="features-title">{{ t('landing.features') }}</h2>
            <div class="feature-grid">
              @for (feature of features; track feature.id) {
                <article class="feature">
                  <span class="feature-icon" aria-hidden="true">{{ feature.icon }}</span>
                  <h3>{{ t('landing.' + feature.id + '.title') }}</h3>
                  <p>{{ t('landing.' + feature.id + '.text') }}</p>
                </article>
              }
            </div>
          </section>

          <section class="pilot" aria-labelledby="pilot-title">
            <div>
              <h2 id="pilot-title">{{ t('landing.pilot.title') }}</h2>
              <p>{{ t('landing.pilot.text') }}</p>
            </div>
            <a routerLink="/demo" class="btn btn-lg btn-secondary">{{ t('landing.demo') }} <span aria-hidden="true">↗</span></a>
          </section>
        </main>

        <footer>CampusHub</footer>
      </div>
    </div>
  `,
})
export class LandingPage {
  protected readonly t = inject(I18n).t;
  protected readonly features = [
    { id: 'f1', icon: '🤝' },
    { id: 'f2', icon: '📅' },
    { id: 'f3', icon: '✳' },
  ];
}
