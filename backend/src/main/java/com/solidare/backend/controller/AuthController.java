package com.solidare.backend.controller;

import com.solidare.backend.dto.AuthResponse;
import com.solidare.backend.dto.CadastroRequest;
import com.solidare.backend.dto.LoginRequest;
import com.solidare.backend.dto.PerguntaRecuperacaoRequest;
import com.solidare.backend.dto.RecuperacaoSenhaRequest;
import com.solidare.backend.security.LimitadorTentativas;
import com.solidare.backend.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String MSG_LOGIN = "Muitas tentativas de login. Aguarde alguns minutos e tente novamente.";
    private static final String MSG_RECUPERAR = "Muitas tentativas de recuperação de senha. Aguarde alguns minutos e tente novamente.";
    private static final String MSG_CADASTRO = "Muitos cadastros feitos a partir desta rede. Tente novamente mais tarde.";

    private final AuthService authService;
    private final LimitadorTentativas limitador;

    public AuthController(AuthService authService, LimitadorTentativas limitador) {
        this.authService = authService;
        this.limitador = limitador;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<AuthResponse> cadastrar(@Valid @RequestBody CadastroRequest request, HttpServletRequest http) {
        limitador.registrar("cadastro:" + http.getRemoteAddr(), 10, Duration.ofHours(1), MSG_CADASTRO);
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.cadastrar(request));
    }

    // Limita por IP (varias contas a partir da mesma origem) e por e-mail (uma conta atacada de varios IPs).
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        String chaveEmail = "login-email:" + AuthService.normalizarEmail(request.email());
        limitador.registrar("login-ip:" + http.getRemoteAddr(), 20, Duration.ofMinutes(15), MSG_LOGIN);
        limitador.registrar(chaveEmail, 8, Duration.ofMinutes(15), MSG_LOGIN);
        AuthResponse response = authService.login(request);
        limitador.limpar(chaveEmail);
        return ResponseEntity.ok(response);
    }

    // Recuperacao de senha pela pergunta de seguranca. Limitada por IP e por e-mail contra forca bruta na resposta.
    @PostMapping("/recuperar/pergunta")
    public Map<String, String> perguntaRecuperacao(@Valid @RequestBody PerguntaRecuperacaoRequest request, HttpServletRequest http) {
        limitador.registrar("recuperar-ip:" + http.getRemoteAddr(), 20, Duration.ofMinutes(15), MSG_RECUPERAR);
        return Map.of("pergunta", authService.perguntaRecuperacao(request.email()));
    }

    @PostMapping("/recuperar/redefinir")
    public ResponseEntity<Void> redefinirSenha(@Valid @RequestBody RecuperacaoSenhaRequest request, HttpServletRequest http) {
        String chaveEmail = "recuperar-email:" + AuthService.normalizarEmail(request.email());
        limitador.registrar("recuperar-ip:" + http.getRemoteAddr(), 20, Duration.ofMinutes(15), MSG_RECUPERAR);
        limitador.registrar(chaveEmail, 5, Duration.ofMinutes(15), MSG_RECUPERAR);
        authService.redefinirSenha(request);
        limitador.limpar(chaveEmail);
        return ResponseEntity.noContent().build();
    }
}
