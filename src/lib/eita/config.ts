// Eitaa API Configuration
export const EITAYAR_TOKEN = process.env.EITAYAR_TOKEN || "";
export const EITAYAR_BASE_URL = `https://eitaayar.ir/api/${EITAYAR_TOKEN}`;

if (!EITAYAR_TOKEN) {
  console.warn(
    "EITAYAR_TOKEN is not set. Eitaa integration will not work properly."
  );
}
