// Canal de denuncias: es confidencial y ahí no corre ninguna medición
// (app/plugins/analytics.client.js) ni se pide permiso para medir.
export const isPrivateRoute = (path) => /^\/denuncias(\/|$)/i.test(path);
