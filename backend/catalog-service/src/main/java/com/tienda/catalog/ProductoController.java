package com.tienda.catalog;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/productos")
@CrossOrigin(origins = "*")
public class ProductoController {

    private final ProductoRepository repo;

    public ProductoController(ProductoRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Producto> listar() {
        return repo.findByActivoTrueOrderByIdAsc();
    }

    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable Long id, @RequestBody Producto cambios) {
        Producto p = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));

        if (cambios.getTitulo() != null) p.setTitulo(cambios.getTitulo());
        if (cambios.getArtista() != null) p.setArtista(cambios.getArtista());
        if (cambios.getAnio() != null) p.setAnio(cambios.getAnio());
        if (cambios.getGenero() != null) p.setGenero(cambios.getGenero());
        if (cambios.getFormato() != null) p.setFormato(cambios.getFormato());
        if (cambios.getDescripcion() != null) p.setDescripcion(cambios.getDescripcion());
        if (cambios.getPrecio() != null) p.setPrecio(Math.max(0, cambios.getPrecio()));
        if (cambios.getStock() != null) p.setStock(Math.max(0, cambios.getStock()));
        if (cambios.getImagen() != null) p.setImagen(cambios.getImagen());
        if (cambios.getActivo() != null) p.setActivo(cambios.getActivo());

        return repo.save(p);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        Producto p = repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
        p.setActivo(false);
        repo.save(p);
    }
}