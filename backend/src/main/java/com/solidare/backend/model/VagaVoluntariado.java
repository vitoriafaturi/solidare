package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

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

    private LocalDateTime periodoInicio;

    private LocalDateTime periodoFim;

    private String cep;

    private String rua;

    private String numero;

    private String complemento;

    private String bairro;

    private String cidade;

    private String estado;

    @Column(length = 2000)
    private String descricao;

    @Column(length = 500)
    private String requisitos;

    private LocalDate inscricoesAte;

    @Builder.Default
    @Column(nullable = false)
    private Integer totalVagas = 10;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ong_id", nullable = false)
    private Usuario ong;

    @Builder.Default
    @OneToMany(mappedBy = "vaga", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ImagemVaga> imagens = new ArrayList<>();
}
