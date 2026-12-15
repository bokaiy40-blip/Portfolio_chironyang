export const english = location.pathname.startsWith('/en/')
export const t = (zh: string, en: string) => english ? en : zh
