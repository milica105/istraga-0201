/* ============================================================
   SLUČAJ 01: ARHIVA USPOMENA

   1. Svoje fotografije nazovi timeline-01.jpg do timeline-12.jpg
      i stavi ih u assets/photos/timeline/
   2. Kada zameniš sve fotografije, stavi  primer: false
   3. "opis" je opcioni potpis (npr. "Prvi izlet"). Vidi se tek
      kada je slučaj rešen, pa ne može da oda redosled.
   4. "polozaj" kaže koji deo slike se vidi u malom kvadratu:
      "50% 0%" je vrh, "50% 100%" dno. Lupa uvek prikazuje celu sliku.
   ============================================================ */
window.TIMELINE_CONFIG = {
  primer: false,
  folder: "assets/photos/timeline/",

  fotografije: [
    { id: "01", fajl: "timeline-01.jpg", opis: "", polozaj: "44% 50%" },
    { id: "02", fajl: "timeline-02.jpg", opis: "", polozaj: "50% 78%" },
    { id: "03", fajl: "timeline-03.jpg", opis: "", polozaj: "50% 50%" },
    { id: "04", fajl: "timeline-04.jpg", opis: "", polozaj: "50% 90%" },
    { id: "05", fajl: "timeline-05.jpg", opis: "", polozaj: "50% 62%" },
    { id: "06", fajl: "timeline-06.jpg", opis: "", polozaj: "50% 74%" },
    { id: "07", fajl: "timeline-07.jpg", opis: "", polozaj: "50% 57%" },
    { id: "08", fajl: "timeline-08.jpg", opis: "", polozaj: "50% 91%" },
    { id: "09", fajl: "timeline-09.jpg", opis: "", polozaj: "50% 50%" },
    { id: "10", fajl: "timeline-10.jpg", opis: "", polozaj: "74% 50%" },
    { id: "11", fajl: "timeline-11.jpg", opis: "", polozaj: "50% 74%" },
    { id: "12", fajl: "timeline-12.jpg", opis: "", polozaj: "50% 98%" },
  ],

  /* Tačan redosled, od najstarije do najnovije.
     Ako su fajlovi već numerisani hronološki, ovo ne diraš. */
  tacanRedosled: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]
};
