import { useEffect, useRef, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import LogoMark from '../components/Logo';
import { DonationIcon, HandshakeIcon, TransformIcon } from '../components/FeatureIcons';

const PERFIS = [
  {
    id: 'doadores',
    titulo: 'Doadores',
    resumo: 'Doe para causas em que você acredita e acompanhe para onde o dinheiro vai.',
    Icon: DonationIcon,
    passos: [
      { titulo: 'Escolha', texto: 'Encontre uma campanha por causa ou instituição.' },
      { titulo: 'Doe', texto: 'Pague via PIX pelo QR Code da própria instituição e anexe o comprovante.' },
      { titulo: 'Acompanhe', texto: 'Veja a confirmação, as atualizações e a prestação de contas da campanha.' },
    ],
  },
  {
    id: 'voluntarios',
    titulo: 'Voluntários',
    resumo: 'Doe seu tempo em ações presenciais e construa sua reputação como voluntário.',
    Icon: HandshakeIcon,
    passos: [
      { titulo: 'Encontre', texto: 'Explore vagas com data, local e requisitos.' },
      { titulo: 'Inscreva-se', texto: 'Escolha o horário em que pode participar e envie sua inscrição.' },
      { titulo: 'Avalie', texto: 'Depois da atividade, avalie a instituição e receba a avaliação dela.' },
    ],
  },
  {
    id: 'instituicoes',
    titulo: 'Instituições',
    resumo: 'Ganhe visibilidade, receba apoio e mostre o resultado do seu trabalho.',
    Icon: TransformIcon,
    passos: [
      { titulo: 'Apresente-se', texto: 'Cadastre sua ONG com CNPJ e conte sua história e equipe.' },
      { titulo: 'Publique', texto: 'Crie campanhas de arrecadação e vagas de voluntariado.' },
      { titulo: 'Preste contas', texto: 'Confirme doações, gerencie inscrições e publique notas de gastos.' },
    ],
  },
];

function IconeComprovante() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}

function IconeEscudo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconeRecibo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2z" />
      <path d="M8 9h8M8 13h6" />
    </svg>
  );
}

function IconeEstrela() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z" />
    </svg>
  );
}

const PILARES = [
  {
    titulo: 'Comprovante verificado',
    texto: 'Cada doação é enviada com o comprovante do banco, que passa por uma leitura automática antes da análise da instituição.',
    Icon: IconeComprovante,
  },
  {
    titulo: 'Confirmação da instituição',
    texto: 'O valor só entra no total arrecadado depois que a instituição confirma o recebimento. Recusas precisam de justificativa.',
    Icon: IconeEscudo,
  },
  {
    titulo: 'Prestação de contas',
    texto: 'As instituições publicam notas e comprovantes de gastos, com valor e data, direto na página da campanha.',
    Icon: IconeRecibo,
  },
  {
    titulo: 'Avaliações reais',
    texto: 'Doadores e voluntários avaliam as instituições, e as instituições avaliam os voluntários ao fim de cada atividade.',
    Icon: IconeEstrela,
  },
];

// Revela o bloco com uma animacao quando ele entra na tela.
function Revelar({ children, atraso = 0 }) {
  const ref = useRef(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisivel(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        setVisivel(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`about-reveal${visivel ? ' visivel' : ''}`} style={{ transitionDelay: `${atraso}ms` }}>
      {children}
    </div>
  );
}

export default function About() {
  const [perfilAtivo, setPerfilAtivo] = useState(PERFIS[0].id);
  const perfil = PERFIS.find((p) => p.id === perfilAtivo);

  return (
    <div>
      <Header active="sobre" />

      <div className="about-hero">
        <div className="about-hero-texto">
          <div className="eyebrow">Sobre a plataforma</div>
          <h1>Conheça mais sobre o <span>projeto</span></h1>
          <p className="lead">
            O Solidare nasceu para aproximar quem quer ajudar de quem precisa de ajuda. Reunimos doadores,
            voluntários e ONGs em um só lugar, com transparência em cada etapa.
          </p>
          <div className="about-hero-palavras">
            <span>Doe</span>
            <span>Participe</span>
            <span>Transforme</span>
          </div>
        </div>
        <div className="about-hero-arte" aria-hidden="true">
          <div className="about-hero-logo"><LogoMark /></div>
        </div>
      </div>

      <div className="section about-section">
        <Revelar>
          <div className="card about-mission">
            <div>
              <div className="eyebrow">Nossa missão</div>
              <h2>Confiança para quem doa, visibilidade para quem faz</h2>
            </div>
            <div className="about-mission-texto">
              <p>
                Muitas instituições fazem um trabalho essencial, mas têm dificuldade em ser encontradas e em mostrar
                o resultado do que fazem. Do outro lado, muita gente quer contribuir, mas não sabe em quem confiar.
              </p>
              <p>
                O Solidare conecta esses dois lados: facilita doar e se voluntariar, e dá às instituições as
                ferramentas para prestar contas e construir confiança com quem as apoia.
              </p>
            </div>
          </div>
        </Revelar>
      </div>

      <div className="section about-section">
        <Revelar>
          <div className="section-head"><h2>Como funciona</h2></div>
          <div className="card about-como">
            <div className="about-tabs" role="tablist" aria-label="Escolha um perfil">
              {PERFIS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={p.id === perfilAtivo}
                  className={`about-tab${p.id === perfilAtivo ? ' ativo' : ''}`}
                  onClick={() => setPerfilAtivo(p.id)}
                >
                  <span className="about-tab-icon"><p.Icon /></span>
                  {p.titulo}
                </button>
              ))}
            </div>

            <div className="about-como-conteudo" key={perfil.id} role="tabpanel">
              <p className="about-como-resumo">{perfil.resumo}</p>
              <ol className="about-passos">
                {perfil.passos.map((passo, i) => (
                  <li key={passo.titulo} style={{ animationDelay: `${i * 110}ms` }}>
                    <span className="about-passo-num">{i + 1}</span>
                    <h3>{passo.titulo}</h3>
                    <p>{passo.texto}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Revelar>
      </div>

      <div className="section about-section" style={{ paddingBottom: 56 }}>
        <Revelar>
          <div className="section-head"><h2>Transparência em cada etapa</h2></div>
        </Revelar>
        <div className="about-pilares">
          {PILARES.map(({ titulo, texto, Icon }, i) => (
            <Revelar key={titulo} atraso={i * 90}>
              <div className="card about-pilar">
                <div className="about-pilar-topo">
                  <span className="about-pilar-icon"><Icon /></span>
                  <span className="about-pilar-num">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </div>
            </Revelar>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
