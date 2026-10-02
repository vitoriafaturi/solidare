package com.solidare.backend.service;

import com.solidare.backend.dto.*;
import com.solidare.backend.exception.AcessoNegadoException;
import com.solidare.backend.exception.BusinessException;
import com.solidare.backend.exception.ResourceNotFoundException;
import com.solidare.backend.model.*;
import com.solidare.backend.repository.CategoriaVagaRepository;
import com.solidare.backend.repository.DoadorRepository;
import com.solidare.backend.repository.EstadoRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.StatusInscricaoRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class VoluntariadoService {

    private static final long PERIODO_MAXIMO_DIAS = 7;

    private final VagaVoluntariadoRepository vagaRepository;
    private final InscricaoRepository inscricaoRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;
    private final CategoriaVagaRepository categoriaVagaRepository;
    private final EstadoRepository estadoRepository;
    private final StatusInscricaoRepository statusInscricaoRepository;
    private final AvaliacaoInscricaoService avaliacaoInscricaoService;

    public VoluntariadoService(VagaVoluntariadoRepository vagaRepository, InscricaoRepository inscricaoRepository,
                                OngRepository ongRepository, DoadorRepository doadorRepository,
                                CategoriaVagaRepository categoriaVagaRepository,
                                EstadoRepository estadoRepository,
                                StatusInscricaoRepository statusInscricaoRepository,
                                AvaliacaoInscricaoService avaliacaoInscricaoService) {
        this.vagaRepository = vagaRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.categoriaVagaRepository = categoriaVagaRepository;
        this.estadoRepository = estadoRepository;
        this.statusInscricaoRepository = statusInscricaoRepository;
        this.avaliacaoInscricaoService = avaliacaoInscricaoService;
    }

    public List<VagaResponse> listarVagas(String categoria) {
        List<VagaVoluntariado> vagas = (categoria == null || categoria.isBlank() || "todas".equalsIgnoreCase(categoria))
                ? vagaRepository.findAll()
                : vagaRepository.findByCategoria_NomeIgnoreCase(categoria);
        return vagas.stream().map(this::montarResposta).collect(Collectors.toList());
    }

    public List<VagaResponse> listarVagasPorOng(Long ongId) {
        return vagaRepository.findByOngId(ongId).stream().map(this::montarResposta).collect(Collectors.toList());
    }

    public VagaResponse buscarVaga(String codigo) {
        VagaVoluntariado vaga = vagaRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga não encontrada"));
        return montarResposta(vaga);
    }

    private VagaResponse montarResposta(VagaVoluntariado vaga) {
        List<Inscricao> inscricoes = inscricaoRepository.findByVagaId(vaga.getId()).stream()
                .filter(i -> !StatusInscricao.CANCELADA.equals(i.getStatus().getNome()))
                .collect(Collectors.toList());
        List<String> avataresIniciais = inscricoes.stream()
                .map(i -> iniciais(i.getVoluntario().getUsuario().getNome()))
                .limit(3)
                .collect(Collectors.toList());
        List<String> avataresFotos = inscricoes.stream()
                .map(i -> i.getVoluntario().getUsuario().getFotoUrl())
                .limit(3)
                .collect(Collectors.toList());
        return VagaResponse.from(vaga, inscricoes.size(), avataresIniciais, avataresFotos);
    }

    private String iniciais(String nome) {
        if (nome == null || nome.isBlank()) {
            return "?";
        }
        return nome.trim().substring(0, 1).toUpperCase();
    }

    @Transactional
    public VagaResponse criarVaga(Usuario usuario, VagaCreateRequest request) {
        Ong ong = ongRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Apenas instituições podem publicar vagas de voluntariado"));
        if (!request.periodoInicio().isAfter(LocalDateTime.now())) {
            throw new BusinessException("O início do período deve ser uma data futura");
        }
        if (!request.periodoFim().isAfter(request.periodoInicio())) {
            throw new BusinessException("O fim do período deve ser posterior ao início");
        }
        if (Duration.between(request.periodoInicio(), request.periodoFim()).toDays() > PERIODO_MAXIMO_DIAS) {
            throw new BusinessException("O período da vaga deve ser de no máximo " + PERIODO_MAXIMO_DIAS + " dias");
        }
        if (request.inscricoesAte() != null) {
            if (request.inscricoesAte().isBefore(LocalDate.now())) {
                throw new BusinessException("A data limite de inscrições não pode estar no passado");
            }
            if (request.inscricoesAte().isAfter(request.periodoFim().toLocalDate())) {
                throw new BusinessException("A data limite de inscrições não pode ser posterior ao fim do voluntariado");
            }
        }

        CategoriaVaga categoria = categoriaVagaRepository.findByNomeIgnoreCase(request.categoria())
                .orElseThrow(() -> new BusinessException("Categoria inválida: " + request.categoria()));
        Estado estado = resolverEstado(request.estado());

        VagaVoluntariado vaga = VagaVoluntariado.builder()
                .titulo(request.titulo())
                .categoria(categoria)
                .periodoInicio(request.periodoInicio())
                .periodoFim(request.periodoFim())
                .cep(request.cep())
                .rua(request.rua())
                .numero(request.numero())
                .complemento(request.complemento())
                .bairro(request.bairro())
                .cidade(request.cidade())
                .estado(estado)
                .descricao(request.descricao())
                .requisitos(request.requisitos())
                .inscricoesAte(request.inscricoesAte())
                .totalVagas(request.totalVagas() != null ? request.totalVagas() : 10)
                .ong(ong)
                .build();
        if (request.imagens() != null) {
            for (String url : request.imagens()) {
                if (url != null && !url.isBlank()) {
                    vaga.getImagens().add(ImagemVaga.builder().vaga(vaga).url(url).build());
                }
            }
        }
        return montarResposta(vagaRepository.save(vaga));
    }

    @Transactional
    public InscricaoResponse inscrever(Usuario usuario, Long vagaId, LocalDateTime horarioInicio, LocalDateTime horarioFim, String observacoes) {
        Doador voluntario = doadorRepository.findById(usuario.getId())
                .orElseThrow(() -> new BusinessException("Perfis de instituição não podem se inscrever em vagas de voluntariado"));

        if (!horarioFim.isAfter(horarioInicio)) {
            throw new BusinessException("O horário final deve ser posterior ao horário inicial");
        }
        if (!horarioInicio.isAfter(LocalDateTime.now())) {
            throw new BusinessException("Escolha um horário futuro para participar");
        }

        VagaVoluntariado vaga = vagaRepository.findById(vagaId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga não encontrada: " + vagaId));

        if (vaga.getInscricoesAte() != null && LocalDate.now().isAfter(vaga.getInscricoesAte())) {
            throw new BusinessException("As inscrições para esta vaga já foram encerradas");
        }
        if (vaga.getPeriodoInicio() != null && vaga.getPeriodoFim() != null
                && (horarioInicio.isBefore(vaga.getPeriodoInicio()) || horarioFim.isAfter(vaga.getPeriodoFim()))) {
            throw new BusinessException("O horário escolhido está fora do período disponível para esta vaga");
        }

        inscricaoRepository.findByVoluntarioIdAndVagaId(voluntario.getId(), vagaId).ifPresent(i -> {
            throw new BusinessException("Você já está inscrito nesta vaga");
        });
        if (inscricaoRepository.countByVagaIdAndStatus_NomeNot(vagaId, StatusInscricao.CANCELADA) >= vaga.getTotalVagas()) {
            throw new BusinessException("Todas as vagas já foram preenchidas");
        }

        StatusInscricao pendente = statusInscricaoRepository.findByNome(StatusInscricao.PENDENTE)
                .orElseThrow(() -> new IllegalStateException("Status PENDENTE não cadastrado"));

        Inscricao inscricao = Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(pendente)
                .horarioInicio(horarioInicio)
                .horarioFim(horarioFim)
                .observacoes(observacoes)
                .build();
        return avaliacaoInscricaoService.montar(inscricaoRepository.save(inscricao));
    }

    public List<InscricaoResponse> minhasInscricoes(Long voluntarioId) {
        return avaliacaoInscricaoService.montar(inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(voluntarioId));
    }

    public List<InscricaoResponse> inscricoesPorOng(Long ongId) {
        return avaliacaoInscricaoService.montar(inscricaoRepository.findByVagaOngId(ongId));
    }

    // Inscricoes trazem e-mail e celular dos voluntarios: somente a instituicao dona da vaga pode ve-las.
    public List<InscricaoResponse> inscricoesPorVaga(Usuario usuario, Long vagaId) {
        VagaVoluntariado vaga = vagaRepository.findById(vagaId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga não encontrada"));
        if (!vaga.getOng().getId().equals(usuario.getId())) {
            throw new AcessoNegadoException("Esta vaga não pertence à sua instituição");
        }
        return avaliacaoInscricaoService.montar(inscricaoRepository.findByVagaId(vagaId));
    }

    @Transactional
    public InscricaoResponse analisar(Usuario usuario, Long inscricaoId, boolean aprovar, String motivo) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada: " + inscricaoId));
        if (!inscricao.getVaga().getOng().getId().equals(usuario.getId())) {
            throw new AcessoNegadoException("Esta vaga não pertence à sua instituição");
        }
        if (!StatusInscricao.PENDENTE.equals(inscricao.getStatus().getNome())) {
            throw new BusinessException("Esta inscrição já foi analisada");
        }

        if (aprovar) {
            StatusInscricao confirmada = statusInscricaoRepository.findByNome(StatusInscricao.CONFIRMADA)
                    .orElseThrow(() -> new IllegalStateException("Status CONFIRMADA não cadastrado"));
            inscricao.setStatus(confirmada);
        } else {
            if (motivo == null || motivo.isBlank()) {
                throw new BusinessException("Informe o motivo da recusa");
            }
            StatusInscricao cancelada = statusInscricaoRepository.findByNome(StatusInscricao.CANCELADA)
                    .orElseThrow(() -> new IllegalStateException("Status CANCELADA não cadastrado"));
            inscricao.setStatus(cancelada);
            inscricao.setMotivoRecusa(motivo);
        }
        return avaliacaoInscricaoService.montar(inscricaoRepository.save(inscricao));
    }

    @Transactional
    public InscricaoResponse atualizarStatus(Usuario usuario, Long inscricaoId, String novoStatusNome) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscrição não encontrada: " + inscricaoId));
        if (!inscricao.getVaga().getOng().getId().equals(usuario.getId())) {
            throw new AcessoNegadoException("Esta vaga não pertence à sua instituição");
        }
        // A unica transicao manual permitida e CONFIRMADA -> CONCLUIDA, depois do horario do voluntario.
        if (!StatusInscricao.CONCLUIDA.equals(novoStatusNome)) {
            throw new BusinessException("Status inválido: " + novoStatusNome);
        }
        if (!StatusInscricao.CONFIRMADA.equals(inscricao.getStatus().getNome())) {
            throw new BusinessException("Somente inscrições aprovadas podem ser concluídas");
        }
        if (inscricao.getHorarioFim() != null && inscricao.getHorarioFim().isAfter(LocalDateTime.now())) {
            throw new BusinessException("A inscrição só pode ser concluída após o horário final do voluntário");
        }
        StatusInscricao novoStatus = statusInscricaoRepository.findByNome(novoStatusNome)
                .orElseThrow(() -> new BusinessException("Status inválido: " + novoStatusNome));
        inscricao.setStatus(novoStatus);
        return avaliacaoInscricaoService.montar(inscricaoRepository.save(inscricao));
    }

    private Estado resolverEstado(String sigla) {
        if (sigla == null || sigla.isBlank()) {
            return null;
        }
        return estadoRepository.findBySigla(sigla)
                .orElseThrow(() -> new BusinessException("Estado inválido: " + sigla));
    }
}
