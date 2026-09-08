package com.solidare.backend.dto;

import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;

import java.time.LocalDate;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        TipoUsuario tipo,
        String cep,
        String endereco,
        String bairro,
        String numero,
        String complemento,
        String cidade,
        String estado,
        String cnpj,
        String responsavelNome,
        String responsavelCpf,
        String cpf,
        String descricao,
        boolean verificado,
        String fotoUrl,
        LocalDate dataFundacao,
        String colaboradores,
        String fotoCapaUrl
) {
    public static UsuarioResponse from(Usuario u) {
        return new UsuarioResponse(
                u.getId(), u.getNome(), u.getEmail(), u.getTipo(),
                u.getCep(), u.getEndereco(), u.getBairro(), u.getNumero(), u.getComplemento(), u.getCidade(), u.getEstado(),
                u.getCnpj(), u.getResponsavelNome(), u.getResponsavelCpf(), u.getCpf(), u.getDescricao(), u.isVerificado(), u.getFotoUrl(),
                u.getDataFundacao(), u.getColaboradores(), u.getFotoCapaUrl()
        );
    }
}
