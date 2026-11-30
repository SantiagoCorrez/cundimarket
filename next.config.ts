import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Los formularios envían las fotos dentro de la petición (negocio: hasta 5; inmueble y
      // servicio: hasta 5; hoja de vida: 1). Con el límite por defecto de 1 MB, registrar un
      // negocio con fotos de celular fallaba con "Body exceeded 1 MB limit".
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
