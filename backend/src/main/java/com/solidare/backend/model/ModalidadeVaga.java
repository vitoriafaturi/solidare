package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "modalidades_vaga")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ModalidadeVaga {

    public static final String PRESENCIAL = "PRESENCIAL";
    public static final String REMOTO = "REMOTO";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 20)
    private String nome;
}
