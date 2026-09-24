package com.solidare.backend.service;

import com.solidare.backend.dto.DoacaoCreateRequest;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.ImpactoDoadorResponse;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.FrequenciaDoacaoRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.StatusCampanhaRepository;
import com.solidare.backend.repository.StatusDoacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoacaoService {

    private final DoacaoRepository doacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final CampanhaService campanhaService;
    private final DoadorRepository doadorRepository;
    private final StatusCampanhaRepository statusCampanhaRepository;
    private final StatusDoacaoRepository statusDoacaoRepository;
    private final FrequenciaDoacaoRepository frequenciaDoacaoRepository;
    private final ComprovanteVerificacaoService comprovanteVerificacaoService;

    public DoacaoService(DoacaoRepository doacaoRepository, InscricaoRepository inscricaoRepository,
                          CampanhaService campanhaService, DoadorRepository doadorRepository,
                          StatusCampanhaRepository statusCampanhaRepository,
                          StatusDoacaoRepository statusDoacaoRepository,
                          FrequenciaDoacaoRepository frequenciaDoacaoRepository,
                          ComprovanteVerificacaoService comprovanteVerificacaoService) {
        this.doacaoRepository = doacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.campanhaService = campanhaService;
        this.doadorRepository = doadorRepository;
        this.statusCampanhaRepository = statusCampanhaRepository;
        this.statusDoacaoRepository = statusDoacaoRepository;
        this.frequenciaDoacaoRepository = frequenciaDoacaoRepository;
        this.comprovanteVerificacaoService = comprovanteVerificacaoService;
    }

    @Transactional
    public DoacaoResponse doar(Usuario usuario, DoacaoCreateRequest request) {
        Doador doador = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas doadores podem realizar doacoes"));

        Campanha campanha = campanhaService.buscarEntidade(request.campanhaId());
        if (!StatusCampanha.ATIVA.equals(campanha.getStatus().getNome())) {
            throw new BusinessException("Esta campanha nao esta mais aceitando doacoes");
        }
        if (campanha.getOng().getId().equals(doador.getId())) {
            throw new BusinessException("Uma instituicao nao pode doar para a propria campanha");
        }

        String nomeFrequencia = request.frequencia() != null ? request.frequencia() : FrequenciaDoacao.UNICA;
        FrequenciaDoacao frequencia = frequenciaDoacaoRepository.findByNome(nomeFrequencia)
                .orElseThrow(() -> new BusinessException("Frequencia invalida: " + nomeFrequencia));
        StatusDoacao pendente = statusDoacaoRepository.findByNome(StatusDoacao.PENDENTE)
                .orElseThrow(() -> new IllegalStateException("Status PENDENTE nao cadastrado"));

        ComprovanteVerificacaoService.Resultado verificacao =
                comprovanteVerificacaoService.verificar(request.comprovanteUrl());

        Doacao doacao = Doacao.builder()
                .doador(doador)
                .campanha(campanha)
                .valor(request.valor())
                .frequencia(frequencia)
                .status(pendente)
                .comprovanteUrl(request.comprovanteUrl())
                .verificacaoIaStatus(verificacao.status())
                .verificacaoIaMotivo(verificacao.motivo())
                .build();
        doacao = doacaoRepository.save(doacao);

        return DoacaoResponse.from(doacao);
    }

    @Transactional
    public DoacaoResponse analisar(Usuario usuario, Long doacaoId, boolean aprovar, String justificativa) {
        Doacao doacao = doacaoRepository.findById(doacaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Doacao nao encontrada: " + doacaoId));
        if (!doacao.getCampanha().getOng().getId().equals(usuario.getId())) {
            throw new BusinessException("Esta doacao nao pertence a sua instituicao");
        }
        if (!StatusDoacao.PENDENTE.equals(doacao.getStatus().getNome())) {
            throw new BusinessException("Esta doacao ja foi analisada");
        }

        if (aprovar) {
            StatusDoacao confirmada = statusDoacaoRepository.findByNome(StatusDoacao.CONFIRMADA)
                    .orElseThrow(() -> new IllegalStateException("Status CONFIRMADA nao cadastrado"));
            doacao.setStatus(confirmada);
            doacao.setAnalisadaEm(LocalDateTime.now());

            Campanha campanha = doacao.getCampanha();
            campanha.setValorArrecadado(campanha.getValorArrecadado().add(doacao.getValor()));
            if (campanha.getValorArrecadado().compareTo(campanha.getMetaValor()) >= 0) {
                StatusCampanha encerrada = statusCampanhaRepository.findByNome(StatusCampanha.ENCERRADA)
                        .orElseThrow(() -> new IllegalStateException("Status ENCERRADA nao cadastrado"));
                campanha.setStatus(encerrada);
            }
        } else {
            if (justificativa == null || justificativa.isBlank()) {
                throw new BusinessException("Informe a justificativa da recusa");
            }
            StatusDoacao recusada = statusDoacaoRepository.findByNome(StatusDoacao.RECUSADA)
                    .orElseThrow(() -> new IllegalStateException("Status RECUSADA nao cadastrado"));
            doacao.setStatus(recusada);
            doacao.setJustificativaRecusa(justificativa);
            doacao.setAnalisadaEm(LocalDateTime.now());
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
        List<Doacao> doacoes = doacaoRepository.findByDoadorIdOrderByCriadaEmDesc(doadorId).stream()
                .filter(d -> StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome()))
                .collect(Collectors.toList());
        BigDecimal total = doacoes.stream().map(Doacao::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
        long campanhasApoiadas = doacoes.stream().map(d -> d.getCampanha().getId()).distinct().count();
        long voluntariadosConcluidos = inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(doadorId).stream()
                .filter(i -> StatusInscricao.CONCLUIDA.equals(i.getStatus().getNome()))
                .count();
        return new ImpactoDoadorResponse(total, campanhasApoiadas, voluntariadosConcluidos);
    }
}
