package com.solidare.backend.service;

import com.solidare.backend.dto.*;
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

    public VoluntariadoService(VagaVoluntariadoRepository vagaRepository, InscricaoRepository inscricaoRepository,
                                OngRepository ongRepository, DoadorRepository doadorRepository,
                                CategoriaVagaRepository categoriaVagaRepository,
                                EstadoRepository estadoRepository,
                                StatusInscricaoRepository statusInscricaoRepository) {
        this.vagaRepository = vagaRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.categoriaVagaRepository = categoriaVagaRepository;
        this.estadoRepository = estadoRepository;
        this.statusInscricaoRepository = statusInscricaoRepository;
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

    public VagaResponse buscarVaga(Long id) {
        VagaVoluntariado vaga = vagaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga nao encontrada: " + id));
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
                .orElseThrow(() -> new BusinessException("Apenas instituicoes podem publicar vagas de voluntariado"));
        if (!request.periodoFim().isAfter(request.periodoInicio())) {
            throw new BusinessException("O fim do periodo deve ser posterior ao inicio");
        }
        if (Duration.between(request.periodoInicio(), request.periodoFim()).toDays() > PERIODO_MAXIMO_DIAS) {
            throw new BusinessException("O periodo da vaga deve ser de no maximo " + PERIODO_MAXIMO_DIAS + " dias");
        }
        if (request.inscricoesAte() != null) {
            LocalDate inicioData = request.periodoInicio().toLocalDate();
            LocalDate fimData = request.periodoFim().toLocalDate();
            if (inicioData.isAfter(request.inscricoesAte()) || fimData.isAfter(request.inscricoesAte())) {
                throw new BusinessException("O periodo da vaga nao pode ser posterior a data limite de inscricoes");
            }
        }

        CategoriaVaga categoria = categoriaVagaRepository.findByNomeIgnoreCase(request.categoria())
                .orElseThrow(() -> new BusinessException("Categoria invalida: " + request.categoria()));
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
                .orElseThrow(() -> new BusinessException("Perfis de instituicao nao podem se inscrever em vagas de voluntariado"));

        if (!horarioFim.isAfter(horarioInicio)) {
            throw new BusinessException("O horario final deve ser posterior ao horario inicial");
        }

        VagaVoluntariado vaga = vagaRepository.findById(vagaId)
                .orElseThrow(() -> new ResourceNotFoundException("Vaga nao encontrada: " + vagaId));

        if (vaga.getPeriodoInicio() != null && vaga.getPeriodoFim() != null
                && (horarioInicio.isBefore(vaga.getPeriodoInicio()) || horarioFim.isAfter(vaga.getPeriodoFim()))) {
            throw new BusinessException("O horario escolhido esta fora do periodo disponivel para esta vaga");
        }

        inscricaoRepository.findByVoluntarioIdAndVagaId(voluntario.getId(), vagaId).ifPresent(i -> {
            throw new BusinessException("Voce ja esta inscrito nesta vaga");
        });

        StatusInscricao pendente = statusInscricaoRepository.findByNome(StatusInscricao.PENDENTE)
                .orElseThrow(() -> new IllegalStateException("Status PENDENTE nao cadastrado"));

        Inscricao inscricao = Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(pendente)
                .horarioInicio(horarioInicio)
                .horarioFim(horarioFim)
                .observacoes(observacoes)
                .build();
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    public List<InscricaoResponse> minhasInscricoes(Long voluntarioId) {
        return inscricaoRepository.findByVoluntarioIdOrderByCriadaEmDesc(voluntarioId).stream()
                .map(InscricaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<InscricaoResponse> inscricoesPorOng(Long ongId) {
        return inscricaoRepository.findByVagaOngId(ongId).stream()
                .map(InscricaoResponse::from)
                .collect(Collectors.toList());
    }

    public List<InscricaoResponse> inscricoesPorVaga(Long vagaId) {
        return inscricaoRepository.findByVagaId(vagaId).stream()
                .map(InscricaoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public InscricaoResponse analisar(Usuario usuario, Long inscricaoId, boolean aprovar, String motivo) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscricao nao encontrada: " + inscricaoId));
        if (!inscricao.getVaga().getOng().getId().equals(usuario.getId())) {
            throw new BusinessException("Esta vaga nao pertence a sua instituicao");
        }
        if (!StatusInscricao.PENDENTE.equals(inscricao.getStatus().getNome())) {
            throw new BusinessException("Esta inscricao ja foi analisada");
        }

        if (aprovar) {
            StatusInscricao confirmada = statusInscricaoRepository.findByNome(StatusInscricao.CONFIRMADA)
                    .orElseThrow(() -> new IllegalStateException("Status CONFIRMADA nao cadastrado"));
            inscricao.setStatus(confirmada);
        } else {
            if (motivo == null || motivo.isBlank()) {
                throw new BusinessException("Informe o motivo da recusa");
            }
            StatusInscricao cancelada = statusInscricaoRepository.findByNome(StatusInscricao.CANCELADA)
                    .orElseThrow(() -> new IllegalStateException("Status CANCELADA nao cadastrado"));
            inscricao.setStatus(cancelada);
            inscricao.setMotivoRecusa(motivo);
        }
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    @Transactional
    public InscricaoResponse atualizarStatus(Usuario usuario, Long inscricaoId, String novoStatusNome) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscricao nao encontrada: " + inscricaoId));
        if (!inscricao.getVaga().getOng().getId().equals(usuario.getId())) {
            throw new BusinessException("Esta vaga nao pertence a sua instituicao");
        }
        StatusInscricao novoStatus = statusInscricaoRepository.findByNome(novoStatusNome)
                .orElseThrow(() -> new BusinessException("Status invalido: " + novoStatusNome));
        inscricao.setStatus(novoStatus);
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    @Transactional
    public InscricaoResponse avaliar(Usuario usuario, Long inscricaoId, Integer nota) {
        Inscricao inscricao = inscricaoRepository.findById(inscricaoId)
                .orElseThrow(() -> new ResourceNotFoundException("Inscricao nao encontrada: " + inscricaoId));
        if (!inscricao.getVoluntario().getId().equals(usuario.getId())) {
            throw new BusinessException("Esta inscricao nao pertence a voce");
        }
        if (!StatusInscricao.CONCLUIDA.equals(inscricao.getStatus().getNome())) {
            throw new BusinessException("Somente voluntariados concluidos podem ser avaliados");
        }
        inscricao.setAvaliacao(nota);
        return InscricaoResponse.from(inscricaoRepository.save(inscricao));
    }

    private Estado resolverEstado(String sigla) {
        if (sigla == null || sigla.isBlank()) {
            return null;
        }
        return estadoRepository.findBySigla(sigla)
                .orElseThrow(() -> new BusinessException("Estado invalido: " + sigla));
    }
}
