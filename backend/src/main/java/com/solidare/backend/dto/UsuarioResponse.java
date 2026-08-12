package com.solidare.backend.dto;

import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        TipoUsuario tipo,
        String cidade,
        String estado,
        String cnpj,
        String descricao,
        boolean verificado
) {
    public static UsuarioResponse from(Usuario u) {
        return new UsuarioResponse(
                u.getId(), u.getNome(), u.getEmail(), u.getTipo(),
                u.getCidade(), u.getEstado(), u.getCnpj(), u.getDescricao(), u.isVerificado()
        );
    }
}
