package com.solidare.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Primeira triagem automatica do comprovante anexado pelo doador, usando um modelo de IA
 * multimodal (Gemini) para avaliar se a imagem parece um comprovante de pagamento/PIX.
 * O resultado e apenas informativo: a aprovacao final da doacao continua sendo manual,
 * feita pela instituicao em DoacaoService#analisar.
 */
@Service
public class ComprovanteVerificacaoService {

    private static final Logger log = LoggerFactory.getLogger(ComprovanteVerificacaoService.class);

    public static final String STATUS_PARECE_VALIDO = "PARECE_VALIDO";
    public static final String STATUS_SUSPEITO = "SUSPEITO";
    public static final String STATUS_INDISPONIVEL = "INDISPONIVEL";

    private static final int MAX_TENTATIVAS = 4;

    private static final Pattern DATA_URL = Pattern.compile("^data:(.+?);base64,(.+)$", Pattern.DOTALL);

    private static final String PROMPT = """
            Avalie se a imagem anexada parece ser um comprovante de pagamento, transferencia ou PIX \
            (de qualquer banco ou instituicao financeira, nao precisa ser de uma marca especifica). \
            Considere elementos tipicos de um comprovante, como valor, data/hora, nomes de pagador \
            e/ou recebedor, e codigo ou identificador da transacao. \
            Responda SOMENTE com um JSON no formato exato \
            {"parece_comprovante": true ou false, "motivo": "uma frase curta em portugues explicando o motivo"}, \
            sem markdown e sem texto adicional.""";

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String modelo;

    public ComprovanteVerificacaoService(ObjectMapper objectMapper,
                                          @Value("${solidare.gemini.api-key:}") String apiKey,
                                          @Value("${solidare.gemini.modelo:gemini-2.0-flash}") String modelo) {
        this.restClient = RestClient.create("https://generativelanguage.googleapis.com");
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.modelo = modelo;
    }

    public record Resultado(String status, String motivo) {
        static Resultado indisponivel() {
            return new Resultado(STATUS_INDISPONIVEL, null);
        }
    }

    // O Gemini responde 503/429 em picos de demanda; essas falhas sao temporarias, entao tentamos de novo.
    private String chamarComTentativas(Map<String, Object> corpo) throws InterruptedException {
        for (int tentativa = 1; ; tentativa++) {
            try {
                return restClient.post()
                        .uri("/v1beta/models/{modelo}:generateContent?key={apiKey}", modelo, apiKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .body(corpo)
                        .retrieve()
                        .body(String.class);
            } catch (HttpServerErrorException | HttpClientErrorException.TooManyRequests e) {
                if (tentativa >= MAX_TENTATIVAS) {
                    throw e;
                }
                log.info("Gemini indisponivel (tentativa {}/{}), tentando novamente", tentativa, MAX_TENTATIVAS);
                Thread.sleep(1500L * tentativa);
            }
        }
    }

    public Resultado verificar(String comprovanteUrl) {
        if (apiKey == null || apiKey.isBlank()) {
            return Resultado.indisponivel();
        }
        Matcher matcher = comprovanteUrl != null ? DATA_URL.matcher(comprovanteUrl) : null;
        if (matcher == null || !matcher.matches()) {
            return Resultado.indisponivel();
        }
        String mimeType = matcher.group(1);
        String base64 = matcher.group(2);

        try {
            Map<String, Object> corpo = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(
                                    Map.of("text", PROMPT),
                                    Map.of("inline_data", Map.of("mime_type", mimeType, "data", base64))
                            )
                    )),
                    "generationConfig", Map.of("responseMimeType", "application/json")
            );

            String resposta = chamarComTentativas(corpo);

            JsonNode texto = objectMapper.readTree(resposta)
                    .path("candidates").path(0).path("content").path("parts").path(0).path("text");
            JsonNode analise = objectMapper.readTree(texto.asText());
            boolean pareceComprovante = analise.path("parece_comprovante").asBoolean(true);
            String motivo = analise.path("motivo").asText(null);
            return new Resultado(pareceComprovante ? STATUS_PARECE_VALIDO : STATUS_SUSPEITO, motivo);
        } catch (Exception e) {
            log.warn("Falha ao verificar comprovante com IA, seguindo sem o resultado: {}", e.getMessage());
            return Resultado.indisponivel();
        }
    }
}
