package com.tienda.auth;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "usuarios")
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    public String run, nombre, apellidos, region, comuna, direccion, password;
    @Column(unique = true, nullable = false)
    public String correo;
    public LocalDate fechaNacimiento;
    @Enumerated(EnumType.STRING)
    public Rol rol;
}