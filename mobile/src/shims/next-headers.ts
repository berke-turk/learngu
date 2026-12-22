/** Çerezlerin yerine localStorage: yalnızca aktif profil için kullanılıyor (lib/profile.ts). */
const key = (name: string) => `cookie.${name}`;

export async function cookies() {
  return {
    get(name: string) {
      const value = localStorage.getItem(key(name));
      return value === null ? undefined : { name, value };
    },
    has: (name: string) => localStorage.getItem(key(name)) !== null,
    set: (name: string, value: string) => localStorage.setItem(key(name), value),
    delete: (name: string) => localStorage.removeItem(key(name)),
  };
}

export async function headers() {
  return new Headers({ "accept-language": navigator.languages.join(",") });
}
