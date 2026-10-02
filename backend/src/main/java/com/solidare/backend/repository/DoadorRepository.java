package com.solidare.backend.repository;

import com.solidare.backend.model.Doador;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoadorRepository extends JpaRepository<Doador, Long> {
    boolean existsByCpf(String cpf);
}
