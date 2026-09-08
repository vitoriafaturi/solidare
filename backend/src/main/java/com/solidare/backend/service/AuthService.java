package com.solidare.backend.service;

import com.solidare.backend.dto.AuthResponse;
import com.solidare.backend.dto.CadastroRequest;
import com.solidare.backend.dto.LoginRequest;
import com.solidare.backend.dto.UsuarioResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.security.JwtService;
import com.solidare.backend.security.UsuarioPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                        JwtService jwtService, AuthenticationManager authenticationManager) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse cadastrar(CadastroRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new BusinessException("Ja existe uma conta com este e-mail");
        }

        Usuario usuario = Usuario.builder()
                .nome(request.nome())
                .email(request.email())
                .senhaHash(passwordEncoder.encode(request.senha()))
                .tipo(request.tipo())
                .cep(request.cep())
                .endereco(request.endereco())
                .bairro(request.bairro())
                .numero(request.numero())
                .complemento(request.complemento())
                .cidade(request.cidade())
                .estado(request.estado())
                .cnpj(request.cnpj())
                .responsavelNome(request.responsavelNome())
                .responsavelCpf(request.responsavelCpf())
                .cpf(request.cpf())
                .descricao(request.descricao())
                .verificado(false)
                .build();

        usuario = usuarioRepository.save(usuario);
        String token = jwtService.gerarToken(new UsuarioPrincipal(usuario));
        return new AuthResponse(token, UsuarioResponse.from(usuario));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.senha())
        );

        Usuario usuario = usuarioRepository.findByEmail(request.email())
                .orElseThrow(() -> new BusinessException("E-mail ou senha invalidos"));

        String token = jwtService.gerarToken(new UsuarioPrincipal(usuario));
        return new AuthResponse(token, UsuarioResponse.from(usuario));
    }
}
