import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Filtros from './Filtros';

const getRadioInput = (labelText) => {
  const labels = screen.getAllByText(labelText, { selector: 'label.form-check-label' });
  return labels[0].closest('.form-check').querySelector('input[type="radio"]');
};

describe('Componente Filtros', () => {
  const mockSetGenero = vi.fn();
  const mockSetFormato = vi.fn();
  const mockSetPrecioMax = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza las opciones de género, formato y el precio máximo formateado', () => {
    render(
      <Filtros
        genero="Todos"
        setGenero={mockSetGenero}
        formato="Todos"
        setFormato={mockSetFormato}
        precioMax={60000}
        setPrecioMax={mockSetPrecioMax}
      />
    );

    expect(screen.getByText('GÉNERO')).toBeInTheDocument();
    expect(getRadioInput('Todos')).toBeChecked();
    expect(getRadioInput('Rock')).toBeInTheDocument();
    expect(getRadioInput('Metal')).toBeInTheDocument();

    expect(screen.getByText('FORMATO')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toHaveValue('Todos');

    expect(screen.getByText('PRECIO MÁXIMO')).toBeInTheDocument();
    expect(screen.getByText('Hasta $60.000')).toBeInTheDocument();
  });

  it('llama a setGenero, setFormato y setPrecioMax al interactuar con los controles', () => {
    render(
      <Filtros
        genero="Todos"
        setGenero={mockSetGenero}
        formato="Todos"
        setFormato={mockSetFormato}
        precioMax={30000}
        setPrecioMax={mockSetPrecioMax}
      />
    );

    fireEvent.click(getRadioInput('Metal'));
    expect(mockSetGenero).toHaveBeenCalledWith('Metal');

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Vinilo' } });
    expect(mockSetFormato).toHaveBeenCalledWith('Vinilo');

    fireEvent.change(screen.getByRole('slider'), { target: { value: '15000' } });
    expect(mockSetPrecioMax).toHaveBeenCalledWith(15000);
  });
});