package cl.veterinaria.contactos.repository;

import cl.veterinaria.contactos.model.Contacto;
import org.springframework.data.jpa.repository.JpaRepository;

// Operaciones de acceso a la BD (save, findAll, deleteById...).
public interface ContactoRepository extends JpaRepository<Contacto, Long> {
}
