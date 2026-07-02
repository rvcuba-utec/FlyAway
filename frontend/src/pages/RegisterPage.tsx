import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/api';

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.email || !form.firstName || !form.lastName || !form.password) {
      setError('Todos los campos son obligatorios');
      return;
    }

    try {
      await api.post('/users/register', form);
      setSuccess('Cuenta creada correctamente. Redirigiendo...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { detail?: string } } };
      setError(axiosErr.response?.data?.detail || 'Error al registrar el usuario');
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-sm border border-gray-200 rounded p-8 bg-white">
        <h2 className="text-xl font-semibold text-gray-800 mb-6">Crear cuenta</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="alice@example.com"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Nombre</label>
            <input
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder="Alice"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Apellido</label>
            <input
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder="Smith"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Contrasena</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min. 8 caracteres, una mayuscula y un numero"
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-gray-800 text-white text-sm rounded px-3 py-2 hover:bg-gray-700"
          >
            Registrarse
          </button>
        </form>

        <p className="text-sm text-gray-500 mt-4">
          Ya tienes cuenta?{' '}
          <Link to="/login" className="text-gray-800 underline">
            Inicia sesion
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
