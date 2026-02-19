import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Books } from './components/books/books';

export const routes: Routes = [
  { path: '', component: Login },
  { path: 'books', component: Books }
];