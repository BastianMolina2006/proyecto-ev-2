-- Productos agregados al carrito de cada usuario.
CREATE TABLE carrito_item (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario_correo VARCHAR(150) NOT NULL,
    tipo VARCHAR(12) NOT NULL,
    codigo VARCHAR(10) NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    precio INT NOT NULL,
    cantidad INT NOT NULL,
    fecha_agregado DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_carrito_usuario_item (usuario_correo, tipo, codigo)
);
