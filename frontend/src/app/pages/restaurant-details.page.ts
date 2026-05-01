import { CommonModule } from '@angular/common';
import { Component, OnInit, effect, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { I18nService } from '../core/i18n.service';
import { getRestaurantGallery } from '../core/restaurant-gallery';
import { ReservationsService } from '../core/reservations.service';
import { RestaurantsService } from '../core/restaurants.service';
import { ApiErrorResponse, RestaurantDetails, TableModel, TableOccupation } from '../models/api.models';

interface BookingDateOption {
  value: string;
  day: string;
  weekday: string;
  badge: string;
  fullLabel: string;
}

const SLOT_STEP_MINUTES = 30;
const DEFAULT_DURATION_MINUTES = 120;
const DATE_OPTION_COUNT = 10;

@Component({
  selector: 'app-restaurant-details-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <a class="ghost-button back-link" routerLink="/">{{ copy().details.back }}</a>

    <p class="feedback" *ngIf="loading">{{ copy().details.loading }}</p>
    <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>

    <ng-container *ngIf="restaurant">
      <section class="details-hero" *ngIf="galleryImages.length; else detailsHeaderOnly">
        <article class="details-gallery">
          <div class="details-gallery-main">
            <img
              class="details-gallery-image"
              [src]="galleryImages[activeImageIndex]"
              [alt]="restaurant.name">

            <div class="details-gallery-overlay">
              <span class="eyebrow">{{ restaurant.cuisine }}</span>
              <h1>{{ restaurant.name }}</h1>
              <p>{{ restaurant.address }} / {{ restaurant.workingHours }}</p>
            </div>

            <div class="hero-card compact details-rating-card">
              <p>{{ copy().details.rating }}</p>
              <strong>{{ restaurant.rating | number: '1.1-1' }} / 5</strong>
            </div>
          </div>

          <div class="details-gallery-thumbs" *ngIf="galleryImages.length > 1">
            <button
              class="details-thumb"
              type="button"
              *ngFor="let image of galleryImages; let index = index"
              [class.active]="index === activeImageIndex"
              (click)="setActiveImage(index)">
              <img [src]="image" [alt]="restaurant.name + ' ' + (index + 1)">
            </button>
          </div>
        </article>
      </section>

      <ng-template #detailsHeaderOnly>
        <section class="page-header">
          <div>
            <span class="eyebrow">{{ restaurant.cuisine }}</span>
            <h1>{{ restaurant.name }}</h1>
            <p class="muted">{{ restaurant.address }} / {{ restaurant.workingHours }}</p>
          </div>
          <div class="hero-card compact">
            <p>{{ copy().details.rating }}</p>
            <strong>{{ restaurant.rating | number: '1.1-1' }} / 5</strong>
          </div>
        </section>
      </ng-template>

      <section class="layout-two">
        <div class="card">
          <div class="section-header">
            <div>
              <span class="eyebrow">{{ copy().details.tablesEyebrow }}</span>
              <h2>{{ copy().details.tablesTitle }}</h2>
            </div>
          </div>

          <div class="card-grid compact-grid">
            <article class="mini-card" *ngFor="let table of restaurant.tables">
              <strong>{{ table.tableNumber }}</strong>
              <span>{{ table.seats }} {{ copy().details.seats }}</span>
              <small>{{ table.location }}</small>
            </article>
          </div>
        </div>

        <div class="card">
          <div class="section-header">
            <div>
              <span class="eyebrow">{{ copy().details.menuEyebrow }}</span>
              <h2>{{ copy().details.menuTitle }}</h2>
            </div>
          </div>

          <div class="dish-grid">
            <article class="menu-card" *ngFor="let dish of restaurant.dishes">
              <div class="card-head">
                <h3>{{ dish.name }}</h3>
                <span class="pill">{{ dish.price | number: '1.2-2' }} $</span>
              </div>
              <p>{{ dish.description }}</p>
              <small class="muted">{{ dish.calories }} kcal</small>
            </article>
          </div>
        </div>
      </section>

      <section class="card booking-card" *ngIf="authService.isClient(); else loginHint">
        <div class="section-header">
          <div>
            <span class="eyebrow">{{ copy().details.bookingEyebrow }}</span>
            <h2>{{ copy().details.bookingTitle }}</h2>
          </div>
        </div>

        <p class="feedback" *ngIf="availabilityLoading">{{ availabilityLoadingLabel() }}</p>
        <p class="feedback error" *ngIf="!availabilityLoading && !bookingTables.length">{{ noAvailabilityLabel() }}</p>

        <form class="booking-layout" [formGroup]="form" (ngSubmit)="submitReservation()">
          <section class="booking-section wide">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.table }}</span>
                <p class="muted">{{ selectedTableHint() }}</p>
              </div>
            </div>

            <div class="table-picker">
              <button
                class="table-option"
                type="button"
                *ngFor="let table of bookingTables"
                [class.active]="isSelectedTable(table.id)"
                (click)="selectTable(table.id)">
                <div class="table-option-head">
                  <strong>{{ table.tableNumber }}</strong>
                  <span class="pill">{{ table.seats }} {{ copy().details.seats }}</span>
                </div>
                <small>{{ table.location }}</small>
              </button>
            </div>
          </section>

          <section class="booking-section wide">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.date }}</span>
                <p class="muted">{{ selectedDateLabel() }}</p>
              </div>
            </div>

            <div class="date-picker">
              <button
                class="date-option"
                type="button"
                *ngFor="let option of dateOptions"
                [class.active]="isSelectedDate(option.value)"
                (click)="selectDate(option.value)">
                <small>{{ option.badge }}</small>
                <strong>{{ option.day }}</strong>
                <span>{{ option.weekday }}</span>
              </button>
            </div>
          </section>

          <section class="booking-section">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.startTime }}</span>
                <p class="muted">{{ form.controls.startTime.value || '-' }}</p>
              </div>
            </div>

            <div class="time-picker">
              <button
                class="time-option"
                type="button"
                *ngFor="let time of startTimeOptions"
                [class.active]="isSelectedStartTime(time)"
                (click)="selectStartTime(time)">
                {{ time }}
              </button>
            </div>
          </section>

          <section class="booking-section">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.endTime }}</span>
                <p class="muted">{{ form.controls.endTime.value || '-' }}</p>
              </div>
            </div>

            <div class="time-picker">
              <button
                class="time-option"
                type="button"
                *ngFor="let time of endTimeOptions"
                [class.active]="isSelectedEndTime(time)"
                (click)="selectEndTime(time)">
                {{ time }}
              </button>
            </div>
          </section>

          <section class="booking-section">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.guests }}</span>
                <p class="muted">{{ guestHint() }}</p>
              </div>
            </div>

            <div class="guest-stepper">
              <button
                class="stepper-button"
                type="button"
                (click)="changeGuests(-1)"
                [disabled]="guestCount() <= 1">
                -
              </button>

              <div class="guest-stepper-value">
                <strong>{{ guestCount() }}</strong>
                <span>{{ copy().details.guests }}</span>
              </div>

              <button
                class="stepper-button"
                type="button"
                (click)="changeGuests(1)"
                [disabled]="guestCount() >= maxGuests()">
                +
              </button>
            </div>
          </section>

          <section class="booking-section">
            <div class="booking-section-head">
              <div>
                <span class="field-label">{{ copy().details.rating }}</span>
                <p class="muted">{{ restaurant.workingHours }}</p>
              </div>
            </div>

            <div class="booking-summary-card">
              <strong>{{ selectedTable()?.tableNumber || '-' }}</strong>
              <span>{{ selectedDateLabel() || '-' }}</span>
              <span>{{ bookingSummaryTimeRange() }}</span>
            </div>
          </section>

          <label class="wide">
            <span>{{ copy().details.comment }}</span>
            <textarea rows="3" formControlName="comment" [placeholder]="copy().details.commentPlaceholder"></textarea>
          </label>

          <div class="wide">
            <span class="field-label">{{ copy().details.dishes }}</span>
            <div class="checkbox-grid">
              <label class="check-card" *ngFor="let dish of restaurant.dishes">
                <input
                  type="checkbox"
                  [checked]="selectedDishIds.includes(dish.id)"
                  (change)="toggleDishSelection(dish.id, $event)">
                <span>{{ dish.name }} / {{ dish.price | number: '1.2-2' }} $</span>
              </label>
            </div>
          </div>

          <p class="feedback success wide" *ngIf="successMessage">{{ successMessage }}</p>
          <p class="feedback error wide" *ngIf="reservationError">{{ reservationError }}</p>

          <button
            class="primary-button wide"
            type="submit"
            [disabled]="form.invalid || submitting || availabilityLoading || !bookingTables.length">
            {{ submitting ? copy().details.submitting : copy().details.submit }}
          </button>
        </form>
      </section>

      <ng-template #loginHint>
        <section class="card booking-card">
          <h2>{{ copy().details.loginRequiredTitle }}</h2>
          <p class="muted">{{ copy().details.loginRequiredCopy }}</p>
          <a class="primary-button" routerLink="/login">{{ copy().details.loginRequiredAction }}</a>
        </section>
      </ng-template>
    </ng-container>
  `
})
export class RestaurantDetailsPageComponent implements OnInit {
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;
  private readonly route = inject(ActivatedRoute);
  private readonly restaurantsService = inject(RestaurantsService);
  private readonly reservationsService = inject(ReservationsService);
  private readonly formBuilder = inject(FormBuilder);

  restaurant: RestaurantDetails | null = null;
  bookingTables: TableModel[] = [];
  loading = false;
  availabilityLoading = false;
  errorMessage = '';
  reservationError = '';
  successMessage = '';
  submitting = false;
  selectedDishIds: number[] = [];
  galleryImages: string[] = [];
  activeImageIndex = 0;
  dateOptions: BookingDateOption[] = [];
  startTimeOptions: string[] = [];
  endTimeOptions: string[] = [];
  private openingMinutes = 10 * 60;
  private closingMinutes = 23 * 60;
  private availabilitySlots: TableOccupation[] = [];
  private lastAvailabilityRequestKey = '';

  readonly form = this.formBuilder.group({
    tableId: [0, [Validators.required, Validators.min(1)]],
    reservationDate: ['', Validators.required],
    startTime: ['', Validators.required],
    endTime: ['', Validators.required],
    guestCount: [2, [Validators.required, Validators.min(1)]],
    comment: ['']
  });

  private readonly languageEffect = effect(() => {
    this.i18n.language();
    this.dateOptions = this.buildDateOptions();
    if (this.restaurant) {
      const selectedDate = String(this.form.controls.reservationDate.value || '');
      const nextDate = this.dateOptions.some((option) => option.value === selectedDate)
        ? selectedDate
        : this.pickFirstAvailableDate();

      this.form.patchValue({ reservationDate: nextDate }, { emitEvent: false });
      if (nextDate !== selectedDate) {
        this.loadAvailability(nextDate, this.selectedDuration());
      } else {
        this.refreshBookingOptions(this.selectedDuration());
      }
    }
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isNaN(id)) {
      this.errorMessage = this.copy().details.invalidRestaurant;
      return;
    }

    this.loadRestaurant(id);
  }

  loadRestaurant(id: number): void {
    this.loading = true;
    this.errorMessage = '';

    this.restaurantsService.getById(id).subscribe({
      next: (restaurant) => {
        this.restaurant = restaurant;
        this.galleryImages = restaurant.images.length > 0
          ? restaurant.images.map((image) => image.url)
          : getRestaurantGallery(restaurant.name);
        this.activeImageIndex = 0;
        this.configureBookingOptions(restaurant);
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
        this.loading = false;
      }
    });
  }

  setActiveImage(index: number): void {
    this.activeImageIndex = index;
  }

  selectTable(tableId: number): void {
    const selectedDuration = this.selectedDuration();
    this.form.patchValue({ tableId });
    this.ensureGuestCountFitsTable();
    this.refreshBookingOptions(selectedDuration);
  }

  selectDate(dateValue: string): void {
    this.form.patchValue({ reservationDate: dateValue });
    this.loadAvailability(dateValue, this.selectedDuration());
  }

  selectStartTime(time: string): void {
    this.form.patchValue({ startTime: time });
    this.syncEndTimeOptions(this.selectedDuration());
  }

  selectEndTime(time: string): void {
    this.form.patchValue({ endTime: time });
    this.updateBookingTablesForCurrentSelection();
  }

  changeGuests(delta: number): void {
    const nextValue = Math.max(1, Math.min(this.maxGuests(), this.guestCount() + delta));
    this.form.patchValue({ guestCount: nextValue });
  }

  isSelectedTable(tableId: number): boolean {
    return Number(this.form.controls.tableId.value) === tableId;
  }

  isSelectedDate(dateValue: string): boolean {
    return this.form.controls.reservationDate.value === dateValue;
  }

  isSelectedStartTime(time: string): boolean {
    return this.form.controls.startTime.value === time;
  }

  isSelectedEndTime(time: string): boolean {
    return this.form.controls.endTime.value === time;
  }

  selectedTable(): TableModel | null {
    if (!this.restaurant) {
      return null;
    }

    return this.restaurant.tables.find((table) => this.isSelectedTable(table.id)) ?? null;
  }

  selectedTableHint(): string {
    const table = this.selectedTable();
    if (!table) {
      return this.noAvailabilityLabel();
    }

    return `${table.seats} ${this.copy().details.seats} / ${table.location}`;
  }

  selectedDateLabel(): string {
    const selectedDate = this.dateOptions.find((option) => option.value === this.form.controls.reservationDate.value);
    return selectedDate?.fullLabel ?? '';
  }

  bookingSummaryTimeRange(): string {
    const start = String(this.form.controls.startTime.value || '');
    const end = String(this.form.controls.endTime.value || '');
    return start && end ? `${start} - ${end}` : '-';
  }

  guestHint(): string {
    const table = this.selectedTable();
    if (!table) {
      return this.noAvailabilityLabel();
    }

    return this.i18n.language() === 'ru'
      ? `Максимум ${table.seats} гостей`
      : `Up to ${table.seats} guests`;
  }

  guestCount(): number {
    return Number(this.form.controls.guestCount.value || 1);
  }

  maxGuests(): number {
    return this.selectedTable()?.seats ?? 12;
  }

  availabilityLoadingLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'Проверяем свободные столики и время...'
      : 'Checking available tables and time slots...';
  }

  noAvailabilityLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'На выбранную дату и время свободных вариантов нет.'
      : 'No available options for the selected date and time.';
  }

  toggleDishSelection(dishId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    this.selectedDishIds = checked
      ? [...this.selectedDishIds, dishId]
      : this.selectedDishIds.filter((id) => id !== dishId);
  }

  submitReservation(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.reservationError = '';
    this.successMessage = '';

    const value = this.form.getRawValue();
    const reservationDate = String(value.reservationDate);

    this.reservationsService.createReservation({
      tableId: Number(value.tableId),
      reservationDate,
      startTime: String(value.startTime),
      endTime: String(value.endTime),
      guestCount: Number(value.guestCount),
      comment: String(value.comment || ''),
      dishIds: this.selectedDishIds
    }).subscribe({
      next: () => {
        this.successMessage = this.copy().details.success;
        this.submitting = false;
        this.selectedDishIds = [];
        this.form.patchValue({
          guestCount: Math.min(2, this.maxGuests()),
          comment: ''
        });
        this.loadAvailability(reservationDate, this.selectedDuration());
      },
      error: (error) => {
        this.reservationError = this.extractMessage(error);
        this.submitting = false;
        this.loadAvailability(reservationDate, this.selectedDuration());
      }
    });
  }

  private configureBookingOptions(restaurant: RestaurantDetails): void {
    this.parseWorkingHours(restaurant.workingHours);

    const selectedDate = String(this.form.controls.reservationDate.value || this.pickFirstAvailableDate());
    this.form.patchValue({
      tableId: 0,
      reservationDate: selectedDate,
      guestCount: 2,
      startTime: '',
      endTime: ''
    }, { emitEvent: false });

    this.loadAvailability(selectedDate, DEFAULT_DURATION_MINUTES);
  }

  private loadAvailability(dateValue: string, preferredDuration: number = DEFAULT_DURATION_MINUTES): void {
    if (!this.restaurant) {
      return;
    }

    this.availabilityLoading = true;
    const requestKey = `${this.restaurant.id}-${dateValue}`;
    this.lastAvailabilityRequestKey = requestKey;

    this.restaurantsService.getAvailability(this.restaurant.id, dateValue).subscribe({
      next: (availability) => {
        if (this.lastAvailabilityRequestKey !== requestKey) {
          return;
        }

        this.availabilitySlots = availability.occupiedSlots;
        this.availabilityLoading = false;
        this.refreshBookingOptions(preferredDuration);
      },
      error: () => {
        if (this.lastAvailabilityRequestKey !== requestKey) {
          return;
        }

        this.availabilitySlots = [];
        this.availabilityLoading = false;
        this.refreshBookingOptions(preferredDuration);
      }
    });
  }

  private refreshBookingOptions(preferredDuration: number = DEFAULT_DURATION_MINUTES): void {
    if (!this.restaurant) {
      return;
    }

    const reservationDate = String(this.form.controls.reservationDate.value || this.pickFirstAvailableDate());
    const candidateTables = this.restaurant.tables.filter((table) => this.tableHasAnyAvailability(table.id, reservationDate));

    this.bookingTables = candidateTables;
    if (candidateTables.length === 0) {
      this.form.patchValue({
        tableId: 0,
        startTime: '',
        endTime: ''
      }, { emitEvent: false });
      this.startTimeOptions = [];
      this.endTimeOptions = [];
      return;
    }

    let selectedTableId = Number(this.form.controls.tableId.value || 0);
    if (!candidateTables.some((table) => table.id === selectedTableId)) {
      selectedTableId = candidateTables[0].id;
      this.form.patchValue({ tableId: selectedTableId }, { emitEvent: false });
    }

    this.startTimeOptions = this.buildStartTimeOptionsForTable(selectedTableId, reservationDate);
    if (this.startTimeOptions.length === 0) {
      const fallbackTable = candidateTables.find((table) => this.buildStartTimeOptionsForTable(table.id, reservationDate).length > 0);
      if (!fallbackTable) {
        this.form.patchValue({
          tableId: 0,
          startTime: '',
          endTime: ''
        }, { emitEvent: false });
        this.endTimeOptions = [];
        return;
      }

      selectedTableId = fallbackTable.id;
      this.form.patchValue({ tableId: selectedTableId }, { emitEvent: false });
      this.startTimeOptions = this.buildStartTimeOptionsForTable(selectedTableId, reservationDate);
    }

    const currentStartTime = String(this.form.controls.startTime.value || '');
    const preferredStartTime = this.pickDefaultStartTime(this.getEarliestStartMinutes(reservationDate));
    const nextStartTime = this.startTimeOptions.includes(currentStartTime)
      ? currentStartTime
      : this.startTimeOptions.find((option) => this.timeToMinutes(option) >= this.timeToMinutes(preferredStartTime)) ?? this.startTimeOptions[0];

    this.form.patchValue({ startTime: nextStartTime }, { emitEvent: false });
    this.syncEndTimeOptions(preferredDuration);
    this.ensureGuestCountFitsTable();
  }

  private ensureGuestCountFitsTable(): void {
    const nextGuestCount = Math.max(1, Math.min(this.maxGuests(), this.guestCount()));
    this.form.patchValue({ guestCount: nextGuestCount }, { emitEvent: false });
  }

  private syncEndTimeOptions(preferredDuration: number): void {
    const table = this.selectedTable();
    const startValue = String(this.form.controls.startTime.value || '');

    if (!table || !startValue) {
      this.endTimeOptions = [];
      this.form.patchValue({ endTime: '' }, { emitEvent: false });
      this.updateBookingTablesForCurrentSelection();
      return;
    }

    const startMinutes = this.timeToMinutes(startValue);
    this.endTimeOptions = this.buildEndTimeOptionsForTable(table.id, startMinutes);

    if (this.endTimeOptions.length === 0) {
      this.form.patchValue({ endTime: '' }, { emitEvent: false });
      this.updateBookingTablesForCurrentSelection();
      return;
    }

    const currentEndTime = String(this.form.controls.endTime.value || '');
    const desiredEndMinutes = Math.min(startMinutes + preferredDuration, this.closingMinutes);
    const desiredEnd = this.minutesToTime(desiredEndMinutes);
    const nextEnd = this.endTimeOptions.includes(currentEndTime)
      ? currentEndTime
      : this.endTimeOptions.find((option) => this.timeToMinutes(option) >= desiredEndMinutes) ?? this.endTimeOptions[this.endTimeOptions.length - 1];

    this.form.patchValue({ endTime: nextEnd }, { emitEvent: false });
    this.updateBookingTablesForCurrentSelection();
  }

  private updateBookingTablesForCurrentSelection(): void {
    if (!this.restaurant) {
      this.bookingTables = [];
      return;
    }

    const reservationDate = String(this.form.controls.reservationDate.value || this.pickFirstAvailableDate());
    const baseTables = this.restaurant.tables.filter((table) => this.tableHasAnyAvailability(table.id, reservationDate));
    const intervalTables = baseTables.filter((table) => this.isTableAvailableForCurrentSelection(table.id));

    this.bookingTables = intervalTables.length > 0 ? intervalTables : baseTables;
  }

  private tableHasAnyAvailability(tableId: number, reservationDate: string): boolean {
    return this.buildStartTimeOptionsForTable(tableId, reservationDate).length > 0;
  }

  private buildStartTimeOptionsForTable(tableId: number, reservationDate: string): string[] {
    const earliestStartMinutes = this.getEarliestStartMinutes(reservationDate);
    const latestStartMinutes = this.closingMinutes - SLOT_STEP_MINUTES;

    if (earliestStartMinutes > latestStartMinutes) {
      return [];
    }

    return this.buildTimeOptions(earliestStartMinutes, latestStartMinutes)
      .filter((time) => this.buildEndTimeOptionsForTable(tableId, this.timeToMinutes(time)).length > 0);
  }

  private buildEndTimeOptionsForTable(tableId: number, startMinutes: number): string[] {
    return this.buildTimeOptions(startMinutes + SLOT_STEP_MINUTES, this.closingMinutes)
      .filter((endTime) => !this.hasOverlap(tableId, startMinutes, this.timeToMinutes(endTime)));
  }

  private isTableAvailableForCurrentSelection(tableId: number): boolean {
    const startValue = String(this.form.controls.startTime.value || '');
    const endValue = String(this.form.controls.endTime.value || '');

    if (!startValue || !endValue) {
      return true;
    }

    return !this.hasOverlap(tableId, this.timeToMinutes(startValue), this.timeToMinutes(endValue));
  }

  private hasOverlap(tableId: number, startMinutes: number, endMinutes: number): boolean {
    return this.getOccupationsForTable(tableId)
      .some((slot) => startMinutes < this.timeToMinutes(slot.endTime) && endMinutes > this.timeToMinutes(slot.startTime));
  }

  private getOccupationsForTable(tableId: number): TableOccupation[] {
    return this.availabilitySlots.filter((slot) => slot.tableId === tableId);
  }

  private selectedDuration(): number {
    const startValue = String(this.form.controls.startTime.value || '');
    const endValue = String(this.form.controls.endTime.value || '');

    if (!startValue || !endValue) {
      return DEFAULT_DURATION_MINUTES;
    }

    const duration = this.timeToMinutes(endValue) - this.timeToMinutes(startValue);
    return duration > 0 ? duration : DEFAULT_DURATION_MINUTES;
  }

  private buildDateOptions(): BookingDateOption[] {
    const locale = this.locale();
    const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const fullLabelFormatter = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    const today = this.startOfDay(new Date());

    return Array.from({ length: DATE_OPTION_COUNT }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);

      return {
        value: this.toDateValue(date),
        day: String(date.getDate()).padStart(2, '0'),
        weekday: weekdayFormatter.format(date),
        badge: index === 0
          ? (this.i18n.language() === 'ru' ? 'Сегодня' : 'Today')
          : index === 1
            ? (this.i18n.language() === 'ru' ? 'Завтра' : 'Tomorrow')
            : new Intl.DateTimeFormat(locale, { month: 'short' }).format(date),
        fullLabel: fullLabelFormatter.format(date)
      };
    });
  }

  private parseWorkingHours(workingHours: string): void {
    const matches = workingHours.match(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/);
    if (!matches) {
      this.openingMinutes = 10 * 60;
      this.closingMinutes = 23 * 60;
      return;
    }

    this.openingMinutes = this.timeToMinutes(matches[1]);
    this.closingMinutes = this.timeToMinutes(matches[2]);

    if (this.closingMinutes <= this.openingMinutes) {
      this.closingMinutes = this.openingMinutes + DEFAULT_DURATION_MINUTES;
    }
  }

  private buildTimeOptions(startMinutes: number, endMinutes: number): string[] {
    if (endMinutes < startMinutes) {
      return [];
    }

    const options: string[] = [];
    for (let minutes = startMinutes; minutes <= endMinutes; minutes += SLOT_STEP_MINUTES) {
      options.push(this.minutesToTime(minutes));
    }

    return options;
  }

  private pickDefaultStartTime(minimumStartMinutes: number = this.openingMinutes): string {
    const preferredTime = this.timeToMinutes('18:00');
    const latestStart = Math.max(minimumStartMinutes, this.closingMinutes - SLOT_STEP_MINUTES);
    return this.minutesToTime(Math.min(Math.max(preferredTime, minimumStartMinutes), latestStart));
  }

  private pickFirstAvailableDate(): string {
    return this.dateOptions.find((option) => this.hasAvailableStartSlots(option.value))?.value
      ?? this.dateOptions[0]?.value
      ?? this.toDateValue(new Date());
  }

  private hasAvailableStartSlots(dateValue: string): boolean {
    return this.getEarliestStartMinutes(dateValue) <= this.closingMinutes - SLOT_STEP_MINUTES;
  }

  private getEarliestStartMinutes(dateValue: string): number {
    if (!this.isToday(dateValue)) {
      return this.openingMinutes;
    }

    return Math.max(this.openingMinutes, this.roundUpToStep(this.currentMinutes()));
  }

  private isToday(dateValue: string): boolean {
    return dateValue === this.toDateValue(new Date());
  }

  private currentMinutes(): number {
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes();
  }

  private roundUpToStep(totalMinutes: number): number {
    return Math.ceil(totalMinutes / SLOT_STEP_MINUTES) * SLOT_STEP_MINUTES;
  }

  private minutesToTime(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  private timeToMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map((part) => Number(part));
    return hours * 60 + minutes;
  }

  private startOfDay(date: Date): Date {
    const clone = new Date(date);
    clone.setHours(0, 0, 0, 0);
    return clone;
  }

  private toDateValue(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  private locale(): string {
    return this.i18n.language() === 'ru' ? 'ru-RU' : 'en-US';
  }

  private extractMessage(error: { error?: ApiErrorResponse }): string {
    return error.error?.message || this.copy().common.requestFailed;
  }
}
