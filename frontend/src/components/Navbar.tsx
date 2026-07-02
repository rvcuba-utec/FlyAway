import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../api/api';
import { User } from '../types';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      return;
    }
    api.get<User>('/users/current')
      .then(res => setCurrentUser(res.data))
      .catch(() => setCurrentUser(null));
  }, [token]);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('bookingIds');
    setCurrentUser(null);
    navigate('/login');
  }

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-lg font-semibold text-gray-800">
          Fly Away Travel
        </Link>

        <div className="flex items-center gap-6">
          {token ? (
            <>
              <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
                Buscar Vuelos
              </Link>
              <Link to="/reservas" className="text-sm text-gray-600 hover:text-gray-900">
                Mis Reservas
              </Link>
              {currentUser && (
                <span className="text-sm text-gray-500">
                  {currentUser.firstName} {currentUser.lastName}
                </span>
              )}
              <button
                onClick={handleLogout}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Cerrar sesion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900">
                Iniciar sesion
              </Link>
              <Link to="/register" className="text-sm text-gray-600 hover:text-gray-900">
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
