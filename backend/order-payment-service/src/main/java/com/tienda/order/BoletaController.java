package com.tienda.order;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/v1/boletas")
@CrossOrigin(origins = "*")
public class BoletaController {

    private final BoletaRepository repo;

    public BoletaController(BoletaRepository repo) {
        this.repo = repo;
    }

    public record ItemRequest(Long id, String titulo, Integer cantidad, Integer precio) {}
    public record CrearBoletaRequest(List<ItemRequest> items, Integer total, Long usuarioId, String cliente, String estado) {}

    @GetMapping
    public List<Boleta> listar() {
        return repo.findAllByOrderByIdDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Boleta crear(@RequestBody CrearBoletaRequest req) {
        if (req == null || req.items() == null || req.items().isEmpty() || req.total() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Boleta inválida");
        }

        Boleta boleta = new Boleta();
        long siguienteNumero = 1001L + repo.count();
        boleta.setNumero(String.valueOf(siguienteNumero));
        boleta.setFecha(java.time.LocalDateTime.now());
        boleta.setUsuarioId(req.usuarioId());
        boleta.setCliente(req.cliente() != null && !req.cliente().isBlank() ? req.cliente() : "Cliente");
        boleta.setTotal(req.total());
        boleta.setEstado(req.estado() != null && !req.estado().isBlank() ? req.estado().toUpperCase() : "PAGADA");

        for (ItemRequest itemReq : req.items()) {
            DetalleBoleta detalle = new DetalleBoleta();
            detalle.setProductoId(itemReq.id());
            detalle.setTitulo(itemReq.titulo());
            detalle.setCantidad(itemReq.cantidad() != null ? itemReq.cantidad() : 1);
            detalle.setPrecio(itemReq.precio() != null ? itemReq.precio() : 0);
            boleta.agregarItem(detalle);
        }

        return repo.save(boleta);
    }
}