package com.solidare.backend.dto;

import com.solidare.backend.validation.ImagemValida;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record InstituicaoInfoUpdateRequest(
        @Size(max = 300, message = "A área de atuação deve ter no máximo 300 caracteres") String areaAtuacao,
        @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres") String descricao,
        LocalDate dataFundacao,
        @Size(max = 1000, message = "O campo colaboradores deve ter no máximo 1000 caracteres") String colaboradores,
        @Pattern(regexp = USUARIO_INSTAGRAM, message = "Instagram: digite apenas o usuário (letras, números, ponto e sublinhado), sem link nem espaços")
        String instagram,
        @Pattern(regexp = USUARIO_FACEBOOK, message = "Facebook: digite apenas o usuário (letras, números e ponto), sem link nem espaços")
        String facebook,
        @Size(max = 10, message = "Envie no máximo 10 fotos complementares") List<@ImagemValida String> fotosComplementares
) {
    /** Somente o nome de usuário (com ou sem @): links e espaços são recusados. */
    static final String USUARIO_INSTAGRAM = "^$|^@?[A-Za-z0-9._]{1,30}$";
    static final String USUARIO_FACEBOOK = "^$|^@?[A-Za-z0-9.]{1,50}$";
}
