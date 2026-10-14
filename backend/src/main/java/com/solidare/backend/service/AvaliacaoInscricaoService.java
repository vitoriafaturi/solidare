package com.solidare.backend.service;

import com.solidare.backend.dto.AvaliacaoInstituicaoRequest;
import com.solidare.backend.dto.AvaliacaoInstituicaoResponse;
import com.solidare.backend.dto.AvaliacaoVoluntarioResponse;
import com.solidare.backend.dto.AvaliacoesInstituicaoResponse;
import com.solidare.backend.dto.AvaliacoesVoluntarioResponse;
import com.solidare.backend.dto.InscricaoResponse;
import com.solidare.backend.dto.ResumoAvaliacoes;
import com.solidare.backend.exception.AcessoNegadoException;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.AvaliacaoInscricao;
import com.solidare.backend.model.Inscricao;
import com.solidare.backend.model.StatusInscricao;
import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.AvaliacaoInscricaoRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Avaliacoes trocadas ao fim de um voluntariado: o voluntario avalia a instituicao
 * (e a nota entra na media da instituicao) e a instituicao avalia o voluntario
 * (e a nota forma a reputacao publica do voluntario).
 */
@Service
public class AvaliacaoInscricaoService {

    private final AvaliacaoInscricaoRepository avaliacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final VagaVoluntariadoRepository vagaRepository;
    private final DoadorRepository doadorRepository;
    private final NotificacaoService notificacaoService;

    public AvaliacaoInscricaoService(AvaliacaoInscricaoRepository avaliacaoRepository,
                                     InscricaoRepository inscricaoRepository,
                                     VagaVoluntariadoRepository vagaRepository,
                                     DoadorRepository doadorRepository,
                                     NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
        this.avaliacaoRepository = avaliacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.vagaRepository = vagaRepository;
        this.doadorRepository = doadorRepository;
    }

    // A avaliacao so abre depois que a instituicao marca a inscricao como concluida.
    public static boolean avaliacaoLiberada(Inscricao inscricao) {
        return StatusInscricao.CONCLUIDA.equals(inscricao.getStatus().getNome());
    }

    @Transactional(readOnly = true)
    public InscricaoResponse montar(Inscricao inscricao) {
        return montar(List.of(inscricao)).get(0);
    }

    @Transactional(readOnly = true)
    public List<InscricaoResponse> montar(List<Inscricao> inscricoes) {
        if (inscricoes.isEmpty()) {
            return List.of();
        }
        Set<Long> ids = inscricoes.stream().map(Inscricao::getId).collect(Collectors.toSet());
        Map<Long, AvaliacaoInscricao> doVoluntario = new HashMap<>();
        Map<Long, AvaliacaoInscricao> daInstituicao = new HashMap<>();
        for (AvaliacaoInscricao a : avaliacaoRepository.findByInscricaoIdIn(ids)) {
            Map<Long, AvaliacaoInscricao> destino = TipoUsuario.DOADOR.equals(a.getAutorTipo()) ? doVoluntario : daInstituicao;
            destino.put(a.getInscricao().getId(), a);
        }
        Map<Long, ResumoAvaliacoes> reputacoes = reputacaoVoluntarios(
                inscricoes.stream().map(i -> i.getVoluntario().getId()).collect(Collectors.toSet()));

        Map<Long, Long> naoCompareceu = new HashMap<>();
        Set<Long> voluntarioIds = inscricoes.stream().map(i -> i.getVoluntario().getId()).collect(Collectors.toSet());
        if (!voluntarioIds.isEmpty()) {
            for (Object[] linha : inscricaoRepository.contarPorVoluntarioEStatus(voluntarioIds, StatusInscricao.NAO_COMPARECEU)) {
                naoCompareceu.put((Long) linha[0], (Long) linha[1]);
            }
        }

        return inscricoes.stream()
                .map(i -> InscricaoResponse.from(i, avaliacaoLiberada(i),
                        doVoluntario.get(i.getId()), daInstituicao.get(i.getId()),
                        reputacoes.getOrDefault(i.getVoluntario().getId(), ResumoAvaliacoes.VAZIO),
                        naoCompareceu.getOrDefault(i.getVoluntario().getId(), 0L)))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<Long, ResumoAvaliacoes> reputacaoVoluntarios(Collection<Long> voluntarioIds) {
        if (voluntarioIds.isEmpty()) {
            return Map.of();
        }
        return agrupar(avaliacaoRepository.somarNotasPorVoluntario(TipoUsuario.ONG, voluntarioIds));
    }

    @Transactional(readOnly = true)
    public Map<Long, ResumoAvaliacoes> somaPorOng() {
        return agrupar(avaliacaoRepository.somarNotasPorOng(TipoUsuario.DOADOR));
    }

    @Transactional(readOnly = true)
    public List<AvaliacaoInstituicaoResponse> avaliacoesDaOng(Long ongId) {
        return avaliacaoRepository.findByInscricaoVagaOngIdAndAutorTipoOrderByCriadaEmDesc(ongId, TipoUsuario.DOADOR).stream()
                .map(AvaliacaoInstituicaoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AvaliacoesInstituicaoResponse listarPorVaga(Long vagaId) {
        if (!vagaRepository.existsById(vagaId)) {
            throw new ResourceNotFoundException("Vaga não encontrada: " + vagaId);
        }
        List<AvaliacaoInstituicaoResponse> avaliacoes =
                avaliacaoRepository.findByInscricaoVagaIdAndAutorTipoOrderByCriadaEmDesc(vagaId, TipoUsuario.DOADOR).stream()
                        .map(AvaliacaoInstituicaoResponse::from)
                        .collect(Collectors.toList());
        Double media = avaliacoes.isEmpty()
                ? null
                : avaliacoes.stream().mapToInt(AvaliacaoInstituicaoResponse::nota).average().orElse(0);
        return new AvaliacoesInstituicaoResponse(media, avaliacoes.size(), avaliacoes);
    }

    @Transactional(readOnly = true)
    public AvaliacoesVoluntarioResponse listarPorVoluntario(Long voluntarioId) {
        if (!doadorRepository.existsById(voluntarioId)) {
            throw new ResourceNotFoundException("Voluntário não encontrado: " + voluntarioId);
        }
        List<AvaliacaoVoluntarioResponse> avaliacoes =
                avaliacaoRepository.findByInscricaoVoluntarioIdAndAutorTipoOrderByCriadaEmDesc(voluntarioId, TipoUsuario.ONG).stream()
                        .map(AvaliacaoVoluntarioResponse::from)
                        .collect(Collectors.toList());
        Double media = avaliacoes.isEmpty()
                ? null
                : avaliacoes.stream().mapToInt(AvaliacaoVoluntarioResponse::nota).average().orElse(0);
        return new AvaliacoesVoluntarioResponse(media, avaliacoes.size(), avaliacoes);
    }

    // Cada parte tem uma unica avaliacao por inscricao: enviar de novo substitui a anterior.
    @Transactional
    public InscricaoResponse salvar(Usuario usuario, Long inscricaoId, AvaliacaoInstituicaoRequest request) {
        Inscricao inscricao = buscarInscricao(inscricaoId);
        String autorTipo = validarAutor(usuario, inscricao);
        if (!avaliacaoLiberada(inscricao)) {
            throw new BusinessException("A avaliação fica disponível após a instituição concluir sua participação");
        }

        boolean primeiraAvaliacao = avaliacaoRepository.findByInscricaoIdAndAutorTipo(inscricaoId, autorTipo).isEmpty();
        AvaliacaoInscricao avaliacao = avaliacaoRepository.findByInscricaoIdAndAutorTipo(inscricaoId, autorTipo)
                .orElseGet(() -> AvaliacaoInscricao.builder().inscricao(inscricao).autorTipo(autorTipo).build());
        String comentario = request.comentario() == null ? null : request.comentario().trim();
        avaliacao.setNota(request.nota());
        avaliacao.setComentario(comentario == null || comentario.isEmpty() ? null : comentario);
        // Somente a avaliacao do voluntario sobre a instituicao aceita foto.
        boolean aceitaFoto = TipoUsuario.DOADOR.equals(autorTipo) && request.fotoUrl() != null && !request.fotoUrl().isBlank();
        avaliacao.setFotoUrl(aceitaFoto ? request.fotoUrl() : null);
        avaliacao.setCriadaEm(LocalDateTime.now());
        avaliacaoRepository.save(avaliacao);
        if (primeiraAvaliacao && TipoUsuario.DOADOR.equals(autorTipo)) {
            notificacaoService.avaliacaoRecebida(inscricao);
        }
        return montar(inscricao);
    }

    @Transactional
    public InscricaoResponse excluir(Usuario usuario, Long inscricaoId) {
        Inscricao inscricao = buscarInscricao(inscricaoId);
        String autorTipo = validarAutor(usuario, inscricao);
        AvaliacaoInscricao avaliacao = avaliacaoRepository.findByInscricaoIdAndAutorTipo(inscricaoId, autorTipo)
                .orElseThrow(() -> new ResourceNotFoundException("Avaliação não encontrada"));
        avaliacaoRepository.delete(avaliacao);
        avaliacaoRepository.flush();
        return montar(inscricao);
    }

    private Inscricao buscarInscricao(Long inscricaoId) {
        return inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada: " + inscricaoId));
    }

    private String validarAutor(Usuario usuario, Inscricao inscricao) {
        String tipo = usuario.getTipo().getNome();
        if (TipoUsuario.DOADOR.equals(tipo) && inscricao.getVoluntario().getId().equals(usuario.getId())) {
            return TipoUsuario.DOADOR;
        }
        if (TipoUsuario.ONG.equals(tipo) && inscricao.getVaga().getOng().getId().equals(usuario.getId())) {
            return TipoUsuario.ONG;
        }
        throw new AcessoNegadoException("Esta inscrição não pertence a você");
    }

    private Map<Long, ResumoAvaliacoes> agrupar(List<Object[]> linhas) {
        Map<Long, ResumoAvaliacoes> resultado = new HashMap<>();
        for (Object[] linha : linhas) {
            long soma = ((Number) linha[1]).longValue();
            long total = ((Number) linha[2]).longValue();
            resultado.put((Long) linha[0], ResumoAvaliacoes.deSoma(soma, total));
        }
        return resultado;
    }
}
