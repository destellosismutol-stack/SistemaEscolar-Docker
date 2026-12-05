package com.senati.AppSesion04.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class EstudianteRequest {

    @NotBlank(message = "El DNI es obligatorio.")
    @Size(min = 8, max = 8, message = "El DNI debe tener exactamente 8 dígitos.")
    private String dni;

    @NotBlank(message = "El nombre es obligatorio.")
    private String nombre;

    @NotBlank(message = "El correo electrónico es obligatorio.")
    @Email(message = "El formato del correo electrónico es incorrecto.")
    private String email;

    @NotBlank(message = "El curso es obligatorio.")
    private String curso;

    @NotEmpty(message = "Debe ingresar al menos una nota.")
    private List<@DecimalMin(value = "0.0", message = "La nota mínima es 0.")
    @DecimalMax(value = "20.0", message = "La nota máxima es 20.") Double> notas;
}