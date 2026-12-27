export const rezultat = (zapis, greske) => ({
  zapis,
  greske,
  ispravno: Object.keys(greske).length === 0,
});

export const greskaVremena = ({ pocetak, kraj }) =>
  kraj > pocetak ? {} : { kraj: 'Kraj mora biti nakon početka.' };
