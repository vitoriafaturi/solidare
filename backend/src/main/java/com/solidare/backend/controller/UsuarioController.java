package com.solidare.backend.controller;

import com.solidare.backend.dto.AuthResponse;
import com.solidare.backend.dto.ContatoUpdateRequest;
import com.solidare.backend.dto.EnderecoUpdateRequest;
import com.solidare.backend.dto.FotoUpdateRequest;
import com.solidare.backend.dto.InstituicaoInfoUpdateRequest;
import com.solidare.backend.dto.PerguntaSegurancaRequest;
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
import com.solidare.backend.security.JwtService;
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
    private final JwtService jwtService;

    public UsuarioController(UsuarioRepository usuarioRepository, OngRepository ongRepository,
                              DoadorRepository doadorRepository, EstadoRepository estadoRepository,
                              PasswordEncoder passwordEncoder, LimitadorTentativas limitador,
                              JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.estadoRepository = estadoRepository;
        this.passwordEncoder = passwordEncoder;
        this.limitador = limitador;
        this.jwtService = jwtService;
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

    // Celular e e-mail sao os unicos dados de cadastro editaveis. O token JWT identifica o usuario pelo
    // e-mail, entao ao trocar o e-mail devolvemos um token novo para a sessao continuar valida.
    @PatchMapping("/me/contato")
    @Transactional
    public AuthResponse atualizarContato(@AuthenticationPrincipal UsuarioPrincipal principal,
                                          @Valid @RequestBody ContatoUpdateRequest request) {
        Usuario usuario = usuarioAtual(principal);
        String email = request.email().trim().toLowerCase();
        if (!email.equalsIgnoreCase(usuario.getEmail()) && usuarioRepository.existsByEmail(email)) {
            throw new BusinessException("Já existe uma conta com este e-mail");
        }
        usuario.setEmail(email);
        String celular = request.celular() == null ? null : request.celular().trim();
        usuario.setCelular(celular == null || celular.isEmpty() ? null : celular);
        usuario = usuarioRepository.save(usuario);
        return new AuthResponse(jwtService.gerarToken(new UsuarioPrincipal(usuario)), toResponse(usuario));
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
        ong.setInstagram(vazioParaNulo(request.instagram()));
        ong.setFacebook(vazioParaNulo(request.facebook()));
        ong.setFotosComplementaresList(request.fotosComplementares());
        ong = ongRepository.save(ong);
        return UsuarioResponse.from(usuario, ong, null);
    }

    @PatchMapping("/me/senha")
    @Transactional
    public AuthResponse atualizarSenha(@AuthenticationPrincipal UsuarioPrincipal principal,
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
        usuario = usuarioRepository.save(usuario);
        // O token antigo deixa de valer com a senha nova: devolve um token novo para esta sessao continuar.
        return new AuthResponse(jwtService.gerarToken(new UsuarioPrincipal(usuario)), toResponse(usuario));
    }

    @PatchMapping("/me/pergunta-seguranca")
    @Transactional
    public UsuarioResponse atualizarPerguntaSeguranca(@AuthenticationPrincipal UsuarioPrincipal principal,
                                                       @Valid @RequestBody PerguntaSegurancaRequest request) {
        Usuario usuario = usuarioAtual(principal);
        limitador.registrar("senha:" + usuario.getId(), 5, Duration.ofMinutes(15),
                "Muitas tentativas. Aguarde alguns minutos e tente novamente.");
        if (!passwordEncoder.matches(request.senhaAtual(), usuario.getSenhaHash())) {
            throw new BusinessException("A senha atual está incorreta");
        }
        usuario.setPerguntaSeguranca(request.pergunta().trim());
        // A resposta e normalizada (sem caixa/espacos extras) e guardada apenas como hash.
        usuario.setRespostaSegurancaHash(passwordEncoder.encode(request.resposta().trim().toLowerCase()));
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

    private static String vazioParaNulo(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        // Guardamos so o usuario, sem o "@" (o prefixo e acrescentado na exibicao).
        String usuario = valor.trim().replaceFirst("^@", "");
        return usuario.isEmpty() ? null : usuario;
    }

    private Estado resolverEstado(String sigla) {
        if (sigla == null || sigla.isBlank()) {
            return null;
        }
        return estadoRepository.findBySigla(sigla)
                .orElseThrow(() -> new BusinessException("Estado inválido: " + sigla));
    }
}
