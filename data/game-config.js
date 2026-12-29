/* ============================================================
   OSNOVNA PODEŠAVANJA IGRE
   Ovde se menjaju tekstovi, cifre i zvuk. Ostalo je u drugim
   fajlovima u folderu data/.
   ============================================================ */
window.GAME_CONFIG = {
  brojDosijea: "0201",
  osoba: "SARA",

  /* Cifre redom po slučajevima. Zajedno čine šifru sefa.
     Šifra se NIGDE drugde ne upisuje, pa ne može doći do greške. */
  slucajevi: [
    {
      broj: 1,
      igra: "timeline",
      naslov: "Arhiva uspomena",
      cifra: "2",
      cilj: "Neko je pomešao naše fotografije. Vrati ih u red, od najstarije do najnovije.",
      uputstvo: [
        "Prevuci fotografiju iz trake na broj. Možeš i da dodirneš fotografiju, pa mesto.",
        "Dve postavljene fotografije zameniš tako što dodirneš jednu, pa drugu.",
        "Lupa u uglu uvećava fotografiju. Nema žurbe, vreme se ne meri."
      ],
      poruka: "12 trenutaka. Jedna priča. I još mnogo uspomena koje nas čekaju.",
      /* slika na mapi kada je slučaj rešen */
      slikaNaMapi: "assets/photos/timeline/timeline-12.jpg"
    },
    {
      broj: 2,
      igra: "wordsearch",
      naslov: "Lov na reči",
      cifra: "5",
      cilj: "U ovoj mreži krije se šest reči koje nešto znače baš nama. Pronađi ih sve.",
      uputstvo: [
        "Prevuci prstom od prvog do poslednjeg slova. Možeš i da dodirneš prvo, pa poslednje slovo.",
        "Reči idu vodoravno, uspravno i ukoso, unapred ili unazad."
      ],
      poruka: "Uspešno si pronašla sve skrivene reči. Ali izgleda da postoji još jedan trag...",
      /* Trag za fizički poklon. Odgovor se namerno ne nalazi na sajtu. */
      trag: "Šta koristiš da ne izgledaš izgužvano?",
      tragNapomena: "Pronađi šta se tamo krije, pa nastavi istragu."
    },
    {
      broj: 3,
      igra: "puzzle",
      naslov: "Složi našu fotografiju",
      cifra: "1",
      cilj: "Važan dokaz je isečen na 36 delova. Sastavi ga za pet minuta.",
      uputstvo: [
        "Prevuci deo na drugi deo i zameniće mesta. Možeš i da dodirneš jedan, pa drugi.",
        "Deo koji legne na svoje mesto ostaje zalepljen.",
        "Ako vreme istekne, ništa se ne gubi. Slažeš dalje bez sata."
      ],
      poruka: "Neke stvari imaju najlepši oblik tek kada se svi delovi spoje.",
      slikaNaMapi: "assets/photos/puzzle.jpg"
    },
    {
      broj: 4,
      igra: "crossword",
      naslov: "Tajna ukrštenica",
      cifra: "0",
      cilj: "Reši sve reči. Tek tada će ukrštenica pokazati šta skriva.",
      uputstvo: [
        "Dodirni polje ili opis i kucaj. Drugi dodir na isto polje menja smer.",
        "Tačna reč se sama zaključava. Možeš da kucaš i bez kvačica: C umesto Č, S umesto Š."
      ],
      poruka: "Otkrivena je skrivena poruka. Izgleda da ova istraga ima još jedan fizički trag."
    }
  ],

  /* Uslovi korišćenja, pre početka istrage. Obriši sve stavke i preskaču se. */
  uslovi: {
    naslov: "Uslovi korišćenja",
    stavke: [
      "Prihvatam da je Bobi uvek u pravu.",
      "Neću guglati odgovore. Odeljenje sve vidi.",
      "Za svaki rešen slučaj sleduje jedan zagrljaj. Naplaćuje se odmah.",
      "Smejanje naglas je dozvoljeno. Suze samo radosnice."
    ],
    da: "Prihvatam",
    ne: "Ne prihvatam",
    odbijeno: "Pogrešan odgovor. Probaj ponovo.",
    neDrugiPut: "Prihvatam, ali nevoljno"
  },

  /* Dugme ispod svake igre. Poruke idu redom na svaki dodir, pa ispočetka.
     Obriši tekst u  dugme: ""  i dugme se ne prikazuje. */
  odustajanje: {
    dugme: "Odustajem",
    poruke: [
      "Nema odustajanja!",
      "Rekla sam: nema odustajanja.",
      "Lepo pokušavaš. Nema.",
      "Saro. Ne.",
      "Ovo dugme ne radi ništa."
    ]
  },

  puzzle: {
    slika: "assets/photos/puzzle.jpg",
    redova: 6,
    kolona: 6,
    sekundi: 300,
    zakljucajTacne: true   // false = ni tačni delovi se ne lepe (mnogo teže)
  },

  /* Zvuci se prave sami u telefonu. Ako želiš svoj fajl, upiši
     putanju, npr. klik: "assets/sounds/klik.mp3". Prazno = ugrađeni zvuk. */
  zvuci: {
    klik: "",
    rec: "",
    tacno: "",
    greska: "",
    otkljucavanje: "",
    sef: "",
    koverta: "",
    kraj: ""
  }
};
