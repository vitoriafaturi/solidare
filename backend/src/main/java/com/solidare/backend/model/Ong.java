package com.solidare.backend.model;

import com.solidare.backend.util.CodigoPublico;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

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

    /** Identificador publico usado nas URLs no lugar do id interno. */
    @Column(unique = true, length = 12)
    private String codigo;

    @Column(nullable = false, unique = true, length = 18)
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

    @Column(length = 200)
    private String instagram;

    @Column(length = 200)
    private String facebook;

    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String fotosComplementares;

    private static final String DELIMITADOR_FOTOS = "||";

    public List<String> getFotosComplementaresList() {
        if (fotosComplementares == null || fotosComplementares.isBlank()) {
            return List.of();
        }
        return Arrays.asList(fotosComplementares.split(Pattern.quote(DELIMITADOR_FOTOS)));
    }

    public void setFotosComplementaresList(List<String> fotos) {
        this.fotosComplementares = (fotos == null || fotos.isEmpty()) ? null : String.join(DELIMITADOR_FOTOS, fotos);
    }

    @PrePersist
    void gerarCodigo() {
        if (codigo == null) {
            codigo = CodigoPublico.gerar();
        }
    }
}
