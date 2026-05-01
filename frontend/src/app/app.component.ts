import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { I18nService } from './core/i18n.service';
import { ThemeService } from './core/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="backdrop" aria-hidden="true">
      <span class="backdrop-orb backdrop-orb--left"></span>
      <span class="backdrop-orb backdrop-orb--right"></span>
      <span class="backdrop-grid"></span>
    </div>

    <div class="shell">
      <header class="topbar">
        <a class="brand" routerLink="/">
          <span class="brand-mark">
            <img src="/branding/logo.jfif" [alt]="copy().app.brandTitle">
          </span>
          <div>
            <strong>{{ copy().app.brandTitle }}</strong>
            <p>{{ copy().app.brandSubtitle }}</p>
          </div>
        </a>

        <nav class="nav">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">{{ copy().app.navRestaurants }}</a>
          <a *ngIf="authService.isClient()" routerLink="/reservations" routerLinkActive="active">{{ copy().app.navBookings }}</a>
          <a *ngIf="authService.isAdminLike()" routerLink="/admin" routerLinkActive="active">{{ copy().app.navAdmin }}</a>
        </nav>

        <div class="session">
          <div class="settings-shell" (click)="$event.stopPropagation()">
            <button
              class="ghost-button settings-trigger"
              type="button"
              [attr.aria-expanded]="settingsOpen"
              (click)="toggleSettings($event)">
              {{ settingsCopy().open }}
            </button>

            <section class="settings-panel" *ngIf="settingsOpen">
              <div class="settings-header">
                <strong>{{ settingsCopy().title }}</strong>
                <button class="settings-close" type="button" (click)="closeSettings()">x</button>
              </div>

              <div class="settings-group">
                <span class="settings-label">{{ settingsCopy().language }}</span>
                <div class="settings-segment">
                  <button
                    class="settings-option"
                    type="button"
                    [class.active]="i18n.language() === 'ru'"
                    (click)="setLanguage('ru')">
                    RU
                  </button>
                  <button
                    class="settings-option"
                    type="button"
                    [class.active]="i18n.language() === 'en'"
                    (click)="setLanguage('en')">
                    EN
                  </button>
                </div>
              </div>

              <div class="settings-group">
                <span class="settings-label">{{ settingsCopy().theme }}</span>
                <div class="settings-segment">
                  <button
                    class="settings-option"
                    type="button"
                    [class.active]="themeService.theme() === 'dark'"
                    (click)="setTheme('dark')">
                    {{ settingsCopy().dark }}
                  </button>
                  <button
                    class="settings-option"
                    type="button"
                    [class.active]="themeService.theme() === 'light'"
                    (click)="setTheme('light')">
                    {{ settingsCopy().light }}
                  </button>
                </div>
              </div>
            </section>
          </div>

          <ng-container *ngIf="authService.isAuthenticated(); else guestActions">
            <div class="session-meta">
              <span class="pill">{{ i18n.roleLabel(authService.role()) }}</span>
              <strong>{{ authService.username() }}</strong>
            </div>
            <button class="ghost-button" type="button" (click)="logout()">{{ copy().app.logout }}</button>
          </ng-container>

          <ng-template #guestActions>
            <a class="ghost-button" routerLink="/login">{{ copy().app.login }}</a>
            <a class="primary-button" routerLink="/register">{{ copy().app.register }}</a>
          </ng-template>
        </div>
      </header>

      <main class="page">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AppComponent {
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly themeService = inject(ThemeService);
  protected readonly copy = this.i18n.copy;
  protected readonly settingsCopy = this.i18n.settings;
  protected settingsOpen = false;
  private readonly router = inject(Router);

  @HostListener('document:click')
  onDocumentClick(): void {
    this.settingsOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/');
  }

  toggleSettings(event: Event): void {
    event.stopPropagation();
    this.settingsOpen = !this.settingsOpen;
  }

  closeSettings(): void {
    this.settingsOpen = false;
  }

  setLanguage(language: 'ru' | 'en'): void {
    this.i18n.setLanguage(language);
  }

  setTheme(theme: 'dark' | 'light'): void {
    this.themeService.setTheme(theme);
  }
}
