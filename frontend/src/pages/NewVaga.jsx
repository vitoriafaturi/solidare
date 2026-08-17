import Header from '../components/Header';
import Footer from '../components/Footer';

export default function NewVaga() {
  return (
    <div>
      <Header active="voluntariado" />
      <div className="section" style={{ maxWidth: 640, margin: '0 auto', paddingBottom: 60 }}>
        <div className="section-head">
          <h2>Nova vaga de voluntariado</h2>
        </div>
      </div>
      <Footer />
    </div>
  );
}
