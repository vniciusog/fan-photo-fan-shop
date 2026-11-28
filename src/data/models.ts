import coluna from "@/assets/galeria/v3690.jpg.asset.json";
import mesa from "@/assets/galeria/v3694.jpg.asset.json";

export const models = [
  { name: "Ventilador de Coluna Polishop 180W 8 Pás 40cm 3 Velocidades Silencioso", short: "Ventilador de Coluna Polishop", img: coluna.url, old: 299.9, price: 68.78, off: 80 },
  { name: "Ventilador Mesa e Parede Polishop 8 Pás 3 Velocidades Silencioso", short: "Ventilador Mesa e Parede Polishop", img: mesa.url, old: 159.9, price: 46.98, off: 80 },
];
export const volts = ["127v", "220v", "Bivolt"];
export const brl = (n: number) => n.toFixed(2).replace(".", ",");
