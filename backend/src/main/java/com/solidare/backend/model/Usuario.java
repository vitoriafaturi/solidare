package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(nullable = false)
    private String senhaHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoUsuario tipo;

    private String cep;

    private String endereco;

    private String bairro;

    private String numero;

    private String complemento;

    private String cidade;

    private String estado;

    /** Somente relevante para usuarios do tipo ONG. */
    private String cnpj;

    /** Somente relevante para usuarios do tipo ONG. */
    private String responsavelNome;

    /** Somente relevante para usuarios do tipo ONG. */
    private String responsavelCpf;

    /** Somente relevante para usuarios do tipo DOADOR. */
    private String cpf;

    @Column(length = 2000)
    private String descricao;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotoUrl;

    /** Somente relevante para usuarios do tipo ONG: dados para o card publico da instituicao. */
    private LocalDate dataFundacao;

    @Column(length = 1000)
    private String colaboradores;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotoCapaUrl;

    @Builder.Default
    private boolean verificado = false;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();
}
