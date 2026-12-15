-- Pedidos de medicamentos y sus líneas de detalle.
CREATE TABLE pedido (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario_correo VARCHAR(150) NOT NULL,
    fecha DATETIME(6) NOT NULL,
    total INT NOT NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    PRIMARY KEY (id)
);

CREATE TABLE pedido_detalle (
    id BIGINT NOT NULL AUTO_INCREMENT,
    pedido_id BIGINT NOT NULL,
    codigo VARCHAR(10) NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    precio_unitario INT NOT NULL,
    cantidad INT NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_detalle_pedido FOREIGN KEY (pedido_id) REFERENCES pedido (id) ON DELETE CASCADE
);
