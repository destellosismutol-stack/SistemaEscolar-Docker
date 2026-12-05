package com.senati.AppSesion04.repository;

import com.senati.AppSesion04.model.Curso;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CursoRepository extends JpaRepository<Curso, Long> {
    Optional<Curso> findByNombreIgnoreCase(String nombre);
}