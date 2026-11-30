package com.solidare.backend.service;

import com.solidare.backend.exception.BusinessException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

/**
 * Confere na BrasilAPI se o CNPJ informado no cadastro da instituicao existe. A mesma consulta e feita pela
 * tela, mas so o servidor impede que a API chamada diretamente cadastre um CNPJ com digitos validos que
 * nao existe. Se a BrasilAPI estiver fora do ar, o cadastro segue (a consulta e uma conferencia extra, e a
 * falha de um servico externo nao deve impedir o cadastro); so um "nao encontrado" explicito o recusa.
 */
@Service
public class CnpjConsultaService {

    private static final Logger log = LoggerFactory.getLogger(CnpjConsultaService.class);

    private final RestClient restClient;
    private final boolean ativa;

    public CnpjConsultaService(@Value("${solidare.cnpj.consulta-externa:true}") boolean ativa) {
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(3000);
        fabrica.setReadTimeout(4000);
        this.restClient = RestClient.builder()
                .baseUrl("https://brasilapi.com.br")
                .requestFactory(fabrica)
                .build();
        this.ativa = ativa;
    }

    /** Lanca BusinessException se a BrasilAPI informar que o CNPJ (14 digitos, sem mascara) nao existe. */
    public void exigirExistente(String cnpjDigitos) {
        if (!ativa) {
            return;
        }
        try {
            restClient.get()
                    .uri("/api/cnpj/v1/{cnpj}", cnpjDigitos)
                    .retrieve()
                    .toBodilessEntity();
        } catch (HttpClientErrorException e) {
            if (e.getStatusCode().value() == 400 || e.getStatusCode().value() == 404) {
                throw new BusinessException("CNPJ não encontrado na Receita Federal");
            }
            log.warn("Consulta de CNPJ indisponivel (HTTP {}), seguindo com o cadastro", e.getStatusCode().value());
        } catch (Exception e) {
            log.warn("Consulta de CNPJ indisponivel, seguindo com o cadastro: {}", e.getMessage());
        }
    }
}
