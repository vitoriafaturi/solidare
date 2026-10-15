package com.solidare.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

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

    @Column(length = 20)
    private String celular;

    @Column(nullable = false)
    private String senhaHash;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "tipo_id", nullable = false)
    private TipoUsuario tipo;

    private String cep;

    private String endereco;

    private String bairro;

    private String numero;

    private String complemento;

    private String cidade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "estado_id")
    private Estado estado;

    @Column(length = 2000)
    private String descricao;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotoUrl;

    @Column(length = 200)
    private String perguntaSeguranca;

    private String respostaSegurancaHash;

    @Builder.Default
    private boolean verificado = false;

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();
}
