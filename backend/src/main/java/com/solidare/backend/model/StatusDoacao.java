package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "status_doacao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatusDoacao {

    public static final String PROCESSANDO = "PROCESSANDO";
    public static final String CONFIRMADA = "CONFIRMADA";
    public static final String RECUSADA = "RECUSADA";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 20)
    private String nome;
}
