import { CommonModule } from '@angular/common';
import { Component, inject, linkedSignal } from '@angular/core';
import { Control, form, minLength, required } from '@angular/forms/signals';
import { debounceSignal } from 'src/app/shared/debounce-signal';
import { FlightBookingStore } from '../flight-booking.store';
import { FlightCardComponent } from '../flight-card/flight-card.component';

@Component({
  selector: 'app-flight-search',
  templateUrl: './flight-search.component.html',
  styleUrls: ['./flight-search.component.css'],
  imports: [CommonModule, FlightCardComponent, Control],
})
export class FlightSearchComponent {
  store = inject(FlightBookingStore);

  filter = linkedSignal(() => this.store.filter());

  flights = this.store.flightsValue;
  basket = this.store.basket;

  isLoading = this.store.flightsIsLoading;
  error = this.store.flightsError;

  filterForm = form(this.filter, (schema) => {
    required(schema.from);
    minLength(schema.from, 3);
  });

  debouncedFilter = debounceSignal(this.filterForm().value, 300);

  constructor() {
    this.store.reload();
    // disable automatic reload on filter change
    // this.store.updateFilter(this.debouncedFilter);
  }

  search(): void {
    // this.store.reload();
    this.store.updateFilter(this.filterForm().value);
  }

  updateBasket(flightId: number, selected: boolean): void {
    this.store.updateBasket(flightId, selected);
  }
}
