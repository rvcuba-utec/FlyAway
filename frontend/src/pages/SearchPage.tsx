import { useState } from 'react';
import api from '../api/api';
import { Flight } from '../types';

function SearchPage() {
  const [flightNumber, setFlightNumber] = useState('');
  const [airlineName, setAirlineName] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [results, setResults] = useState<Flight[]>([]);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const isLoggedIn = !!localStorage.getItem('token');

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');
    setError('');

    const params: Record<string, string> = {};
    if (flightNumber) params.flightNumber = flightNumber;
    if (airlineName) params.airlineName = airlineName;
    if (dateFrom) params.estDepartureTimeFrom = new Date(dateFrom).toISOString();
    if (dateTo) params.estDepartureTimeTo = new Date(dateTo).toISOString();

    try {
      const res = await api.get<{ items: Flight[] }>('/flights/search', { params });
      setResults(res.data.items);
      setSearched(true);
    } catch {
      setError('Error al buscar vuelos. Intenta de nuevo.');
    }
  }

  async function handleBook(flightId: number) {
    setMessage('');
    setError('');

    if (!isLoggedIn) {
      setError('Debes iniciar sesion para reservar un vuelo.');
      return;
    }

    try {
      const res = await api.post<{ id: number }>('/flights/book', { flightId });
      const bookingId = res.data.id;
      const existing: number[] = JSON.parse(localStorage.getItem('bookingIds') || '[]');
      localStorage.setItem('bookingIds', JSON.stringify([...existing, bookingId]));
      setMessage(`Reserva exitosa. ID de reserva: ${bookingId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || 'Error al reservar el vuelo.');
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">Buscar vuelos</h2>

      <form onSubmit={handleSearch} className="border border-gray-200 rounded p-6 bg-white mb-6">
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Numero de vuelo</label>
            <input
              value={flightNumber}
              onChange={e => setFlightNumber(e.target.value)}
              placeholder="ej. LA123"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Aerolinea</label>
            <input
              value={airlineName}
              onChange={e => setAirlineName(e.target.value)}
              placeholder="ej. LATAM"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Salida desde</label>
            <input
              type="datetime-local"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Salida hasta</label>
            <input
              type="datetime-local"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
        </div>
        <button
          type="submit"
          className="bg-gray-800 text-white text-sm rounded px-4 py-2 hover:bg-gray-700"
        >
          Buscar
        </button>
      </form>

      {message && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 mb-4">
          {message}
        </p>
      )}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {searched && results.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-8">
          No se encontraron vuelos para tu busqueda.
        </p>
      )}

      {results.length > 0 && (
        <div className="border border-gray-200 rounded bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Vuelo</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Aerolinea</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Salida</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Llegada</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Asientos</th>
                <th className="text-left px-4 py-3 text-gray-600 font-medium">Accion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {results.map(f => (
                <tr key={f.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-800">{f.flightNumber}</td>
                  <td className="px-4 py-3 text-gray-800">{f.airlineName}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(f.estDepartureTime).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-600">{new Date(f.estArrivalTime).toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-800">{f.availableSeats}</td>
                  <td className="px-4 py-3">
                    {isLoggedIn ? (
                      <button
                        onClick={() => handleBook(f.id)}
                        className="text-sm bg-gray-800 text-white rounded px-3 py-1 hover:bg-gray-700"
                      >
                        Reservar
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">Inicia sesion para reservar</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default SearchPage;
