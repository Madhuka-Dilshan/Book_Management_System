import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationDate: string;
}

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './books.html',
  styleUrls: ['./books.css']
})
export class Books implements OnInit {

  books: Book[] = [];
  apiUrl = 'http://localhost:5158/api/Books';

  isAdding = false;
  editingBook: Book | null = null;

  editingId: number | null = null;
  editingBookInline: Book | null = null;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.http.get<Book[]>(this.apiUrl).subscribe({
      next: data => {
        this.books = data.map(b => ({
          ...b,
          publicationDate: b.publicationDate?.split('T')[0] ?? ''
        }));
      },
      error: err => console.error('Error loading books', err)
    });
  }

  addNewBook() {
    this.isAdding = true;
    this.editingBook = { id: 0, title: '', author: '', isbn: '', publicationDate: '' };
  }

  saveEdit() {
    if (!this.editingBook) return;

    if (this.editingBook.id === 0) {
      // Assign a temporary ID immediately (for UI) before sending to backend
      const tempId = this.books.length > 0 ? Math.max(...this.books.map(b => b.id)) + 1 : 1;
      const newBook: Book = { ...this.editingBook, id: tempId };

      // Update UI immediately
      this.books = [...this.books, newBook];
      this.cancelEdit();

      // Send to backend (doesn't block UI)
      this.http.post(this.apiUrl, this.editingBook).subscribe({
        error: err => console.error('Error adding book', err)
      });
    } else {
      // UPDATE EXISTING BOOK - update UI immediately
      this.books = this.books.map(b =>
        b.id === this.editingBook!.id ? { ...this.editingBook! } : b
      );
      this.cancelEdit();

      // Send to backend
      this.http.put(`${this.apiUrl}/${this.editingBook.id}`, this.editingBook).subscribe({
        error: err => console.error('Error updating book', err)
      });
    }
  }

  cancelEdit() {
    this.editingBook = null;
    this.isAdding = false;
  }

  startInlineEdit(book: Book) {
    this.editingId = book.id;
    this.editingBookInline = { ...book }; // clone for inline editing
  }

  saveInline() {
    if (!this.editingBookInline) return;

    // Update UI immediately
    this.books = this.books.map(b =>
      b.id === this.editingBookInline!.id ? { ...this.editingBookInline! } : b
    );

    // Reset editing state
    this.editingId = null;
    this.editingBookInline = null;

    // Send to backend
    this.http.put(`${this.apiUrl}/${this.editingBookInline!.id}`, this.editingBookInline).subscribe({
      error: err => console.error('Error updating book', err)
    });
  }

  onDelete(id: number) {
    // Update UI immediately
    this.books = this.books.filter(b => b.id !== id);

    // Send to backend
    this.http.delete(`${this.apiUrl}/${id}`).subscribe({
      error: err => console.error('Error deleting book', err)
    });
  }
}