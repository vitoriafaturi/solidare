package com.solidare.backend.repository;

import com.solidare.backend.model.AvaliacaoInscricao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AvaliacaoInscricaoRepository extends JpaRepository<AvaliacaoInscricao, Long> {
    Optional<AvaliacaoInscricao> findByInscricaoIdAndAutorTipo(Long inscricaoId, String autorTipo);

    List<AvaliacaoInscricao> findByInscricaoIdIn(Collection<Long> inscricaoIds);

    List<AvaliacaoInscricao> findByInscricaoVagaIdAndAutorTipoOrderByCriadaEmDesc(Long vagaId, String autorTipo);

    List<AvaliacaoInscricao> findByInscricaoVagaOngIdAndAutorTipoOrderByCriadaEmDesc(Long ongId, String autorTipo);

    List<AvaliacaoInscricao> findByInscricaoVoluntarioIdAndAutorTipoOrderByCriadaEmDesc(Long voluntarioId, String autorTipo);

    // Cada linha: [ongId, soma das notas, quantidade]
    @Query("select a.inscricao.vaga.ong.id, sum(a.nota), count(a) from AvaliacaoInscricao a "
            + "where a.autorTipo = :autorTipo group by a.inscricao.vaga.ong.id")
    List<Object[]> somarNotasPorOng(@Param("autorTipo") String autorTipo);

    // Cada linha: [voluntarioId, soma das notas, quantidade]
    @Query("select a.inscricao.voluntario.id, sum(a.nota), count(a) from AvaliacaoInscricao a "
            + "where a.autorTipo = :autorTipo and a.inscricao.voluntario.id in :voluntarioIds "
            + "group by a.inscricao.voluntario.id")
    List<Object[]> somarNotasPorVoluntario(@Param("autorTipo") String autorTipo,
                                          @Param("voluntarioIds") Collection<Long> voluntarioIds);
}
