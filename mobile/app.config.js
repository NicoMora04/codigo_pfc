function validatePublicUrl(name, path) {
  const value = process.env[name];
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Configurá ${name} con una URL HTTPS válida.`);
  }

  if (
    url.protocol !== 'https:' || url.username || url.password ||
    url.search || url.hash || url.pathname.replace(/\/+$/, '') !== path ||
    url.hostname === 'localhost' || url.hostname.endsWith('.localhost')
  ) {
    throw new Error(`Configurá ${name} con el dominio público HTTPS y la ruta ${path || '/'}.`);
  }
}

module.exports = ({ config }) => {
  if (['direct-apk', 'production'].includes(process.env.EAS_BUILD_PROFILE)) {
    validatePublicUrl('EXPO_PUBLIC_API_URL', '/api');
    validatePublicUrl('EXPO_PUBLIC_WEB_URL', '');
  }

  return {
    ...config,
    android: {
      ...config.android,
      googleServicesFile: process.env.GOOGLE_SERVICES_JSON || './google-services.json',
    },
  };
};
