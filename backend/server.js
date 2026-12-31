const express = require('express');
const pool = require('./db');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors({
  origin: (origin, callback) => {
    const permitidos = [
      'https://sigecam-e4238.web.app',
      'http://localhost:5173'
    ];

    if (!origin || permitidos.includes(origin.trim())) {
      callback(null, true);
    } else {
      callback(new Error('Origen no permitido por CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a SIGECAM',
        estado: 'Servidor funcionando correctamente'
    });
});

// Comprobar conexión con PostgreSQL
app.get('/api/test-db', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT current_database() AS base_datos, NOW() AS fecha'
        );

        res.json({
            mensaje: 'Conexión exitosa con PostgreSQL',
            datos: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error de conexión:', error.message);

        res.status(500).json({
            mensaje: 'Error al conectar con PostgreSQL'
        });
    }
});
// =====================================
// MODULO DE UBICACIONES
// =====================================

// Consultar todas las ubicaciones
app.get('/api/ubicaciones', async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT * FROM ubicaciones ORDER BY id'
        );

        res.json(resultado.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            mensaje: 'Error al consultar ubicaciones'
        });
    }
});
// Registrar una nueva ubicación
app.post('/api/ubicaciones', async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;

        // Validar nombre
        if (typeof nombre !== 'string' ||
            nombre.trim().length === 0 ||
            nombre.trim().length > 100) {
            return res.status(400).json({
                mensaje: 'El nombre debe tener entre 1 y 100 caracteres'
            });
        }

        // Validar descripción
        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción debe ser texto'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO ubicaciones (nombre, descripcion)
             VALUES ($1, $2)
             RETURNING *`,
            [nombre.trim(), descripcion ?? null]
        );

        res.status(201).json({
            mensaje: 'Ubicación registrada correctamente',
            ubicacion: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar ubicación:', error.message);

        res.status(500).json({
            mensaje: 'Error al registrar ubicación'
        });
    }
});
// =====================================
// MODULO DE CAMARAS
// =====================================

// Consultar todas las cámaras
app.get('/api/camaras', async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                c.id,
                c.ubicacion_id,
                c.nombre,
                c.marca,
                c.modelo,
                c.tipo,
                c.direccion_ip,
                c.estado,
                c.fecha_instalacion,
                u.nombre AS ubicacion
            FROM camaras c
            INNER JOIN ubicaciones u
                ON c.ubicacion_id = u.id
            ORDER BY c.id
        `);

        res.json(resultado.rows);

    } catch (error) {
        console.error('Error al consultar cámaras:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar cámaras'
        });
    }
});
// =====================================
// REGISTRAR CAMARAS
// =====================================

app.post('/api/camaras', async (req, res) => {
    try {
        const {
            nombre,
            marca,
            modelo,
            tipo,
            direccion_ip,
            estado,
            ubicacion_id,
            fecha_instalacion
        } = req.body;

        // Validar campos obligatorios
        if (typeof nombre !== 'string' ||
            nombre.trim().length === 0 ||
            nombre.trim().length > 100 ||
            !Number.isInteger(ubicacion_id) ||
            ubicacion_id <= 0) {
            return res.status(400).json({
                mensaje: 'Nombre o ubicación inválidos'
            });
        }

        // Validar estado
        const estadosPermitidos = [
            'Operativa',
            'En mantenimiento',
            'Fuera de servicio'
        ];

        if (estado && !estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado de cámara no válido'
            });
        }

        // Comprobar que exista la ubicación
        const ubicacion = await pool.query(
            'SELECT id FROM ubicaciones WHERE id = $1',
            [ubicacion_id]
        );

        if (ubicacion.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'La ubicación indicada no existe'
            });
        }

        // Registrar cámara
        const resultado = await pool.query(
            `INSERT INTO camaras
            (nombre, marca, modelo, tipo, direccion_ip,
             estado, ubicacion_id, fecha_instalacion)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [
                nombre.trim(),
                marca || null,
                modelo || null,
                tipo || null,
                direccion_ip || null,
                estado || 'Operativa',
                ubicacion_id,
                fecha_instalacion || null
            ]
        );

        res.status(201).json({
            mensaje: 'Cámara registrada correctamente',
            camara: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar cámara:', error.message);

        res.status(500).json({
            mensaje: 'Error al registrar cámara'
        });
    }
});
// =====================================
// ACTUALIZAR CAMARA
// =====================================

app.put('/api/camaras/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de cámara inválido'
            });
        }

        const {
            nombre,
            marca,
            modelo,
            tipo,
            direccion_ip,
            estado,
            ubicacion_id,
            fecha_instalacion
        } = req.body;

        if (typeof nombre !== 'string' ||
            nombre.trim().length === 0 ||
            nombre.trim().length > 100 ||
            !Number.isInteger(ubicacion_id) ||
            ubicacion_id <= 0) {
            return res.status(400).json({
                mensaje: 'Nombre o ubicación inválidos'
            });
        }

        const estadosPermitidos = [
            'Operativa',
            'En mantenimiento',
            'Fuera de servicio'
        ];

        if (estado && !estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensaje: 'Estado no válido'
            });
        }

        const ubicacion = await pool.query(
            'SELECT id FROM ubicaciones WHERE id = $1',
            [ubicacion_id]
        );

        if (ubicacion.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'La ubicación indicada no existe'
            });
        }

        const resultado = await pool.query(
            `UPDATE camaras
             SET nombre = $1,
                 marca = $2,
                 modelo = $3,
                 tipo = $4,
                 direccion_ip = $5,
                 estado = $6,
                 ubicacion_id = $7,
                 fecha_instalacion = $8
             WHERE id = $9
             RETURNING *`,
            [
                nombre.trim(),
                marca || null,
                modelo || null,
                tipo || null,
                direccion_ip || null,
                estado || 'Operativa',
                ubicacion_id,
                fecha_instalacion || null,
                id
            ]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cámara no encontrada'
            });
        }

        res.json({
            mensaje: 'Cámara actualizada correctamente',
            camara: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar cámara:', error.message);

        res.status(500).json({
            mensaje: 'Error al actualizar cámara'
        });
    }
});
// =====================================
// ELIMINAR CAMARA
// =====================================

app.delete('/api/camaras/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'ID de cámara inválido'
            });
        }

        const resultado = await pool.query(
            'DELETE FROM camaras WHERE id = $1 RETURNING *',
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'Cámara no encontrada'
            });
        }

        res.json({
            mensaje: 'Cámara eliminada correctamente',
            camara: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al eliminar cámara:', error.message);

        res.status(500).json({
            mensaje: 'Error al eliminar cámara'
        });
    }
});
// =====================================
// MODULO DE MANTENIMIENTOS
// =====================================

// Consultar mantenimientos
app.get('/api/mantenimientos', async (req, res) => {
    try {
        const resultado = await pool.query(`
            SELECT
                m.id,
                m.camara_id,
                c.nombre AS camara,
                m.fecha,
                m.tipo,
                m.descripcion,
                m.tecnico
            FROM mantenimientos m
            INNER JOIN camaras c
                ON m.camara_id = c.id
            ORDER BY m.fecha DESC, m.id DESC
        `);

        res.json(resultado.rows);

    } catch (error) {
        console.error('Error al consultar mantenimientos:', error.message);

        res.status(500).json({
            mensaje: 'Error al consultar mantenimientos'
        });
    }
});
// =====================================
// REGISTRAR MANTENIMIENTO
// =====================================

app.post('/api/mantenimientos', async (req, res) => {
    try {
        const {
            camara_id,
            fecha,
            tipo,
            descripcion,
            tecnico
        } = req.body;

        // Validar campos obligatorios
        if (!Number.isInteger(camara_id) || camara_id <= 0 ||
            typeof fecha !== 'string' ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
            typeof tipo !== 'string' ||
            tipo.trim().length === 0 ||
            tipo.trim().length > 50) {
            return res.status(400).json({
                mensaje: 'Datos obligatorios inválidos'
            });
        }

        if (descripcion != null && typeof descripcion !== 'string') {
            return res.status(400).json({
                mensaje: 'La descripción debe ser texto'
            });
        }

        if (tecnico != null &&
            (typeof tecnico !== 'string' || tecnico.length > 100)) {
            return res.status(400).json({
                mensaje: 'El técnico debe ser texto de máximo 100 caracteres'
            });
        }

        // Verificar que exista la cámara
        const camara = await pool.query(
            'SELECT id FROM camaras WHERE id = $1',
            [camara_id]
        );

        if (camara.rows.length === 0) {
            return res.status(404).json({
                mensaje: 'La cámara indicada no existe'
            });
        }

   
        // Registrar mantenimiento
        const resultado = await pool.query(
            `INSERT INTO mantenimientos
             (camara_id, fecha, tipo, descripcion, tecnico)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [
                camara_id,
                fecha,
                tipo.trim(),
                descripcion ?? null,
                tecnico ?? null
            ]
        );

        res.status(201).json({
            mensaje: 'Mantenimiento registrado correctamente',
            mantenimiento: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al registrar mantenimiento:', error.message);

        res.status(500).json({
            mensaje: 'Error al registrar mantenimiento'
        });
    }
});

// =====================================
// INICIAR SERVIDOR
// =====================================

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`SIGECAM funcionando en http://localhost:${PORT}`);
    });
}

module.exports = app;