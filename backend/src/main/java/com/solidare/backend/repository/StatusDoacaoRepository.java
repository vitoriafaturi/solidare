package com.solidare.backend.repository;

import com.solidare.backend.model.StatusDoacao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusDoacaoRepository extends JpaRepository<StatusDoacao, Integer> {
    Optional<StatusDoacao> findByNome(String nome);
}
