package com.solidare.backend.dto;

import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        TipoUsuario tipo,
        String cep,
        String endereco,
        String numero,
        String cidade,
        String estado,
        String cnpj,
        String cpf,
        String descricao,
        boolean verificado,
        String fotoUrl
) {
    public static UsuarioResponse from(Usuario u) {
        return new UsuarioResponse(
                u.getId(), u.getNome(), u.getEmail(), u.getTipo(),
                u.getCep(), u.getEndereco(), u.getNumero(), u.getCidade(), u.getEstado(),
                u.getCnpj(), u.getCpf(), u.getDescricao(), u.isVerificado(), u.getFotoUrl()
        );
    }
}
