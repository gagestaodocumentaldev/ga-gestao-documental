import LogoGa from "@/components/logoGa";

const AppFooter = () => {
  return (
    <div className="layout-footer gap-3">
      <LogoGa tamanho={24} />
      <span className="text-color-secondary text-sm">v{process.env.NEXT_PUBLIC_VERSAO_APP}</span>
    </div>
  );
};

export default AppFooter;
