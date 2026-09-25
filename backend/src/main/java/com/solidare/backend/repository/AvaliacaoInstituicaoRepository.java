package com.solidare.backend.repository;

import com.solidare.backend.model.AvaliacaoInstituicao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AvaliacaoInstituicaoRepository extends JpaRepository<AvaliacaoInstituicao, Long> {
    List<AvaliacaoInstituicao> findByOngIdOrderByCriadaEmDesc(Long ongId);

    Optional<AvaliacaoInstituicao> findByOngIdAndAutorId(Long ongId, Long autorId);
}
