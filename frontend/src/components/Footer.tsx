// src/components/Footer.tsx
const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-muted text-foreground text-center py-6 mt-8 border-t border-border">
      <div className="container mx-auto px-4">
        <p className="text-lg font-semibold">
          © {year} Karamelo Inventarios. Todos los derechos reservados.
        </p>

        <p className="text-sm mt-2 text-muted-foreground">
          Desarrollado por{" "}
          <span className="font-medium text-foreground">Cristian Felipe Aguilera Rodríguez</span> y{" "}
          <span className="font-medium text-foreground">Cristian David Ballesteros Giraldo</span>
        </p>

        <p className="text-sm mt-1 text-muted-foreground">
          Proyecto Universitario{" "}
          <span className="font-bold text-foreground">UNICUCES {year}</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
