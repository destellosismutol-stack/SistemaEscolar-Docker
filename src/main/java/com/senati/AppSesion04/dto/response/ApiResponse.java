package com.senati.AppSesion04.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private String status;

    @JsonProperty("fecha_respuesta")
    private String fechaRespuesta;

    private T data;
    private Map<String, Object> meta;
    private ErrorDetail error;

    @Data
    @Builder
    public static class ErrorDetail {
        private String codigo;
        private String mensaje;
        private List<FieldErrorDetail> detalles;
    }

    @Data
    @Builder
    public static class FieldErrorDetail {
        private String campo;
        private String mensaje;
    }

    public static String nowFormatted() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSS"));
    }

    public static <T> ApiResponse<T> successSingle(T data) {
        return ApiResponse.<T>builder()
                .status("success")
                .fechaRespuesta(nowFormatted())
                .data(data)
                .build();
    }

    public static <T> ApiResponse<List<T>> successList(List<T> data) {
        return ApiResponse.<List<T>>builder()
                .status("success")
                .fechaRespuesta(nowFormatted())
                .data(data)
                .meta(Map.of("total_registros", data.size()))
                .build();
    }
}