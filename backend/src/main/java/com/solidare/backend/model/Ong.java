package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "ongs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ong {

    @Id
    private Long id;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(nullable = false, length = 18)
    private String cnpj;

    @Column(nullable = false, length = 150)
    private String responsavelNome;

    @Column(nullable = false, length = 14)
    private String responsavelCpf;

    private LocalDate dataFundacao;

    @Column(length = 300)
    private String areaAtuacao;

    @Column(length = 1000)
    private String colaboradores;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotoCapaUrl;
}
