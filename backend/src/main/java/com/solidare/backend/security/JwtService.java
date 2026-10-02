package com.solidare.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Date;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final int TAMANHO_MINIMO_CHAVE = 32;

    private final SecretKey key;
    private final long expirationMs;

    public JwtService(@Value("${solidare.jwt.secret:}") String secret,
                       @Value("${solidare.jwt.expiration-ms}") long expirationMs) {
        this.key = criarChave(secret);
        this.expirationMs = expirationMs;
    }

    /**
     * A chave assina os tokens de login: quem a conhece consegue se passar por qualquer usuario.
     * Sem uma chave forte configurada (variavel JWT_SECRET), gera uma aleatoria a cada inicializacao,
     * o que e seguro, mas desloga todo mundo sempre que o servidor reinicia.
     */
    private static SecretKey criarChave(String secret) {
        byte[] bytes = secret == null ? new byte[0] : secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < TAMANHO_MINIMO_CHAVE) {
            log.warn("solidare.jwt.secret ausente ou curta (minimo {} bytes): usando chave aleatoria. "
                    + "Defina a variavel de ambiente JWT_SECRET em producao.", TAMANHO_MINIMO_CHAVE);
            bytes = new byte[64];
            new SecureRandom().nextBytes(bytes);
        }
        return Keys.hmacShaKeyFor(bytes);
    }

    public String gerarToken(UserDetails userDetails) {
        Date agora = new Date();
        Date expiracao = new Date(agora.getTime() + expirationMs);
        return Jwts.builder()
                .subject(userDetails.getUsername())
                .issuedAt(agora)
                .expiration(expiracao)
                .signWith(key)
                .compact();
    }

    public String extrairEmail(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean tokenValido(String token, UserDetails userDetails) {
        String email = extrairEmail(token);
        return email.equals(userDetails.getUsername()) && !tokenExpirado(token);
    }

    private boolean tokenExpirado(String token) {
        return parseClaims(token).getExpiration().before(new Date());
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
