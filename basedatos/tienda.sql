-- La tabla de productos
CREATE TABLE IF NOT EXISTS productos (
  codigo TEXT    PRIMARY KEY,
  nombre TEXT    NOT NULL,
  precio REAL    NOT NULL,
  stock  INTEGER NOT NULL DEFAULT 0,
  emoji  TEXT
);

-- Los productos de la tienda
INSERT OR IGNORE INTO productos (codigo, nombre, precio, stock, emoji) VALUES
  ('P001', 'Camiseta', 12.50, 20, '👕'),
  ('P002', 'Gorra',     8.00, 15, '🧢'),
  ('P003', 'Zapatos',  45.00,  5, '👟'),
  ('P004', 'Mochila',  30.00,  8, '🎒'),
  ('P005', 'Medias',    3.50, 40, '🧦'),
  ('P006', 'Chompa',   25.00, 10, '🧥');

-- Pedidos y su detalle
CREATE TABLE IF NOT EXISTS pedidos (
  numero INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha  TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_pedido INTEGER NOT NULL REFERENCES pedidos(numero),
  codigo        TEXT    NOT NULL REFERENCES productos(codigo),
  cantidad      INTEGER NOT NULL,
  precio        REAL    NOT NULL
);

-- Usuarios que pueden entrar al panel
CREATE TABLE IF NOT EXISTS usuarios (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  correo TEXT NOT NULL UNIQUE,
  clave  TEXT NOT NULL  -- nunca la contraseña: solo su hash
);