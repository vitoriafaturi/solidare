package com.solidare.backend.service;

import com.solidare.backend.dto.DoacaoCreateRequest;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.ImpactoDoadorResponse;
import com.solidare.backend.exception.AcessoNegadoException;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.CampanhaRepository;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.FrequenciaDoacaoRepository;
import com.solidare.backend.repository.InscricaoRepository;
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
    private final StatusDoacaoRepository statusDoacaoRepository;
    private final FrequenciaDoacaoRepository frequenciaDoacaoRepository;
    private final ComprovanteVerificacaoService comprovanteVerificacaoService;
    private final CampanhaRepository campanhaRepository;

    public DoacaoService(DoacaoRepository doacaoRepository, InscricaoRepository inscricaoRepository,
                          CampanhaService campanhaService, DoadorRepository doadorRepository,
                          StatusDoacaoRepository statusDoacaoRepository,
                          FrequenciaDoacaoRepository frequenciaDoacaoRepository,
                          ComprovanteVerificacaoService comprovanteVerificacaoService,
                          CampanhaRepository campanhaRepository) {
        this.doacaoRepository = doacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.campanhaService = campanhaService;
        this.doadorRepository = doadorRepository;
        this.statusDoacaoRepository = statusDoacaoRepository;
        this.frequenciaDoacaoRepository = frequenciaDoacaoRepository;
        this.comprovanteVerificacaoService = comprovanteVerificacaoService;
        this.campanhaRepository = campanhaRepository;
    }

    @Transactional
    public DoacaoResponse doar(Usuario usuario, DoacaoCreateRequest request) {
        Doador doador = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas doadores podem realizar doações"));

        Campanha campanha = campanhaService.buscarEntidade(request.campanhaId());
        if (!StatusCampanha.ATIVA.equals(campanha.getStatus().getNome()) || CampanhaService.prazoVencido(campanha)) {
            throw new BusinessException("Esta campanha não está mais aceitando doações");
        }
        if (campanha.getOng().getId().equals(doador.getId())) {
            throw new BusinessException("Uma instituição não pode doar para a própria campanha");
        }

        String nomeFrequencia = request.frequencia() != null ? request.frequencia() : FrequenciaDoacao.UNICA;
        FrequenciaDoacao frequencia = frequenciaDoacaoRepository.findByNome(nomeFrequencia)
                .orElseThrow(() -> new BusinessException("Frequência inválida: " + nomeFrequencia));
        StatusDoacao pendente = statusDoacaoRepository.findByNome(StatusDoacao.PENDENTE)
                .orElseThrow(() -> new IllegalStateException("Status PENDENTE não cadastrado"));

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
        Doacao doacao = doacaoRepository.buscarParaAnalise(doacaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Doação não encontrada"));
        if (!doacao.getCampanha().getOng().getId().equals(usuario.getId())) {
            throw new AcessoNegadoException("Esta doação não pertence à sua instituição");
        }
        if (!StatusDoacao.PENDENTE.equals(doacao.getStatus().getNome())) {
            throw new BusinessException("Esta doação já foi analisada");
        }

        if (aprovar) {
            StatusDoacao confirmada = statusDoacaoRepository.findByNome(StatusDoacao.CONFIRMADA)
                    .orElseThrow(() -> new IllegalStateException("Status CONFIRMADA não cadastrado"));
            doacao.setStatus(confirmada);
            doacao.setAnalisadaEm(LocalDateTime.now());

            Campanha campanha = campanhaRepository.buscarParaAtualizar(doacao.getCampanha().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Campanha não encontrada"));
            campanha.setValorArrecadado(campanha.getValorArrecadado().add(doacao.getValor()));
            if (StatusCampanha.ATIVA.equals(campanha.getStatus().getNome())
                    && campanha.getValorArrecadado().compareTo(campanha.getMetaValor()) >= 0) {
                campanhaService.encerrar(campanha);
            }
        } else {
            if (justificativa == null || justificativa.isBlank()) {
                throw new BusinessException("Informe a justificativa da recusa");
            }
            StatusDoacao recusada = statusDoacaoRepository.findByNome(StatusDoacao.RECUSADA)
                    .orElseThrow(() -> new IllegalStateException("Status RECUSADA não cadastrado"));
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

    // Doacoes trazem o comprovante bancario do doador: somente a instituicao dona da campanha pode ve-las.
    public List<DoacaoResponse> historicoPorCampanha(Usuario usuario, Long campanhaId) {
        Campanha campanha = campanhaService.buscarEntidade(campanhaId);
        if (!campanha.getOng().getId().equals(usuario.getId())) {
            throw new AcessoNegadoException("Esta campanha não pertence à sua instituição");
        }
        return doacaoRepository.findByCampanhaIdOrderByCriadaEmDesc(campanhaId).stream()
                .map(DoacaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<DoacaoResponse> historicoPorOng(Long ongId) {
        return doacaoRepository.findByCampanhaOngIdOrderByCriadaEmDesc(ongId).stream()
                .map(DoacaoResponse::from)
                .collect(Collectors.toList());
    }

    public ImpactoDoadorResponse impactoDoador(Long doadorId, java.time.LocalDate inicio, java.time.LocalDate fim) {
        List<Doacao> doacoes = doacaoRepository.findByDoadorIdOrderByCriadaEmDesc(doadorId).stream()
                .filter(d -> noPeriodo(d.getCriadaEm(), inicio, fim))
                .filter(d -> StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome()))
                .collect(Collectors.toList());
        BigDecimal total = doacoes.stream().map(Doacao::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
        long campanhasApoiadas = doacoes.stream().map(d -> d.getCampanha().getId()).distinct().count();
        long voluntariadosConcluidos = inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(doadorId).stream()
                .filter(i -> noPeriodo(i.getCriadaEm(), inicio, fim))
                .filter(i -> StatusInscricao.CONCLUIDA.equals(i.getStatus().getNome()))
                .count();
        return new ImpactoDoadorResponse(total, campanhasApoiadas, voluntariadosConcluidos);
    }

    private boolean noPeriodo(java.time.LocalDateTime data, java.time.LocalDate inicio, java.time.LocalDate fim) {
        if (data == null) return true;
        java.time.LocalDate dia = data.toLocalDate();
        return (inicio == null || !dia.isBefore(inicio)) && (fim == null || !dia.isAfter(fim));
    }
}
