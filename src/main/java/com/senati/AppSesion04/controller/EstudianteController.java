package com.senati.AppSesion04.controller;

import com.senati.AppSesion04.dto.request.EstudianteRequest;
import com.senati.AppSesion04.dto.response.ApiResponse;
import com.senati.AppSesion04.dto.response.EstudianteResponse;
import com.senati.AppSesion04.model.Curso;
import com.senati.AppSesion04.model.Estudiante;
import com.senati.AppSesion04.repository.CursoRepository;
import com.senati.AppSesion04.repository.EstudianteRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/estudiantes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class EstudianteController {

    private final EstudianteRepository estudianteRepository;
    private final CursoRepository cursoRepository;

    // 1. REGISTRAR
    @PostMapping
    public ResponseEntity<ApiResponse<EstudianteResponse>> registrar(@Valid @RequestBody EstudianteRequest request) {
        if (estudianteRepository.existsByDni(request.getDni())) {
            throw new RuntimeException("Ya existe un estudiante registrado con el DNI: " + request.getDni());
        }

        Curso curso = obtenerOCrearCurso(request.getCurso());

        Estudiante estudiante = new Estudiante();
        estudiante.setDni(request.getDni());
        estudiante.setNombre(request.getNombre());
        estudiante.setEmail(request.getEmail());
        estudiante.setNotas(request.getNotas());
        estudiante.setCurso(curso);

        Estudiante guardado = estudianteRepository.save(estudiante);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.successSingle(mapToResponse(guardado)));
    }

    // 2. ACTUALIZAR POR ID
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<EstudianteResponse>> actualizarPorId(
            @PathVariable Long id,
            @Valid @RequestBody EstudianteRequest request) {

        Estudiante estudiante = estudianteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("No se encontró estudiante con ID: " + id));

        actualizarDatos(estudiante, request);
        Estudiante actualizado = estudianteRepository.save(estudiante);
        return ResponseEntity.ok(ApiResponse.successSingle(mapToResponse(actualizado)));
    }

    // 3. ACTUALIZAR POR OTRO CAMPO (DNI)
    @PutMapping("/dni/{dni}")
    public ResponseEntity<ApiResponse<EstudianteResponse>> actualizarPorDni(
            @PathVariable String dni,
            @Valid @RequestBody EstudianteRequest request) {

        Estudiante estudiante = estudianteRepository.findByDni(dni)
                .orElseThrow(() -> new RuntimeException("No se encontró estudiante con DNI: " + dni));

        actualizarDatos(estudiante, request);
        Estudiante actualizado = estudianteRepository.save(estudiante);
        return ResponseEntity.ok(ApiResponse.successSingle(mapToResponse(actualizado)));
    }

    // 4. ELIMINAR POR ID
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<String>> eliminarPorId(@PathVariable Long id) {
        if (!estudianteRepository.existsById(id)) {
            throw new RuntimeException("No se encontró estudiante con ID: " + id);
        }
        estudianteRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.successSingle("Estudiante con ID " + id + " eliminado correctamente."));
    }

    // 5. ELIMINAR POR OTRO CAMPO (DNI)
    @DeleteMapping("/dni/{dni}")
    @Transactional
    public ResponseEntity<ApiResponse<String>> eliminarPorDni(@PathVariable String dni) {
        if (!estudianteRepository.existsByDni(dni)) {
            throw new RuntimeException("No se encontró estudiante con DNI: " + dni);
        }
        estudianteRepository.deleteByDni(dni);
        return ResponseEntity.ok(ApiResponse.successSingle("Estudiante con DNI " + dni + " eliminado correctamente."));
    }

    // 6. LISTAR TODOS
    @GetMapping
    public ResponseEntity<ApiResponse<List<EstudianteResponse>>> listarTodos() {
        List<EstudianteResponse> lista = estudianteRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(ApiResponse.successList(lista));
    }

    // 7. LISTAR ORDENADOS POR OTRO CAMPO DISTINTO A ID (ej. nombre o promedio)
    @GetMapping("/ordenados")
    public ResponseEntity<ApiResponse<List<EstudianteResponse>>> listarOrdenados(
            @RequestParam(defaultValue = "nombre") String campo,
            @RequestParam(defaultValue = "asc") String direccion) {

        if (campo.equalsIgnoreCase("id")) {
            campo = "nombre";
        }

        Sort sort = direccion.equalsIgnoreCase("desc")
                ? Sort.by(campo).descending()
                : Sort.by(campo).ascending();

        List<EstudianteResponse> lista = estudianteRepository.findAll(sort)
                .stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(ApiResponse.successList(lista));
    }

    // 8. BUSCAR POR 1 CAMPO POR COINCIDENCIA (nombre)
    @GetMapping("/buscar")
    public ResponseEntity<ApiResponse<List<EstudianteResponse>>> buscarPorNombre(@RequestParam String nombre) {
        List<EstudianteResponse> lista = estudianteRepository.findByNombreContainingIgnoreCase(nombre)
                .stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(ApiResponse.successList(lista));
    }

    // 9. BUSCAR POR 2 CAMPOS POR COINCIDENCIA (nombre y curso)
    @GetMapping("/filtrar")
    public ResponseEntity<ApiResponse<List<EstudianteResponse>>> buscarPorNombreYCurso(
            @RequestParam(defaultValue = "") String nombre,
            @RequestParam(defaultValue = "") String curso) {

        List<EstudianteResponse> lista = estudianteRepository
                .findByNombreContainingIgnoreCaseAndCursoNombreContainingIgnoreCase(nombre, curso)
                .stream()
                .map(this::mapToResponse)
                .toList();
        return ResponseEntity.ok(ApiResponse.successList(lista));
    }

    //  MÉTODOS AUXILIARES
    private Curso obtenerOCrearCurso(String nombreCurso) {
        return cursoRepository.findByNombreIgnoreCase(nombreCurso.trim())
                .orElseGet(() -> {
                    Curso nuevo = new Curso();
                    nuevo.setNombre(nombreCurso.trim());
                    return cursoRepository.save(nuevo);
                });
    }

    private void actualizarDatos(Estudiante estudiante, EstudianteRequest request) {
        Curso curso = obtenerOCrearCurso(request.getCurso());
        estudiante.setDni(request.getDni());
        estudiante.setNombre(request.getNombre());
        estudiante.setEmail(request.getEmail());
        estudiante.setNotas(request.getNotas());
        estudiante.setCurso(curso);
    }

    private EstudianteResponse mapToResponse(Estudiante e) {
        return EstudianteResponse.builder()
                .id(e.getId())
                .dni(e.getDni())
                .nombre(e.getNombre())
                .email(e.getEmail())
                .curso(e.getCurso().getNombre())
                .notas(e.getNotas())
                .promedio(e.getPromedio())
                .estado(e.getEstado())
                .creadoEn(e.getCreadoEn())
                .build();
    }
}