package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "notificacoes", indexes = @Index(name = "idx_notificacao_usuario", columnList = "usuario_id, categoria"))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notificacao {

    public static final String CAT_VOLUNTARIADO = "VOLUNTARIADO";
    public static final String CAT_CAMPANHAS = "CAMPANHAS";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false, length = 20)
    private String categoria;

    // Identifica o evento e, junto com referenciaId, evita notificacoes duplicadas nas rotinas por prazo.
    @Column(nullable = false, length = 40)
    private String tipo;

    private Long referenciaId;

    @Column(nullable = false, length = 500)
    private String mensagem;

    @Column(length = 12)
    private String vagaCodigo;

    @Column(length = 12)
    private String campanhaCodigo;

    @Builder.Default
    @Column(nullable = false)
    private boolean lida = false;

    // "Limpar" so oculta a notificacao: apagar a linha faria as rotinas por prazo recriarem o evento como nao lido.
    @Builder.Default
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean oculta = false;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime criadaEm = LocalDateTime.now();
}
