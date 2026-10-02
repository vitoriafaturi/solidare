package com.solidare.backend.controller;

import com.solidare.backend.dto.EnderecoUpdateRequest;
import com.solidare.backend.dto.FotoUpdateRequest;
import com.solidare.backend.dto.InstituicaoInfoUpdateRequest;
import com.solidare.backend.dto.SenhaUpdateRequest;
import com.solidare.backend.dto.UsuarioResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.Doador;
import com.solidare.backend.model.Estado;
import com.solidare.backend.model.Ong;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.EstadoRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.security.LimitadorTentativas;
import com.solidare.backend.security.UsuarioPrincipal;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;
    private final EstadoRepository estadoRepository;
    private final PasswordEncoder passwordEncoder;
    private final LimitadorTentativas limitador;

    public UsuarioController(UsuarioRepository usuarioRepository, OngRepository ongRepository,
                              DoadorRepository doadorRepository, EstadoRepository estadoRepository,
                              PasswordEncoder passwordEncoder, LimitadorTentativas limitador) {
        this.usuarioRepository = usuarioRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.estadoRepository = estadoRepository;
        this.passwordEncoder = passwordEncoder;
        this.limitador = limitador;
    }

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public UsuarioResponse me(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return toResponse(usuarioAtual(principal));
    }

    @PatchMapping("/me/foto")
    @Transactional
    public UsuarioResponse atualizarFoto(@AuthenticationPrincipal UsuarioPrincipal principal,
                                          @Valid @RequestBody FotoUpdateRequest request) {
        Usuario usuario = usuarioAtual(principal);
        usuario.setFotoUrl(request.fotoUrl());
        return toResponse(usuarioRepository.save(usuario));
    }

    @PatchMapping("/me/endereco")
    @Transactional
    public UsuarioResponse atualizarEndereco(@AuthenticationPrincipal UsuarioPrincipal principal,
                                              @Valid @RequestBody EnderecoUpdateRequest request) {
        Usuario usuario = usuarioAtual(principal);
        usuario.setCep(request.cep());
        usuario.setEndereco(request.endereco());
        usuario.setBairro(request.bairro());
        usuario.setNumero(request.numero());
        usuario.setComplemento(request.complemento());
        usuario.setCidade(request.cidade());
        usuario.setEstado(resolverEstado(request.estado()));
        return toResponse(usuarioRepository.save(usuario));
    }

    @PatchMapping("/me/instituicao")
    @Transactional
    public UsuarioResponse atualizarInstituicao(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                 @Valid @RequestBody InstituicaoInfoUpdateRequest request) {
        Usuario usuario = usuarioAtual(principal);
        Ong ong = ongRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Somente instituições podem cadastrar esses dados"));
        if (request.dataFundacao() != null && request.dataFundacao().isAfter(LocalDate.now())) {
            throw new BusinessException("A data de fundação não pode ser futura");
        }
        usuario.setDescricao(request.descricao());
        usuario = usuarioRepository.save(usuario);
        ong.setAreaAtuacao(request.areaAtuacao());
        ong.setDataFundacao(request.dataFundacao());
        ong.setColaboradores(request.colaboradores());
        ong.setFotosComplementaresList(request.fotosComplementares());
        ong = ongRepository.save(ong);
        return UsuarioResponse.from(usuario, ong, null);
    }

    @PatchMapping("/me/senha")
    @Transactional
    public UsuarioResponse atualizarSenha(@AuthenticationPrincipal UsuarioPrincipal principal,
                                           @Valid @RequestBody SenhaUpdateRequest request) {
        if (!request.senha().equals(request.confirmacaoSenha())) {
            throw new BusinessException("As senhas não coincidem");
        }
        Usuario usuario = usuarioAtual(principal);
        // Exige a senha atual: quem pegar uma sessao aberta (ou um token vazado) nao consegue tomar a conta.
        limitador.registrar("senha:" + usuario.getId(), 5, Duration.ofMinutes(15),
                "Muitas tentativas de troca de senha. Aguarde alguns minutos e tente novamente.");
        if (!passwordEncoder.matches(request.senhaAtual(), usuario.getSenhaHash())) {
            throw new BusinessException("A senha atual está incorreta");
        }
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        return toResponse(usuarioRepository.save(usuario));
    }

    /**
     * O Usuario do UsuarioPrincipal foi carregado pelo filtro JWT fora do escopo
     * transacional deste metodo, entao seus relacionamentos LAZY (ex: estado) nao
     * podem ser acessados. Recarrega o usuario dentro da transacao atual.
     */
    private Usuario usuarioAtual(UsuarioPrincipal principal) {
        return usuarioRepository.findById(principal.getUsuario().getId())
                .orElseThrow(() -> new BusinessException("Usuário não encontrado"));
    }

    private UsuarioResponse toResponse(Usuario usuario) {
        Ong ong = ongRepository.findById(usuario.getId()).orElse(null);
        Doador doador = doadorRepository.findById(usuario.getId()).orElse(null);
        return UsuarioResponse.from(usuario, ong, doador);
    }

    private Estado resolverEstado(String sigla) {
        if (sigla == null || sigla.isBlank()) {
            return null;
        }
        return estadoRepository.findBySigla(sigla)
                .orElseThrow(() -> new BusinessException("Estado inválido: " + sigla));
    }
}
