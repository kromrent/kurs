import { Injectable, computed, signal } from '@angular/core';
import { ReservationStatus, UserRole } from '../models/api.models';

type Language = 'ru' | 'en';

const dictionary = {
  ru: {
    app: {
      brandTitle: 'Бронирование столиков',
      brandSubtitle: 'Выберите ресторан и оформите бронь онлайн',
      navRestaurants: 'Рестораны',
      navBookings: 'Мои брони',
      navAdmin: 'Управление',
      login: 'Войти',
      register: 'Регистрация',
      logout: 'Выйти'
    },
    home: {
      eyebrow: 'Сервис бронирования',
      title: 'Забронируйте столик и выберите блюда заранее.',
      copy: 'Смотрите рестораны, выбирайте удобные места и оформляйте бронь в несколько кликов.',
      highlightLabel: 'Все под рукой',
      highlightValue: 'Рестораны, столики, меню и ваши бронирования в одном месте.',
      catalogEyebrow: 'Каталог',
      catalogTitle: 'Доступные рестораны',
      refresh: 'Обновить',
      loading: 'Загружаем рестораны...',
      openDetails: 'Подробнее',
      loadError: 'Не удалось загрузить рестораны.'
    },
    login: {
      eyebrow: 'Вход',
      title: 'Войдите, чтобы бронировать столики и управлять своими заказами.',
      demoLabel: 'Тестовые аккаунты:',
      formTitle: 'Вход',
      username: 'Логин',
      password: 'Пароль',
      submit: 'Войти',
      submitting: 'Входим...',
      noAccount: 'Еще нет аккаунта?',
      createOne: 'Зарегистрироваться',
      failed: 'Не удалось войти.'
    },
    register: {
      eyebrow: 'Регистрация',
      title: 'Создайте аккаунт и бронируйте столики онлайн.',
      copy: 'После регистрации вы сможете оформлять брони и видеть их в личном кабинете.',
      formTitle: 'Регистрация',
      fullName: 'Имя и фамилия',
      phone: 'Телефон',
      email: 'Почта',
      password: 'Пароль',
      passwordPlaceholder: 'Минимум 6 символов',
      submit: 'Создать аккаунт',
      submitting: 'Создаем аккаунт...',
      alreadyRegistered: 'Уже есть аккаунт?',
      login: 'Войти',
      failed: 'Не удалось зарегистрироваться.'
    },
    reservations: {
      eyebrow: 'Личный кабинет',
      title: 'Мои бронирования',
      copy: 'Смотрите свои брони, предзаказанные блюда и при необходимости отменяйте запись.',
      refresh: 'Обновить',
      loading: 'Загружаем бронирования...',
      table: 'Столик',
      guests: 'гостей',
      cancel: 'Отменить бронь'
    },
    details: {
      back: 'К списку ресторанов',
      loading: 'Загружаем информацию о ресторане...',
      rating: 'Рейтинг',
      tablesEyebrow: 'Столики',
      tablesTitle: 'Доступные места',
      seats: 'мест',
      menuEyebrow: 'Меню',
      menuTitle: 'Предзаказ блюд',
      bookingEyebrow: 'Бронирование',
      bookingTitle: 'Оформить бронь',
      table: 'Столик',
      date: 'Дата',
      startTime: 'Начало',
      endTime: 'Окончание',
      guests: 'Гости',
      comment: 'Комментарий',
      commentPlaceholder: 'Например: день рождения, место у окна, аллергия...',
      dishes: 'Блюда',
      submit: 'Забронировать',
      submitting: 'Оформляем бронь...',
      success: 'Бронь успешно создана.',
      loginRequiredTitle: 'Для бронирования нужно войти',
      loginRequiredCopy: 'Войдите как клиент, чтобы оформить бронь. Раздел управления доступен менеджеру и администратору.',
      loginRequiredAction: 'Перейти ко входу',
      invalidRestaurant: 'Некорректный идентификатор ресторана.'
    },
    admin: {
      eyebrow: 'Управление',
      title: 'Управление ресторанами и бронированиями',
      copy: 'Добавляйте рестораны, столики и блюда, а также обновляйте статусы бронирований.',
      refresh: 'Обновить данные',
      createEyebrow: 'Добавление',
      newRestaurant: 'Новый ресторан',
      newTable: 'Новый столик',
      newDish: 'Новое блюдо',
      restaurant: 'Ресторан',
      name: 'Название',
      address: 'Адрес',
      cuisine: 'Кухня',
      workingHours: 'Часы работы',
      rating: 'Рейтинг',
      tableNumber: 'Номер столика',
      seats: 'Места',
      seatsUnit: 'мест',
      location: 'Расположение',
      description: 'Описание',
      price: 'Цена',
      calories: 'Калории',
      createRestaurant: 'Добавить ресторан',
      createTable: 'Добавить столик',
      createDish: 'Добавить блюдо',
      catalogEyebrow: 'Каталог',
      catalogTitle: 'Рестораны, столики и блюда',
      delete: 'Удалить',
      tables: 'Столики',
      dishes: 'Блюда',
      emptyCatalog: 'Пока нет ресторанов.',
      reservationsEyebrow: 'Брони',
      reservationsTitle: 'Все бронирования',
      client: 'Клиент',
      date: 'Дата',
      time: 'Время',
      status: 'Статус',
      confirmDeleteRestaurant: 'Удалить ресторан?',
      restaurantCreated: 'Ресторан добавлен.',
      tableCreated: 'Столик добавлен.',
      dishCreated: 'Блюдо добавлено.',
      restaurantDeleted: 'Ресторан удален.',
      tableDeleted: 'Столик удален.',
      dishDeleted: 'Блюдо удалено.',
      reservationStatusUpdated: 'Статус брони обновлен.'
    },
    common: {
      requestFailed: 'Не удалось выполнить запрос.'
    },
    roles: {
      ADMIN: 'Админ',
      MANAGER: 'Менеджер',
      CLIENT: 'Клиент'
    },
    statuses: {
      CREATED: 'Создана',
      CONFIRMED: 'Подтверждена',
      CANCELLED: 'Отменена',
      COMPLETED: 'Завершена'
    }
  },
  en: {
    app: {
      brandTitle: 'Table Booking',
      brandSubtitle: 'Choose a restaurant and book online',
      navRestaurants: 'Restaurants',
      navBookings: 'My bookings',
      navAdmin: 'Management',
      login: 'Login',
      register: 'Sign up',
      logout: 'Logout'
    },
    home: {
      eyebrow: 'Booking service',
      title: 'Book a table and choose dishes in advance.',
      copy: 'Browse restaurants, pick a convenient table and complete a reservation in just a few clicks.',
      highlightLabel: 'Everything in one place',
      highlightValue: 'Restaurants, tables, menus and your bookings in one clean interface.',
      catalogEyebrow: 'Catalog',
      catalogTitle: 'Available restaurants',
      refresh: 'Refresh',
      loading: 'Loading restaurants...',
      openDetails: 'Open details',
      loadError: 'Failed to load restaurants.'
    },
    login: {
      eyebrow: 'Sign in',
      title: 'Sign in to book tables and manage your orders.',
      demoLabel: 'Demo accounts:',
      formTitle: 'Login',
      username: 'Username',
      password: 'Password',
      submit: 'Sign in',
      submitting: 'Signing in...',
      noAccount: 'No account yet?',
      createOne: 'Create one',
      failed: 'Login failed.'
    },
    register: {
      eyebrow: 'Registration',
      title: 'Create an account and reserve tables online.',
      copy: 'After registration you will be able to create bookings and review them in your account.',
      formTitle: 'Register',
      fullName: 'Full name',
      phone: 'Phone',
      email: 'Email',
      password: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      submit: 'Create account',
      submitting: 'Creating account...',
      alreadyRegistered: 'Already registered?',
      login: 'Login',
      failed: 'Registration failed.'
    },
    reservations: {
      eyebrow: 'Account',
      title: 'My bookings',
      copy: 'Review your reservations, pre-ordered dishes and cancel a booking if your plans change.',
      refresh: 'Refresh',
      loading: 'Loading bookings...',
      table: 'Table',
      guests: 'guests',
      cancel: 'Cancel booking'
    },
    details: {
      back: 'Back to restaurants',
      loading: 'Loading restaurant details...',
      rating: 'Rating',
      tablesEyebrow: 'Tables',
      tablesTitle: 'Available seats',
      seats: 'seats',
      menuEyebrow: 'Menu',
      menuTitle: 'Pre-order dishes',
      bookingEyebrow: 'Booking',
      bookingTitle: 'Book a table',
      table: 'Table',
      date: 'Date',
      startTime: 'Start time',
      endTime: 'End time',
      guests: 'Guests',
      comment: 'Comment',
      commentPlaceholder: 'For example: birthday, window seat, allergy note...',
      dishes: 'Dishes',
      submit: 'Reserve now',
      submitting: 'Creating reservation...',
      success: 'Reservation created successfully.',
      loginRequiredTitle: 'Client login is required',
      loginRequiredCopy: 'Sign in as a client to create a reservation. The management area is available for managers and admins.',
      loginRequiredAction: 'Go to login',
      invalidRestaurant: 'Invalid restaurant id.'
    },
    admin: {
      eyebrow: 'Management',
      title: 'Restaurant and booking management',
      copy: 'Add restaurants, tables and dishes, and update booking statuses.',
      refresh: 'Refresh data',
      createEyebrow: 'Create',
      newRestaurant: 'New restaurant',
      newTable: 'New table',
      newDish: 'New dish',
      restaurant: 'Restaurant',
      name: 'Name',
      address: 'Address',
      cuisine: 'Cuisine',
      workingHours: 'Working hours',
      rating: 'Rating',
      tableNumber: 'Table number',
      seats: 'Seats',
      seatsUnit: 'seats',
      location: 'Location',
      description: 'Description',
      price: 'Price',
      calories: 'Calories',
      createRestaurant: 'Add restaurant',
      createTable: 'Add table',
      createDish: 'Add dish',
      catalogEyebrow: 'Catalog',
      catalogTitle: 'Restaurants, tables and dishes',
      delete: 'Delete',
      tables: 'Tables',
      dishes: 'Dishes',
      emptyCatalog: 'No restaurants yet.',
      reservationsEyebrow: 'Bookings',
      reservationsTitle: 'All bookings',
      client: 'Client',
      date: 'Date',
      time: 'Time',
      status: 'Status',
      confirmDeleteRestaurant: 'Delete this restaurant?',
      restaurantCreated: 'Restaurant added.',
      tableCreated: 'Table added.',
      dishCreated: 'Dish added.',
      restaurantDeleted: 'Restaurant deleted.',
      tableDeleted: 'Table deleted.',
      dishDeleted: 'Dish deleted.',
      reservationStatusUpdated: 'Booking status updated.'
    },
    common: {
      requestFailed: 'Request failed.'
    },
    roles: {
      ADMIN: 'Admin',
      MANAGER: 'Manager',
      CLIENT: 'Client'
    },
    statuses: {
      CREATED: 'Created',
      CONFIRMED: 'Confirmed',
      CANCELLED: 'Cancelled',
      COMPLETED: 'Completed'
    }
  }
} as const;

@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly storageKey = 'restaurant-booking-language';
  readonly language = signal<Language>(this.readLanguage());
  readonly copy = computed(() => dictionary[this.language()]);
  readonly settings = computed(() => this.language() === 'ru'
    ? {
        open: 'Настройки',
        title: 'Настройки',
        language: 'Язык',
        theme: 'Тема',
        light: 'Светлая',
        dark: 'Темная'
      }
    : {
        open: 'Settings',
        title: 'Settings',
        language: 'Language',
        theme: 'Theme',
        light: 'Light',
        dark: 'Dark'
      }
  );

  setLanguage(language: Language): void {
    localStorage.setItem(this.storageKey, language);
    this.language.set(language);
  }

  roleLabel(role: UserRole | null): string {
    if (!role) {
      return '';
    }

    return this.copy().roles[role];
  }

  statusLabel(status: ReservationStatus): string {
    return this.copy().statuses[status];
  }

  private readLanguage(): Language {
    const value = localStorage.getItem(this.storageKey);
    return value === 'en' ? 'en' : 'ru';
  }
}
