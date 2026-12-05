package com.senati.AppSesion04.repository;

import com.senati.AppSesion04.model.Estudiante;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EstudianteRepository extends JpaRepository<Estudiante, Long> {
    Optional<Estudiante> findByDni(String dni);
    boolean existsByDni(String dni);
    void deleteByDni(String dni);
    List<Estudiante> findByNombreContainingIgnoreCase(String nombre);
    List<Estudiante> findByNombreContainingIgnoreCaseAndCursoNombreContainingIgnoreCase(String nombre, String curso);
}