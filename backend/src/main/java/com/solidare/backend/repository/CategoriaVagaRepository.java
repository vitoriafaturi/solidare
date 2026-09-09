package com.solidare.backend.repository;

import com.solidare.backend.model.CategoriaVaga;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CategoriaVagaRepository extends JpaRepository<CategoriaVaga, Integer> {
    Optional<CategoriaVaga> findByNomeIgnoreCase(String nome);
}
