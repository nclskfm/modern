import { httpMutation, HttpMutationOptions } from '@angular-architects/ngrx-toolkit';
import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable, resource, Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { Flight, initFlight } from '../../model/flight';
import { ConfigService } from '../../shared/config.service';

export type MutationSettings<Params, Result> = Omit<HttpMutationOptions<Params, Result>, 'request'>;

@Injectable({
  providedIn: 'root',
})
export class FlightService {
  private http = inject(HttpClient);
  private configService = inject(ConfigService);

  find(from: string, to: string): Observable<Flight[]> {
    const url = `${this.configService.config.baseUrl}/flight`;

    const headers = {
      Accept: 'application/json',
    };

    const params = { from, to };

    return this.http.get<Flight[]>(url, { headers, params });
  }

  findById(id: string): Observable<Flight> {
    const url = `${this.configService.config.baseUrl}/flight`;

    const headers = {
      Accept: 'application/json',
    };

    const params = { id };

    return this.http.get<Flight>(url, { headers, params });
  }

  findResource(from: Signal<string>, to: Signal<string>) {
    return resource({
      params: () => {
        console.log('FlightService.findResource - params function called', from());
        return { from: from(), to: to() };
      },
      loader: async ({ params }) => {
        await new Promise((resolve) => setTimeout(resolve, 2000));

        if (params.from === 'error') {
          throw new Error('Simulated server error');
        }

        // Simulated data
        return [
          {
            id: 1,
            from: 'Graz',
            to: 'Hamburg',
            date: '2025-10-01T23:20:42.9367072+00:00',
            delayed: false,
            flightBookings: [],
          },
          {
            id: 2,
            from: 'Graz',
            to: 'Hamburg',
            date: '2025-10-02T23:20:42.9447108+00:00',
            delayed: true,
            flightBookings: [],
          },
        ];
      },
      defaultValue: [],
    });
  }

  findResourceById(id: Signal<number>) {
    return httpResource<Flight>(
      () =>
        !id()
          ? undefined
          : {
              url: 'https://demo.angulararchitects.io/api/flight',
              params: {
                id: id(),
              },
            },
      {
        defaultValue: initFlight,
      }
    );
  }

  createSaveMutation(options: MutationSettings<Flight, Flight>) {
    return httpMutation({
      ...options,
      request: (flight) => ({
        url: 'https://demo.angulararchitects.io/api/flight',
        method: 'POST',
        body: flight,
      }),
    });
  }
}
