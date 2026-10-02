package com.solidare.backend.security;

import com.solidare.backend.exception.MuitasTentativasException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Limite simples de tentativas em memoria (janela deslizante), usado para frear
 * forca bruta no login, criacao de contas em massa e spam nos formularios.
 * Cada chave combina a acao com quem a executa (IP, e-mail ou id do usuario).
 */
@Component
public class LimitadorTentativas {

    private static final Duration MAIOR_JANELA = Duration.ofHours(1);

    private final Map<String, Deque<Instant>> tentativas = new ConcurrentHashMap<>();

    /**
     * Registra uma tentativa e lanca MuitasTentativasException se a chave ja atingiu o limite na janela.
     */
    public void registrar(String chave, int maximo, Duration janela, String mensagem) {
        Instant agora = Instant.now();
        Deque<Instant> registros = tentativas.computeIfAbsent(chave, k -> new ArrayDeque<>());
        synchronized (registros) {
            descartarAntigas(registros, agora.minus(janela));
            if (registros.size() >= maximo) {
                throw new MuitasTentativasException(mensagem);
            }
            registros.addLast(agora);
        }
    }

    /** Apaga o historico da chave, por exemplo depois de um login bem-sucedido. */
    public void limpar(String chave) {
        tentativas.remove(chave);
    }

    // Remove as chaves sem tentativas recentes para o mapa nao crescer indefinidamente.
    @Scheduled(fixedDelay = 10 * 60 * 1000)
    public void limparExpiradas() {
        Instant limite = Instant.now().minus(MAIOR_JANELA);
        tentativas.entrySet().removeIf(entrada -> {
            Deque<Instant> registros = entrada.getValue();
            synchronized (registros) {
                descartarAntigas(registros, limite);
                return registros.isEmpty();
            }
        });
    }

    private void descartarAntigas(Deque<Instant> registros, Instant limite) {
        while (!registros.isEmpty() && registros.peekFirst().isBefore(limite)) {
            registros.pollFirst();
        }
    }
}
