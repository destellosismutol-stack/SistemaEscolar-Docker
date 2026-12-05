package com.senati.AppSesion04.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class EstudianteResponse {
    private Long id;
    private String dni;
    private String nombre;
    private String email;
    private String curso;
    private List<Double> notas;
    private Double promedio;
    private String estado;

    @JsonProperty("creado_en")
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'")
    private LocalDateTime creadoEn;
}