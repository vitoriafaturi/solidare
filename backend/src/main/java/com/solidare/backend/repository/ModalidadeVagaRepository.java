package com.solidare.backend.repository;

import com.solidare.backend.model.ModalidadeVaga;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ModalidadeVagaRepository extends JpaRepository<ModalidadeVaga, Integer> {
    Optional<ModalidadeVaga> findByNome(String nome);
}
