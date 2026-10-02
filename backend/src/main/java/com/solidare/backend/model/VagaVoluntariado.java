package com.solidare.backend.model;

import com.solidare.backend.util.CodigoPublico;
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

    /** Identificador publico usado nas URLs no lugar do id interno. */
    @Column(unique = true, length = 12)
    private String codigo;

    @Column(nullable = false, length = 180)
    private String titulo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaVaga categoria;

    private LocalDateTime periodoInicio;

    private LocalDateTime periodoFim;

    private String cep;

    private String rua;

    private String numero;

    private String complemento;

    private String bairro;

    private String cidade;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "estado_id")
    private Estado estado;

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
    private Ong ong;

    @Builder.Default
    @OneToMany(mappedBy = "vaga", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ImagemVaga> imagens = new ArrayList<>();

    @PrePersist
    void gerarCodigo() {
        if (codigo == null) {
            codigo = CodigoPublico.gerar();
        }
    }
}
