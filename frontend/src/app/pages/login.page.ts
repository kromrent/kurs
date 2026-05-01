import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { ApiErrorResponse } from '../models/api.models';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="form-shell">
      <div class="form-copy">
        <span class="eyebrow">{{ copy().login.eyebrow }}</span>
        <h1>{{ copy().login.title }}</h1>
        <p>
          {{ copy().login.demoLabel }}
          <code>admin / admin123</code>,
          <code>manager / manager123</code>,
          <code>anna&#64;example.com / client123</code>.
        </p>
      </div>

      <form class="form-card" [formGroup]="form" (ngSubmit)="submit()">
        <h2>{{ copy().login.formTitle }}</h2>
        <label>
          <span>{{ copy().login.username }}</span>
          <input type="text" formControlName="username" placeholder="anna@example.com">
        </label>

        <label>
          <span>{{ copy().login.password }}</span>
          <input type="password" formControlName="password" placeholder="client123">
        </label>

        <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>

        <button class="primary-button" type="submit" [disabled]="form.invalid || submitting">
          {{ submitting ? copy().login.submitting : copy().login.submit }}
        </button>

        <p class="muted">
          {{ copy().login.noAccount }}
          <a routerLink="/register">{{ copy().login.createOne }}</a>
        </p>
      </form>
    </section>
  `
})
export class LoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;
  private readonly router = inject(Router);

  submitting = false;
  errorMessage = '';

  readonly form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    this.authService.login(this.form.getRawValue() as { username: string; password: string }).subscribe({
      next: () => {
        this.submitting = false;
        this.router.navigateByUrl('/');
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
        this.submitting = false;
      }
    });
  }

  private extractMessage(error: { error?: ApiErrorResponse }): string {
    return error.error?.message || this.copy().login.failed;
  }
}
