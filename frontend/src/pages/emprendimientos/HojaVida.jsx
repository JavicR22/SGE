import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { emprendimientosApi } from '../../api/emprendimientos';
import Spinner from '../../components/ui/Spinner';
import Button from '../../components/ui/Button';

function Seccion({ titulo, children }) {
  return (
    <div className="card space-y-3">
      <h3 className="text-sm font-semibold text-unillanos-rojo uppercase tracking-wide border-b border-gray-100 pb-2">
        {titulo}
      </h3>
      {children}
    </div>
  );
}

function Campo({ label, valor }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm text-unillanos-gris font-medium">{valor || '—'}</p>
    </div>
  );
}

export default function HojaVida() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    emprendimientosApi.hojaVida(id)
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Error al cargar la hoja de vida.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6">
        <p className="text-gray-500">No se encontró el emprendimiento.</p>
        <Button variant="ghost" onClick={() => navigate(-1)} className="mt-4">Volver</Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Encabezado */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-gray-500 hover:text-unillanos-rojo mt-1"
        >
          ← Volver
        </button>
        {data.logo && (
          <img
            src={data.logo}
            alt="Logo"
            className="w-20 h-20 rounded-lg object-cover border border-gray-200 flex-shrink-0"
          />
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-unillanos-gris">{data.nombre}</h1>
          <div className="flex flex-wrap gap-2 mt-2">
            {data.categoria && (
              <span className="badge-rojo">{data.categoria.nombre}</span>
            )}
            {data.etapa && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                {data.etapa.nombre}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Registrado por {data.created_by_nombre || 'Sistema'} · {new Date(data.created_at).toLocaleDateString('es-CO')}
          </p>
        </div>
      </div>

      {/* Descripción */}
      <Seccion titulo="Descripción">
        <p className="text-sm text-gray-700 leading-relaxed">{data.descripcion}</p>
      </Seccion>

      {/* Emprendedor */}
      <Seccion titulo="Emprendedor">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Campo label="Nombre" valor={data.emprendedor.nombre} />
          <Campo label="Documento" valor={data.emprendedor.documento} />
          <Campo label="Correo" valor={data.emprendedor.email} />
          <Campo label="Teléfono" valor={data.emprendedor.telefono} />
        </div>
      </Seccion>

      {/* Clasificación */}
      <Seccion titulo="Clasificación">
        <div className="grid grid-cols-2 gap-4">
          <Campo label="Categoría" valor={data.categoria?.nombre} />
          <Campo label="Etapa" valor={data.etapa?.nombre} />
        </div>
      </Seccion>

      {/* Eventos */}
      <Seccion titulo={`Participación en eventos (${data.eventos.length})`}>
        {data.eventos.length === 0 ? (
          <p className="text-sm text-gray-400">No ha participado en ningún evento registrado.</p>
        ) : (
          <div className="divide-y divide-gray-100">
            {data.eventos.map((ev) => (
              <div key={ev.id} className="py-3 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-unillanos-gris">{ev.nombre}</p>
                  {ev.descripcion && (
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{ev.descripcion}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm text-gray-700">{new Date(ev.fecha).toLocaleDateString('es-CO')}</p>
                  <p className="text-xs text-gray-400">{ev.lugar}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Seccion>
    </div>
  );
}
