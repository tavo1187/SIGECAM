-- ==========================================
-- SIGECAM
-- Sistema Integral de Gestión de Cámaras
-- Base de datos: sigecam_db
-- ==========================================

-- TABLA 1: UBICACIONES

CREATE TABLE IF NOT EXISTS ubicaciones (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- TABLA 2: CAMARAS

CREATE TABLE IF NOT EXISTS camaras (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    marca VARCHAR(100),
    modelo VARCHAR(100),
    tipo VARCHAR(50),
    direccion_ip VARCHAR(45),
    estado VARCHAR(30) DEFAULT 'Operativa',
    ubicacion_id INTEGER NOT NULL,
    fecha_instalacion DATE,

    CONSTRAINT fk_ubicacion
        FOREIGN KEY (ubicacion_id)
        REFERENCES ubicaciones(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_estado_camara
        CHECK (estado IN (
            'Operativa',
            'En mantenimiento',
            'Fuera de servicio'
        ))
);

-- TABLA 3: MANTENIMIENTOS

CREATE TABLE IF NOT EXISTS mantenimientos (
    id SERIAL PRIMARY KEY,
    camara_id INTEGER NOT NULL,
    fecha DATE NOT NULL,
    tipo VARCHAR(50) NOT NULL,
    descripcion TEXT,
    tecnico VARCHAR(100),

    CONSTRAINT fk_camara
        FOREIGN KEY (camara_id)
        REFERENCES camaras(id)
        ON DELETE CASCADE
);