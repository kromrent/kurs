import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminService } from '../core/admin.service';
import { I18nService } from '../core/i18n.service';
import { RestaurantsService } from '../core/restaurants.service';
import {
  ApiErrorResponse,
  ReservationModel,
  ReservationStatus,
  RestaurantDetails,
  RestaurantSummary
} from '../models/api.models';

@Component({
  selector: 'app-admin-panel-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="page-header">
      <div>
        <span class="eyebrow">{{ copy().admin.eyebrow }}</span>
        <h1>{{ copy().admin.title }}</h1>
        <p class="muted">{{ copy().admin.copy }}</p>
      </div>
      <button class="ghost-button" type="button" (click)="reloadAll()">{{ copy().admin.refresh }}</button>
    </section>

    <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>
    <p class="feedback success" *ngIf="successMessage">{{ successMessage }}</p>

    <section class="admin-grid">
      <form class="card" [formGroup]="restaurantForm" (ngSubmit)="createRestaurant()">
        <div class="section-header">
          <div>
            <span class="eyebrow">{{ copy().admin.createEyebrow }}</span>
            <h2>{{ copy().admin.newRestaurant }}</h2>
          </div>
        </div>

        <label><span>{{ copy().admin.name }}</span><input type="text" formControlName="name"></label>
        <label><span>{{ copy().admin.address }}</span><input type="text" formControlName="address"></label>
        <label><span>{{ copy().admin.cuisine }}</span><input type="text" formControlName="cuisine"></label>
        <div class="inline-fields">
          <label>
            <span>{{ openingTimeLabel() }}</span>
            <input type="time" formControlName="openingTime">
          </label>
          <label>
            <span>{{ closingTimeLabel() }}</span>
            <input type="time" formControlName="closingTime">
          </label>
        </div>
        <label><span>{{ copy().admin.rating }}</span><input type="number" step="0.1" min="0" max="5" formControlName="rating"></label>
        <button class="primary-button" type="submit" [disabled]="restaurantForm.invalid">{{ copy().admin.createRestaurant }}</button>
      </form>

      <form class="card" [formGroup]="tableForm" (ngSubmit)="createTable()">
        <div class="section-header">
          <div>
            <span class="eyebrow">{{ copy().admin.createEyebrow }}</span>
            <h2>{{ copy().admin.newTable }}</h2>
          </div>
        </div>

        <label>
          <span>{{ copy().admin.restaurant }}</span>
          <select formControlName="restaurantId">
            <option [ngValue]="restaurant.id" *ngFor="let restaurant of restaurantOptions">{{ restaurant.name }}</option>
          </select>
        </label>
        <label><span>{{ copy().admin.tableNumber }}</span><input type="text" formControlName="tableNumber"></label>
        <label><span>{{ copy().admin.seats }}</span><input type="number" min="1" formControlName="seats"></label>
        <label><span>{{ copy().admin.location }}</span><input type="text" formControlName="location"></label>
        <button class="primary-button" type="submit" [disabled]="tableForm.invalid">{{ copy().admin.createTable }}</button>
      </form>

      <form class="card" [formGroup]="dishForm" (ngSubmit)="createDish()">
        <div class="section-header">
          <div>
            <span class="eyebrow">{{ copy().admin.createEyebrow }}</span>
            <h2>{{ copy().admin.newDish }}</h2>
          </div>
        </div>

        <label>
          <span>{{ copy().admin.restaurant }}</span>
          <select formControlName="restaurantId">
            <option [ngValue]="restaurant.id" *ngFor="let restaurant of restaurantOptions">{{ restaurant.name }}</option>
          </select>
        </label>
        <label><span>{{ copy().admin.name }}</span><input type="text" formControlName="name"></label>
        <label><span>{{ copy().admin.description }}</span><input type="text" formControlName="description"></label>
        <label><span>{{ copy().admin.price }}</span><input type="number" min="0.1" step="0.1" formControlName="price"></label>
        <label><span>{{ copy().admin.calories }}</span><input type="number" min="0" formControlName="calories"></label>
        <button class="primary-button" type="submit" [disabled]="dishForm.invalid">{{ copy().admin.createDish }}</button>
      </form>
    </section>

    <section class="card">
      <div class="section-header">
        <div>
          <span class="eyebrow">{{ copy().admin.catalogEyebrow }}</span>
          <h2>{{ copy().admin.catalogTitle }}</h2>
        </div>
      </div>

      <div class="card-grid" *ngIf="restaurants.length > 0; else emptyCatalog">
        <article class="card nested-card" *ngFor="let restaurant of restaurants">
          <div class="card-head">
            <div>
              <span class="pill">{{ restaurant.cuisine }}</span>
              <h3>{{ restaurant.name }}</h3>
            </div>
            <button class="ghost-button danger" type="button" (click)="deleteRestaurant(restaurant.id)">{{ copy().admin.delete }}</button>
          </div>

          <p>{{ restaurant.address }} / {{ restaurant.workingHours }}</p>

          <div class="inner-section">
            <div class="card-head">
              <strong>{{ adminPhotosTitle() }}</strong>
              <label class="ghost-button admin-upload-button" [class.is-loading]="isUploadingImages(restaurant.id)">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  (change)="uploadRestaurantImages(restaurant.id, $event)"
                  [disabled]="isUploadingImages(restaurant.id)">
                <span>{{ isUploadingImages(restaurant.id) ? adminUploadingPhotosLabel() : adminUploadPhotosLabel() }}</span>
              </label>
            </div>

            <p class="muted admin-photos-hint">{{ adminUploadPhotosHint() }}</p>

            <div class="admin-image-grid" *ngIf="restaurant.images.length > 0; else emptyRestaurantImages">
              <article class="admin-image-card" *ngFor="let image of restaurant.images">
                <img [src]="image.url" [alt]="image.originalFileName || restaurant.name">

                <div class="admin-image-card-body">
                  <span class="admin-image-name">{{ image.originalFileName || restaurant.name }}</span>
                  <button
                    class="ghost-button danger admin-image-delete"
                    type="button"
                    (click)="deleteRestaurantImage(restaurant.id, image.id)">
                    {{ copy().admin.delete }}
                  </button>
                </div>
              </article>
            </div>

            <ng-template #emptyRestaurantImages>
              <p class="muted">{{ adminNoPhotosLabel() }}</p>
            </ng-template>
          </div>

          <div class="inner-section">
            <strong>{{ copy().admin.tables }}</strong>
            <div class="info-row wrap">
              <span class="info-chip" *ngFor="let table of restaurant.tables">
                {{ table.tableNumber }} / {{ table.seats }} {{ copy().admin.seatsUnit }}
                <button type="button" class="mini-action" (click)="deleteTable(table.id)">x</button>
              </span>
            </div>
          </div>

          <div class="inner-section">
            <strong>{{ copy().admin.dishes }}</strong>
            <div class="info-row wrap">
              <span class="info-chip" *ngFor="let dish of restaurant.dishes">
                {{ dish.name }}
                <button type="button" class="mini-action" (click)="deleteDish(dish.id)">x</button>
              </span>
            </div>
          </div>
        </article>
      </div>

      <ng-template #emptyCatalog>
        <p class="muted">{{ copy().admin.emptyCatalog }}</p>
      </ng-template>
    </section>

    <section class="card">
      <div class="section-header">
        <div>
          <span class="eyebrow">{{ copy().admin.reservationsEyebrow }}</span>
          <h2>{{ copy().admin.reservationsTitle }}</h2>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>{{ copy().admin.restaurant }}</th>
              <th>{{ copy().admin.client }}</th>
              <th>{{ copy().admin.date }}</th>
              <th>{{ copy().admin.time }}</th>
              <th>{{ copy().admin.status }}</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let reservation of reservations">
              <td>{{ reservation.restaurantName }} / {{ reservation.tableNumber }}</td>
              <td>{{ reservation.clientName }}</td>
              <td>{{ reservation.reservationDate }}</td>
              <td>{{ reservation.startTime }} - {{ reservation.endTime }}</td>
              <td>
                <select [value]="reservation.status" (change)="changeStatus(reservation.id, $event)">
                  <option *ngFor="let status of statuses" [value]="status">{{ i18n.statusLabel(status) }}</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `
})
export class AdminPanelPageComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly adminService = inject(AdminService);
  private readonly restaurantsService = inject(RestaurantsService);
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;

  readonly statuses: ReservationStatus[] = ['CREATED', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

  restaurants: RestaurantDetails[] = [];
  restaurantOptions: RestaurantSummary[] = [];
  reservations: ReservationModel[] = [];
  errorMessage = '';
  successMessage = '';
  private readonly uploadingRestaurantIds = new Set<number>();

  readonly restaurantForm = this.formBuilder.group({
    name: ['', Validators.required],
    address: ['', Validators.required],
    cuisine: ['', Validators.required],
    openingTime: ['10:00', Validators.required],
    closingTime: ['23:00', Validators.required],
    rating: [4.5, [Validators.required, Validators.min(0), Validators.max(5)]]
  });

  readonly tableForm = this.formBuilder.group({
    restaurantId: [0, [Validators.required, Validators.min(1)]],
    tableNumber: ['', Validators.required],
    seats: [2, [Validators.required, Validators.min(1)]],
    location: ['', Validators.required]
  });

  readonly dishForm = this.formBuilder.group({
    restaurantId: [0, [Validators.required, Validators.min(1)]],
    name: ['', Validators.required],
    description: ['', Validators.required],
    price: [10, [Validators.required, Validators.min(0.1)]],
    calories: [100, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.reloadAll();
  }

  reloadAll(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.loadCatalog();
    this.loadReservations();
  }

  createRestaurant(): void {
    const value = this.restaurantForm.getRawValue();
    this.adminService.createRestaurant({
      name: String(value.name),
      address: String(value.address),
      cuisine: String(value.cuisine),
      workingHours: this.buildWorkingHours(String(value.openingTime), String(value.closingTime)),
      rating: Number(value.rating)
    }).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.restaurantCreated;
        this.restaurantForm.reset({
          name: '',
          address: '',
          cuisine: '',
          openingTime: '10:00',
          closingTime: '23:00',
          rating: 4.5
        });
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  createTable(): void {
    const value = this.tableForm.getRawValue();
    this.adminService.createTable(Number(value.restaurantId), {
      tableNumber: String(value.tableNumber),
      seats: Number(value.seats),
      location: String(value.location)
    }).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.tableCreated;
        this.tableForm.patchValue({ tableNumber: '', seats: 2, location: '' });
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  createDish(): void {
    const value = this.dishForm.getRawValue();
    this.adminService.createDish(Number(value.restaurantId), {
      name: String(value.name),
      description: String(value.description),
      price: Number(value.price),
      calories: Number(value.calories)
    }).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.dishCreated;
        this.dishForm.patchValue({ name: '', description: '', price: 10, calories: 100 });
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  deleteRestaurant(id: number): void {
    if (!window.confirm(this.copy().admin.confirmDeleteRestaurant)) {
      return;
    }

    this.adminService.deleteRestaurant(id).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.restaurantDeleted;
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  uploadRestaurantImages(restaurantId: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    if (files.length === 0) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.uploadingRestaurantIds.add(restaurantId);

    this.adminService.uploadRestaurantImages(restaurantId, files).subscribe({
      next: (restaurant) => {
        this.uploadingRestaurantIds.delete(restaurantId);
        this.successMessage = this.adminPhotosUploadedLabel();
        this.replaceRestaurant(restaurant);
        input.value = '';
      },
      error: (error) => {
        this.uploadingRestaurantIds.delete(restaurantId);
        this.errorMessage = this.extractMessage(error);
        input.value = '';
      }
    });
  }

  deleteRestaurantImage(restaurantId: number, imageId: number): void {
    if (!window.confirm(this.confirmDeletePhotoLabel())) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.adminService.deleteRestaurantImage(imageId).subscribe({
      next: (restaurant) => {
        const updatedRestaurant = restaurant.id === restaurantId
          ? restaurant
          : this.restaurants.find((item) => item.id === restaurantId);

        this.successMessage = this.adminPhotoDeletedLabel();

        if (updatedRestaurant) {
          this.replaceRestaurant({
            ...updatedRestaurant,
            images: updatedRestaurant.images.filter((image) => image.id !== imageId)
          });
        } else {
          this.loadCatalog();
        }
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  deleteTable(id: number): void {
    this.adminService.deleteTable(id).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.tableDeleted;
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  deleteDish(id: number): void {
    this.adminService.deleteDish(id).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.dishDeleted;
        this.loadCatalog();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  changeStatus(reservationId: number, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as ReservationStatus;

    this.adminService.updateReservationStatus(reservationId, status).subscribe({
      next: () => {
        this.successMessage = this.copy().admin.reservationStatusUpdated;
        this.loadReservations();
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  private loadCatalog(): void {
    this.restaurantsService.getAll().subscribe({
      next: (restaurants) => {
        this.restaurantOptions = restaurants;
        this.syncRestaurantSelection();

        if (restaurants.length === 0) {
          this.restaurants = [];
          return;
        }

        forkJoin(restaurants.map((restaurant) => this.restaurantsService.getById(restaurant.id))).subscribe({
          next: (details) => {
            this.restaurants = details;
          },
          error: (error) => {
            this.errorMessage = this.extractMessage(error);
          }
        });
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  private loadReservations(): void {
    this.adminService.getReservations().subscribe({
      next: (reservations) => {
        this.reservations = reservations;
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
      }
    });
  }

  private syncRestaurantSelection(): void {
    if (this.restaurantOptions.length === 0) {
      return;
    }

    const defaultRestaurantId = this.restaurantOptions[0].id;

    if (!this.tableForm.value.restaurantId) {
      this.tableForm.patchValue({ restaurantId: defaultRestaurantId });
    }
    if (!this.dishForm.value.restaurantId) {
      this.dishForm.patchValue({ restaurantId: defaultRestaurantId });
    }
  }

  isUploadingImages(restaurantId: number): boolean {
    return this.uploadingRestaurantIds.has(restaurantId);
  }

  openingTimeLabel(): string {
    return this.i18n.language() === 'ru' ? 'Открытие' : 'Opening';
  }

  closingTimeLabel(): string {
    return this.i18n.language() === 'ru' ? 'Закрытие' : 'Closing';
  }

  adminPhotosTitle(): string {
    return this.i18n.language() === 'ru' ? 'Фотографии' : 'Photos';
  }

  adminUploadPhotosLabel(): string {
    return this.i18n.language() === 'ru' ? 'Загрузить фото' : 'Upload photos';
  }

  adminUploadingPhotosLabel(): string {
    return this.i18n.language() === 'ru' ? 'Загрузка...' : 'Uploading...';
  }

  adminUploadPhotosHint(): string {
    return this.i18n.language() === 'ru'
      ? 'Можно выбрать сразу несколько файлов. Они сразу появятся на карточке и на странице ресторана.'
      : 'You can select multiple files at once. They will appear in the card and on the restaurant page.';
  }

  adminNoPhotosLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'У этого ресторана пока нет загруженных фотографий.'
      : 'This restaurant does not have uploaded photos yet.';
  }

  adminPhotosUploadedLabel(): string {
    return this.i18n.language() === 'ru' ? 'Фотографии ресторана обновлены.' : 'Restaurant photos updated.';
  }

  adminPhotoDeletedLabel(): string {
    return this.i18n.language() === 'ru' ? 'Фотография удалена.' : 'Photo deleted.';
  }

  confirmDeletePhotoLabel(): string {
    return this.i18n.language() === 'ru'
      ? 'Удалить эту фотографию ресторана?'
      : 'Delete this restaurant photo?';
  }

  private buildWorkingHours(openingTime: string, closingTime: string): string {
    return `${openingTime} - ${closingTime}`;
  }

  private extractMessage(error: { error?: ApiErrorResponse }): string {
    return error.error?.message || this.copy().common.requestFailed;
  }

  private replaceRestaurant(restaurant: RestaurantDetails): void {
    this.restaurants = this.restaurants.map((item) => item.id === restaurant.id ? restaurant : item);
    this.restaurantOptions = this.restaurantOptions.map((item) => item.id === restaurant.id ? restaurant : item);
    this.syncRestaurantSelection();
  }
}
