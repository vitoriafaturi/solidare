package com.solidare.backend.service;

import com.solidare.backend.dto.AuthResponse;
import com.solidare.backend.dto.CadastroRequest;
import com.solidare.backend.dto.LoginRequest;
import com.solidare.backend.dto.RecuperacaoSenhaRequest;
import com.solidare.backend.dto.UsuarioResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.Doador;
import com.solidare.backend.model.Estado;
import com.solidare.backend.model.Ong;
import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.EstadoRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.TipoUsuarioRepository;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.security.JwtService;
import com.solidare.backend.util.Documento;
import com.solidare.backend.security.UsuarioPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;
    private final TipoUsuarioRepository tipoUsuarioRepository;
    private final EstadoRepository estadoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CnpjConsultaService cnpjConsultaService;

    public AuthService(UsuarioRepository usuarioRepository, OngRepository ongRepository,
                        DoadorRepository doadorRepository, TipoUsuarioRepository tipoUsuarioRepository,
                        EstadoRepository estadoRepository, PasswordEncoder passwordEncoder,
                        JwtService jwtService, AuthenticationManager authenticationManager,
                        CnpjConsultaService cnpjConsultaService) {
        this.cnpjConsultaService = cnpjConsultaService;
        this.usuarioRepository = usuarioRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.tipoUsuarioRepository = tipoUsuarioRepository;
        this.estadoRepository = estadoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse cadastrar(CadastroRequest request) {
        String email = normalizarEmail(request.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new BusinessException("Já existe uma conta com este e-mail");
        }
        boolean ehOng = TipoUsuario.ONG.equals(request.tipo());
        if (ehOng && (vazio(request.cnpj()) || vazio(request.responsavelNome()) || vazio(request.responsavelCpf()))) {
            throw new BusinessException("Informe o CNPJ, o nome e o CPF do responsável pela instituição");
        }
        // Documentos validados (digito verificador) e guardados sempre na forma formatada, para a unicidade valer.
        String cnpj = null;
        String responsavelCpf = null;
        String cpf = null;
        if (ehOng) {
            cnpj = Documento.cnpj(request.cnpj());
            responsavelCpf = Documento.cpf(request.responsavelCpf());
            if (ongRepository.existsByCnpj(cnpj)) {
                throw new BusinessException("Já existe uma conta com este CNPJ");
            }
            cnpjConsultaService.exigirExistente(cnpj.replaceAll("\\D", ""));
        } else {
            if (vazio(request.cpf())) {
                throw new BusinessException("Informe o CPF");
            }
            cpf = Documento.cpf(request.cpf());
            if (doadorRepository.existsByCpf(cpf)) {
                throw new BusinessException("Já existe uma conta com este CPF");
            }
        }

        TipoUsuario tipo = tipoUsuarioRepository.findByNome(request.tipo())
                .orElseThrow(() -> new BusinessException("Tipo de usuário inválido: " + request.tipo()));
        Estado estado = resolverEstado(request.estado());

        Usuario usuario = Usuario.builder()
                .nome(request.nome())
                .email(email)
                .celular(request.celular())
                .senhaHash(passwordEncoder.encode(request.senha()))
                .tipo(tipo)
                .cep(request.cep())
                .endereco(request.endereco())
                .bairro(request.bairro())
                .numero(request.numero())
                .complemento(request.complemento())
                .cidade(request.cidade())
                .estado(estado)
                .descricao(request.descricao())
                .verificado(false)
                .build();
        usuario = usuarioRepository.save(usuario);

        Ong ong = null;
        Doador doador = null;
        if (TipoUsuario.ONG.equals(tipo.getNome())) {
            ong = ongRepository.save(Ong.builder()
                    .usuario(usuario)
                    .cnpj(cnpj)
                    .responsavelNome(request.responsavelNome())
                    .responsavelCpf(responsavelCpf)
                    .build());
        } else {
            doador = doadorRepository.save(Doador.builder()
                    .usuario(usuario)
                    .cpf(cpf)
                    .build());
        }

        String token = jwtService.gerarToken(new UsuarioPrincipal(usuario));
        return new AuthResponse(token, UsuarioResponse.from(usuario, ong, doador));
    }

    public AuthResponse login(LoginRequest request) {
        String email = normalizarEmail(request.email());
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.senha())
        );

        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new BusinessException("E-mail ou senha inválidos"));

        Ong ong = ongRepository.findById(usuario.getId()).orElse(null);
        Doador doador = doadorRepository.findById(usuario.getId()).orElse(null);

        String token = jwtService.gerarToken(new UsuarioPrincipal(usuario));
        return new AuthResponse(token, UsuarioResponse.from(usuario, ong, doador));
    }

    private static final String MSG_RECUPERACAO = "Não foi possível redefinir a senha. Confira o e-mail e a resposta.";
    // Perguntas exibidas para e-mails sem conta/pergunta, para nao revelar quais e-mails existem.
    private static final String[] PERGUNTAS_FALSAS = {
            "Qual era o nome do seu primeiro animal de estimação?",
            "Em que cidade você nasceu?",
            "Qual era o nome da sua primeira escola?",
    };

    public String perguntaRecuperacao(String emailInformado) {
        String email = normalizarEmail(emailInformado);
        return usuarioRepository.findByEmail(email)
                .map(Usuario::getPerguntaSeguranca)
                .filter(p -> p != null && !p.isBlank())
                .orElseGet(() -> PERGUNTAS_FALSAS[Math.floorMod(email.hashCode(), PERGUNTAS_FALSAS.length)]);
    }

    @Transactional
    public void redefinirSenha(RecuperacaoSenhaRequest request) {
        if (!request.senha().equals(request.confirmacaoSenha())) {
            throw new BusinessException("As senhas não coincidem");
        }
        Usuario usuario = usuarioRepository.findByEmail(normalizarEmail(request.email())).orElse(null);
        String hash = usuario == null ? null : usuario.getRespostaSegurancaHash();
        String resposta = request.resposta().trim().toLowerCase(java.util.Locale.ROOT);
        // Sem conta ou sem pergunta cadastrada: mesma mensagem generica de resposta errada.
        if (hash == null || !passwordEncoder.matches(resposta, hash)) {
            throw new BusinessException(MSG_RECUPERACAO);
        }
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        usuarioRepository.save(usuario);
    }

    public static String normalizarEmail(String email) {
        return email == null ? null : email.trim().toLowerCase(java.util.Locale.ROOT);
    }

    private static boolean vazio(String valor) {
        return valor == null || valor.isBlank();
    }

    private Estado resolverEstado(String sigla) {
        if (sigla == null || sigla.isBlank()) {
            return null;
        }
        return estadoRepository.findBySigla(sigla)
                .orElseThrow(() -> new BusinessException("Estado inválido: " + sigla));
    }
}
