package com.solidare.backend.service;

import com.solidare.backend.dto.NotificacaoPaginaResponse;
import com.solidare.backend.dto.NotificacaoResponse;
import com.solidare.backend.model.Inscricao;
import com.solidare.backend.model.Notificacao;
import com.solidare.backend.model.StatusInscricao;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.model.VagaVoluntariado;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.NotificacaoRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class NotificacaoService {

    public static final String INSCRICAO_NOVA = "INSCRICAO_NOVA";
    public static final String INSCRICAO_STATUS = "INSCRICAO_STATUS";
    public static final String VOLUNTARIADO_FIM_AVALIAR = "VOLUNTARIADO_FIM_AVALIAR";
    public static final String INSCRICAO_FIM_ATUALIZAR = "INSCRICAO_FIM_ATUALIZAR";
    public static final String AVALIACAO_RECEBIDA = "AVALIACAO_RECEBIDA";
    public static final String VAGA_ENCERRADA = "VAGA_ENCERRADA";

    // Evita inundar o painel com eventos antigos na primeira execucao das rotinas por prazo.
    private static final int JANELA_DIAS = 7;

    private final NotificacaoRepository repository;
    private final InscricaoRepository inscricaoRepository;
    private final VagaVoluntariadoRepository vagaRepository;

    public NotificacaoService(NotificacaoRepository repository, InscricaoRepository inscricaoRepository,
                              VagaVoluntariadoRepository vagaRepository) {
        this.repository = repository;
        this.inscricaoRepository = inscricaoRepository;
        this.vagaRepository = vagaRepository;
    }

    @Transactional(readOnly = true)
    public NotificacaoPaginaResponse listar(Long usuarioId, String categoria, int pagina, int tamanho) {
        Page<Notificacao> page = repository.findByUsuarioIdAndCategoriaOrderByCriadaEmDescIdDesc(
                usuarioId, categoria, PageRequest.of(Math.max(pagina, 0), Math.min(Math.max(tamanho, 1), 50)));
        return new NotificacaoPaginaResponse(
                page.getContent().stream().map(NotificacaoService::toResponse).toList(),
                page.getNumber(), page.getTotalPages(), page.getTotalElements(),
                repository.countByUsuarioIdAndCategoriaAndLidaFalse(usuarioId, Notificacao.CAT_VOLUNTARIADO));
    }

    @Transactional(readOnly = true)
    public long naoLidasVoluntariado(Long usuarioId) {
        return repository.countByUsuarioIdAndCategoriaAndLidaFalse(usuarioId, Notificacao.CAT_VOLUNTARIADO);
    }

    @Transactional
    public void marcarTodasComoLidas(Long usuarioId, String categoria) {
        repository.marcarTodasComoLidas(usuarioId, categoria);
    }

    @Transactional
    public void limpar(Long usuarioId, String categoria) {
        repository.limpar(usuarioId, categoria);
    }

    // ---- Eventos de voluntariado ----

    public void inscricaoNova(Inscricao i) {
        criar(i.getVaga().getOng().getUsuario(), INSCRICAO_NOVA, i.getId(), i.getVaga(),
                i.getVoluntario().getUsuario().getNome() + " se inscreveu na vaga \"" + i.getVaga().getTitulo() + "\".", false);
    }

    public void statusAlterado(Inscricao i) {
        String nome = i.getStatus().getNome();
        String texto = switch (nome) {
            case StatusInscricao.CONFIRMADA -> "Sua inscrição na vaga \"%s\" foi aprovada.";
            case StatusInscricao.CANCELADA -> "Sua inscrição na vaga \"%s\" foi recusada.";
            case StatusInscricao.CONCLUIDA -> "Sua participação na vaga \"%s\" foi concluída. Avalie a instituição!";
            case StatusInscricao.NAO_COMPARECEU -> "Sua inscrição na vaga \"%s\" foi marcada como não comparecimento.";
            default -> "O status da sua inscrição na vaga \"%s\" foi atualizado.";
        };
        criar(i.getVoluntario().getUsuario(), INSCRICAO_STATUS + "_" + nome, i.getId(), i.getVaga(),
                texto.formatted(i.getVaga().getTitulo()), false);
    }

    public void avaliacaoRecebida(Inscricao i) {
        criar(i.getVaga().getOng().getUsuario(), AVALIACAO_RECEBIDA, i.getId(), i.getVaga(),
                i.getVoluntario().getUsuario().getNome() + " avaliou a vaga \"" + i.getVaga().getTitulo() + "\".", false);
    }

    // Rotina por prazo: roda ao iniciar e a cada 15 minutos; cada evento so e notificado uma vez.
    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 */15 * * * *")
    @Transactional
    public void verificarPrazos() {
        LocalDateTime agora = LocalDateTime.now();
        LocalDateTime limite = agora.minusDays(JANELA_DIAS);

        for (Inscricao i : inscricaoRepository.findByStatus_NomeAndHorarioFimBetween(
                StatusInscricao.CONFIRMADA, limite, agora)) {
            criar(i.getVoluntario().getUsuario(), VOLUNTARIADO_FIM_AVALIAR, i.getId(), i.getVaga(),
                    "O voluntariado na vaga \"" + i.getVaga().getTitulo() + "\" terminou. Assim que a instituição concluir sua participação, você poderá avaliá-la.", true);
            criar(i.getVaga().getOng().getUsuario(), INSCRICAO_FIM_ATUALIZAR, i.getId(), i.getVaga(),
                    "O período de " + i.getVoluntario().getUsuario().getNome() + " na vaga \"" + i.getVaga().getTitulo()
                            + "\" terminou. Atualize para concluída ou não compareceu.", true);
        }

        for (VagaVoluntariado v : vagaRepository.findByPeriodoFimBetween(limite, agora)) {
            criar(v.getOng().getUsuario(), VAGA_ENCERRADA, v.getId(), v,
                    "A vaga \"" + v.getTitulo() + "\" foi encerrada por prazo.", true);
        }
    }

    private void criar(Usuario destino, String tipo, Long referenciaId, VagaVoluntariado vaga,
                       String mensagem, boolean unica) {
        if (unica && repository.existsByUsuarioIdAndTipoAndReferenciaId(destino.getId(), tipo, referenciaId)) {
            return;
        }
        repository.save(Notificacao.builder()
                .usuario(destino)
                .categoria(Notificacao.CAT_VOLUNTARIADO)
                .tipo(tipo)
                .referenciaId(referenciaId)
                .mensagem(mensagem.length() > 500 ? mensagem.substring(0, 500) : mensagem)
                .vagaCodigo(vaga.getCodigo())
                .build());
    }

    private static NotificacaoResponse toResponse(Notificacao n) {
        return new NotificacaoResponse(n.getId(), n.getCategoria(), n.getTipo(), n.getMensagem(),
                n.getVagaCodigo(), n.isLida(), n.getCriadaEm());
    }
}
