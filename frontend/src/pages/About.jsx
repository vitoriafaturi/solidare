import Header from '../components/Header';
import Footer from '../components/Footer';


export default function About() {
  return (
    <div>
      <Header active="sobre" />

      <div className="hero">
        <div>
          <div className="eyebrow">Sobre a plataforma</div>
           <h1>Conheça mais sobre o <span>projeto</span></h1>
        </div>
      </div>


      <Footer />
    </div>
  );
}
