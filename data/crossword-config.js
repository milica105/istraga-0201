/* ============================================================
   SLUČAJ 04: TAJNA UKRŠTENICA

   Kako se popunjava:
   - rec    : velikim slovima, bez razmaka. Svako slovo je jedno
              polje (LJ, NJ i DŽ zauzimaju dva polja).
   - opis   : pitanje koje Sara vidi.
   - red    : red prvog slova, brojano odozgo od 1.
   - kolona : kolona prvog slova, brojano sleva od 1.
   - smer   : "vodoravno" ili "uspravno".

   Brojeve polja igra dodeljuje sama.
   Ako se slova ne slažu, reči nisu povezane ili skrivena polja ne
   daju traženu reč, umesto igre se pojavljuje spisak grešaka.
   Za telefon je najbolje da mreža nema više od 12 kolona.

   ============================================================ */
window.CROSSWORD_CONFIG = {
  primer: false,

  /* Koliko reči ukrštenica ima. Ako dodaš dvanaestu, upiši 12. */
  brojReci: 11,

  reci: [
    { rec: "LJUBIMAC",    red: 1,  kolona: 1,  smer: "vodoravno", opis: "Omiljeni kafić" },
    { rec: "BENTO",       red: 1,  kolona: 4,  smer: "uspravno",  opis: "Mala torta koja je postala veliki trend" },
    { rec: "BOBI",        red: 2,  kolona: 9,  smer: "uspravno",  opis: "Naš poseban nadimak" },
    { rec: "ZORANA",      red: 2,  kolona: 11, smer: "uspravno",  opis: "Tvoja najbolja drugarica" },
    { rec: "FOTOGRAFIJA", red: 5,  kolona: 1,  smer: "vodoravno", opis: "Način da sačuvamo trenutke" },
    { rec: "OSMEH",       red: 5,  kolona: 2,  smer: "uspravno",  opis: "Nešto što želim da imaš svakog dana" },
    { rec: "AVANTURA",    red: 5,  kolona: 7,  smer: "uspravno",  opis: "Ono što počinje kada izađemo iz svakodnevice" },
    { rec: "MUZIKA",      red: 7,  kolona: 2,  smer: "vodoravno", opis: "Nešto što ulepšava svaki trenutak" },
    { rec: "KAFA",        red: 9,  kolona: 9,  smer: "uspravno",  opis: "Piće bez kog ne započinješ dan" },
    { rec: "LJUBAV",      red: 10, kolona: 5,  smer: "vodoravno", opis: "Nešto što ne moraš da objašnjavaš da bi se osetilo" },
    { rec: "SARA",        red: 12, kolona: 6,  smer: "vodoravno", opis: "Glavna junakinja današnje avanture" },
  ],

  /* Skrivena poruka. Polja su navedena REDOM kojim se čitaju.
     Svako polje mora da pripada nekoj reči iz spiska. */
  skrivenaRec: "ZARA",
  skrivenaPolja: [
    { red: 7,  kolona: 4 },   // Z  (iz MUZIKA)
    { red: 10, kolona: 9 },   // A  (iz LJUBAV i KAFA)
    { red: 5,  kolona: 6 },   // R  (iz FOTOGRAFIJA)
    { red: 7,  kolona: 11 }   // A  (iz ZORANA)
  ]
};
