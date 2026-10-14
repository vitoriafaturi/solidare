package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "conversas", uniqueConstraints = @UniqueConstraint(columnNames = {"doador_id", "ong_id"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Conversa {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "doador_id", nullable = false)
    private Doador doador;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ong_id", nullable = false)
    private Ong ong;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime criadaEm = LocalDateTime.now();

    /** Ultimo momento em que cada lado abriu a conversa; mensagens da outra parte depois disso sao nao lidas. */
    private LocalDateTime doadorLeuEm;

    private LocalDateTime ongLeuEm;

    /** Quando cada lado apagou a conversa: some da lista dele (ate chegar mensagem nova) e o historico anterior some. */
    private LocalDateTime doadorApagouEm;

    private LocalDateTime ongApagouEm;
}
