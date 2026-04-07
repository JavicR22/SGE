import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Spinner from '../../components/ui/Spinner';

describe('Spinner', () => {
  it('renderiza con clase animate-spin', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild.className).toContain('animate-spin');
  });

  it('aplica tamaño md por defecto', () => {
    const { container } = render(<Spinner />);
    expect(container.firstChild.className).toContain('h-8');
    expect(container.firstChild.className).toContain('w-8');
  });

  it('aplica tamaño sm', () => {
    const { container } = render(<Spinner size="sm" />);
    expect(container.firstChild.className).toContain('h-4');
  });

  it('aplica tamaño lg', () => {
    const { container } = render(<Spinner size="lg" />);
    expect(container.firstChild.className).toContain('h-12');
  });

  it('acepta className adicional', () => {
    const { container } = render(<Spinner className="mt-4" />);
    expect(container.firstChild.className).toContain('mt-4');
  });
});
