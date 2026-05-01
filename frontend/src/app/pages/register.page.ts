import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { ApiErrorResponse } from '../models/api.models';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="form-shell">
      <div class="form-copy">
        <span class="eyebrow">{{ copy().register.eyebrow }}</span>
        <h1>{{ copy().register.title }}</h1>
        <p>{{ copy().register.copy }}</p>
      </div>

      <form class="form-card" [formGroup]="form" (ngSubmit)="submit()">
        <h2>{{ copy().register.formTitle }}</h2>
        <label>
          <span>{{ copy().register.fullName }}</span>
          <input type="text" formControlName="fullName" placeholder="Anna Petrova">
        </label>

        <label>
          <span>{{ copy().register.phone }}</span>
          <input type="tel" inputmode="tel" autocomplete="tel" formControlName="phone" placeholder="+79990000000">
          <small class="field-error" *ngIf="phoneError()">{{ phoneError() }}</small>
        </label>

        <label>
          <span>{{ copy().register.email }}</span>
          <input type="email" autocomplete="email" formControlName="email" placeholder="anna@example.com">
          <small class="field-error" *ngIf="emailError()">{{ emailError() }}</small>
        </label>

        <label>
          <span>{{ copy().register.password }}</span>
          <input type="password" formControlName="password" [placeholder]="copy().register.passwordPlaceholder">
        </label>

        <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>

        <button class="primary-button" type="submit" [disabled]="form.invalid || submitting">
          {{ submitting ? copy().register.submitting : copy().register.submit }}
        </button>

        <p class="muted">
          {{ copy().register.alreadyRegistered }}
          <a routerLink="/login">{{ copy().register.login }}</a>
        </p>
      </form>
    </section>
  `
})
export class RegisterPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;
  private readonly router = inject(Router);

  submitting = false;
  errorMessage = '';
  private readonly phonePattern = /^\+?[0-9][0-9\s().-]{8,18}[0-9]$/;

  readonly form = this.formBuilder.group({
    fullName: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(this.phonePattern)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.errorMessage = '';

    const value = this.form.getRawValue();
    this.authService.register({
      fullName: String(value.fullName).trim(),
      phone: String(value.phone).trim(),
      email: String(value.email).trim().toLowerCase(),
      password: String(value.password)
    }).subscribe({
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
    return error.error?.message || this.copy().register.failed;
  }

  phoneError(): string {
    const control = this.form.controls.phone;
    if (!control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return this.i18n.language() === 'ru' ? 'Введите телефон.' : 'Enter a phone number.';
    }

    return this.i18n.language() === 'ru'
      ? 'Введите корректный телефон, например +79990000000.'
      : 'Enter a valid phone number, for example +79990000000.';
  }

  emailError(): string {
    const control = this.form.controls.email;
    if (!control.touched || !control.errors) {
      return '';
    }

    if (control.errors['required']) {
      return this.i18n.language() === 'ru' ? 'Введите почту.' : 'Enter an email address.';
    }

    return this.i18n.language() === 'ru'
      ? 'Введите корректную почту, например anna@example.com.'
      : 'Enter a valid email address, for example anna@example.com.';
  }
}
