package com.solidare.backend.controller;

import com.solidare.backend.dto.EnderecoUpdateRequest;
import com.solidare.backend.dto.FotoUpdateRequest;
import com.solidare.backend.dto.SenhaUpdateRequest;
import com.solidare.backend.dto.UsuarioResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.security.UsuarioPrincipal;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioController(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping("/me")
    public UsuarioResponse me(@AuthenticationPrincipal UsuarioPrincipal principal) {
        return UsuarioResponse.from(principal.getUsuario());
    }

    @PatchMapping("/me/foto")
    public UsuarioResponse atualizarFoto(@AuthenticationPrincipal UsuarioPrincipal principal,
                                          @RequestBody FotoUpdateRequest request) {
        Usuario usuario = principal.getUsuario();
        usuario.setFotoUrl(request.fotoUrl());
        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @PatchMapping("/me/endereco")
    public UsuarioResponse atualizarEndereco(@AuthenticationPrincipal UsuarioPrincipal principal,
                                              @RequestBody EnderecoUpdateRequest request) {
        Usuario usuario = principal.getUsuario();
        usuario.setCep(request.cep());
        usuario.setEndereco(request.endereco());
        usuario.setNumero(request.numero());
        usuario.setCidade(request.cidade());
        usuario.setEstado(request.estado());
        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }

    @PatchMapping("/me/senha")
    public UsuarioResponse atualizarSenha(@AuthenticationPrincipal UsuarioPrincipal principal,
                                           @Valid @RequestBody SenhaUpdateRequest request) {
        if (!request.senha().equals(request.confirmacaoSenha())) {
            throw new BusinessException("As senhas nao coincidem");
        }
        Usuario usuario = principal.getUsuario();
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        return UsuarioResponse.from(usuarioRepository.save(usuario));
    }
}
