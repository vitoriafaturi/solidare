package com.solidare.backend.service;

import com.solidare.backend.dto.DoacaoCreateRequest;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.ImpactoDoadorResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.InscricaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoacaoService {

    private final DoacaoRepository doacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final CampanhaService campanhaService;

    public DoacaoService(DoacaoRepository doacaoRepository, InscricaoRepository inscricaoRepository,
                          CampanhaService campanhaService) {
        this.doacaoRepository = doacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.campanhaService = campanhaService;
    }

    @Transactional
    public DoacaoResponse doar(Usuario doador, DoacaoCreateRequest request) {
        if (doador.getTipo() != TipoUsuario.DOADOR) {
            throw new BusinessException("Apenas doadores podem realizar doacoes");
        }

        Campanha campanha = campanhaService.buscarEntidade(request.campanhaId());
        if (campanha.getStatus() != StatusCampanha.ATIVA) {
            throw new BusinessException("Esta campanha nao esta mais aceitando doacoes");
        }
        if (campanha.getOng().getId().equals(doador.getId())) {
            throw new BusinessException("Uma instituicao nao pode doar para a propria campanha");
        }

        Doacao doacao = Doacao.builder()
                .doador(doador)
                .campanha(campanha)
                .valor(request.valor())
                .frequencia(request.frequencia())
                .status(StatusDoacao.CONFIRMADA)
                .comprovanteUrl(request.comprovanteUrl())
                .build();
        doacao = doacaoRepository.save(doacao);

        campanha.setValorArrecadado(campanha.getValorArrecadado().add(request.valor()));
        if (campanha.getValorArrecadado().compareTo(campanha.getMetaValor()) >= 0) {
            campanha.setStatus(StatusCampanha.ENCERRADA);
        }

        return DoacaoResponse.from(doacao);
    }

    public List<DoacaoResponse> historicoDoador(Long doadorId) {
        return doacaoRepository.findByDoadorIdOrderByCriadaEmDesc(doadorId).stream()
                .map(DoacaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<DoacaoResponse> historicoPorCampanha(Long campanhaId) {
        return doacaoRepository.findByCampanhaIdOrderByCriadaEmDesc(campanhaId).stream()
                .map(DoacaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<DoacaoResponse> historicoPorOng(Long ongId) {
        return doacaoRepository.findByCampanhaOngIdOrderByCriadaEmDesc(ongId).stream()
                .map(DoacaoResponse::from)
                .collect(Collectors.toList());
    }

    public ImpactoDoadorResponse impactoDoador(Long doadorId) {
        List<Doacao> doacoes = doacaoRepository.findByDoadorIdOrderByCriadaEmDesc(doadorId);
        BigDecimal total = doacoes.stream().map(Doacao::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
        long campanhasApoiadas = doacoes.stream().map(d -> d.getCampanha().getId()).distinct().count();
        long voluntariadosConcluidos = inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(doadorId).stream()
                .filter(i -> i.getStatus() == StatusInscricao.CONCLUIDA)
                .count();
        return new ImpactoDoadorResponse(total, campanhasApoiadas, voluntariadosConcluidos);
    }
}
