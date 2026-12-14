import { describe, expect, it } from 'vitest';
import { ROLES, ROLE_LABELS, canAccessRole, isValidRole } from '../utils/roles.js';

describe('Roles de Sonido Vivo', () => {
  it('reconoce los tres roles válidos', () => {
    expect(Object.values(ROLES)).toEqual(['cliente', 'vendedor', 'administrador']);
    for (const role of Object.values(ROLES)) expect(isValidRole(role)).toBe(true);
  });

  it('rechaza roles desconocidos y valores vacíos', () => {
    expect(isValidRole('superusuario')).toBe(false);
    expect(isValidRole(null)).toBe(false);
    expect(isValidRole('')).toBe(false);
  });

  it('permite a cliente y administrador entrar a la zona de compra', () => {
    const allowed = [ROLES.CLIENTE, ROLES.ADMIN];
    expect(canAccessRole(ROLES.CLIENTE, allowed)).toBe(true);
    expect(canAccessRole(ROLES.ADMIN, allowed)).toBe(true);
    expect(canAccessRole(ROLES.VENDEDOR, allowed)).toBe(false);
  });

  it('permite a vendedor y administrador entrar a inventario', () => {
    const allowed = [ROLES.VENDEDOR, ROLES.ADMIN];
    expect(canAccessRole(ROLES.VENDEDOR, allowed)).toBe(true);
    expect(canAccessRole(ROLES.ADMIN, allowed)).toBe(true);
    expect(canAccessRole(ROLES.CLIENTE, allowed)).toBe(false);
  });

  it('restringe administración exclusivamente al administrador', () => {
    const allowed = [ROLES.ADMIN];
    expect(canAccessRole(ROLES.CLIENTE, allowed)).toBe(false);
    expect(canAccessRole(ROLES.VENDEDOR, allowed)).toBe(false);
    expect(canAccessRole(ROLES.ADMIN, allowed)).toBe(true);
  });

  it('solo admite roles reconocidos cuando no hay lista de roles restringida', () => {
    expect(canAccessRole(ROLES.CLIENTE)).toBe(true);
    expect(canAccessRole(ROLES.VENDEDOR)).toBe(true);
    expect(canAccessRole('intruso')).toBe(false);
  });

  it('tiene etiquetas legibles para cada rol', () => {
    expect(ROLE_LABELS[ROLES.CLIENTE]).toBe('Cliente');
    expect(ROLE_LABELS[ROLES.VENDEDOR]).toBe('Vendedor');
    expect(ROLE_LABELS[ROLES.ADMIN]).toBe('Administrador');
  });
});
