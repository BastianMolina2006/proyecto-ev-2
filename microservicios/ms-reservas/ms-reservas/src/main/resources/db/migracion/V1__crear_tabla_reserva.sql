-- Reservas de servicios veterinarios.
CREATE TABLE reserva (
    id BIGINT NOT NULL AUTO_INCREMENT,
    usuario_correo VARCHAR(150) NOT NULL,
    servicio_codigo VARCHAR(10) NOT NULL,
    servicio_nombre VARCHAR(150) NOT NULL,
    precio INT NOT NULL,
    mascota VARCHAR(80) NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    notas VARCHAR(255) NULL,
    estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
    fecha_creacion DATETIME(6) NOT NULL,
    PRIMARY KEY (id)
);
