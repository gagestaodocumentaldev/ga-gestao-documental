import Image from "next/image";

const AppFooter = () => {
  return (
    <div className="layout-footer">
      <Image
        src="/assets/image_login.jpg"
        alt="Logo"
        width={20}
        height={20}
        priority
        className="mr-2"
      />
      <span className="font-medium ml-2">GA Soluções Empresariais</span>
      <span className="text-color-secondary text-sm ml-3">
        v{process.env.NEXT_PUBLIC_VERSAO_APP}
      </span>
    </div>
  );
};

export default AppFooter;
