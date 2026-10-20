package com.solidare.backend.service;

import com.solidare.backend.dto.NotificacaoPaginaResponse;
import com.solidare.backend.dto.NotificacaoResponse;
import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.Doacao;
import com.solidare.backend.model.Inscricao;
import com.solidare.backend.model.StatusCampanha;
import com.solidare.backend.model.StatusDoacao;
import com.solidare.backend.model.Notificacao;
import com.solidare.backend.model.StatusInscricao;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.model.VagaVoluntariado;
import com.solidare.backend.repository.CampanhaRepository;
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

import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class NotificacaoService {

    public static final String INSCRICAO_NOVA = "INSCRICAO_NOVA";
    public static final String INSCRICAO_STATUS = "INSCRICAO_STATUS";
    public static final String VOLUNTARIADO_FIM_AVALIAR = "VOLUNTARIADO_FIM_AVALIAR";
    public static final String INSCRICAO_FIM_ATUALIZAR = "INSCRICAO_FIM_ATUALIZAR";
    public static final String AVALIACAO_RECEBIDA = "AVALIACAO_RECEBIDA";
    public static final String VAGA_ENCERRADA = "VAGA_ENCERRADA";
    public static final String DOACAO_NOVA = "DOACAO_NOVA";
    public static final String DOACAO_STATUS = "DOACAO_STATUS";
    public static final String META_PENDENTES = "META_PENDENTES";
    public static final String PRAZO_PENDENTES = "PRAZO_PENDENTES";
    public static final String CAMPANHA_ENCERRADA = "CAMPANHA_ENCERRADA";
    public static final String CAMPANHA_ATUALIZACAO = "CAMPANHA_ATUALIZACAO";
    public static final String CAMPANHA_PRESTACAO = "CAMPANHA_PRESTACAO";
    public static final String CAMPANHA_PENDENCIA = "CAMPANHA_PENDENCIA";

    // Evita inundar o painel com eventos antigos na primeira execucao das rotinas por prazo.
    private static final int JANELA_DIAS = 7;

    // Campanha encerrada sem atualizacao ou prestacao de contas: lembra a instituicao apos alguns dias e repete por semana.
    private static final int DIAS_ATE_PRIMEIRO_LEMBRETE = 3;
    private static final int DIAS_ENTRE_LEMBRETES = 7;

    private final NotificacaoRepository repository;
    private final InscricaoRepository inscricaoRepository;
    private final VagaVoluntariadoRepository vagaRepository;
    private final CampanhaRepository campanhaRepository;

    public NotificacaoService(NotificacaoRepository repository, InscricaoRepository inscricaoRepository,
                              VagaVoluntariadoRepository vagaRepository, CampanhaRepository campanhaRepository) {
        this.repository = repository;
        this.inscricaoRepository = inscricaoRepository;
        this.vagaRepository = vagaRepository;
        this.campanhaRepository = campanhaRepository;
    }

    @Transactional(readOnly = true)
    public NotificacaoPaginaResponse listar(Long usuarioId, String categoria, int pagina, int tamanho) {
        Page<Notificacao> page = repository.findByUsuarioIdAndCategoriaAndOcultaFalseOrderByCriadaEmDescIdDesc(
                usuarioId, categoria, PageRequest.of(Math.max(pagina, 0), Math.min(Math.max(tamanho, 1), 50)));
        return new NotificacaoPaginaResponse(
                page.getContent().stream().map(NotificacaoService::toResponse).toList(),
                page.getNumber(), page.getTotalPages(), page.getTotalElements(),
                repository.countByUsuarioIdAndCategoriaAndLidaFalseAndOcultaFalse(usuarioId, Notificacao.CAT_VOLUNTARIADO));
    }

    @Transactional(readOnly = true)
    public long naoLidas(Long usuarioId, String categoria) {
        return repository.countByUsuarioIdAndCategoriaAndLidaFalseAndOcultaFalse(usuarioId, categoria);
    }

    @Transactional
    public void marcarTodasComoLidas(Long usuarioId, String categoria) {
        repository.marcarTodasComoLidas(usuarioId, categoria);
    }

    @Transactional
    public void marcarComoLida(Long usuarioId, Long id) {
        repository.marcarComoLida(id, usuarioId);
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

    // ---- Eventos de campanhas ----

    public void doacaoNova(Doacao d) {
        Campanha c = d.getCampanha();
        criarCampanha(c.getOng().getUsuario(), DOACAO_NOVA, d.getId(), c,
                d.getDoador().getUsuario().getNome() + " enviou uma doação de " + moeda(d) + " para a campanha \""
                        + c.getTitulo() + "\". Analise para aprovar ou recusar.", false);
    }

    public void doacaoStatus(Doacao d) {
        Campanha c = d.getCampanha();
        boolean aprovada = StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome());
        criarCampanha(d.getDoador().getUsuario(), DOACAO_STATUS, d.getId(), c,
                "Sua doação de " + moeda(d) + " para a campanha \"" + c.getTitulo() + "\" foi "
                        + (aprovada ? "aprovada." : "recusada."), false);
    }

    public void metaComPendentes(Campanha c) {
        criarCampanha(c.getOng().getUsuario(), META_PENDENTES, c.getId(), c,
                "A campanha \"" + c.getTitulo() + "\" atingiu a meta e possui doações pendentes. "
                        + "Aprove ou recuse para encerrá-la.", true);
    }

    public void prazoComPendentes(Campanha c) {
        criarCampanha(c.getOng().getUsuario(), PRAZO_PENDENTES, c.getId(), c,
                "O prazo da campanha \"" + c.getTitulo() + "\" terminou e ela possui doações pendentes. "
                        + "Aprove ou recuse para encerrá-la.", true);
    }

    public void campanhaEncerrada(Campanha c) {
        criarCampanha(c.getOng().getUsuario(), CAMPANHA_ENCERRADA, c.getId(), c,
                "A campanha \"" + c.getTitulo() + "\" foi encerrada. Publique uma atualização e a prestação de contas.", true);
    }

    /**
     * Lembra a instituicao de publicar a atualizacao e/ou a prestacao de contas de campanhas encerradas.
     * Comeca apos alguns dias do encerramento e se repete semanalmente ate a pendencia ser resolvida.
     */
    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 0 9 * * *")
    @Transactional
    public void lembrarPrestacaoDeContas() {
        LocalDate limite = LocalDate.now().minusDays(DIAS_ATE_PRIMEIRO_LEMBRETE);
        LocalDateTime recente = LocalDateTime.now().minusDays(DIAS_ENTRE_LEMBRETES);
        for (Campanha c : campanhaRepository.findByStatus_Nome(StatusCampanha.ENCERRADA)) {
            if (c.getEncerradaEm() == null || c.getEncerradaEm().isAfter(limite)) {
                continue;
            }
            boolean semAtualizacao = c.getAtualizacoes().isEmpty();
            boolean semPrestacao = c.getDocumentos().isEmpty();
            if (!semAtualizacao && !semPrestacao) {
                continue;
            }
            Usuario ong = c.getOng().getUsuario();
            if (repository.existsByUsuarioIdAndTipoAndReferenciaIdAndCriadaEmAfter(ong.getId(), CAMPANHA_PENDENCIA, c.getId(), recente)) {
                continue;
            }
            String faltando = semAtualizacao && semPrestacao ? "uma atualização e a prestação de contas"
                    : semPrestacao ? "a prestação de contas" : "uma atualização";
            criarCampanha(ong, CAMPANHA_PENDENCIA, c.getId(), c,
                    "A campanha \"" + c.getTitulo() + "\" foi encerrada e ainda falta publicar " + faltando
                            + ". Mostre aos doadores como as doações foram usadas.", false);
        }
    }

    /** Avisa os doadores com doacao aprovada que a campanha publicou uma atualizacao ou prestacao de contas. */
    public void campanhaPublicacao(Campanha c, List<Usuario> doadores, boolean prestacao) {
        String texto = "A campanha \"" + c.getTitulo() + "\" publicou "
                + (prestacao ? "a prestação de contas." : "uma nova atualização.");
        for (Usuario doador : doadores) {
            criarCampanha(doador, prestacao ? CAMPANHA_PRESTACAO : CAMPANHA_ATUALIZACAO, null, c, texto, false);
        }
    }

    private static String moeda(Doacao d) {
        return NumberFormat.getCurrencyInstance(new Locale("pt", "BR")).format(d.getValor());
    }

    private void criarCampanha(Usuario destino, String tipo, Long referenciaId, Campanha campanha,
                               String mensagem, boolean unica) {
        salvar(destino, Notificacao.CAT_CAMPANHAS, tipo, referenciaId, null, campanha.getCodigo(), mensagem, unica);
    }

    private void criar(Usuario destino, String tipo, Long referenciaId, VagaVoluntariado vaga,
                       String mensagem, boolean unica) {
        salvar(destino, Notificacao.CAT_VOLUNTARIADO, tipo, referenciaId, vaga.getCodigo(), null, mensagem, unica);
    }

    private void salvar(Usuario destino, String categoria, String tipo, Long referenciaId, String vagaCodigo,
                        String campanhaCodigo, String mensagem, boolean unica) {
        if (unica && repository.existsByUsuarioIdAndTipoAndReferenciaId(destino.getId(), tipo, referenciaId)) {
            return;
        }
        repository.save(Notificacao.builder()
                .usuario(destino)
                .categoria(categoria)
                .tipo(tipo)
                .referenciaId(referenciaId)
                .mensagem(mensagem.length() > 500 ? mensagem.substring(0, 500) : mensagem)
                .vagaCodigo(vagaCodigo)
                .campanhaCodigo(campanhaCodigo)
                .build());
    }

    private static NotificacaoResponse toResponse(Notificacao n) {
        return new NotificacaoResponse(n.getId(), n.getCategoria(), n.getTipo(), n.getMensagem(),
                n.getVagaCodigo(), n.getCampanhaCodigo(), n.isLida(), n.getCriadaEm());
    }
}
