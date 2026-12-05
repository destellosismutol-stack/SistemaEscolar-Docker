package com.senati.AppSesion04.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Entity
@Table(name = "estudiantes")
public class Estudiante {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 8)
    private String dni;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @ElementCollection
    @CollectionTable(name = "estudiante_notas", joinColumns = @JoinColumn(name = "estudiante_id"))
    @Column(name = "nota")
    private List<Double> notas;

    @Column(nullable = false)
    private Double promedio;

    @Column(nullable = false, length = 20)
    private String estado;

    @Column(name = "creado_en", updatable = false)
    private LocalDateTime creadoEn;

    @ManyToOne
    @JoinColumn(name = "curso_id", nullable = false)
    private Curso curso;

    @PrePersist
    public void prePersist() {
        this.creadoEn = LocalDateTime.now();
        calcular();
    }

    @PreUpdate
    public void preUpdate() {
        calcular();
    }

    public void calcular() {
        if (this.notas == null || this.notas.isEmpty()) {
            this.promedio = 0.0;
        } else {
            double suma = this.notas.stream().mapToDouble(Double::doubleValue).sum();
            this.promedio = Math.round((suma / this.notas.size()) * 100.0) / 100.0;
        }
        this.estado = (this.promedio >= 13.0) ? "APROBADO" : "DESAPROBADO";
    }
}