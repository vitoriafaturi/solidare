import Header from '../components/Header';
import Footer from '../components/Footer';

export default function Contact() {
  return (
    <div>
      <Header active="contato" />

      <div className="hero">
        <div>
          <div className="eyebrow">Fale conosco</div>
          <h1>Estamos aqui para <span>ajudar</span></h1>
          <p className="lead">
            Dúvidas, sugestões ou parcerias? Envie uma mensagem e nossa equipe retorna em breve.
          </p>
        </div>
      </div>

      <Footer />
    </div>
  );
}
