import SupportButton from './SupportButton';

export default function Footer() {
  return (
    <>
      <footer className="site-footer"></footer>
      <div className="dev-block">
        <span className="muted">Em breve: dados da equipe de desenvolvimento e donos da plataforma</span>
      </div>
      <SupportButton />
    </>
  );
}
