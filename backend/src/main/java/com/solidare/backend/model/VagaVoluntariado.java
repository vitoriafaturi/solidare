package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "vagas_voluntariado")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VagaVoluntariado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String titulo;

    @Column(nullable = false, length = 60)
    private String categoria;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ModalidadeVaga modalidade;

    @Column(nullable = false, length = 120)
    private String horario;

    private String local;

    @Column(length = 2000)
    private String descricao;

    @Builder.Default
    @Column(nullable = false)
    private Integer totalVagas = 10;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ong_id", nullable = false)
    private Usuario ong;
}
