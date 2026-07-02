import { useEffect, useState } from 'react';
import api from '../api/api';
import { Booking } from '../types';

function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const ids: number[] = JSON.parse(localStorage.getItem('bookingIds') || '[]');

    if (ids.length === 0) {
      setLoading(false);
      return;
    }

    Promise.all(ids.map(id => api.get<Booking>(`/flights/book/${id}`)))
      .then(responses => {
        setBookings(responses.map(r => r.data));
      })
      .catch(() => setError('Error al cargar las reservas.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Mis reservas</h2>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {loading && (
        <p className="text-sm text-gray-500">Cargando reservas...</p>
      )}

      {!loading && bookings.length === 0 && !error && (
        <p className="text-sm text-gray-500 text-center py-8">
          No tienes reservas registradas.
        </p>
      )}

      {bookings.length > 0 && (
        <div className="border border-gray-200 rounded bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">ID Reserva</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Vuelo</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Salida</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Llegada</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Fecha reserva</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Pasajero</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{b.id}</td>
                  <td className="px-4 py-3 text-gray-800">{b.flightNumber}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(b.estDepartureTime).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(b.estArrivalTime).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(b.bookingDate).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-600">{b.customerFirstName} {b.customerLastName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default BookingsPage;
