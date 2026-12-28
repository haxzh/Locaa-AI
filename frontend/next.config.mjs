import webpack from "webpack";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || process.env.VITE_API_BASE_URL || "http://localhost:5000";
const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || "";

const nextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  webpack(config) {
    config.plugins.push(new webpack.DefinePlugin({
      "import.meta.env.VITE_API_BASE_URL": JSON.stringify(apiBase),
      "import.meta.env.VITE_GOOGLE_CLIENT_ID": JSON.stringify(googleClientId)
    }));
    return config;
  }
};

export default nextConfig;
