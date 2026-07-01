-- Dados iniciais para demonstração

DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM reviews;
DELETE FROM products;
DELETE FROM users;

INSERT INTO users (email, password, name, role) VALUES
  ('admin@loja.com', 'admin123', 'Administrador', 'admin'),
  ('joao@email.com', '123456', 'João Silva', 'user'),
  ('maria@email.com', '123456', 'Maria Santos', 'user');

INSERT INTO products (name, description, price, category, image) VALUES
  ('Fone Bluetooth Pro', 'Cancelamento de ruído ativo, 30h de bateria, Bluetooth 5.3.', 150.00, 'fones', 'fone-bt'),
  ('Fone Gamer RGB', 'Som surround 7.1, microfone destacável, iluminação RGB.', 280.00, 'fones', 'fone-gamer'),
  ('Teclado Mecânico ABNT2', 'Switch blue, retroiluminação RGB, ideal para programadores.', 350.00, 'perifericos', 'teclado'),
  ('Mouse Sem Fio Ergo', 'Sensor 12.000 DPI, design ergonômico, bateria recarregável.', 120.00, 'perifericos', 'mouse'),
  ('Notebook Pro 15"', 'Intel i7, 16GB RAM, SSD 512GB, tela Full HD IPS.', 2500.00, 'notebooks', 'notebook-pro'),
  ('Notebook Lite 14"', 'Intel i5, 8GB RAM, SSD 256GB, leve e portátil.', 1899.00, 'notebooks', 'notebook-lite'),
  ('Hub USB-C 7 em 1', 'HDMI 4K, 3x USB-A, leitor SD, entrega de energia 100W.', 89.00, 'acessorios', 'hub'),
  ('Webcam Full HD', '1080p 60fps, microfone estéreo integrado, plug and play.', 199.00, 'acessorios', 'webcam');

INSERT INTO orders (user_id, total, status, shipping_address) VALUES
  (2, 150.00, 'entregue', 'Rua das Flores, 123 — São Paulo, SP — 01310-100'),
  (2, 470.00, 'enviado', 'Rua das Flores, 123 — São Paulo, SP — 01310-100'),
  (3, 2500.00, 'pago', 'Av. Paulista, 900 — São Paulo, SP — 01310-100');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
  (1, 1, 1, 150.00),
  (2, 3, 1, 350.00),
  (2, 4, 1, 120.00),
  (3, 5, 1, 2500.00);

INSERT INTO reviews (product_id, user_id, author_name, content, rating) VALUES
  (1, 2, 'João Silva', 'Som excelente e bateria dura o dia todo. Recomendo!', 5),
  (1, 3, 'Maria Santos', 'Confortável, mas o case poderia ser menor.', 4),
  (3, 2, 'João Silva', 'Teclado excelente para digitar código o dia inteiro.', 5),
  (3, 3, 'Maria Santos', 'Switch blue é barulhento, mas a qualidade compensa.', 4),
  (5, 3, 'Maria Santos', 'Notebook rápido, tela bonita. Entrega antes do prazo.', 5);
