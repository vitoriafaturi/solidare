package com.solidare.backend.repository;

import com.solidare.backend.model.AtualizacaoCampanha;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AtualizacaoCampanhaRepository extends JpaRepository<AtualizacaoCampanha, Long> {
    List<AtualizacaoCampanha> findByCampanhaIdOrderByDataDesc(Long campanhaId);
}
