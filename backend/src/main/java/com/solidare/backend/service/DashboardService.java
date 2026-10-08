package com.solidare.backend.service;

import com.solidare.backend.dto.DashboardStatsResponse;
import com.solidare.backend.dto.DoacaoResponse;
import com.solidare.backend.dto.EstatisticasPublicasResponse;
import com.solidare.backend.model.Campanha;
import com.solidare.backend.model.Doacao;
import com.solidare.backend.model.StatusCampanha;
import com.solidare.backend.model.TipoUsuario;
import com.solidare.backend.model.Usuario;
import com.solidare.backend.repository.CampanhaRepository;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.model.Inscricao;
import com.solidare.backend.model.StatusDoacao;
import com.solidare.backend.model.VagaVoluntariado;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final Locale LOCALE_PT = Locale.forLanguageTag("pt-BR");

    private final DoacaoRepository doacaoRepository;
    private final CampanhaRepository campanhaRepository;
    private final UsuarioRepository usuarioRepository;
    private final VagaVoluntariadoRepository vagaVoluntariadoRepository;
    private final InscricaoRepository inscricaoRepository;

    public DashboardService(DoacaoRepository doacaoRepository, CampanhaRepository campanhaRepository,
                             UsuarioRepository usuarioRepository, VagaVoluntariadoRepository vagaVoluntariadoRepository,
                             InscricaoRepository inscricaoRepository) {
        this.inscricaoRepository = inscricaoRepository;
        this.doacaoRepository = doacaoRepository;
        this.campanhaRepository = campanhaRepository;
        this.usuarioRepository = usuarioRepository;
        this.vagaVoluntariadoRepository = vagaVoluntariadoRepository;
    }

    public EstatisticasPublicasResponse estatisticasPublicas() {
        long campanhasAtivas = campanhaRepository.countByStatus_Nome(StatusCampanha.ATIVA);
        BigDecimal totalArrecadado = campanhaRepository.somarValorArrecadado();
        long totalOngs = usuarioRepository.countByTipo_Nome(TipoUsuario.ONG);
        long totalVagasVoluntariado = vagaVoluntariadoRepository.count();
        return new EstatisticasPublicasResponse(campanhasAtivas, totalArrecadado, totalOngs, totalVagasVoluntariado);
    }

    public DashboardStatsResponse estatisticas(Usuario ong, LocalDate inicio, LocalDate fim) {
        List<Doacao> doacoes = doacaoRepository.findByCampanhaOngIdOrderByCriadaEmDesc(ong.getId()).stream()
                .filter(d -> noPeriodo(d.getCriadaEm(), inicio, fim))
                .toList();
        List<Campanha> campanhas = campanhaRepository.findByOngId(ong.getId());

        BigDecimal totalArrecadado = doacoes.stream().map(Doacao::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
        long doadoresAtivos = doacoes.stream().map(d -> d.getDoador().getId()).distinct().count();
        long campanhasAtivas = campanhas.stream().filter(c -> StatusCampanha.ATIVA.equals(c.getStatus().getNome())).count();
        long campanhasEncerradas = campanhas.stream().filter(c -> StatusCampanha.ENCERRADA.equals(c.getStatus().getNome())).count();

        Map<YearMonth, BigDecimal> valorPorMes = new LinkedHashMap<>();
        Map<YearMonth, Long> qtdPorMes = new LinkedHashMap<>();
        List<String> rotulos = new ArrayList<>();
        YearMonth atual = fim != null ? YearMonth.from(fim) : YearMonth.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth mes = atual.minusMonths(i);
            valorPorMes.put(mes, BigDecimal.ZERO);
            qtdPorMes.put(mes, 0L);
            rotulos.add(capitalize(mes.getMonth().getDisplayName(TextStyle.SHORT, LOCALE_PT)));
        }
        for (Doacao d : doacoes) {
            YearMonth mes = YearMonth.from(d.getCriadaEm());
            valorPorMes.computeIfPresent(mes, (k, v) -> v.add(d.getValor()));
            qtdPorMes.computeIfPresent(mes, (k, v) -> v + 1);
        }
        List<BigDecimal> serieValor = List.copyOf(valorPorMes.values());
        BigDecimal ultimo = serieValor.get(5);
        BigDecimal anterior = serieValor.get(4);
        Double variacao = anterior.signum() == 0 ? null
                : ultimo.subtract(anterior).multiply(BigDecimal.valueOf(100)).divide(anterior, 1, RoundingMode.HALF_UP).doubleValue();

        Map<String, Double> porCategoria = new LinkedHashMap<>();
        double totalDouble = totalArrecadado.doubleValue();
        Map<String, BigDecimal> somaCategoria = doacoes.stream().collect(Collectors.groupingBy(
                d -> d.getCampanha().getCategoria().getNome(),
                LinkedHashMap::new,
                Collectors.reducing(BigDecimal.ZERO, Doacao::getValor, BigDecimal::add)
        ));
        somaCategoria.forEach((categoria, soma) ->
                porCategoria.put(categoria, totalDouble == 0 ? 0.0 : (soma.doubleValue() / totalDouble) * 100.0));

        List<DoacaoResponse> recentes = doacoes.stream().limit(10).map(DoacaoResponse::from).collect(Collectors.toList());

        Map<Long, Long> porDoador = doacoes.stream().collect(Collectors.groupingBy(d -> d.getDoador().getId(), Collectors.counting()));
        long recorrentes = porDoador.values().stream().filter(n -> n > 1).count();

        Map<String, Long> porStatus = contar(doacoes, d -> d.getStatus().getNome());
        Map<String, Long> campanhasPorStatus = contar(campanhas, c -> c.getStatus().getNome());

        Map<Long, Long> doacoesPorCampanha = doacoes.stream()
                .filter(d -> StatusDoacao.CONFIRMADA.equals(d.getStatus().getNome()))
                .collect(Collectors.groupingBy(d -> d.getCampanha().getId(), Collectors.counting()));
        List<DashboardStatsResponse.CampanhaDesempenho> top = campanhas.stream()
                .sorted(Comparator.comparing(Campanha::getValorArrecadado).reversed())
                .limit(5)
                .map(c -> new DashboardStatsResponse.CampanhaDesempenho(
                        c.getCodigo(), c.getTitulo(), c.getValorArrecadado(), c.getMetaValor(),
                        c.getMetaValor() == null || c.getMetaValor().signum() == 0 ? 0.0
                                : c.getValorArrecadado().doubleValue() * 100.0 / c.getMetaValor().doubleValue(),
                        doacoesPorCampanha.getOrDefault(c.getId(), 0L)))
                .toList();

        List<VagaVoluntariado> vagas = vagaVoluntariadoRepository.findByOngId(ong.getId());
        List<Inscricao> inscricoes = inscricaoRepository.findByVagaOngId(ong.getId()).stream()
                .filter(i -> noPeriodo(i.getCriadaEm(), inicio, fim))
                .toList();
        LocalDateTime agoraVagas = LocalDateTime.now();
        long vagasEncerradas = vagas.stream().filter(v -> v.getPeriodoFim() != null && v.getPeriodoFim().isBefore(agoraVagas)).count();
        long vagasAtivas = vagas.size() - vagasEncerradas;
        Map<String, Long> inscricoesPorStatus = contar(inscricoes, i -> i.getStatus().getNome());
        List<DashboardStatsResponse.InscricaoRecente> inscricoesRecentes = inscricoes.stream()
                .sorted(Comparator.comparing(Inscricao::getCriadaEm).reversed())
                .limit(10)
                .map(i -> new DashboardStatsResponse.InscricaoRecente(
                        i.getId(), i.getVoluntario().getUsuario().getNome(), i.getVaga().getTitulo(),
                        i.getHorarioInicio(), i.getCriadaEm(), i.getStatus().getNome()))
                .toList();

        return new DashboardStatsResponse(
                totalArrecadado, doadoresAtivos, campanhasAtivas, campanhasEncerradas, vagasEncerradas, vagasAtivas,
                serieValor, rotulos, porCategoria, recentes,
                variacao, recorrentes, List.copyOf(qtdPorMes.values()),
                porStatus, campanhasPorStatus, top,
                vagas.size(), inscricoes.size(), inscricoesPorStatus, inscricoesRecentes
        );
    }

    private boolean noPeriodo(LocalDateTime data, LocalDate inicio, LocalDate fim) {
        if (data == null) return true;
        LocalDate dia = data.toLocalDate();
        return (inicio == null || !dia.isBefore(inicio)) && (fim == null || !dia.isAfter(fim));
    }

    private <T> Map<String, Long> contar(List<T> itens, java.util.function.Function<T, String> chave) {
        return itens.stream().collect(Collectors.groupingBy(chave, LinkedHashMap::new, Collectors.counting()));
    }

    private String capitalize(String texto) {
        if (texto == null || texto.isBlank()) return texto;
        return texto.substring(0, 1).toUpperCase(LOCALE_PT) + texto.substring(1);
    }
}
