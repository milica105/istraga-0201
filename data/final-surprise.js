/* ============================================================
   ZAVRŠNICA: TAJNA DESTINACIJA

   Popuni polja između navodnika. Prazno polje se ne prikazuje.
   Dok je  primer: true  na sajtu se vidi šta još treba upisati.
   Kada završiš, stavi  primer: false
   ============================================================ */
window.FINAL_SURPRISE = {
  primer: false,

  destinacija: "",           // naziv grada ili mesta
  drzava: "",                // opciono
  datum: "",                 // kako želiš da piše, npr. "od petka do nedelje"

  fotografija: "",           // opciono, npr. "assets/photos/destination.jpg"
  potpisFotografije: "",     // rukom pisan potpis ispod fotografije

  /* Karte za putovanje. Dodaj ili obriši blok { ... } po želji. */
  karte: [
    {
      putnik: "SARA",
      od: "",
      do: "",
      datum: "",
      vreme: "",
      let: "",               // broj leta, voza ili autobusa
      sediste: "",
      slika: "assets/photos/karta.jpg"   // kada postoji slika karte, prikazuje se ona umesto polja iznad
    }
  ],

  /* Polje za grebanje ispod karte. Obriši tekst u  otkriva: ""  i polje se ne prikazuje. */
  grebanje: {
    poziv: "Ogrebi zlatno polje i otkrij destinaciju.",
    uvod: "Naša sledeća destinacija je…",  // zameni poziv kada je sve ogrebano
    /* Lažne destinacije, redom, pre prave. Obriši blok { ... } i ta šala se preskače. */
    lazne: [
      {
        otkriva: "Island!",
        dugme: "Klikni za detalje",
        detalji: "Jednog dana, ali ne sada.",
        ponovo: "Ogrebi ponovo",
        poziv: "Dobro, sada ozbiljno. Ogrebi još jednom."
      },
      {
        otkriva: "Kuhinja!",
        podnaslov: "Idi peri sudove.",
        dugme: "Molim?!",
        detalji: "Šalim se!",
        ponovo: "Ogrebi poslednji put",
        poziv: "Sada stvarno. Časna detektivska."
      }
    ],
    otkriva: "I dalje tajna!",             // piše ispod zlata, najviše oko 16 slova
    posle: "Nemam pojma ni ja."            // pojavi se kada je sve ogrebano
  },

  /* Diploma, pojavi se posle poslednjeg grebanja. Obriši  zvanje: ""  i ne prikazuje se. */
  diploma: {
    izdaje: "Odeljenje za rođendanske misterije",
    ime: "Sara",
    zvanje: "Glavna detektivka za poklone, osmehe i krađu srca",
    tekst: "Za četiri rešena slučaja, jedan otvoren sef i nula uspešnih odustajanja.",
    nagrada: "Neograničen broj zagrljaja, bez roka trajanja.",
    sitno: "Diploma važi doživotno. Vraćanje i zamena detektivke nisu mogući, a niko to i ne želi.",
    potpis: "Bobi"
  },

  /* Pismo u koverti */
  pismo: [
    "Draga Saro,",
    "Uspela si da rešiš sve slučajeve i pronađeš nestali poklon.",
    "Ali zapravo, najlepši deo ove priče tek počinje.",
    "Spremi se za novu avanturu, nove uspomene i jedno putovanje koje ćemo pamtiti."
  ],

  /* Dodatne lične poruke na samom kraju, svaka u svom redu */
  licnePoruke: [],
  potpis: ""
};
