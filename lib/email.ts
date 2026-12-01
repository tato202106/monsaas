// Vérification de format partagée entre le navigateur et le serveur.
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailValide(email: string): boolean {
  return email.length <= 254 && EMAIL_REGEX.test(email);
}
