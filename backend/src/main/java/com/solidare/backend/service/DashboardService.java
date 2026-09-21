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
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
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

    public DashboardService(DoacaoRepository doacaoRepository, CampanhaRepository campanhaRepository,
                             UsuarioRepository usuarioRepository, VagaVoluntariadoRepository vagaVoluntariadoRepository) {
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

    public DashboardStatsResponse estatisticas(Usuario ong) {
        List<Doacao> doacoes = doacaoRepository.findByCampanhaOngIdOrderByCriadaEmDesc(ong.getId());
        List<Campanha> campanhas = campanhaRepository.findByOngId(ong.getId());

        BigDecimal totalArrecadado = doacoes.stream().map(Doacao::getValor).reduce(BigDecimal.ZERO, BigDecimal::add);
        long doadoresAtivos = doacoes.stream().map(d -> d.getDoador().getId()).distinct().count();
        long campanhasAtivas = campanhas.stream().filter(c -> StatusCampanha.ATIVA.equals(c.getStatus().getNome())).count();
        double taxaConversao = campanhas.isEmpty() ? 0.0 : Math.min(100.0, (doadoresAtivos * 100.0) / Math.max(1, campanhas.size() * 50));

        Map<String, BigDecimal> porMes = new LinkedHashMap<>();
        LocalDateTime agora = LocalDateTime.now();
        for (int i = 5; i >= 0; i--) {
            LocalDateTime mes = agora.minusMonths(i);
            String rotulo = capitalize(mes.getMonth().getDisplayName(TextStyle.SHORT, LOCALE_PT));
            porMes.put(rotulo, BigDecimal.ZERO);
        }
        for (Doacao d : doacoes) {
            String rotulo = capitalize(d.getCriadaEm().getMonth().getDisplayName(TextStyle.SHORT, LOCALE_PT));
            porMes.computeIfPresent(rotulo, (k, v) -> v.add(d.getValor()));
        }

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

        return new DashboardStatsResponse(
                totalArrecadado, doadoresAtivos, campanhasAtivas, taxaConversao,
                List.copyOf(porMes.values()), List.copyOf(porMes.keySet()), porCategoria, recentes
        );
    }

    private String capitalize(String texto) {
        if (texto == null || texto.isBlank()) return texto;
        return texto.substring(0, 1).toUpperCase(LOCALE_PT) + texto.substring(1);
    }
}
