package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "atualizacoes_campanha")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AtualizacaoCampanha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "campanha_id", nullable = false)
    private Campanha campanha;

    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false, length = 1000)
    private String texto;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imagemUrl;
}
