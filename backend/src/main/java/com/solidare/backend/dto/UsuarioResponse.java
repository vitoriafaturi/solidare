package com.solidare.backend.dto;

import com.solidare.backend.model.Doador;
import com.solidare.backend.model.Ong;
import com.solidare.backend.model.Usuario;

import java.time.LocalDate;
import java.util.List;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        String celular,
        String tipo,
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
        String areaAtuacao,
        String colaboradores,
        List<String> fotosComplementares,
        String instagram,
        String facebook,
        String perguntaSeguranca
) {
    public static UsuarioResponse from(Usuario u, Ong ong, Doador doador) {
        return new UsuarioResponse(
                u.getId(), u.getNome(), u.getEmail(), u.getCelular(), u.getTipo().getNome(),
                u.getCep(), u.getEndereco(), u.getBairro(), u.getNumero(), u.getComplemento(), u.getCidade(),
                u.getEstado() != null ? u.getEstado().getSigla() : null,
                ong != null ? ong.getCnpj() : null,
                ong != null ? ong.getResponsavelNome() : null,
                ong != null ? ong.getResponsavelCpf() : null,
                doador != null ? doador.getCpf() : null,
                u.getDescricao(), u.isVerificado(), u.getFotoUrl(),
                ong != null ? ong.getDataFundacao() : null,
                ong != null ? ong.getAreaAtuacao() : null,
                ong != null ? ong.getColaboradores() : null,
                ong != null ? ong.getFotosComplementaresList() : List.of(),
                ong != null ? ong.getInstagram() : null,
                ong != null ? ong.getFacebook() : null,
                u.getPerguntaSeguranca()
        );
    }
}
