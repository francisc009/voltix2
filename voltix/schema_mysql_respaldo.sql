-- =============================================
-- VOLTIX - ESQUEMA MYSQL 8
-- Motor: InnoDB
-- Codificacion: utf8mb4
-- =============================================

-- =============================================
-- 1. TABLA USUARIOS
-- =============================================

-- =============================================
-- 1. PROVEEDORES
-- =============================================

INSERT INTO proveedores (empresa, contacto, telefono, correo, direccion, estado)
SELECT v.empresa, v.contacto, v.telefono, v.correo, v.direccion, 'Activo'
FROM (
    SELECT 'ElectroSuministros del Centro' empresa, 'Carlos Méndez' contacto, '7221234567' telefono, 'ventas@electrocentro.mx' correo, 'Toluca, Estado de México' direccion
    UNION ALL SELECT 'Distribuidora Eléctrica Mexicana', 'Laura Sánchez', '7222345678', 'contacto@demex.mx', 'Metepec, Estado de México'
    UNION ALL SELECT 'Materiales y Conexiones del Valle', 'Roberto Díaz', '7223456789', 'ventas@mcv.mx', 'Lerma, Estado de México'
    UNION ALL SELECT 'Iluminación LED Industrial', 'Ana Torres', '7224567890', 'info@ledindustrial.mx', 'Toluca, Estado de México'
    UNION ALL SELECT 'Conductores y Cables Nacionales', 'Miguel Flores', '7225678901', 'pedidos@cablesnacionales.mx', 'San Mateo Atenco, Estado de México'
) v
WHERE NOT EXISTS (
    SELECT 1 FROM proveedores p WHERE p.empresa = v.empresa
);

-- =============================================
-- 2. PRODUCTOS
-- =============================================

INSERT INTO productos
(codigo, nombre, categoria, marca, proveedor_id, existencias, unidad, minimo, ubicacion, activo)

SELECT
    v.codigo, v.nombre, v.categoria, v.marca,
    pr.id, 0, v.unidad, v.minimo, v.ubicacion, 1
FROM (
    SELECT 'DEMO-001' codigo, 'Cable THW calibre 12' nombre, 'Cables' categoria, 'Condumex' marca, 'ElectroSuministros del Centro' proveedor, 'metro' unidad, 20 minimo, 'A-01' ubicacion
    UNION ALL SELECT 'DEMO-002', 'Interruptor termomagnético 20A', 'Interruptores', 'Schneider', 'Distribuidora Eléctrica Mexicana', 'pza', 10, 'A-02'
    UNION ALL SELECT 'DEMO-003', 'Contacto dúplex polarizado', 'Contactos', 'Volteck', 'Materiales y Conexiones del Valle', 'pza', 15, 'B-01'
    UNION ALL SELECT 'DEMO-004', 'Breaker 30 amperes', 'Protección', 'Siemens', 'Distribuidora Eléctrica Mexicana', 'pza', 8, 'B-02'
    UNION ALL SELECT 'DEMO-005', 'Foco LED 12W luz blanca', 'Iluminación', 'Philips', 'Iluminación LED Industrial', 'pza', 12, 'C-01'
    UNION ALL SELECT 'DEMO-006', 'Tubo conduit PVC 1/2 pulgada', 'Canalización', 'Amanco', 'Materiales y Conexiones del Valle', 'pza', 15, 'C-02'
    UNION ALL SELECT 'DEMO-007', 'Cinta aislante negra', 'Accesorios', '3M', 'ElectroSuministros del Centro', 'pza', 10, 'D-01'
    UNION ALL SELECT 'DEMO-008', 'Pastilla termomagnética 15A', 'Protección', 'Schneider', 'Distribuidora Eléctrica Mexicana', 'pza', 10, 'D-02'
    UNION ALL SELECT 'DEMO-009', 'Terminal eléctrica de cobre', 'Conexiones', 'Volteck', 'Conductores y Cables Nacionales', 'pza', 8, 'E-01'
    UNION ALL SELECT 'DEMO-010', 'Lámpara LED 18W', 'Iluminación', 'Philips', 'Iluminación LED Industrial', 'pza', 10, 'E-02'
) v
INNER JOIN proveedores pr ON pr.empresa = v.proveedor
WHERE NOT EXISTS (
    SELECT 1 FROM productos p WHERE p.codigo = v.codigo
);

-- =============================================
-- 3. ENTRADAS DE ALMACÉN
-- =============================================

INSERT INTO entradas
(folio, producto_id, proveedor_id, cantidad, fecha, usuario_id, observaciones)

SELECT
    v.folio, p.id, pr.id, v.cantidad,
    CURDATE() - INTERVAL v.dias DAY,
    (SELECT MIN(id) FROM usuarios),
    'Entrada de prueba - datos ficticios'
FROM (
    SELECT 'ENT-DEMO-001' folio, 'DEMO-001' codigo, 'ElectroSuministros del Centro' proveedor, 100 cantidad, 10 dias
    UNION ALL SELECT 'ENT-DEMO-002', 'DEMO-002', 'Distribuidora Eléctrica Mexicana', 50, 9
    UNION ALL SELECT 'ENT-DEMO-003', 'DEMO-003', 'Materiales y Conexiones del Valle', 80, 8
    UNION ALL SELECT 'ENT-DEMO-004', 'DEMO-004', 'Distribuidora Eléctrica Mexicana', 40, 7
    UNION ALL SELECT 'ENT-DEMO-005', 'DEMO-005', 'Iluminación LED Industrial', 60, 6
    UNION ALL SELECT 'ENT-DEMO-006', 'DEMO-006', 'Materiales y Conexiones del Valle', 70, 5
    UNION ALL SELECT 'ENT-DEMO-007', 'DEMO-007', 'ElectroSuministros del Centro', 30, 4
    UNION ALL SELECT 'ENT-DEMO-008', 'DEMO-008', 'Distribuidora Eléctrica Mexicana', 100, 3
    UNION ALL SELECT 'ENT-DEMO-009', 'DEMO-009', 'Conductores y Cables Nacionales', 25, 2
    UNION ALL SELECT 'ENT-DEMO-010', 'DEMO-010', 'Iluminación LED Industrial', 50, 1
) v
INNER JOIN productos p ON p.codigo = v.codigo
INNER JOIN proveedores pr ON pr.empresa = v.proveedor
WHERE NOT EXISTS (
    SELECT 1 FROM entradas e WHERE e.folio = v.folio
);

-- =============================================
-- 4. SALIDAS DE ALMACÉN
-- =============================================

INSERT INTO salidas
(folio, producto_id, cantidad, restante, motivo, fecha, usuario_id, observaciones)

SELECT
    v.folio, p.id, v.cantidad, v.restante,
    v.motivo,
    CURDATE() - INTERVAL v.dias DAY,
    (SELECT MIN(id) FROM usuarios),
    'Salida de prueba - datos ficticios'
FROM (
    SELECT 'SAL-DEMO-001' folio, 'DEMO-001' codigo, 15 cantidad, 85 restante, 'Consumo interno' motivo, 5 dias
    UNION ALL SELECT 'SAL-DEMO-002', 'DEMO-002', 8, 42, 'Instalación', 4
    UNION ALL SELECT 'SAL-DEMO-003', 'DEMO-003', 20, 60, 'Proyecto eléctrico', 3
    UNION ALL SELECT 'SAL-DEMO-004', 'DEMO-004', 5, 35, 'Mantenimiento', 3
    UNION ALL SELECT 'SAL-DEMO-005', 'DEMO-005', 12, 48, 'Instalación', 2
    UNION ALL SELECT 'SAL-DEMO-006', 'DEMO-006', 10, 60, 'Proyecto eléctrico', 1
) v
INNER JOIN productos p ON p.codigo = v.codigo
WHERE NOT EXISTS (
    SELECT 1 FROM salidas s WHERE s.folio = v.folio
);

-- =============================================
-- 5. ACTUALIZAR EXISTENCIAS
-- =============================================

UPDATE productos p
SET p.existencias =
    (SELECT COALESCE(SUM(e.cantidad), 0)
     FROM entradas e WHERE e.producto_id = p.id)
    -
    (SELECT COALESCE(SUM(s.cantidad), 0)
     FROM salidas s WHERE s.producto_id = p.id)
WHERE p.codigo LIKE 'DEMO-%';

-- =============================================
-- 6. CONFIGURACIÓN
-- =============================================

INSERT INTO config (clave, valor)
SELECT v.clave, v.valor
FROM (
    SELECT 'nombre_sistema' clave, 'VOLTIX' valor
    UNION ALL SELECT 'empresa', 'Distribuidora de Materiales Eléctricos'
    UNION ALL SELECT 'moneda', 'MXN'
    UNION ALL SELECT 'alerta_stock', '1'
) v
WHERE NOT EXISTS (
    SELECT 1 FROM config c WHERE c.clave = v.clave
);

COMMIT;

-- =============================================
-- 7. COMPROBAR RESULTADOS
-- =============================================

SELECT 'USUARIOS' AS tabla, COUNT(*) AS registros FROM usuarios
UNION ALL SELECT 'PERMISOS', COUNT(*) FROM permisos
UNION ALL SELECT 'PROVEEDORES', COUNT(*) FROM proveedores
UNION ALL SELECT 'PRODUCTOS', COUNT(*) FROM productos
UNION ALL SELECT 'ENTRADAS', COUNT(*) FROM entradas
UNION ALL SELECT 'SALIDAS', COUNT(*) FROM salidas
UNION ALL SELECT 'CONFIG', COUNT(*) FROM config
UNION ALL SELECT 'HISTORIAL', COUNT(*) FROM historial;

SELECT codigo, nombre, existencias, minimo, ubicacion
FROM productos
WHERE codigo LIKE 'DEMO-%'
ORDER BY codigo;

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