import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { eventosApi } from '../../api/eventos';
import { emprendimientosApi } from '../../api/emprendimientos';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';

export default function VincularEmprendimientos({ evento, onSuccess }) {
  const [todos, setTodos] = useState([]);
  const [vinculados, setVinculados] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!evento) return;
    Promise.all([
      emprendimientosApi.listar({ page_size: 1000 }),
      eventosApi.obtener(evento.id),
    ]).then(([todos, detalle]) => {
      setTodos(todos.data.results ?? todos.data);
      const ids = (detalle.data.emprendimientos || []).map((e) => e.id);
      setVinculados(ids);
      setSeleccionados(ids);
    }).finally(() => setLoading(false));
  }, [evento]);

  const toggle = (id) => {
    setSeleccionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGuardar = async () => {
    setSaving(true);
    try {
      const nuevos = seleccionados.filter((id) => !vinculados.includes(id));
      if (nuevos.length > 0) {
        await eventosApi.vincularEmprendimientos(evento.id, nuevos);
      }
      toast.success('Vinculaciones guardadas.');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error al vincular.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-8"><Spinner /></div>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500">
        Selecciona los emprendimientos que participaron en este evento.
      </p>

      <div className="max-h-72 overflow-y-auto border border-unillanos-grisMedio rounded-lg divide-y divide-unillanos-grisMedio">
        {todos.length === 0 ? (
          <p className="p-4 text-sm text-gray-400">No hay emprendimientos registrados.</p>
        ) : (
          todos.map((emp) => {
            const yaVinculado = vinculados.includes(emp.id);
            const checked = seleccionados.includes(emp.id);
            return (
              <label
                key={emp.id}
                className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-unillanos-grisClaro ${
                  yaVinculado ? 'bg-red-50' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(emp.id)}
                  className="w-4 h-4 accent-unillanos-rojo"
                  disabled={yaVinculado}
                />
                <div>
                  <p className="text-sm font-medium text-unillanos-gris">{emp.nombre}</p>
                  <p className="text-xs text-gray-400">{emp.emprendedor_nombre}</p>
                </div>
                {yaVinculado && (
                  <span className="ml-auto badge-rojo">Ya vinculado</span>
                )}
              </label>
            );
          })
        )}
      </div>

      <div className="flex justify-between items-center pt-2">
        <span className="text-xs text-gray-400">
          {seleccionados.length} seleccionado(s)
        </span>
        <Button onClick={handleGuardar} loading={saving}>
          Guardar vinculaciones
        </Button>
      </div>
    </div>
  );
}
