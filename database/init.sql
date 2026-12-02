-- ============================================
-- TIENDA DE DISCOS DIGITALES - "DISCORAMA"
-- ============================================

CREATE DATABASE IF NOT EXISTS auth_db;
CREATE DATABASE IF NOT EXISTS catalog_db;
CREATE DATABASE IF NOT EXISTS order_db;

-- ============================================
-- AUTH-USER-SERVICE (auth_db)
-- ============================================
USE auth_db;

CREATE TABLE usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    run VARCHAR(9) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasena VARCHAR(255),
    fecha_nacimiento DATE,
    region VARCHAR(100),
    comuna VARCHAR(100),
    direccion VARCHAR(200),
    rol ENUM('ADMINISTRADOR', 'VENDEDOR', 'CLIENTE') NOT NULL DEFAULT 'CLIENTE',
    google_id VARCHAR(255),
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usuario admin de prueba (password: admin123)
INSERT INTO usuarios (run, nombre, apellidos, correo, contrasena, rol) VALUES
('12345678K', 'Admin', 'Sistema', 'admin@discorama.cl', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa', 'ADMINISTRADOR');

-- ============================================
-- CATALOG-SERVICE (catalog_db)
-- ============================================
USE catalog_db;

CREATE TABLE categorias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    activa BOOLEAN DEFAULT TRUE
);

CREATE TABLE productos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio INT NOT NULL CHECK (precio >= 0),
    stock INT NOT NULL CHECK (stock >= 0),
    stock_critico INT NOT NULL DEFAULT 5,
    categoria_id BIGINT,
    imagen VARCHAR(500),
    oferta BOOLEAN DEFAULT FALSE,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Datos de prueba: categorías de discos
INSERT INTO categorias (nombre, descripcion) VALUES
('Rock', 'Discos de rock clásico y moderno'),
('Pop', 'Éxitos pop internacionales'),
('Jazz', 'Jazz clásico y contemporáneo'),
('Clásica', 'Música clásica y ópera'),
('Electrónica', 'Electronic dance music');

-- Datos de prueba: productos (discos)
INSERT INTO productos (codigo, nombre, descripcion, precio, stock, stock_critico, categoria_id, imagen, oferta) VALUES
('DISC001', 'Abbey Road - The Beatles', 'Álbum icónico de 1969 remasterizado', 24990, 15, 5, 1, '/img/abbey-road.jpg', TRUE),
('DISC002', 'Thriller - Michael Jackson', 'El álbum más vendido de la historia', 19990, 8, 3, 2, '/img/thriller.jpg', FALSE),
('DISC003', 'Kind of Blue - Miles Davis', 'Jazz modal legendario de 1959', 27990, 4, 5, 3, '/img/kind-of-blue.jpg', FALSE),
('DISC004', 'The Dark Side of the Moon - Pink Floyd', 'Obra maestra del rock progresivo', 29990, 12, 4, 1, '/img/dark-side.jpg', TRUE),
('DISC005', 'Back in Black - AC/DC', 'Hard rock australiano clásico', 22990, 3, 5, 1, '/img/back-in-black.jpg', FALSE),
('DISC006', 'Renaissance - Beyoncé', 'Álbum ganador del Grammy 2023', 26990, 20, 5, 2, '/img/renaissance.jpg', TRUE);

-- ============================================
-- ORDER-PAYMENT-SERVICE (order_db)
-- ============================================
USE order_db;

CREATE TABLE boletas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    numero_boleta VARCHAR(20) UNIQUE NOT NULL,
    usuario_id BIGINT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total INT NOT NULL,
    estado ENUM('PENDIENTE', 'PAGADA', 'RECHAZADA', 'ANULADA') DEFAULT 'PENDIENTE',
    token_webpay VARCHAR(255),
    buy_order VARCHAR(50),
    session_id VARCHAR(100),
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE detalle_boletas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    boleta_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    precio_unitario INT NOT NULL,
    FOREIGN KEY (boleta_id) REFERENCES boletas(id)
);