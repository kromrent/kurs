import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../core/i18n.service';
import { getRestaurantGallery } from '../core/restaurant-gallery';
import { RestaurantsService } from '../core/restaurants.service';
import { ApiErrorResponse, RestaurantSummary } from '../models/api.models';

interface RestaurantCardView extends RestaurantSummary {
  gallery: string[];
  coverImage: string | null;
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero">
      <div>
        <span class="eyebrow">{{ copy().home.eyebrow }}</span>
        <h1>{{ copy().home.title }}</h1>
        <p class="hero-copy">{{ copy().home.copy }}</p>
      </div>
      <div class="hero-card">
        <p>{{ copy().home.highlightLabel }}</p>
        <strong>{{ copy().home.highlightValue }}</strong>
      </div>
    </section>

    <section class="section-header">
      <div>
        <span class="eyebrow">{{ copy().home.catalogEyebrow }}</span>
        <h2>{{ copy().home.catalogTitle }}</h2>
      </div>
      <button class="ghost-button" type="button" (click)="loadRestaurants()">{{ copy().home.refresh }}</button>
    </section>

    <p class="feedback error" *ngIf="errorMessage">{{ errorMessage }}</p>
    <p class="feedback" *ngIf="loading">{{ copy().home.loading }}</p>

    <div class="card-grid" *ngIf="!loading">
      <article
        class="card restaurant-card"
        *ngFor="let restaurant of restaurants"
        [class.restaurant-card--with-media]="restaurant.coverImage">
        <div class="restaurant-preview" *ngIf="restaurant.coverImage">
          <img class="restaurant-preview-image" [src]="restaurant.coverImage" [alt]="restaurant.name">

          <div class="restaurant-preview-top">
            <span class="pill">{{ restaurant.cuisine }}</span>
            <span class="rating">{{ restaurant.rating | number: '1.1-1' }}</span>
          </div>

          <div class="restaurant-preview-thumbs" *ngIf="restaurant.gallery.length > 1">
            <img
              *ngFor="let image of restaurant.gallery.slice(1, 4)"
              [src]="image"
              [alt]="restaurant.name">
          </div>
        </div>

        <div class="restaurant-card-body">
          <div class="card-head" *ngIf="!restaurant.coverImage">
            <div>
              <span class="pill">{{ restaurant.cuisine }}</span>
              <h3>{{ restaurant.name }}</h3>
            </div>
            <span class="rating">{{ restaurant.rating | number: '1.1-1' }}</span>
          </div>

          <div *ngIf="restaurant.coverImage">
            <h3>{{ restaurant.name }}</h3>
          </div>

          <p>{{ restaurant.address }}</p>
          <p class="muted">{{ restaurant.workingHours }}</p>

          <a class="primary-button" [routerLink]="['/restaurants', restaurant.id]">{{ copy().home.openDetails }}</a>
        </div>
      </article>
    </div>
  `
})
export class HomePageComponent implements OnInit {
  protected readonly i18n = inject(I18nService);
  protected readonly copy = this.i18n.copy;
  private readonly restaurantsService = inject(RestaurantsService);

  restaurants: RestaurantCardView[] = [];
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadRestaurants();
  }

  loadRestaurants(): void {
    this.loading = true;
    this.errorMessage = '';

    this.restaurantsService.getAll().subscribe({
      next: (restaurants) => {
        this.restaurants = restaurants.map((restaurant) => {
          const gallery = restaurant.images.length > 0
            ? restaurant.images.map((image) => image.url)
            : getRestaurantGallery(restaurant.name);
          return {
            ...restaurant,
            gallery,
            coverImage: gallery[0] ?? null
          };
        });
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = this.extractMessage(error);
        this.loading = false;
      }
    });
  }

  private extractMessage(error: { error?: ApiErrorResponse }): string {
    return error.error?.message || this.copy().home.loadError;
  }
}
