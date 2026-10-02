package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record InstituicaoInfoUpdateRequest(
        @Size(max = 300, message = "A área de atuação deve ter no máximo 300 caracteres") String areaAtuacao,
        @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres") String descricao,
        LocalDate dataFundacao,
        @Size(max = 1000, message = "O campo colaboradores deve ter no máximo 1000 caracteres") String colaboradores,
        @Size(max = 10, message = "Envie no máximo 10 fotos complementares") List<@ImagemValida String> fotosComplementares
) {}
