package com.senati.AppSesion04.exception;

import com.senati.AppSesion04.dto.response.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex) {
        List<ApiResponse.FieldErrorDetail> detalles = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(err -> ApiResponse.FieldErrorDetail.builder()
                        .campo(err.getField())
                        .mensaje(err.getDefaultMessage())
                        .build())
                .toList();

        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .status("error")
                .fechaRespuesta(ApiResponse.nowFormatted())
                .error(ApiResponse.ErrorDetail.builder()
                        .codigo("VALIDATION_ERROR")
                        .mensaje("Los datos enviados no son válidos.")
                        .detalles(detalles)
                        .build())
                .build();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Void>> handleRuntime(RuntimeException ex) {
        ApiResponse<Void> response = ApiResponse.<Void>builder()
                .status("error")
                .fechaRespuesta(ApiResponse.nowFormatted())
                .error(ApiResponse.ErrorDetail.builder()
                        .codigo("BUSINESS_ERROR")
                        .mensaje(ex.getMessage())
                        .detalles(List.of())
                        .build())
                .build();

        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }
}