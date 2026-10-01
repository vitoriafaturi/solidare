package com.solidare.backend.service;

import com.solidare.backend.dto.SuporteRequest;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.Usuario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Encaminha as solicitacoes do formulario "Precisa de ajuda?" para a caixa de e-mail do suporte.
 * O e-mail de quem pediu ajuda vai no Reply-To, entao basta responder a mensagem no Gmail.
 */
@Service
public class SuporteService {

    private static final Logger log = LoggerFactory.getLogger(SuporteService.class);

    // Formulario publico: limita quantos envios um mesmo IP pode fazer em sequencia.
    private static final int MAX_ENVIOS_POR_JANELA = 5;
    private static final Duration JANELA = Duration.ofMinutes(10);
    private static final DateTimeFormatter FORMATO_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final JavaMailSender mailSender;
    private final String remetente;
    private final String destinatario;
    private final String senha;
    private final Map<String, Deque<Instant>> enviosPorIp = new ConcurrentHashMap<>();

    public SuporteService(JavaMailSender mailSender,
                          @Value("${spring.mail.username}") String remetente,
                          @Value("${solidare.suporte.email}") String destinatario,
                          @Value("${spring.mail.password:}") String senha) {
        this.mailSender = mailSender;
        this.remetente = remetente;
        this.destinatario = destinatario;
        this.senha = senha;
    }

    public void enviar(SuporteRequest request, Usuario usuario, String ip) {
        if (senha == null || senha.isBlank()) {
            log.warn("Formulario de suporte recebido, mas spring.mail.password nao esta configurado");
            throw new BusinessException("O suporte por e-mail está indisponível no momento. Tente novamente mais tarde.");
        }
        registrarEnvio(ip);

        String email = request.email().trim();
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(remetente);
        mensagem.setTo(destinatario);
        mensagem.setReplyTo(email);
        mensagem.setSubject("[Suporte Solidare] Nova solicitacao de " + email);
        mensagem.setText(montarCorpo(request, usuario, email));
        try {
            mailSender.send(mensagem);
        } catch (MailException e) {
            log.error("Falha ao enviar e-mail de suporte", e);
            throw new BusinessException("Nao foi possivel enviar sua solicitacao agora. Tente novamente em instantes.");
        }
    }

    private String montarCorpo(SuporteRequest request, Usuario usuario, String email) {
        String texto = request.mensagem() == null || request.mensagem().isBlank()
                ? "(sem mensagem - a pessoa pediu que o suporte entre em contato)"
                : request.mensagem().trim();
        StringBuilder corpo = new StringBuilder()
                .append("Nova solicitacao enviada pelo formulario de suporte.\n\n")
                .append("E-mail para contato: ").append(email).append('\n');
        if (usuario != null) {
            corpo.append("Nome: ").append(usuario.getNome()).append('\n');
        }
        corpo.append("Enviado em: ").append(LocalDateTime.now().format(FORMATO_DATA)).append("\n\n")
                .append("Mensagem:\n").append(texto).append("\n\n")
                .append("Responda este e-mail para falar diretamente com a pessoa.");
        return corpo.toString();
    }

    private void registrarEnvio(String ip) {
        Instant agora = Instant.now();
        Deque<Instant> envios = enviosPorIp.computeIfAbsent(ip, chave -> new ArrayDeque<>());
        synchronized (envios) {
            while (!envios.isEmpty() && envios.peekFirst().isBefore(agora.minus(JANELA))) {
                envios.pollFirst();
            }
            if (envios.size() >= MAX_ENVIOS_POR_JANELA) {
                throw new BusinessException("Voce enviou muitas solicitacoes seguidas. Aguarde alguns minutos e tente novamente.");
            }
            envios.addLast(agora);
        }
    }
}
