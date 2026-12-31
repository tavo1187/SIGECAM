import { useEffect, useState } from 'react';
import './App.css';

const API = import.meta.env.PROD
  ? 'https://sigecam-backend.onrender.com/api'
  : '/api';

function App() {
  const [camaras, setCamaras] = useState([]);
  const [pagina, setPagina] = useState('dashboard');
  const [camaraEditar, setCamaraEditar] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function cargarCamaras() {
      try {
        const respuesta = await fetch(`${API}/camaras`);

        if (!respuesta.ok) {
          throw new Error('No se pudo consultar el servidor');
        }

        const datos = await respuesta.json();
        setCamaras(datos);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    }

    cargarCamaras();
  }, []);

  const total = camaras.length;

  const operativas = camaras.filter(
    c => c.estado === 'Operativa'
  ).length;

  const mantenimiento = camaras.filter(
    c => c.estado === 'En mantenimiento'
  ).length;

  const fueraServicio = camaras.filter(
    c => c.estado === 'Fuera de servicio'
  ).length;

  const menu = [
    { id: 'dashboard', nombre: 'Dashboard', icono: 'speedometer2' },
    { id: 'camaras', nombre: 'Cámaras', icono: 'camera-video' },
    { id: 'ubicaciones', nombre: 'Ubicaciones', icono: 'geo-alt' },
    { id: 'mantenimientos', nombre: 'Mantenimientos', icono: 'tools' }
  ];

  return (
    <div className="sigecam-layout">

      <aside className="sigecam-sidebar">
        <div className="sigecam-brand">
          <i className="bi bi-shield-check"></i>
          <div>
            <h4>SIGECAM</h4>
            <small>Gestión de Videovigilancia</small>
          </div>
        </div>

        <nav className="sigecam-menu">
          {menu.map(item => (
            <button
              key={item.id}
              className={pagina === item.id ? 'activo' : ''}
              onClick={() => setPagina(item.id)}
            >
              <i className={`bi bi-${item.icono}`}></i>
              {item.nombre}
            </button>
          ))}
        </nav>

        <div className="sigecam-sidebar-footer">
          <i className="bi bi-person-circle"></i>
          <span>Administrador</span>
        </div>
      </aside>

      <main className="sigecam-main">

        <header className="sigecam-header">
          <div>
            <h2>
              {pagina === 'dashboard'
                ? 'Panel de Control'
                : menu.find(m => m.id === pagina)?.nombre}
            </h2>
            <p>Sistema Integral de Gestión de Cámaras</p>
          </div>

          <span className="badge bg-primary">
            <i className="bi bi-database-check me-2"></i>
            SIGECAM
          </span>
        </header>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {cargando ? (
          <div className="alert alert-info">
            Cargando información...
          </div>
        ) : (
          <>
            {pagina === 'dashboard' && (
              <>
                <div className="row g-4 mb-4">

                  <Tarjeta
                    titulo="Total de cámaras"
                    valor={total}
                    icono="camera-video"
                    color="primary"
                  />

                  <Tarjeta
                    titulo="Operativas"
                    valor={operativas}
                    icono="check-circle"
                    color="success"
                  />

                  <Tarjeta
                    titulo="En mantenimiento"
                    valor={mantenimiento}
                    icono="tools"
                    color="warning"
                  />

                  <Tarjeta
                    titulo="Fuera de servicio"
                    valor={fueraServicio}
                    icono="exclamation-triangle"
                    color="danger"
                  />

                </div>

                <TablaCamaras camaras={camaras} />
              </>
            )}

          {pagina === 'camaras' && (
  <>
    <FormularioCamara
  camaraEditar={camaraEditar}
  alGuardar={async () => {
    const respuesta = await fetch(`${API}/camaras`);
    const datos = await respuesta.json();
    setCamaras(datos);
    setCamaraEditar(null);
  }}
/>
   

    <div className="mt-4">   
<TablaCamaras
  camaras={camaras}
  alEditar={(camara) => {
    setCamaraEditar(camara);
    setPagina('camaras');
  }}
  alEliminar={async (camara) => {
    if (!window.confirm(`¿Eliminar la cámara ${camara.nombre}?`)) {
      return;
    }

    try {
      const respuesta = await fetch(`${API}/camaras/${camara.id}`, {
        method: 'DELETE'
      });

      if (!respuesta.ok) {
        throw new Error('No se pudo eliminar la cámara');
      }

     const actualizada = await fetch(`${API}/camaras`);
      const datos = await actualizada.json();

      setCamaras(datos);
      setCamaraEditar(null);

    } catch (error) {
      alert(error.message);
    }
  }}
/>
    </div>
  </>
)}

            {pagina === 'ubicaciones' && (
  <ModuloUbicaciones />
)}


            {pagina === 'mantenimientos' && (
  <ModuloMantenimientos />
)}
   
          </>
        )}

      </main>
    </div>
  );
}

function Tarjeta({ titulo, valor, icono, color }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <div className="sigecam-card stat-card">
        <div>
          <p>{titulo}</p>
          <h2>{valor}</h2>
        </div>

        <div className={`stat-icon text-${color}`}>
          <i className={`bi bi-${icono}`}></i>
        </div>
      </div>
    </div>
  );
}

function TablaCamaras({ camaras, alEditar, alEliminar }) {
  return (
    <div className="sigecam-card">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Inventario de cámaras</h5>
        <span className="badge bg-secondary">
          {camaras.length} registros
        </span>
      </div>

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Tipo</th>
              <th>Ubicación</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {camaras.length === 0 ? (
              <tr>
                <td colSpan="8" className="text-center py-4">
                  No hay cámaras registradas
                </td>
              </tr>
            ) : (
              camaras.map(c => (
                <tr key={c.id}>
                  <td>{c.id}</td>
                  <td>{c.nombre}</td>
                  <td>{c.marca || '-'}</td>
                  <td>{c.modelo || '-'}</td>
                  <td>{c.tipo || '-'}</td>
                  <td>{c.ubicacion || '-'}</td>
                  <td>
                    <span className={`badge ${
                      c.estado === 'Operativa'
                        ? 'bg-success'
                        : c.estado === 'En mantenimiento'
                        ? 'bg-warning text-dark'
                        : 'bg-danger'
                    }`}>
                      {c.estado}
                    </span>
                  </td>
                  <td>
  <div className="d-flex gap-2">
    <button
      type="button"
      className="btn btn-sm btn-outline-primary"
      title="Editar cámara"
      onClick={() => alEditar?.(c)}
    >
      <i className="bi bi-pencil-square"></i>
    </button>

    <button
      type="button"
      className="btn btn-sm btn-outline-danger"
      title="Eliminar cámara"
      onClick={() => alEliminar?.(c)}
    >
      <i className="bi bi-trash"></i>
    </button>
  </div>
</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function FormularioCamara({ alGuardar, camaraEditar }) {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const [formulario, setFormulario] = useState({ 
    nombre: '',
    marca: '',
    modelo: '',
    tipo: 'Domo',
    direccion_ip: '',
    estado: 'Operativa',
    ubicacion_id: '',
    fecha_instalacion: ''
  });

  useEffect(() => {
    fetch(`${API}/ubicaciones`)
      .then(res => res.json())
      .then(datos => setUbicaciones(datos))
      .catch(() => setError('No se pudieron cargar las ubicaciones'));
  }, []);
useEffect(() => {
  if (camaraEditar) {
    setFormulario({
      nombre: camaraEditar.nombre || '',
      marca: camaraEditar.marca || '',
      modelo: camaraEditar.modelo || '',
      tipo: camaraEditar.tipo || 'Domo',
      direccion_ip: camaraEditar.direccion_ip || '',
      estado: camaraEditar.estado || 'Operativa',
      ubicacion_id: '',
      fecha_instalacion: camaraEditar.fecha_instalacion
        ? camaraEditar.fecha_instalacion.substring(0, 10)
        : ''
    });
  }
}, [camaraEditar]);
  const cambiar = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const guardar = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    try {
  const respuesta = await fetch(
  camaraEditar
    ? `${API}/camaras/${camaraEditar.id}`
    : `${API}/camaras`,
  {
    method: camaraEditar ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formulario,
          ubicacion_id: Number(formulario.ubicacion_id)
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Error al registrar cámara');
      }

     setMensaje(
  camaraEditar
    ? 'Cámara actualizada correctamente'
    : 'Cámara registrada correctamente'
);

      setFormulario({
        nombre: '',
        marca: '',
        modelo: '',
        tipo: 'Domo',
        direccion_ip: '',
        estado: 'Operativa',
        ubicacion_id: String(camaraEditar.ubicacion_id || ''),

        fecha_instalacion: ''
      });

      await alGuardar();

    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="sigecam-card">
      <h5 className="mb-4">
        <i className="bi bi-camera-video me-2"></i>
        Registrar nueva cámara
      </h5>

      {mensaje && (
        <div className="alert alert-success">{mensaje}</div>
      )}

      {error && (
        <div className="alert alert-danger">{error}</div>
      )}

      <form onSubmit={guardar}>
        <div className="row g-3">

          <div className="col-md-6">
            <label className="form-label">Nombre de la cámara</label>
            <input
              className="form-control"
              name="nombre"
              value={formulario.nombre}
              onChange={cambiar}
              required
              maxLength="100"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Marca</label>
            <input
              className="form-control"
              name="marca"
              value={formulario.marca}
              onChange={cambiar}
              maxLength="100"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Modelo</label>
            <input
              className="form-control"
              name="modelo"
              value={formulario.modelo}
              onChange={cambiar}
              maxLength="100"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Tipo</label>
            <select
              className="form-select"
              name="tipo"
              value={formulario.tipo}
              onChange={cambiar}
            >
              <option value="Domo">Domo</option>
              <option value="Bala">Bala</option>
              <option value="PTZ">PTZ</option>
              <option value="IP">IP</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Dirección IP</label>
            <input
              className="form-control"
              name="direccion_ip"
              value={formulario.direccion_ip}
              onChange={cambiar}
              placeholder="Opcional"
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Estado</label>
            <select
              className="form-select"
              name="estado"
              value={formulario.estado}
              onChange={cambiar}
            >
              <option value="Operativa">Operativa</option>
              <option value="En mantenimiento">En mantenimiento</option>
              <option value="Fuera de servicio">Fuera de servicio</option>
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Ubicación</label>
            <select
              className="form-select"
              name="ubicacion_id"
              value={formulario.ubicacion_id}
              onChange={cambiar}
              required
            >
              <option value="">Seleccionar ubicación</option>
              {ubicaciones.map(u => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Fecha de instalación</label>
            <input
              type="date"
              className="form-control"
              name="fecha_instalacion"
              value={formulario.fecha_instalacion}
              onChange={cambiar}
            />
          </div>

          <div className="col-12">
            <button type="submit" className="btn btn-primary px-4">
              <i className="bi bi-save me-2"></i>
              Guardar cámara
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
function ModuloUbicaciones() {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = async () => {
    const respuesta = await fetch(`${API}/ubicaciones`);
    if (!respuesta.ok) throw new Error('Error al consultar ubicaciones');
    setUbicaciones(await respuesta.json());
  };

  useEffect(() => {
    cargar().catch(() => setMensaje('Error al cargar ubicaciones'));
  }, []);

  const guardar = async (e) => {
    e.preventDefault();

    try {
      const respuesta = await fetch(`${API}/ubicaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, descripcion })
      });

      if (!respuesta.ok) throw new Error('No se pudo guardar');

      setNombre('');
      setDescripcion('');
      setMensaje('Ubicación registrada correctamente');
      await cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <div className="sigecam-card">
      <h5>Gestión de ubicaciones</h5>

      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      <form onSubmit={guardar} className="row g-3 mb-4">
        <div className="col-md-5">
          <input
            className="form-control"
            placeholder="Nombre de la ubicación"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            required
            maxLength={100}
          />
        </div>

        <div className="col-md-5">
          <input
            className="form-control"
            placeholder="Descripción"
            value={descripcion}
            onChange={e => setDescripcion(e.target.value)}
          />
        </div>

        <div className="col-md-2">
          <button className="btn btn-primary w-100">
            Guardar
          </button>
        </div>
      </form>

      <table className="table table-hover">
        <thead>
          <tr>
            <th>ID</th>
            <th>Ubicación</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          {ubicaciones.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.nombre}</td>
              <td>{u.descripcion}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function ModuloMantenimientos() {
  const [mantenimientos, setMantenimientos] = useState([]);
  const [camaras, setCamaras] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [form, setForm] = useState({
    camara_id: '',
    fecha: '',
    tipo: 'Preventivo',
    descripcion: '',
    tecnico: ''
  });

  const cargar = async () => {
    const [r1, r2] = await Promise.all([
  fetch(`${API}/mantenimientos`),
  fetch(`${API}/camaras`)
]);

    if (!r1.ok || !r2.ok) {
      throw new Error('No se pudieron consultar los datos');
    }

    setMantenimientos(await r1.json());
    setCamaras(await r2.json());
  };

  useEffect(() => {
    cargar().catch(e => setMensaje(e.message));
  }, []);

  const guardar = async (e) => {
    e.preventDefault();

    try {
    const respuesta = await fetch(`${API}/mantenimientos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          camara_id: Number(form.camara_id)
        })
      });

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'Error al guardar');
      }

      setMensaje('Mantenimiento registrado correctamente');
      setForm({
        camara_id: '',
        fecha: '',
        tipo: 'Preventivo',
        descripcion: '',
        tecnico: ''
      });

      await cargar();
    } catch (error) {
      setMensaje(error.message);
    }
  };

  return (
    <div className="sigecam-card">
      <h5 className="mb-4">Gestión de mantenimientos</h5>

      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      <form onSubmit={guardar} className="row g-3 mb-4">
        <div className="col-md-4">
          <label className="form-label">Cámara</label>
          <select
            className="form-select"
            value={form.camara_id}
            onChange={e => setForm({...form, camara_id: e.target.value})}
            required
          >
            <option value="">Seleccionar cámara</option>
            {camaras.map(c => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>

        <div className="col-md-4">
          <label className="form-label">Fecha</label>
          <input
            type="date"
            className="form-control"
            value={form.fecha}
            onChange={e => setForm({...form, fecha: e.target.value})}
            required
          />
        </div>

        <div className="col-md-4">
          <label className="form-label">Tipo</label>
          <select
            className="form-select"
            value={form.tipo}
            onChange={e => setForm({...form, tipo: e.target.value})}
          >
            <option>Preventivo</option>
            <option>Correctivo</option>
          </select>
        </div>

        <div className="col-md-6">
          <label className="form-label">Descripción</label>
          <input
            className="form-control"
            value={form.descripcion}
            onChange={e => setForm({...form, descripcion: e.target.value})}
          />
        </div>

        <div className="col-md-6">
          <label className="form-label">Técnico</label>
          <input
            className="form-control"
            value={form.tecnico}
            maxLength={100}
            onChange={e => setForm({...form, tecnico: e.target.value})}
          />
        </div>

        <div className="col-12">
          <button className="btn btn-primary">
            Guardar mantenimiento
          </button>
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-hover">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cámara</th>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Técnico</th>
            </tr>
          </thead>
          <tbody>
            {mantenimientos.map(m => (
              <tr key={m.id}>
                <td>{m.id}</td>
                <td>{m.camara}</td>
                <td>{m.fecha ? m.fecha.substring(0, 10) : '-'}</td>
                <td>{m.tipo}</td>
                <td>{m.descripcion}</td>
                <td>{m.tecnico}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default App;