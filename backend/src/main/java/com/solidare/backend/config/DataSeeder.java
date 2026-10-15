package com.solidare.backend.config;

import com.solidare.backend.model.*;
import com.solidare.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Garante os dados de dominio que o sistema exige para funcionar (estados, tipos de usuario,
 * categorias e status). Insere apenas o que ainda nao existe e nunca cria usuarios, campanhas
 * ou qualquer outro dado de exemplo.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final EstadoRepository estadoRepository;
    private final TipoUsuarioRepository tipoUsuarioRepository;
    private final CategoriaCampanhaRepository categoriaCampanhaRepository;
    private final CategoriaVagaRepository categoriaVagaRepository;
    private final StatusCampanhaRepository statusCampanhaRepository;
    private final StatusDoacaoRepository statusDoacaoRepository;
    private final StatusInscricaoRepository statusInscricaoRepository;

    public DataSeeder(EstadoRepository estadoRepository, TipoUsuarioRepository tipoUsuarioRepository,
                       CategoriaCampanhaRepository categoriaCampanhaRepository,
                       CategoriaVagaRepository categoriaVagaRepository,
                       StatusCampanhaRepository statusCampanhaRepository,
                       StatusDoacaoRepository statusDoacaoRepository,
                       StatusInscricaoRepository statusInscricaoRepository) {
        this.estadoRepository = estadoRepository;
        this.tipoUsuarioRepository = tipoUsuarioRepository;
        this.categoriaCampanhaRepository = categoriaCampanhaRepository;
        this.categoriaVagaRepository = categoriaVagaRepository;
        this.statusCampanhaRepository = statusCampanhaRepository;
        this.statusDoacaoRepository = statusDoacaoRepository;
        this.statusInscricaoRepository = statusInscricaoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedEstados();

        for (String nome : new String[]{TipoUsuario.ONG, TipoUsuario.DOADOR}) {
            if (tipoUsuarioRepository.findByNome(nome).isEmpty()) {
                tipoUsuarioRepository.save(TipoUsuario.builder().nome(nome).build());
            }
        }
        for (String nome : new String[]{StatusCampanha.ATIVA, StatusCampanha.ENCERRADA}) {
            if (statusCampanhaRepository.findByNome(nome).isEmpty()) {
                statusCampanhaRepository.save(StatusCampanha.builder().nome(nome).build());
            }
        }
        for (String nome : new String[]{StatusDoacao.PENDENTE, StatusDoacao.CONFIRMADA, StatusDoacao.RECUSADA}) {
            if (statusDoacaoRepository.findByNome(nome).isEmpty()) {
                statusDoacaoRepository.save(StatusDoacao.builder().nome(nome).build());
            }
        }
        for (String nome : new String[]{StatusInscricao.PENDENTE, StatusInscricao.CONFIRMADA, StatusInscricao.CONCLUIDA,
                StatusInscricao.CANCELADA, StatusInscricao.NAO_COMPARECEU}) {
            if (statusInscricaoRepository.findByNome(nome).isEmpty()) {
                statusInscricaoRepository.save(StatusInscricao.builder().nome(nome).build());
            }
        }
        for (String nome : new String[]{"Educação", "Alimentação", "Bem-estar animal", "Capacitação",
                "Vestuário", "Saúde", "Higiene", "Assistência social", "Meio ambiente", "Emergências",
                "Arrecadação financeira"}) {
            if (categoriaCampanhaRepository.findByNomeIgnoreCase(nome).isEmpty()) {
                categoriaCampanhaRepository.save(CategoriaCampanha.builder().nome(nome).build());
            }
        }
        for (String nome : new String[]{"Educação", "Saúde", "Meio ambiente", "Assistência social", "Arrecadação",
                "Tecnologia e comunicação", "Administração e apoio operacional"}) {
            if (categoriaVagaRepository.findByNomeIgnoreCase(nome).isEmpty()) {
                categoriaVagaRepository.save(CategoriaVaga.builder().nome(nome).build());
            }
        }
    }

    private void seedEstados() {
        if (estadoRepository.count() > 0) {
            return;
        }
        String[][] dados = {
                {"AC", "Acre"}, {"AL", "Alagoas"}, {"AP", "Amapá"}, {"AM", "Amazonas"}, {"BA", "Bahia"},
                {"CE", "Ceará"}, {"DF", "Distrito Federal"}, {"ES", "Espírito Santo"}, {"GO", "Goiás"},
                {"MA", "Maranhão"}, {"MT", "Mato Grosso"}, {"MS", "Mato Grosso do Sul"}, {"MG", "Minas Gerais"},
                {"PA", "Pará"}, {"PB", "Paraíba"}, {"PR", "Paraná"}, {"PE", "Pernambuco"}, {"PI", "Piauí"},
                {"RJ", "Rio de Janeiro"}, {"RN", "Rio Grande do Norte"}, {"RS", "Rio Grande do Sul"},
                {"RO", "Rondônia"}, {"RR", "Roraima"}, {"SC", "Santa Catarina"}, {"SP", "São Paulo"},
                {"SE", "Sergipe"}, {"TO", "Tocantins"}
        };
        for (String[] par : dados) {
            estadoRepository.save(Estado.builder().sigla(par[0]).nome(par[1]).build());
        }
    }
}
