import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { I18nService } from '../core/i18n.service';
import { ReservationsService } from '../core/reservations.service';
import { RestaurantsService } from '../core/restaurants.service';
import { ApiErrorResponse, DishModel, ReservationModel } from '../models/api.models';

const RESERVATION_MANAGEMENT_HOURS = 5;
const RESERVATION_MANAGEMENT_MS = RESERVATION_MANAGEMENT_HOURS * 60 * 60 * 1000;

@Component({
  selector: 'app-my-reservations-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-header">
      <div>
        <span class="eyebrow">{{ copy().reservations.eyebrow }}</span>
        <h1>{{ copy().reservations.title }}</h1>
        <p class="muted">{{ copy().reservations.copy }}</p>
      </div>
      <button class="ghost-button" type="button" (click)="loadReservations()">{{ copy().reservations.refresh }}</button>
    </section>

    <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>
    <p class="feedback" *ngIf="loading">{{ copy().reservations.loading }}</p>

    <section class="card" *ngIf="!loading && reservations.length === 0">
      <h2>{{ emptyStateTitle() }}</h2>
      <p class="muted">{{ emptyStateCopy() }}</p>
    </section>

    <div class="card-grid" *ngIf="!loading && reservations.length > 0">
      <article class="card reservation-card" *ngFor="let reservation of reservations">
        <div class="card-head">
          <div>
            <span class="pill">{{ i18n.statusLabel(reservation.status) }}</span>
            <h2>{{ reservation.restaurantName }}</h2>
          </div>
          <strong>{{ copy().reservations.table }} {{ reservation.tableNumber }}</strong>
        </div>

        <div class="reservation-meta">
          <span>{{ reservation.reservationDate }}</span>
          <span>{{ reservation.startTime }} - {{ reservation.endTime }}</span>
          <span>{{ reservation.guestCount }} {{ copy().reservations.guests }}</span>
        </div>

        <div class="reservation-content">
          <section class="reservation-section">
            <span class="field-label reservation-label">{{ commentLabel() }}</span>
            <p class="reservation-comment">{{ reservation.comment || noCommentLabel() }}</p>
          </section>

          <section class="reservation-section">
            <span class="field-label reservation-label">{{ dishesLabel() }}</span>
            <div class="reservation-chip-row" *ngIf="reservation.dishes.length > 0; else noDishes">
              <span class="info-chip" *ngFor="let dish of reservation.dishes">{{ dish.name }}</span>
            </div>

            <ng-template #noDishes>
              <p class="reservation-comment">{{ noDishesLabel() }}</p>
            </ng-template>
          </section>
        </div>

        <div class="reservation-actions" *ngIf="reservation.status !== 'COMPLETED'; else completedReservation">
          <ng-container *ngIf="canManageReservation(reservation); else reservationLocked">
            <button class="ghost-button reservation-action" type="button" (click)="requestEdit(reservation)">
              {{ editActionLabel() }}
            </button>
            <button class="ghost-button danger reservation-action" type="button" (click)="requestCancel(reservation)">
              {{ copy().reservations.cancel }}
            </button>
          </ng-container>

          <ng-template #reservationLocked>
            <p class="muted reservation-restriction">{{ reservationRestrictionLabel(reservation) }}</p>
          </ng-template>
        </div>

        <ng-template #completedReservation>
          <p class="muted reservation-restriction">{{ completedReservationLabel() }}</p>
        </ng-template>
      </article>
    </div>

    <section class="dialog-backdrop" *ngIf="reservationToCancel" (click)="dismissCancel()">
      <article class="dialog-card" (click)="$event.stopPropagation()">
        <div class="dialog-head">
          <div>
            <span class="eyebrow">{{ copy().reservations.cancel }}</span>
            <h2>{{ confirmCancelTitle() }}</h2>
          </div>
          <button class="settings-close" type="button" (click)="dismissCancel()">x</button>
        </div>

        <p class="muted">{{ confirmCancelCopy() }}</p>
        <p class="feedback error" *ngIf="cancelErrorMessage">{{ cancelErrorMessage }}</p>

        <div class="dialog-actions">
          <button class="ghost-button" type="button" (click)="dismissCancel()">
            {{ keepBookingLabel() }}
          </button>

          <button class="primary-button" type="button" [disabled]="cancelling" (click)="confirmCancel()">
            {{ cancelling ? cancellingLabel() : confirmCancelActionLabel() }}
          </button>
        </div>
      </article>
    </section>

    <section class="dialog-backdrop" *ngIf="reservationToEdit" (click)="dismissEdit()">
      <article class="dialog-card dialog-card--wide" (click)="$event.stopPropagation()">
        <div class="dialog-head">
          <div>
            <span class="eyebrow">{{ editActionLabel() }}</span>
            <h2>{{ editDialogTitle() }}</h2>
          </div>
          <button class="settings-close" type="button" (click)="dismissEdit()">x</button>
        </div>

        <div class="reservation-edit-summary" *ngIf="reservationToEdit">
          <span>{{ reservationToEdit.restaurantName }}</span>
          <span>{{ reservationToEdit.reservationDate }}</span>
          <span>{{ reservationToEdit.startTime }} - {{ reservationToEdit.endTime }}</span>
          <span>{{ copy().reservations.table }} {{ reservationToEdit.tableNumber }}</span>
        </div>

        <p class="feedback" *ngIf="editLoading">{{ editLoadingLabel() }}</p>
        <p class="feedback error" *ngIf="editErrorMessage">{{ editErrorMessage }}</p>

        <form class="reservation-edit-form" *ngIf="reservationToEdit && !editLoading" [formGroup]="editForm" (ngSubmit)="saveEdit()">
          <section class="booking-section">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.guests }}</span>
                <p class="muted">{{ editGuestsHint() }}</p>
              </div>
            </div>

            <div class="guest-stepper">
              <button
                class="stepper-button"
                type="button"
                (click)="changeEditGuests(-1)"
                [disabled]="editGuestCount() <= 1 || editSaving">
                -
              </button>

              <div class="guest-stepper-value">
                <strong>{{ editGuestCount() }}</strong>
                <span>{{ copy().details.guests }}</span>
              </div>

              <button
                class="stepper-button"
                type="button"
                (click)="changeEditGuests(1)"
                [disabled]="editGuestCount() >= editMaxGuests || editSaving">
                +
              </button>
            </div>
          </section>

          <section class="booking-section">
            <span class="field-label">{{ commentLabel() }}</span>
            <textarea rows="4" formControlName="comment" [placeholder]="editCommentPlaceholder()"></textarea>
          </section>

          <section class="booking-section wide">
            <span class="field-label">{{ dishesLabel() }}</span>
            <div class="checkbox-grid" *ngIf="editAvailableDishes.length > 0; else emptyDishCatalog">
              <label class="check-card" *ngFor="let dish of editAvailableDishes">
                <input
                  type="checkbox"
                  [checked]="editSelectedDishIds.includes(dish.id)"
                  [disabled]="editSaving"
                  (change)="toggleEditDishSelection(dish.id, $event)">
                <span>{{ dish.name }} / {{ dish.price | number: '1.2-2' }} $</span>
              </label>
            </div>

            <ng-template #emptyDishCatalog>
              <p class="reservation-comment">{{ noDishesLabel() }}</p>
            </ng-template>
          </section>

          <div class="dialog-actions wide">
            <button class="ghost-button" type="button" (click)="dismissEdit()">
              {{ keepBookingLabel() }}
            </button>

            <button class="primary-button" type="submit" [disabled]="editSaving || editForm.invalid">
              {{ editSaving ? savingEditLabel() : saveEditLabel() }}
            </button>
          </div>
        </form>
      </article>
    </section>
  `
})
export class MyReservationsPageComponent implements OnInit {
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;
  private readonly reservationsService = inject(ReservationsService);
  private readonly restaurantsService = inject(RestaurantsService);
  private readonly formBuilder = inject(FormBuilder);

  reservations: ReservationModel[] = [];
  loading = false;
  errorMessage = '';
  reservationToCancel: ReservationModel | null = null;
  reservationToEdit: ReservationModel | null = null;
  cancelling = false;
  editLoading = false;
  editSaving = false;
  cancelErrorMessage = '';
  editErrorMessage = '';
  editAvailableDishes: DishModel[] = [];
  editSelectedDishIds: number[] = [];
  editMaxGuests = 1;

  readonly editForm = this.formBuilder.group({
    guestCount: [1, [Validators.required, Validators.min(1)]],
    comment: ['']
  });

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.loading = true;
    this.errorMessage = '';

    this.reservationsService.getMyReservations().subscribe({
      next: (reservations) => {
        this.reservations = reservations.filter((reservation) => reservation.status !== 'CANCELLED');
        this.loading = false;
        this.resetCancelState();
        this.resetEditState();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
        this.loading = false;
        this.cancelling = false;
        this.editSaving = false;
        this.editLoading = false;
      }
    });
  }

  canManageReservation(reservation: ReservationModel): boolean {
    if (reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED') {
      return false;
    }

    return this.timeUntilReservationStart(reservation) >= RESERVATION_MANAGEMENT_MS;
  }

  requestCancel(reservation: ReservationModel): void {
    if (!this.canManageReservation(reservation)) {
      this.errorMessage = this.reservationRestrictionLabel(reservation);
      return;
    }

    this.reservationToCancel = reservation;
    this.cancelErrorMessage = '';
    this.errorMessage = '';
  }

  dismissCancel(): void {
    if (this.cancelling) {
      return;
    }

    this.resetCancelState();
  }

  confirmCancel(): void {
    if (!this.reservationToCancel) {
      return;
    }

    const reservationId = this.reservationToCancel.id;
    this.cancelling = true;
    this.cancelErrorMessage = '';
    this.errorMessage = '';

    this.reservationsService.cancelReservation(reservationId).subscribe({
      next: () => this.loadReservations(),
      error: (error) => {
        this.cancelErrorMessage = this.extractMessage(error);
        this.cancelling = false;
      }
    });
  }

  requestEdit(reservation: ReservationModel): void {
    if (!this.canManageReservation(reservation)) {
      this.errorMessage = this.reservationRestrictionLabel(reservation);
      return;
    }

    this.reservationToEdit = reservation;
    this.editLoading = true;
    this.editSaving = false;
    this.editErrorMessage = '';
    this.errorMessage = '';
    this.editAvailableDishes = [...reservation.dishes];
    this.editSelectedDishIds = reservation.dishes.map((dish) => dish.id);
    this.editMaxGuests = Math.max(reservation.guestCount, 1);
    this.editForm.patchValue({
      guestCount: reservation.guestCount,
      comment: reservation.comment || ''
    }, { emitEvent: false });

    this.restaurantsService.getById(reservation.restaurantId).subscribe({
      next: (restaurant) => {
        this.editAvailableDishes = restaurant.dishes;
        this.editMaxGuests = restaurant.tables.find((table) => table.id === reservation.tableId)?.seats
          ?? Math.max(reservation.guestCount, 1);

        if (this.editGuestCount() > this.editMaxGuests) {
          this.editForm.patchValue({ guestCount: this.editMaxGuests }, { emitEvent: false });
        }

        this.editLoading = false;
      },
      error: (error) => {
        this.editErrorMessage = this.extractMessage(error);
        this.editLoading = false;
      }
    });
  }

  dismissEdit(): void {
    if (this.editSaving) {
      return;
    }

    this.resetEditState();
  }

  changeEditGuests(delta: number): void {
    const nextValue = Math.max(1, Math.min(this.editMaxGuests, this.editGuestCount() + delta));
    this.editForm.patchValue({ guestCount: nextValue });
  }

  editGuestCount(): number {
    return Number(this.editForm.controls.guestCount.value || 1);
  }

  editGuestsHint(): string {
    return this.i18n.language() === 'ru'
      ? `До ${this.editMaxGuests} гостей`
      : `Up to ${this.editMaxGuests} guests`;
  }

  toggleEditDishSelection(dishId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.editSelectedDishIds = checked
      ? [...this.editSelectedDishIds, dishId]
      : this.editSelectedDishIds.filter((id) => id !== dishId);
  }

  saveEdit(): void {
    if (!this.reservationToEdit) {
      return;
    }
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    if (this.editGuestCount() > this.editMaxGuests) {
      this.editErrorMessage = this.i18n.language() === 'ru'
        ? 'Количество гостей превышает вместимость выбранного столика.'
        : 'Guest count exceeds the selected table capacity.';
      return;
    }

    this.editSaving = true;
    this.editErrorMessage = '';

    this.reservationsService.updateReservation(this.reservationToEdit.id, {
      guestCount: this.editGuestCount(),
      comment: String(this.editForm.controls.comment.value || ''),
      dishIds: this.editSelectedDishIds
    }).subscribe({
      next: () => this.loadReservations(),
      error: (error) => {
        this.editErrorMessage = this.extractMessage(error);
        this.editSaving = false;
      }
    });
  }

  reservationRestrictionLabel(reservation: ReservationModel): string {
    if (reservation.status === 'COMPLETED') {
      return this.completedReservationLabel();
    }

    const deadline = this.managementDeadline(reservation);
    return this.i18n.language() === 'ru'
      ? `Изменение и отмена доступны только до ${this.formatDeadline(deadline)}.`
      : `Editing and cancellation are available only until ${this.formatDeadline(deadline)}.`;
  }

  completedReservationLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'Бронь завершена, изменение и отмена недоступны.'
      : 'This booking is completed and can no longer be changed.';
  }

  emptyStateTitle(): string {
    return this.i18n.language() === 'ru' ? 'Активных броней нет' : 'No active bookings';
  }

  emptyStateCopy(): string {
    return this.i18n.language() === 'ru'
      ? 'После отмены бронь исчезает из текущего списка. Новую запись можно оформить на странице ресторана.'
      : 'Cancelled bookings are removed from this list. You can create a new one on the restaurant page.';
  }

  commentLabel(): string {
    return this.i18n.language() === 'ru' ? 'Комментарий' : 'Comment';
  }

  noCommentLabel(): string {
    return this.i18n.language() === 'ru' ? 'Без комментария' : 'No comment';
  }

  dishesLabel(): string {
    return this.i18n.language() === 'ru' ? 'Предзаказанные блюда' : 'Pre-ordered dishes';
  }

  noDishesLabel(): string {
    return this.i18n.language() === 'ru' ? 'Без предзаказа' : 'No dishes selected';
  }

  editActionLabel(): string {
    return this.i18n.language() === 'ru' ? 'Изменить заказ' : 'Edit booking';
  }

  editDialogTitle(): string {
    return this.i18n.language() === 'ru'
      ? 'Изменение заказа'
      : 'Update booking';
  }

  editLoadingLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'Загружаем данные для редактирования...'
      : 'Loading booking details for editing...';
  }

  editCommentPlaceholder(): string {
    return this.i18n.language() === 'ru'
      ? 'Например: место у окна, подача без орехов, особый повод...'
      : 'For example: window seat, no nuts, special occasion...';
  }

  saveEditLabel(): string {
    return this.i18n.language() === 'ru' ? 'Сохранить изменения' : 'Save changes';
  }

  savingEditLabel(): string {
    return this.i18n.language() === 'ru' ? 'Сохраняем...' : 'Saving...';
  }

  confirmCancelTitle(): string {
    return this.i18n.language() === 'ru'
      ? 'Вы точно хотите отменить бронирование?'
      : 'Do you really want to cancel this booking?';
  }

  confirmCancelCopy(): string {
    if (!this.reservationToCancel) {
      return '';
    }

    const reservation = this.reservationToCancel;
    return this.i18n.language() === 'ru'
      ? `${reservation.restaurantName}, столик ${reservation.tableNumber}, ${reservation.reservationDate} ${reservation.startTime} - ${reservation.endTime}.`
      : `${reservation.restaurantName}, table ${reservation.tableNumber}, ${reservation.reservationDate} ${reservation.startTime} - ${reservation.endTime}.`;
  }

  keepBookingLabel(): string {
    return this.i18n.language() === 'ru' ? 'Назад' : 'Back';
  }

  confirmCancelActionLabel(): string {
    return this.i18n.language() === 'ru' ? 'Да, отменить' : 'Yes, cancel';
  }

  cancellingLabel(): string {
    return this.i18n.language() === 'ru' ? 'Отменяем...' : 'Cancelling...';
  }

  private timeUntilReservationStart(reservation: ReservationModel): number {
    return this.reservationStartDate(reservation).getTime() - Date.now();
  }

  private managementDeadline(reservation: ReservationModel): Date {
    return new Date(this.reservationStartDate(reservation).getTime() - RESERVATION_MANAGEMENT_MS);
  }

  private reservationStartDate(reservation: ReservationModel): Date {
    const [year, month, day] = reservation.reservationDate.split('-').map((part) => Number(part));
    const [hours, minutes, seconds] = reservation.startTime.split(':').map((part) => Number(part));
    return new Date(year, month - 1, day, hours, minutes, seconds || 0);
  }

  private formatDeadline(date: Date): string {
    return new Intl.DateTimeFormat(this.i18n.language() === 'ru' ? 'ru-RU' : 'en-US', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  private resetCancelState(): void {
    this.reservationToCancel = null;
    this.cancelErrorMessage = '';
    this.cancelling = false;
  }

  private resetEditState(): void {
    this.reservationToEdit = null;
    this.editAvailableDishes = [];
    this.editSelectedDishIds = [];
    this.editMaxGuests = 1;
    this.editErrorMessage = '';
    this.editLoading = false;
    this.editSaving = false;
    this.editForm.reset({
      guestCount: 1,
      comment: ''
    }, { emitEvent: false });
  }

  private extractMessage(error: { error?: ApiErrorResponse }): string {
    return error.error?.message || this.copy().common.requestFailed;
  }
}
