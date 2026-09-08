package com.solidare.backend.dto;

import com.solidare.backend.model.TipoUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CadastroRequest(
        @NotBlank(message = "Informe o nome") String nome,
        @NotBlank @Email(message = "E-mail invalido") String email,
        @NotBlank @Size(min = 8, message = "A senha deve ter ao menos 8 caracteres") String senha,
        @NotNull(message = "Informe o tipo de usuario") TipoUsuario tipo,
        String cep,
        String endereco,
        String bairro,
        String numero,
        String complemento,
        String cidade,
        String estado,
        String cnpj,
        /** Somente relevante para usuarios do tipo ONG. */
        String responsavelNome,
        /** Somente relevante para usuarios do tipo ONG. */
        String responsavelCpf,
        /** Somente relevante para usuarios do tipo DOADOR. */
        String cpf,
        String descricao
) {}
