import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import CampaignCard from '../components/CampaignCard';
import VolunteerCard from '../components/VolunteerCard';
import InstitutionAvatarItem from '../components/InstitutionAvatarItem';
import LogoMark from '../components/Logo';
import { DonationIcon, HandshakeIcon, TransformIcon } from '../components/FeatureIcons';
import { listarDestaques } from '../api/campanhaApi';
import { listarVagas } from '../api/voluntariadoApi';
import { listarInstituicoes } from '../api/instituicaoApi';
import { buscarEstatisticasPublicas } from '../api/dashboardApi';
import { formatarMoedaCompacta } from '../utils/format';

const INSTITUICOES_MIN_PARA_GIRAR = 8;
const SLIDE_MS = 7000;

const FEATURES = [
  { title: 'Sobre a Plataforma', text: ' Plataforma desenvolvida com o propósito de conectar ONGs a doadores e voluntários, promovendo maior facilidade no processo de contribuição e assegurando transparência em todas as etapas.', Icon: LogoMark },
  { title: 'Doe', text: 'Escolha campanhas de doação em diversas áreas, como saúde, educação, proteção animal e muito mais. Contribua de forma prática e segura via PIX e acompanhe o impacto da sua doação com total transparência. ', Icon: DonationIcon },
  { title: 'Participe', text: 'Acompanhe as oportunidades de voluntariado disponíveis e escolha aquela que melhor se adequa às suas preferências e disponibilidade. Após sua participação, deixe uma avaliação para contribuir com a experiência de outros interessados.', Icon: HandshakeIcon },
  { title: 'Transforme', text: 'Acompanhe o impacto real gerado pelas suas doações e horas de voluntariado na vida de pessoas e comunidades. Veja relatórios de resultados das ONGs parceiras e inspire outras pessoas a também fazerem parte dessa transformação.', Icon: TransformIcon },
];

// Conta de 0 até o valor final quando os dados chegam.
function NumeroAnimado({ valor, formatar = (n) => String(Math.round(n)), duracao = 1400 }) {
  const [atual, setAtual] = useState(0);
  const alvo = Number(valor ?? 0);

  useEffect(() => {
    if (valor == null) return undefined;
    let quadro;
    const inicio = performance.now();
    const passo = (agora) => {
      const progresso = Math.min(1, (agora - inicio) / duracao);
      setAtual(alvo * (1 - Math.pow(1 - progresso, 3)));
      if (progresso < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor, alvo, duracao]);

  return valor == null ? '—' : formatar(atual);
}

export default function Home() {
  const [campanhas, setCampanhas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [vagas, setVagas] = useState([]);
  const [carregandoVagas, setCarregandoVagas] = useState(true);
  const [instituicoes, setInstituicoes] = useState([]);
  const [slide, setSlide] = useState(0);
  const [estatisticas, setEstatisticas] = useState(null);
  const campanhasRowRef = useRef(null);
  const vagasRowRef = useRef(null);

  useEffect(() => {
    listarDestaques()
      .then(setCampanhas)
      .catch(() => setCampanhas([]))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    listarVagas()
      .then((v) => setVagas(v.slice(0, 6)))
      .catch(() => setVagas([]))
      .finally(() => setCarregandoVagas(false));
  }, []);

  useEffect(() => {
    buscarEstatisticasPublicas().then(setEstatisticas).catch(() => setEstatisticas(null));
  }, []);

  useEffect(() => {
    listarInstituicoes()
      .then(setInstituicoes)
      .catch(() => setInstituicoes([]));
  }, []);

  useEffect(() => {
    // Reinicia a contagem a cada troca, para a barra de progresso acompanhar o tempo real.
    const timer = setTimeout(() => {
      setSlide((s) => (s + 1) % FEATURES.length);
    }, SLIDE_MS);
    return () => clearTimeout(timer);
  }, [slide]);

  const prevSlide = () => setSlide((s) => (s - 1 + FEATURES.length) % FEATURES.length);
  const nextSlide = () => setSlide((s) => (s + 1) % FEATURES.length);

  const girarCarrossel = instituicoes.length > INSTITUICOES_MIN_PARA_GIRAR;

  function rolarCarrossel(ref, direcao) {
    const el = ref.current;
    if (!el) return;
    const cartao = el.querySelector('.campaign-card');
    const passo = cartao ? cartao.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: direcao * passo, behavior: 'smooth' });
  }

  return (
    <div>
      <Header active="home" />

      <div className="hero">
        <div>
          <div className="eyebrow eyebrow-line">Confiança · Transparência · Solidariedade</div>
          <h1>Pequenas ações movem <span>grandes transformações</span></h1>
          <p className="lead">
            Projeto que conecta doadores e voluntários a ONGs. Acompanhe o impacto e faça parte de causas reais.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-blush" to="/campanhas">Fazer uma doação</Link>
            <Link className="btn btn-line" to="/voluntariado">Quero ser voluntário</Link>
          </div>
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <div className="feature-main">
            <div className="feature-top">
              <span className="feature-kicker">Como funciona</span>
              <span className="feature-counter">
                <b>{String(slide + 1).padStart(2, '0')}</b> / {String(FEATURES.length).padStart(2, '0')}
              </span>
            </div>
            <div className="feature-body" key={slide}>
              <div className="feature-heading">
                <div className="feature-logo">{(() => { const Icone = FEATURES[slide].Icon; return <Icone />; })()}</div>
                <h3>{FEATURES[slide].title}</h3>
              </div>
              <p>{FEATURES[slide].text}</p>
            </div>
            <div className="feature-nav">
              <button className="feature-arrow" aria-label="Anterior" onClick={prevSlide}>‹</button>
              <button className="feature-arrow" aria-label="Próximo" onClick={nextSlide}>›</button>
            </div>
          </div>
          <div className="feature-list">
            {FEATURES.map((f, i) => (
              <button
                key={f.title}
                className={`feature-list-item${i === slide ? ' active' : ''}`}
                onClick={() => setSlide(i)}
              >
                <span className="feature-list-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="feature-list-title">{f.title}</span>
                <span className="feature-list-bar">
                  {i === slide && <span key={slide} className="feature-list-fill" style={{ animationDuration: `${SLIDE_MS}ms` }} />}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="section" style={{ paddingBottom: 40 }}>
        <h2>Dados da plataforma</h2>
        <div className="stats-bar">
          <div className="stats-bar-item"><div className="num"><NumeroAnimado valor={estatisticas?.campanhasAtivas} /></div><div className="lbl">Campanhas ativas</div></div>
          <div className="stats-bar-item"><div className="num"><NumeroAnimado valor={estatisticas?.totalArrecadado} formatar={formatarMoedaCompacta} /></div><div className="lbl">Quantidade captada</div></div>
          <div className="stats-bar-item"><div className="num"><NumeroAnimado valor={estatisticas?.totalVagasVoluntariado} /></div><div className="lbl">Vagas de voluntariado</div></div>
          <div className="stats-bar-item"><div className="num"><NumeroAnimado valor={estatisticas?.totalOngs} /></div><div className="lbl">ONGs cadastradas na plataforma</div></div>
        </div>

        <div className="section-head">
          <h2>Campanhas de Doação em Destaque</h2>
          <Link className="see-all-link" style={{ fontSize: 13, fontWeight: 700 }} to="/campanhas">Ver todas →</Link>
        </div>
        {carregando && <div className="page-loading">Carregando campanhas...</div>}
        {!carregando && campanhas.length === 0 && <div className="page-empty">Nenhuma campanha disponível no momento.</div>}
        {!carregando && campanhas.length > 0 && (
          <div className="carousel">
            <button className="carousel-arrow carousel-arrow-left" aria-label="Anterior" onClick={() => rolarCarrossel(campanhasRowRef, -1)}>‹</button>
            <div className="campaign-grid campaign-row" ref={campanhasRowRef}>
              {campanhas.map((c) => <CampaignCard key={c.id} campanha={c} />)}
            </div>
            <button className="carousel-arrow carousel-arrow-right" aria-label="Próximo" onClick={() => rolarCarrossel(campanhasRowRef, 1)}>›</button>
          </div>
        )}

        <hr className="section-divider" />

        <div className="section-head" style={{ marginTop: 28 }}>
          <h2>Campanhas de Voluntariado em Destaque</h2>
          <Link className="see-all-link" style={{ fontSize: 13, fontWeight: 700 }} to="/voluntariado">Ver todas →</Link>
        </div>
        {carregandoVagas && <div className="page-loading">Carregando vagas...</div>}
        {!carregandoVagas && vagas.length === 0 && <div className="page-empty">Nenhuma vaga disponível no momento.</div>}
        {!carregandoVagas && vagas.length > 0 && (
          <div className="carousel">
            <button className="carousel-arrow carousel-arrow-left" aria-label="Anterior" onClick={() => rolarCarrossel(vagasRowRef, -1)}>‹</button>
            <div className="campaign-grid campaign-row" ref={vagasRowRef}>
              {vagas.map((v) => <VolunteerCard key={v.id} vaga={v} />)}
            </div>
            <button className="carousel-arrow carousel-arrow-right" aria-label="Próximo" onClick={() => rolarCarrossel(vagasRowRef, 1)}>›</button>
          </div>
        )}
      </div>

      {instituicoes.length > 0 && (
        <div className="section" style={{ paddingBottom: 40 }}>
          <div className="section-head">
            <h2>Instituições Cadastradas</h2>
            <Link className="see-all-link" style={{ fontSize: 13, fontWeight: 700 }} to="/instituicoes">Ver todas →</Link>
          </div>
          <div className={`institution-marquee${girarCarrossel ? '' : ' institution-marquee-static'}`}>
            <div className="institution-marquee-track">
              {(girarCarrossel ? [...instituicoes, ...instituicoes] : instituicoes).map((inst, i) => (
                <InstitutionAvatarItem key={`${inst.id}-${i}`} instituicao={inst} />
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
