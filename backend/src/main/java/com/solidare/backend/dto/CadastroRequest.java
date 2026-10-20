package com.solidare.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CadastroRequest(
        @NotBlank(message = "Informe o nome") @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres") String nome,
        @NotBlank(message = "Informe o celular") @Size(max = 20, message = "Celular inválido") String celular,
        @NotBlank @Email(message = "E-mail inválido") @Size(max = 180, message = "E-mail muito longo") String email,
        @NotBlank @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres") String senha,
        @NotBlank(message = "Informe o tipo de usuário") @Pattern(regexp = "ONG|DOADOR", message = "Tipo de usuário inválido") String tipo,
        @NotBlank(message = "Informe o CEP") @Size(max = 10, message = "CEP inválido") String cep,
        @NotBlank(message = "Informe o endereço") @Size(max = 255) String endereco,
        @NotBlank(message = "Informe o bairro") @Size(max = 255) String bairro,
        @NotBlank(message = "Informe o número") @Size(max = 20) String numero,
        @Size(max = 255) String complemento,
        @NotBlank(message = "Informe a cidade") @Size(max = 255) String cidade,
        @NotBlank(message = "Informe o estado") @Size(max = 2) String estado,
        @Size(max = 18, message = "CNPJ inválido") String cnpj,
        /** Somente relevante para usuarios do tipo ONG. */
        @Size(max = 150) String responsavelNome,
        /** Somente relevante para usuarios do tipo ONG. */
        @Size(max = 14, message = "CPF do responsável inválido") String responsavelCpf,
        /** Somente relevante para usuarios do tipo DOADOR. */
        @Size(max = 14, message = "CPF inválido") String cpf,
        @Size(max = 2000, message = "A descrição deve ter no máximo 2000 caracteres") String descricao
) {}
