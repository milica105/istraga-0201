/* ============================================================
   BONUS AVANTURA: ROĐENDANSKA TORTA
   Svi tekstovi i izbori su ovde. Slobodno menjaj tekst između
   navodnika. Oznake (id) nemoj da menjaš, po njima se crta torta.
   ============================================================ */
window.TORTA_CONFIG = {
  dugmeNaMapi: { malo: "BONUS SLUČAJ", veliko: "Nešto miriše...", poziv: "Dodirni tortu" },

  uvod: {
    naslov: "Saro, da li si stvarno mislila da će rođendan da prođe bez torte?",
    tekst: [
      "Ovoga puta nećemo ti samo doneti tortu. Ovoga puta ćeš je sama napraviti!",
      "Ne brini, nema pogrešnih odgovora, nema neuspelih recepata i nema razloga za paniku. Ti si danas glavna poslastičarka, a mi ćemo se pobrinuti da sve bude... zanimljivo."
    ],
    dugme: "KRENI SA PRAVLJENJEM! ŠTA ČEKAŠ?"
  },

  /* Na ekranu su svi sastojci izmešani zajedno; grupe su ovde samo radi preglednosti.
     Poruka (treće polje) se prikazuje samo kada se izabere taj sastojak. */
  kategorije: [
    { naslov: "Osnovni sastojci", stavke: [
      ["brasno", "Brašno"], ["med", "Med"], ["secer", "Šećer"], ["jaja", "Jaja"], ["maslac", "Maslac"], ["soda", "Soda bikarbona"],
      ["vanilin", "Vanilin šećer"], ["kakao", "Kakao"], ["kondenzovano", "Kondenzovano mleko"], ["karamel", "Karamelizovano kondenzovano mleko"], ["orasi", "Orasi"]] },
    { naslov: "Dodaci", stavke: [
      ["pistaci", "Pistaći"], ["jagode", "Jagode"], ["ananas", "Ananas"], ["nutela", "Nutela"], ["lesnik", "Lešnik"],
      ["so", "So"], ["mleko", "Mleko"], ["kikiriki", "Puter od kikirikija"], ["jabuka", "Jabuka"]] },
    { naslov: "Sumnjivi sastojci", stavke: [
      ["pivo", "Pivo", "Poslastičarka je očigledno raspoložena za eksperimentisanje."],
      ["slanina", "Slanina", "Saro, ovo je hrabar potez. Gordon Ramsay upravo oseća neku nelagodu."],
      ["kecap", "Kečap", "Zanimljiv izbor! Jesi li sigurna da pravimo tortu, a ne pljeskavicu?"],
      ["beliluk", "Beli luk", "Romantična rođendanska torta sa aromom belog luka. Zašto da ne?"],
      ["crniluk", "Crni luk", "Prva torta zbog koje se plače i pre nego što se proba."],
      ["krastavci", "Kiseli krastavci", "Neko bi rekao da ovo nije normalno. Mi podržavamo kreativnost."],
      ["masline", "Masline", "Torta upravo traži sto sa pogledom na more."],
      ["tunjevina", "Tunjevina", "Ovo više nije recept. Ovo je eksperiment."],
      ["majonez", "Majonez", "Saro, to nije šlag. Ali ko smo mi da sudimo."],
      ["pomfrit", "Pomfrit", "Odlično. Sada je torta i glavno jelo i prilog."],
      ["cips", "Čips", "Konačno torta koja krcka. Komšije će čuti svaki zalogaj."],
      ["kokice", "Kokice", "Torta i bioskop u istom tanjiru. Praktično, Saro."],
      ["kackavalj", "Kačkavalj", "Čizkejk, ali shvaćen potpuno bukvalno."],
      ["virsle", "Viršle", "Neko slavi rođendan, neko pravi roštilj. Ti uspevaš oba."],
      ["pasulj", "Pasulj", "Ova torta će očigledno imati i muzičku pratnju."],
      ["kukuruz", "Kukuruz", "Zrno po zrno, naučna senzacija."],
      ["kola", "Coca-Cola", "Mehurići umesto praška za pecivo. Hemičari hvataju beleške."],
      ["espresso", "Espresso", "Torta koja neće zaspati do utorka."],
      ["paprika", "Ljuta paprika", "Svećice možda neće ni trebati. Torta će goreti sama."],
      ["pica", "Parče pice", "Torta sa ukusom pice ili pica sa ukusom torte? Filozofsko pitanje, Saro."],
      ["led", "Led", "Led u rernu. Ovo još niko nije pokušao dvaput."]] }
  ],
  sastojciNaslov: "Šta ide u tortu?",
  sastojciTekst: "Biraj koliko god želiš, Saro. Sve što dodirneš završiće na torti.",
  bezSastojaka: "Saro, torta od vazduha jeste dijetalna, ali ubaci bar jedan sastojak.",
  sastojciDugme: "SVE SAM UBACILA. ŠTA SAD?",

  /* Šest poruka po 5 sekundi = tačno 30 sekundi */
  mesanjeSekundi: 30,
  mesanje: [
    "Prvo ubacujemo sve sastojke. Da, baš sve. Nećemo sada da diskriminišemo kečap.",
    "Mešamo lagano... mada sa ovom kombinacijom možda je bolje da mešamo brzo.",
    "Dodajemo još malo ljubavi. I možda malo brašna, ako smo ga se setili.",
    "Mikser radi punom parom. Komšije su već zabrinute.",
    "Miris je... jedinstven. Nismo sigurni da li je to dobro.",
    "Još malo strpljenja! Michelin zvezdica je možda bliže nego što mislimo."
  ],
  gotovo: "Čestitamo! Upravo si napravila nešto što nauka još nije uspela da objasni.",

  oblici: [["krug", "Okrugla"], ["srce", "Srce"], ["kvadrat", "Kvadrat"], ["pravougaonik", "Pravougaona"], ["zvezda", "Zvezda"]],
  fondan: [["Krem", "#F3E3C3"], ["Teal / petrol", "#1F6B6D"], ["Roze", "#F2A7B5"], ["Narandžasta", "#EE8A48"], ["Ljubičasta", "#9A7BB8"], ["Plava", "#7FB0D6"], ["Zelena", "#8DB580"]],
  slag: [["Bela", "#FFFDF8"], ["Roze", "#F8C9D1"], ["Krem", "#F8E9C9"], ["Teal", "#7DBDBB"], ["Ljubičasta", "#CDB6E0"]],
  dekoracije: [["jagode", "Jagode"], ["pistaci", "Pistaći"], ["perlice", "Perlice"], ["zvezdice", "Zvezdice"], ["srca", "Srca"], ["cokmrvice", "Čokoladne mrvice"], ["sarenemrvice", "Šarene mrvice"], ["voce", "Voće"], ["cvetici", "Cvetići"], ["slanina", "Slanina"], ["kecap", "Kečap"], ["krastavci", "Krastavčići"]],
  prelivi: [["Bez preliva", ""], ["Čokolada", "#5B3220"], ["Karamela", "#C9802F"], ["Jagoda", "#D2455A"], ["Bela čokolada", "#FFF3DA"], ["Pistać", "#A9BE6C"], ["Borovnica", "#5C4B8B"]],

  natpis: "Srećan rođendan, Saro!",
  natpisDuzina: 40,
  fontovi: [["rukopis", "Rukopis"], ["skakutavi", "Skakutavi"], ["svecani", "Svečani"], ["detektivski", "Detektivski"], ["jednostavni", "Jednostavni"]],

  svecice: [["klasicne", "Klasične"], ["dugine", "Dugine"], ["brojevi", "Brojevi"], ["zvezdice", "Zvezdice"]],
  bojeSvecica: [["Narandžasta", "#E77A38"], ["Petrol", "#1F6B6D"], ["Roze", "#E58199"], ["Ljubičasta", "#8A68AD"], ["Plava", "#4F8FC4"], ["Žuta", "#EDBB3F"], ["Bela", "#FFFDF8"]],
  broj: "25",

  zelja: {
    tekst: [
      "Saro, torta je spremna. Ali pre nego što je probamo, postoji još jedna važna stvar.",
      "Zatvori oči, zamisli želju i potrudi se da je zamisliš što jasnije.",
      "Ne moraš nikome da je kažeš. Neke želje su najlepše kada ostanu samo tvoje."
    ],
    zatvaram: "ZATVARAM OČI",
    zatvori: "Zatvori oči, Saro",
    zamisli: "i zamisli želju.",
    zvonce: "Ne žuri. Otvori oči tek kada čuješ zvonce.",
    bezZvuka: "Ne žuri. Polako izbroj do 30, pa otvori oči.",   // kada je zvuk u igri isključen
    sekundi: 30,
    otvori: "Otvori oči, Saro.",
    dugme: "ZAMISLILA SAM ŽELJU ❤️",
    udah: "Dobro. Sada duboko udahni...",
    duvni: "DUVNI SVEĆICE!"
  },
  kraj: {
    prvo: "ČEKAJ MALO...",
    drugo: "Zar si stvarno mislila da je tvoja torta samo na ekranu?",
    iznenadjenje: "IZNENAĐENJE, SARO! ❤️",
    prava: "Tvoja prava rođendanska torta te čeka u stvarnom svetu!",
    pogledaj: "POGLEDAJ OKO SEBE!",
    srecan: "SREĆAN ROĐENDAN!"
  }
};
