package com.solidare.backend.config;

import com.solidare.backend.model.*;
import com.solidare.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Popula o banco com os dados de dominio (estados, tipos, categorias, status, etc.)
 * e com dados de exemplo equivalentes ao prototipo estatico, apenas quando o banco
 * ainda esta vazio.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final OngRepository ongRepository;
    private final DoadorRepository doadorRepository;
    private final CampanhaRepository campanhaRepository;
    private final VagaVoluntariadoRepository vagaRepository;
    private final DoacaoRepository doacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final PasswordEncoder passwordEncoder;

    private final EstadoRepository estadoRepository;
    private final TipoUsuarioRepository tipoUsuarioRepository;
    private final CategoriaCampanhaRepository categoriaCampanhaRepository;
    private final CategoriaVagaRepository categoriaVagaRepository;
    private final StatusCampanhaRepository statusCampanhaRepository;
    private final StatusDoacaoRepository statusDoacaoRepository;
    private final StatusInscricaoRepository statusInscricaoRepository;
    private final ModalidadeVagaRepository modalidadeVagaRepository;
    private final FrequenciaDoacaoRepository frequenciaDoacaoRepository;

    private final Map<String, Estado> estados = new LinkedHashMap<>();
    private final Map<String, CategoriaCampanha> categoriasCampanha = new LinkedHashMap<>();
    private final Map<String, CategoriaVaga> categoriasVaga = new LinkedHashMap<>();
    private final Map<String, StatusCampanha> statusCampanhas = new LinkedHashMap<>();
    private final Map<String, StatusDoacao> statusDoacoes = new LinkedHashMap<>();
    private final Map<String, StatusInscricao> statusInscricoes = new LinkedHashMap<>();
    private final Map<String, ModalidadeVaga> modalidadesVaga = new LinkedHashMap<>();
    private final Map<String, FrequenciaDoacao> frequenciasDoacao = new LinkedHashMap<>();
    private TipoUsuario tipoOng;
    private TipoUsuario tipoDoador;

    public DataSeeder(UsuarioRepository usuarioRepository, OngRepository ongRepository,
                       DoadorRepository doadorRepository, CampanhaRepository campanhaRepository,
                       VagaVoluntariadoRepository vagaRepository, DoacaoRepository doacaoRepository,
                       InscricaoRepository inscricaoRepository, PasswordEncoder passwordEncoder,
                       EstadoRepository estadoRepository, TipoUsuarioRepository tipoUsuarioRepository,
                       CategoriaCampanhaRepository categoriaCampanhaRepository,
                       CategoriaVagaRepository categoriaVagaRepository,
                       StatusCampanhaRepository statusCampanhaRepository,
                       StatusDoacaoRepository statusDoacaoRepository,
                       StatusInscricaoRepository statusInscricaoRepository,
                       ModalidadeVagaRepository modalidadeVagaRepository,
                       FrequenciaDoacaoRepository frequenciaDoacaoRepository) {
        this.usuarioRepository = usuarioRepository;
        this.ongRepository = ongRepository;
        this.doadorRepository = doadorRepository;
        this.campanhaRepository = campanhaRepository;
        this.vagaRepository = vagaRepository;
        this.doacaoRepository = doacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.passwordEncoder = passwordEncoder;
        this.estadoRepository = estadoRepository;
        this.tipoUsuarioRepository = tipoUsuarioRepository;
        this.categoriaCampanhaRepository = categoriaCampanhaRepository;
        this.categoriaVagaRepository = categoriaVagaRepository;
        this.statusCampanhaRepository = statusCampanhaRepository;
        this.statusDoacaoRepository = statusDoacaoRepository;
        this.statusInscricaoRepository = statusInscricaoRepository;
        this.modalidadeVagaRepository = modalidadeVagaRepository;
        this.frequenciaDoacaoRepository = frequenciaDoacaoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedDominios();

        if (usuarioRepository.count() > 0) {
            return;
        }

        Ong institutoMaos = salvarOng("Instituto Mãos que Ajudam", "instituto@maosqueajudam.org.br",
                "Campinas", "SP", "12.345.678/0001-90", "Camila Rocha", "111.111.111-11",
                "Atendemos famílias em vulnerabilidade social com educação e alimentação.");
        Ong abrigoNovoAmanhecer = salvarOng("Abrigo Novo Amanhecer", "contato@novoamanhecer.org.br",
                "São Paulo", "SP", "23.456.789/0001-01", "Bruno Tavares", "222.222.222-22",
                "Resgate, cuidado veterinário e adoção responsável de animais.");
        Ong redeSemear = salvarOng("Rede Semear Futuro", "contato@semearfuturo.org.br",
                "Belo Horizonte", "MG", "34.567.890/0001-12", "Carla Dias", "333.333.333-33",
                "Capacitação digital e ambiental para jovens de comunidades.");

        Doador marina = salvarVoluntario("Marina Fernandes", "marina@email.com", "Campinas", "SP", "444.444.444-44");

        Campanha kitEscolar = campanhaRepository.save(Campanha.builder()
                .titulo("Kit de material escolar")
                .descricao("Kits completos de material escolar para 200 crianças da rede municipal.")
                .categoria(categoriasCampanha.get("Educação"))
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("4100.00"))
                .status(statusCampanhas.get(StatusCampanha.ATIVA))
                .ong(institutoMaos)
                .build());

        Campanha cozinhaComunitaria = campanhaRepository.save(Campanha.builder()
                .titulo("Reforma da cozinha comunitária")
                .descricao("A cozinha atende 180 famílias por semana e precisa de reforma estrutural no telhado " +
                        "e na instalação elétrica. Todo valor arrecadado é destinado exclusivamente a materiais " +
                        "e mão de obra, com comprovantes publicados mensalmente.")
                .categoria(categoriasCampanha.get("Alimentação"))
                .metaValor(new BigDecimal("20000.00"))
                .valorArrecadado(new BigDecimal("12840.00"))
                .status(statusCampanhas.get(StatusCampanha.ATIVA))
                .ong(institutoMaos)
                .build());
        cozinhaComunitaria.getAtualizacoes().add(AtualizacaoCampanha.builder()
                .campanha(cozinhaComunitaria).data(java.time.LocalDate.of(2026, 8, 5))
                .texto("Telhado novo instalado — comprovante de nota fiscal anexado abaixo.").build());
        cozinhaComunitaria.getAtualizacoes().add(AtualizacaoCampanha.builder()
                .campanha(cozinhaComunitaria).data(java.time.LocalDate.of(2026, 7, 22))
                .texto("Compra de material elétrico concluída dentro do orçamento previsto.").build());
        cozinhaComunitaria.getDocumentos().add(DocumentoPrestacaoContas.builder()
                .campanha(cozinhaComunitaria).descricao("Nota fiscal — material elétrico")
                .valor(new BigDecimal("1240.00")).data(java.time.LocalDate.of(2026, 7, 22)).build());
        cozinhaComunitaria.getDocumentos().add(DocumentoPrestacaoContas.builder()
                .campanha(cozinhaComunitaria).descricao("Nota fiscal — telhas e estrutura")
                .valor(new BigDecimal("3890.00")).data(java.time.LocalDate.of(2026, 8, 5)).build());
        campanhaRepository.save(cozinhaComunitaria);

        Campanha racao = campanhaRepository.save(Campanha.builder()
                .titulo("Ração e cuidados veterinários")
                .descricao("Ração, vacinas e castração para os animais resgatados pelo abrigo.")
                .categoria(categoriasCampanha.get("Bem-estar animal"))
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("7800.00"))
                .status(statusCampanhas.get(StatusCampanha.ATIVA))
                .ong(abrigoNovoAmanhecer)
                .build());

        Campanha oficinas = campanhaRepository.save(Campanha.builder()
                .titulo("Oficinas de capacitação digital")
                .descricao("Aulas gratuitas de informática básica e uso seguro da internet para jovens.")
                .categoria(categoriasCampanha.get("Capacitação"))
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("2200.00"))
                .status(statusCampanhas.get(StatusCampanha.ATIVA))
                .ong(redeSemear)
                .build());

        doacaoRepository.save(Doacao.builder().doador(marina).campanha(kitEscolar)
                .valor(new BigDecimal("50.00")).frequencia(frequenciasDoacao.get(FrequenciaDoacao.UNICA))
                .status(statusDoacoes.get(StatusDoacao.CONFIRMADA)).build());
        doacaoRepository.save(Doacao.builder().doador(marina).campanha(cozinhaComunitaria)
                .valor(new BigDecimal("100.00")).frequencia(frequenciasDoacao.get(FrequenciaDoacao.UNICA))
                .status(statusDoacoes.get(StatusDoacao.CONFIRMADA)).build());
        doacaoRepository.save(Doacao.builder().doador(marina).campanha(oficinas)
                .valor(new BigDecimal("30.00")).frequencia(frequenciasDoacao.get(FrequenciaDoacao.UNICA))
                .status(statusDoacoes.get(StatusDoacao.CONFIRMADA)).build());

        VagaVoluntariado reforcoEscolar = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Reforço escolar de fim de semana")
                .categoria(categoriasVaga.get("Educação")).modalidade(modalidadesVaga.get(ModalidadeVaga.PRESENCIAL))
                .cep("13010-001").rua("Rua Doutor Quirino").numero("500").bairro("Centro")
                .cidade("Campinas").estado(estados.get("SP"))
                .periodoInicio(LocalDateTime.of(2026, 9, 5, 9, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 6, 12, 0))
                .descricao("Apoio pedagógico para crianças do ensino fundamental.")
                .totalVagas(10)
                .ong(institutoMaos).build());

        VagaVoluntariado triagemVeterinaria = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Triagem em mutirão veterinário")
                .categoria(categoriasVaga.get("Saúde")).modalidade(modalidadesVaga.get(ModalidadeVaga.PRESENCIAL))
                .cep("01310-100").rua("Avenida Paulista").numero("1000").bairro("Bela Vista")
                .cidade("São Paulo").estado(estados.get("SP"))
                .periodoInicio(LocalDateTime.of(2026, 9, 12, 14, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 12, 18, 0))
                .descricao("Apoio na triagem e acolhimento de tutores durante o mutirão.")
                .totalVagas(8)
                .ong(abrigoNovoAmanhecer).build());

        VagaVoluntariado plantioArvores = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Mutirão de plantio de árvores")
                .categoria(categoriasVaga.get("Meio ambiente")).modalidade(modalidadesVaga.get(ModalidadeVaga.PRESENCIAL))
                .cep("30130-010").rua("Avenida Afonso Pena").numero("1500").bairro("Centro")
                .cidade("Belo Horizonte").estado(estados.get("MG"))
                .periodoInicio(LocalDateTime.of(2026, 9, 13, 7, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 13, 11, 0))
                .descricao("Reflorestamento de área urbana degradada.")
                .totalVagas(15)
                .ong(redeSemear).build());

        VagaVoluntariado oficinaInformatica = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Oficina de informática básica")
                .categoria(categoriasVaga.get("Educação")).modalidade(modalidadesVaga.get(ModalidadeVaga.REMOTO))
                .periodoInicio(LocalDateTime.of(2026, 9, 1, 19, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 3, 20, 0))
                .descricao("Aulas remotas de informática básica para iniciantes.")
                .totalVagas(12)
                .ong(redeSemear).build());

        Doador ana = salvarVoluntario("Ana Costa", "ana@email.com", "Campinas", "SP", "555.555.555-55");
        Doador marcos = salvarVoluntario("Marcos Lima", "marcos@email.com", "Campinas", "SP", "666.666.666-66");
        Doador laura = salvarVoluntario("Laura Nunes", "laura@email.com", "São Paulo", "SP", "777.777.777-77");
        Doador pedro = salvarVoluntario("Pedro Alves", "pedro@email.com", "Belo Horizonte", "MG", "888.888.888-88");

        doacaoRepository.save(Doacao.builder().doador(ana).campanha(kitEscolar)
                .valor(new BigDecimal("75.00")).frequencia(frequenciasDoacao.get(FrequenciaDoacao.UNICA))
                .status(statusDoacoes.get(StatusDoacao.PENDENTE)).build());

        salvarInscricao(ana, reforcoEscolar, StatusInscricao.CONFIRMADA, reforcoEscolar.getPeriodoInicio());
        salvarInscricao(marcos, reforcoEscolar, StatusInscricao.CONFIRMADA, reforcoEscolar.getPeriodoInicio());
        salvarInscricao(laura, reforcoEscolar, StatusInscricao.CONFIRMADA, reforcoEscolar.getPeriodoInicio());
        salvarInscricao(pedro, reforcoEscolar, StatusInscricao.PENDENTE, reforcoEscolar.getPeriodoInicio());

        salvarInscricao(ana, triagemVeterinaria, StatusInscricao.CONFIRMADA, triagemVeterinaria.getPeriodoInicio());
        salvarInscricao(pedro, triagemVeterinaria, StatusInscricao.PENDENTE, triagemVeterinaria.getPeriodoInicio());

        salvarInscricao(marcos, plantioArvores, StatusInscricao.CONFIRMADA, plantioArvores.getPeriodoInicio());

        salvarInscricao(laura, oficinaInformatica, StatusInscricao.CONFIRMADA, oficinaInformatica.getPeriodoInicio());
        salvarInscricao(pedro, oficinaInformatica, StatusInscricao.CONFIRMADA, oficinaInformatica.getPeriodoInicio());
        salvarInscricao(ana, oficinaInformatica, StatusInscricao.PENDENTE, oficinaInformatica.getPeriodoInicio());
    }

    private void seedDominios() {
        seedEstados();
        tipoOng = tipoUsuarioRepository.findByNome(TipoUsuario.ONG)
                .orElseGet(() -> tipoUsuarioRepository.save(TipoUsuario.builder().nome(TipoUsuario.ONG).build()));
        tipoDoador = tipoUsuarioRepository.findByNome(TipoUsuario.DOADOR)
                .orElseGet(() -> tipoUsuarioRepository.save(TipoUsuario.builder().nome(TipoUsuario.DOADOR).build()));

        for (String nome : new String[]{StatusCampanha.ATIVA, StatusCampanha.ENCERRADA}) {
            statusCampanhas.put(nome, statusCampanhaRepository.findByNome(nome)
                    .orElseGet(() -> statusCampanhaRepository.save(StatusCampanha.builder().nome(nome).build())));
        }
        for (String nome : new String[]{StatusDoacao.PENDENTE, StatusDoacao.CONFIRMADA, StatusDoacao.RECUSADA}) {
            statusDoacoes.put(nome, statusDoacaoRepository.findByNome(nome)
                    .orElseGet(() -> statusDoacaoRepository.save(StatusDoacao.builder().nome(nome).build())));
        }
        for (String nome : new String[]{StatusInscricao.PENDENTE, StatusInscricao.CONFIRMADA, StatusInscricao.CONCLUIDA, StatusInscricao.CANCELADA}) {
            statusInscricoes.put(nome, statusInscricaoRepository.findByNome(nome)
                    .orElseGet(() -> statusInscricaoRepository.save(StatusInscricao.builder().nome(nome).build())));
        }
        for (String nome : new String[]{ModalidadeVaga.PRESENCIAL, ModalidadeVaga.REMOTO}) {
            modalidadesVaga.put(nome, modalidadeVagaRepository.findByNome(nome)
                    .orElseGet(() -> modalidadeVagaRepository.save(ModalidadeVaga.builder().nome(nome).build())));
        }
        for (String nome : new String[]{FrequenciaDoacao.UNICA, FrequenciaDoacao.MENSAL}) {
            frequenciasDoacao.put(nome, frequenciaDoacaoRepository.findByNome(nome)
                    .orElseGet(() -> frequenciaDoacaoRepository.save(FrequenciaDoacao.builder().nome(nome).build())));
        }
        for (String nome : new String[]{"Educação", "Alimentação", "Bem-estar animal", "Capacitação"}) {
            categoriasCampanha.put(nome, categoriaCampanhaRepository.findByNomeIgnoreCase(nome)
                    .orElseGet(() -> categoriaCampanhaRepository.save(CategoriaCampanha.builder().nome(nome).build())));
        }
        for (String nome : new String[]{"Educação", "Saúde", "Meio ambiente"}) {
            categoriasVaga.put(nome, categoriaVagaRepository.findByNomeIgnoreCase(nome)
                    .orElseGet(() -> categoriaVagaRepository.save(CategoriaVaga.builder().nome(nome).build())));
        }
    }

    private void seedEstados() {
        if (estadoRepository.count() > 0) {
            estadoRepository.findAll().forEach(e -> estados.put(e.getSigla(), e));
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
            Estado estado = estadoRepository.save(Estado.builder().sigla(par[0]).nome(par[1]).build());
            estados.put(estado.getSigla(), estado);
        }
    }

    private void salvarInscricao(Doador voluntario, VagaVoluntariado vaga, String statusNome, LocalDateTime horarioInicio) {
        inscricaoRepository.save(Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(statusInscricoes.get(statusNome))
                .horarioInicio(horarioInicio)
                .horarioFim(horarioInicio.plusHours(1))
                .build());
    }

    private Doador salvarVoluntario(String nome, String email, String cidade, String estadoSigla, String cpf) {
        Usuario usuario = usuarioRepository.save(Usuario.builder()
                .nome(nome)
                .email(email)
                .senhaHash(passwordEncoder.encode("senha1234"))
                .tipo(tipoDoador)
                .cidade(cidade)
                .estado(estados.get(estadoSigla))
                .verificado(true)
                .build());
        return doadorRepository.save(Doador.builder().usuario(usuario).cpf(cpf).build());
    }

    private Ong salvarOng(String nome, String email, String cidade, String estadoSigla, String cnpj,
                           String responsavelNome, String responsavelCpf, String descricao) {
        Usuario usuario = usuarioRepository.save(Usuario.builder()
                .nome(nome)
                .email(email)
                .senhaHash(passwordEncoder.encode("senha1234"))
                .tipo(tipoOng)
                .cidade(cidade)
                .estado(estados.get(estadoSigla))
                .descricao(descricao)
                .verificado(true)
                .build());
        return ongRepository.save(Ong.builder()
                .usuario(usuario)
                .cnpj(cnpj)
                .responsavelNome(responsavelNome)
                .responsavelCpf(responsavelCpf)
                .build());
    }
}
