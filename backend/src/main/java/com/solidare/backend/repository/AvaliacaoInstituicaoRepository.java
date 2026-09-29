package com.solidare.backend.repository;

import com.solidare.backend.model.AvaliacaoInstituicao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface AvaliacaoInstituicaoRepository extends JpaRepository<AvaliacaoInstituicao, Long> {
    List<AvaliacaoInstituicao> findByOngIdOrderByCriadaEmDesc(Long ongId);

    Optional<AvaliacaoInstituicao> findByOngIdAndAutorId(Long ongId, Long autorId);

    // Cada linha: [ongId, soma das notas, quantidade]
    @Query("select a.ong.id, sum(a.nota), count(a) from AvaliacaoInstituicao a group by a.ong.id")
    List<Object[]> somarNotasPorOng();
}
