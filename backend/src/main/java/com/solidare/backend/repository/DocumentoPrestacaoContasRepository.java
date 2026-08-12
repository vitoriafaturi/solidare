package com.solidare.backend.repository;

import com.solidare.backend.model.DocumentoPrestacaoContas;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DocumentoPrestacaoContasRepository extends JpaRepository<DocumentoPrestacaoContas, Long> {
    List<DocumentoPrestacaoContas> findByCampanhaIdOrderByDataDesc(Long campanhaId);
}
