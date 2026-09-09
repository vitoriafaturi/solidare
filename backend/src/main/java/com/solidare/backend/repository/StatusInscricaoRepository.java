package com.solidare.backend.repository;

import com.solidare.backend.model.StatusInscricao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StatusInscricaoRepository extends JpaRepository<StatusInscricao, Integer> {
    Optional<StatusInscricao> findByNome(String nome);
}
