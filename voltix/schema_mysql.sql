CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    usuario VARCHAR(40) NOT NULL UNIQUE,
    correo VARCHAR(120) NOT NULL DEFAULT '',
    rol VARCHAR(40) NOT NULL DEFAULT 'Consulta',
    estado ENUM('Activo','Inactivo') NOT NULL DEFAULT 'Activo',
    password_hash VARCHAR(255) NOT NULL,
    registro DATE NOT NULL DEFAULT (CURRENT_DATE)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 2. TABLA PERMISOS
-- =============================================

CREATE TABLE IF NOT EXISTS permisos (
    rol VARCHAR(40) NOT NULL,
    modulo VARCHAR(40) NOT NULL,
    ver TINYINT(1) NOT NULL DEFAULT 0,
    editar TINYINT(1) NOT NULL DEFAULT 0,

    PRIMARY KEY (rol, modulo),

    CHECK (ver IN (0,1)),
    CHECK (editar IN (0,1))
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 3. TABLA PROVEEDORES
-- =============================================

CREATE TABLE IF NOT EXISTS proveedores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    empresa VARCHAR(150) NOT NULL,
    contacto VARCHAR(120) DEFAULT '',
    telefono VARCHAR(40) DEFAULT '',
    correo VARCHAR(120) DEFAULT '',
    direccion VARCHAR(255) DEFAULT '',
    estado ENUM('Activo','Inactivo') NOT NULL DEFAULT 'Activo'
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 4. TABLA PRODUCTOS
-- =============================================

CREATE TABLE IF NOT EXISTS productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(80) NOT NULL,
    marca VARCHAR(80) DEFAULT '',
    proveedor_id INT NULL,
    existencias INT NOT NULL DEFAULT 0,
    unidad VARCHAR(20) NOT NULL DEFAULT 'pza',
    minimo INT NOT NULL DEFAULT 10,
    ubicacion VARCHAR(40) DEFAULT '',
    activo TINYINT(1) NOT NULL DEFAULT 1,

    INDEX ix_prod_cat (categoria),
    INDEX ix_prod_nombre (nombre),
    INDEX ix_prod_prov (proveedor_id),

    CONSTRAINT fk_prod_prov
        FOREIGN KEY (proveedor_id)
        REFERENCES proveedores(id)
        ON DELETE SET NULL,

    CHECK (existencias >= 0),
    CHECK (minimo >= 0),
    CHECK (activo IN (0,1))
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 5. TABLA ENTRADAS
-- =============================================

CREATE TABLE IF NOT EXISTS entradas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    folio VARCHAR(20) NULL,
    producto_id INT NOT NULL,
    proveedor_id INT NULL,
    cantidad INT NOT NULL,
    fecha DATE NOT NULL,
    usuario_id INT NULL,
    observaciones VARCHAR(255) DEFAULT '',
    creado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX ix_ent_fecha (fecha),

    CONSTRAINT fk_ent_prod
        FOREIGN KEY (producto_id)
        REFERENCES productos(id),

    CONSTRAINT fk_ent_prov
        FOREIGN KEY (proveedor_id)
        REFERENCES proveedores(id)
        ON DELETE SET NULL,

    CONSTRAINT fk_ent_user
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL,

    CHECK (cantidad > 0)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 6. TABLA SALIDAS
-- =============================================

CREATE TABLE IF NOT EXISTS salidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    folio VARCHAR(20) NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    restante INT NOT NULL,
    motivo VARCHAR(80) NOT NULL,
    fecha DATE NOT NULL,
    usuario_id INT NULL,
    observaciones VARCHAR(255) DEFAULT '',
    creado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX ix_sal_fecha (fecha),

    CONSTRAINT fk_sal_prod
        FOREIGN KEY (producto_id)
        REFERENCES productos(id),

    CONSTRAINT fk_sal_user
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL,

    CHECK (cantidad > 0),
    CHECK (restante >= 0)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 7. TABLA CONFIGURACION
-- =============================================

CREATE TABLE IF NOT EXISTS config (
    clave VARCHAR(60) PRIMARY KEY,
    valor TEXT
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- 8. TABLA HISTORIAL
-- =============================================

CREATE TABLE IF NOT EXISTS historial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    usuario_id INT NULL,
    usuario VARCHAR(60) NOT NULL DEFAULT 'sistema',
    accion VARCHAR(30) NOT NULL,
    entidad VARCHAR(30) NOT NULL,
    entidad_id INT NULL,
    producto_id INT NULL,
    proveedor_id INT NULL,
    referencia VARCHAR(255) NOT NULL DEFAULT '',
    detalle TEXT NOT NULL,
    cambios TEXT NULL,

    INDEX ix_hist_fecha (fecha_hora),
    INDEX ix_hist_prod (producto_id),
    INDEX ix_hist_prov (proveedor_id),
    INDEX ix_hist_ent (entidad)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- FIN DEL ESQUEMA VOLTIX
-- =============================================
