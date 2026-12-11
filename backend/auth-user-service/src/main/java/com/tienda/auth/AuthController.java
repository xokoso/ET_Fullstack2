package com.tienda.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UsuarioRepository usuarios;
    private final JwtService jwt;
    private final RestClient http = RestClient.create();

    @Value("${google.client-id:}")
    private String clientId;

    record GoogleRequest(String credential) {}

    public AuthController(UsuarioRepository usuarios, JwtService jwt) {
        this.usuarios = usuarios;
        this.jwt = jwt;
    }

    @GetMapping("/usuarios")
    public List<Usuario> listarUsuarios() {
        return usuarios.findAll();
    }

    @PostMapping("/google")
    public Map<String, String> google(@RequestBody GoogleRequest req) {
        if (clientId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Google no está configurado en el servidor");
        }

        Map<String, Object> info;
        try {
            info = http.get()
                    .uri("https://oauth2.googleapis.com/tokeninfo?id_token={t}", req.credential())
                    .retrieve()
                    .body(new ParameterizedTypeReference<Map<String, Object>>() {});
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de Google inválido");
        }

        if (info == null || !clientId.equals(info.get("aud"))
                || !"true".equals(String.valueOf(info.get("email_verified")))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token de Google inválido");
        }

        String correo = String.valueOf(info.get("email")).toLowerCase();
        String nombre = String.valueOf(info.getOrDefault("name", correo));

        Usuario u = usuarios.findByCorreo(correo).orElseGet(() -> {
            Usuario nuevo = new Usuario();
            nuevo.correo = correo;
            nuevo.nombre = nombre;
            nuevo.rol = Rol.CLIENTE;
            return usuarios.save(nuevo);
        });

        return Map.of("token", jwt.crear(u), "nombre", u.nombre, "correo", u.correo, "rol", u.rol.name());
    }
}