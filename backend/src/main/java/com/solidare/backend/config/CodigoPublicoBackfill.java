package com.solidare.backend.config;

import com.solidare.backend.repository.CampanhaRepository;
import com.solidare.backend.repository.OngRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import com.solidare.backend.util.CodigoPublico;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Registros criados antes da coluna "codigo" existir ficam com ela nula. Ao subir a
 * aplicacao, gera o codigo publico desses registros para que todos possam ser abertos pela URL.
 */
@Component
public class CodigoPublicoBackfill {

    private static final Logger log = LoggerFactory.getLogger(CodigoPublicoBackfill.class);

    private final CampanhaRepository campanhaRepository;
    private final VagaVoluntariadoRepository vagaRepository;
    private final OngRepository ongRepository;

    public CodigoPublicoBackfill(CampanhaRepository campanhaRepository, VagaVoluntariadoRepository vagaRepository,
                                 OngRepository ongRepository) {
        this.campanhaRepository = campanhaRepository;
        this.vagaRepository = vagaRepository;
        this.ongRepository = ongRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void preencherCodigos() {
        int total = 0;
        for (var campanha : campanhaRepository.findByCodigoIsNull()) {
            campanha.setCodigo(CodigoPublico.gerar());
            total++;
        }
        for (var vaga : vagaRepository.findByCodigoIsNull()) {
            vaga.setCodigo(CodigoPublico.gerar());
            total++;
        }
        for (var ong : ongRepository.findByCodigoIsNull()) {
            ong.setCodigo(CodigoPublico.gerar());
            total++;
        }
        if (total > 0) {
            log.info("Codigo publico gerado para {} registro(s) existente(s)", total);
        }
    }
}
