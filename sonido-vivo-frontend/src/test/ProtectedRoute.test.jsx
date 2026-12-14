import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import { ROLES } from '../utils/roles.js';

vi.mock('../context/AuthContext.jsx', () => ({ useAuth: vi.fn() }));

function renderRoute(user, allowedRoles) {
  vi.mocked(useAuth).mockReturnValue({ user });
  return render(
    <MemoryRouter initialEntries={['/privado']}>
      <Routes>
        <Route path="/ingresar" element={<div>Página de ingreso</div>} />
        <Route path="/sin-acceso" element={<div>Acceso denegado</div>} />
        <Route element={<ProtectedRoute allowedRoles={allowedRoles} />}>
          <Route path="/privado" element={<div>Pantalla protegida</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute: rutas privadas', () => {
  it('redirige al ingreso si no hay usuario autenticado', async () => {
    renderRoute(null, [ROLES.ADMIN]);
    expect(await screen.findByText('Página de ingreso')).toBeInTheDocument();
    expect(screen.queryByText('Pantalla protegida')).not.toBeInTheDocument();
  });

  it('rechaza a un cliente que intenta una pantalla administrativa', async () => {
    renderRoute({ id: 'SVU-1', role: ROLES.CLIENTE }, [ROLES.ADMIN]);
    expect(await screen.findByText('Acceso denegado')).toBeInTheDocument();
  });

  it('rechaza a un vendedor que intenta una pantalla administrativa', async () => {
    renderRoute({ id: 'SVU-2', role: ROLES.VENDEDOR }, [ROLES.ADMIN]);
    expect(await screen.findByText('Acceso denegado')).toBeInTheDocument();
  });

  it('permite al administrador entrar a administración', () => {
    renderRoute({ id: 'SVU-3', role: ROLES.ADMIN }, [ROLES.ADMIN]);
    expect(screen.getByText('Pantalla protegida')).toBeInTheDocument();
  });

  it('permite al vendedor entrar a rutas de inventario', () => {
    renderRoute({ id: 'SVU-2', role: ROLES.VENDEDOR }, [ROLES.VENDEDOR, ROLES.ADMIN]);
    expect(screen.getByText('Pantalla protegida')).toBeInTheDocument();
  });

  it('permite al cliente entrar a rutas de compra', () => {
    renderRoute({ id: 'SVU-1', role: ROLES.CLIENTE }, [ROLES.CLIENTE, ROLES.ADMIN]);
    expect(screen.getByText('Pantalla protegida')).toBeInTheDocument();
  });

  it('rechaza un rol desconocido aunque la ruta solo requiera autenticación', async () => {
    renderRoute({ id: 'SVU-X', role: 'desconocido' }, undefined);
    expect(await screen.findByText('Acceso denegado')).toBeInTheDocument();
  });
});
