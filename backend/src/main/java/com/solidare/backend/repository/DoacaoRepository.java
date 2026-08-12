package com.solidare.backend.repository;

import com.solidare.backend.model.Doacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DoacaoRepository extends JpaRepository<Doacao, Long> {
    List<Doacao> findByDoadorIdOrderByCriadaEmDesc(Long doadorId);
    List<Doacao> findByCampanhaIdOrderByCriadaEmDesc(Long campanhaId);
    List<Doacao> findByCampanhaOngIdOrderByCriadaEmDesc(Long ongId);
}
