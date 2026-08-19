package com.solidare.backend.config;

import com.solidare.backend.model.*;
import com.solidare.backend.repository.CampanhaRepository;
import com.solidare.backend.repository.DoacaoRepository;
import com.solidare.backend.repository.InscricaoRepository;
import com.solidare.backend.repository.UsuarioRepository;
import com.solidare.backend.repository.VagaVoluntariadoRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Popula o banco com dados de exemplo equivalentes ao prototipo estatico,
 * apenas quando o banco ainda esta vazio.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final CampanhaRepository campanhaRepository;
    private final VagaVoluntariadoRepository vagaRepository;
    private final DoacaoRepository doacaoRepository;
    private final InscricaoRepository inscricaoRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UsuarioRepository usuarioRepository, CampanhaRepository campanhaRepository,
                       VagaVoluntariadoRepository vagaRepository, DoacaoRepository doacaoRepository,
                       InscricaoRepository inscricaoRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.campanhaRepository = campanhaRepository;
        this.vagaRepository = vagaRepository;
        this.doacaoRepository = doacaoRepository;
        this.inscricaoRepository = inscricaoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (usuarioRepository.count() > 0) {
            return;
        }

        Usuario institutoMaos = salvarOng("Instituto Mãos que Ajudam", "instituto@maosqueajudam.org.br",
                "Campinas", "SP", "12.345.678/0001-90",
                "Atendemos famílias em vulnerabilidade social com educação e alimentação.");
        Usuario abrigoNovoAmanhecer = salvarOng("Abrigo Novo Amanhecer", "contato@novoamanhecer.org.br",
                "São Paulo", "SP", "23.456.789/0001-01",
                "Resgate, cuidado veterinário e adoção responsável de animais.");
        Usuario redeSemear = salvarOng("Rede Semear Futuro", "contato@semearfuturo.org.br",
                "Belo Horizonte", "MG", "34.567.890/0001-12",
                "Capacitação digital e ambiental para jovens de comunidades.");

        Usuario marina = usuarioRepository.save(Usuario.builder()
                .nome("Marina Fernandes")
                .email("marina@email.com")
                .senhaHash(passwordEncoder.encode("senha1234"))
                .tipo(TipoUsuario.DOADOR)
                .cidade("Campinas")
                .estado("SP")
                .verificado(true)
                .build());

        Campanha kitEscolar = campanhaRepository.save(Campanha.builder()
                .titulo("Kit de material escolar")
                .descricao("Kits completos de material escolar para 200 crianças da rede municipal.")
                .categoria("Educação")
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("4100.00"))
                .status(StatusCampanha.ATIVA)
                .ong(institutoMaos)
                .build());

        Campanha cozinhaComunitaria = campanhaRepository.save(Campanha.builder()
                .titulo("Reforma da cozinha comunitária")
                .descricao("A cozinha atende 180 famílias por semana e precisa de reforma estrutural no telhado " +
                        "e na instalação elétrica. Todo valor arrecadado é destinado exclusivamente a materiais " +
                        "e mão de obra, com comprovantes publicados mensalmente.")
                .categoria("Alimentação")
                .metaValor(new BigDecimal("20000.00"))
                .valorArrecadado(new BigDecimal("12840.00"))
                .status(StatusCampanha.ATIVA)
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
                .categoria("Bem-estar animal")
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("7800.00"))
                .status(StatusCampanha.ATIVA)
                .ong(abrigoNovoAmanhecer)
                .build());

        Campanha oficinas = campanhaRepository.save(Campanha.builder()
                .titulo("Oficinas de capacitação digital")
                .descricao("Aulas gratuitas de informática básica e uso seguro da internet para jovens.")
                .categoria("Capacitação")
                .metaValor(new BigDecimal("10000.00"))
                .valorArrecadado(new BigDecimal("2200.00"))
                .status(StatusCampanha.ATIVA)
                .ong(redeSemear)
                .build());

        doacaoRepository.save(Doacao.builder().doador(marina).campanha(kitEscolar)
                .valor(new BigDecimal("50.00")).frequencia(FrequenciaDoacao.UNICA)
                .status(StatusDoacao.CONFIRMADA).build());
        doacaoRepository.save(Doacao.builder().doador(marina).campanha(cozinhaComunitaria)
                .valor(new BigDecimal("100.00")).frequencia(FrequenciaDoacao.UNICA)
                .status(StatusDoacao.CONFIRMADA).build());
        doacaoRepository.save(Doacao.builder().doador(marina).campanha(oficinas)
                .valor(new BigDecimal("30.00")).frequencia(FrequenciaDoacao.UNICA)
                .status(StatusDoacao.CONFIRMADA).build());

        VagaVoluntariado reforcoEscolar = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Reforço escolar aos sábados")
                .categoria("Educação").modalidade(ModalidadeVaga.PRESENCIAL)
                .horario("Sábados, 09h–12h")
                .cep("13010-001").rua("Rua Doutor Quirino").numero("500").bairro("Centro")
                .cidade("Campinas").estado("SP")
                .periodoInicio(LocalDateTime.of(2026, 9, 5, 9, 0))
                .periodoFim(LocalDateTime.of(2026, 10, 31, 12, 0))
                .descricao("Apoio pedagógico para crianças do ensino fundamental.")
                .totalVagas(10)
                .ong(institutoMaos).build());

        VagaVoluntariado triagemVeterinaria = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Triagem em mutirão veterinário")
                .categoria("Saúde").modalidade(ModalidadeVaga.PRESENCIAL)
                .horario("14h–18h")
                .cep("01310-100").rua("Avenida Paulista").numero("1000").bairro("Bela Vista")
                .cidade("São Paulo").estado("SP")
                .periodoInicio(LocalDateTime.of(2026, 9, 12, 14, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 12, 18, 0))
                .descricao("Apoio na triagem e acolhimento de tutores durante o mutirão.")
                .totalVagas(8)
                .ong(abrigoNovoAmanhecer).build());

        VagaVoluntariado plantioArvores = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Mutirão de plantio de árvores")
                .categoria("Meio ambiente").modalidade(ModalidadeVaga.PRESENCIAL)
                .horario("Domingo, 07h")
                .cep("30130-010").rua("Avenida Afonso Pena").numero("1500").bairro("Centro")
                .cidade("Belo Horizonte").estado("MG")
                .periodoInicio(LocalDateTime.of(2026, 9, 13, 7, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 13, 11, 0))
                .descricao("Reflorestamento de área urbana degradada.")
                .totalVagas(15)
                .ong(redeSemear).build());

        VagaVoluntariado oficinaInformatica = vagaRepository.save(VagaVoluntariado.builder()
                .titulo("Oficina de informática básica")
                .categoria("Educação").modalidade(ModalidadeVaga.REMOTO)
                .horario("Terças, 19h")
                .periodoInicio(LocalDateTime.of(2026, 9, 1, 19, 0))
                .periodoFim(LocalDateTime.of(2026, 9, 29, 20, 0))
                .descricao("Aulas remotas de informática básica para iniciantes.")
                .totalVagas(12)
                .ong(redeSemear).build());

        Usuario ana = salvarVoluntario("Ana Costa", "ana@email.com", "Campinas", "SP");
        Usuario marcos = salvarVoluntario("Marcos Lima", "marcos@email.com", "Campinas", "SP");
        Usuario laura = salvarVoluntario("Laura Nunes", "laura@email.com", "São Paulo", "SP");
        Usuario pedro = salvarVoluntario("Pedro Alves", "pedro@email.com", "Belo Horizonte", "MG");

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

    private Usuario salvarVoluntario(String nome, String email, String cidade, String estado) {
        return usuarioRepository.save(Usuario.builder()
                .nome(nome)
                .email(email)
                .senhaHash(passwordEncoder.encode("senha1234"))
                .tipo(TipoUsuario.DOADOR)
                .cidade(cidade)
                .estado(estado)
                .verificado(true)
                .build());
    }

    private void salvarInscricao(Usuario voluntario, VagaVoluntariado vaga, StatusInscricao status, LocalDateTime horarioEscolhido) {
        inscricaoRepository.save(Inscricao.builder()
                .voluntario(voluntario)
                .vaga(vaga)
                .status(status)
                .horarioEscolhido(horarioEscolhido)
                .build());
    }

    private Usuario salvarOng(String nome, String email, String cidade, String estado, String cnpj, String descricao) {
        return usuarioRepository.save(Usuario.builder()
                .nome(nome)
                .email(email)
                .senhaHash(passwordEncoder.encode("senha1234"))
                .tipo(TipoUsuario.ONG)
                .cidade(cidade)
                .estado(estado)
                .cnpj(cnpj)
                .descricao(descricao)
                .verificado(true)
                .build());
    }
}
