package com.solidare.backend.model;

import com.solidare.backend.util.CodigoPublico;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "campanhas")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Campanha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Identificador publico usado nas URLs no lugar do id interno. */
    @Column(unique = true, length = 12)
    private String codigo;

    @Column(nullable = false, length = 180)
    private String titulo;

    @Column(nullable = false, length = 4000)
    private String descricao;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "categoria_id", nullable = false)
    private CategoriaCampanha categoria;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal metaValor;

    @Builder.Default
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal valorArrecadado = BigDecimal.ZERO;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String imagemUrl;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String qrCodePixUrl;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "status_id", nullable = false)
    private StatusCampanha status;

    /** Prazo limite para encerramento da campanha. Opcional. */
    private LocalDate prazo;

    /** Data em que a campanha foi encerrada (meta atingida ou prazo vencido). */
    private LocalDate encerradaEm;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ong_id", nullable = false)
    private Ong ong;

    @Builder.Default
    @OneToMany(mappedBy = "campanha", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AtualizacaoCampanha> atualizacoes = new ArrayList<>();

    @Builder.Default
    @OneToMany(mappedBy = "campanha", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DocumentoPrestacaoContas> documentos = new ArrayList<>();

    @Builder.Default
    @Column(nullable = false, updatable = false)
    private LocalDateTime criadaEm = LocalDateTime.now();

    @PrePersist
    void gerarCodigo() {
        if (codigo == null) {
            codigo = CodigoPublico.gerar();
        }
    }
}
