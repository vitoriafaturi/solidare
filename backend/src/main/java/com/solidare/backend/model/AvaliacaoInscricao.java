package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * Avaliacao feita ao fim de um voluntariado. Cada inscricao pode receber duas:
 * a do voluntario sobre a instituicao (autorTipo = DOADOR) e a da instituicao
 * sobre o voluntario (autorTipo = ONG).
 */
@Entity
@Table(name = "avaliacoes_inscricao", uniqueConstraints = @UniqueConstraint(columnNames = {"inscricao_id", "autor_tipo"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AvaliacaoInscricao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "inscricao_id", nullable = false)
    private Inscricao inscricao;

    @Column(name = "autor_tipo", nullable = false, length = 20)
    private String autorTipo;

    @Column(nullable = false)
    private Integer nota;

    @Column(length = 1000)
    private String comentario;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotoUrl;

    @Builder.Default
    @Column(nullable = false)
    private LocalDateTime criadaEm = LocalDateTime.now();
}
