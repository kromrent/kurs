import { Routes } from '@angular/router';
import { adminGuard } from './core/admin.guard';
import { clientGuard } from './core/client.guard';
import { AdminPanelPageComponent } from './pages/admin-panel.page';
import { HomePageComponent } from './pages/home.page';
import { LoginPageComponent } from './pages/login.page';
import { MyReservationsPageComponent } from './pages/my-reservations.page';
import { RegisterPageComponent } from './pages/register.page';
import { RestaurantDetailsPageComponent } from './pages/restaurant-details.page';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'login', component: LoginPageComponent },
  { path: 'register', component: RegisterPageComponent },
  { path: 'restaurants/:id', component: RestaurantDetailsPageComponent },
  { path: 'reservations', component: MyReservationsPageComponent, canActivate: [clientGuard] },
  { path: 'admin', component: AdminPanelPageComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
