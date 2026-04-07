import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Button from '../../components/ui/Button';

describe('Button', () => {
  it('renderiza el texto hijo', () => {
    render(<Button>Guardar</Button>);
    expect(screen.getByText('Guardar')).toBeInTheDocument();
  });

  it('llama onClick al hacer clic', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Clic</Button>);
    fireEvent.click(screen.getByText('Clic'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('está deshabilitado cuando loading=true', () => {
    render(<Button loading>Guardando</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('muestra spinner cuando loading=true', () => {
    const { container } = render(<Button loading>Guardando</Button>);
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('no llama onClick cuando está deshabilitado', () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Inactivo</Button>);
    fireEvent.click(screen.getByText('Inactivo'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('aplica variante danger con clases de rojo', () => {
    render(<Button variant="danger">Eliminar</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-red-600');
  });

  it('aplica tamaño sm', () => {
    render(<Button size="sm">Pequeño</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('text-sm');
  });
});
