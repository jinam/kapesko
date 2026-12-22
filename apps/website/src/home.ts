export const homes = [
  {
    lang: "en", path: "/", label: "English",
    title: "Kapesko — Pocket money for families",
    description: "Track pocket money together. Give kids their own virtual account where they can follow their spending and watch their savings grow.",
    navigation: "Main navigation", language: "Language", how: "How it works", faq: "FAQ",
    heading: "Pocket money,", highlight: "made simple.",
    intro: "Give your kids a place to track their pocket money, see what they spend and save up for things they love.",
    action: "See how it works", questions: "Common questions",
    steps: [
      ["Set up a family bank", "Create a virtual account for each child and enter their starting balance."],
      ["Add pocket money", "Choose an amount and a schedule, or add a little extra whenever you like."],
      ["Watch savings grow", "Record purchases together so your kids can see how much they have left."],
    ],
    answers: [
      ["Does Kapesko hold real money?", "No. You keep the money. Kapesko keeps a record of what you give your kids and what they spend."],
      ["Can each child have their own account?", "Yes. Each child can have a separate balance and their own history of pocket money and purchases."],
    ],
  },
  {
    lang: "cs", path: "/cz/", label: "Čeština",
    title: "Kapesko — Kapesné pro celou rodinu",
    description: "Mějte společně přehled o kapesném. Na vlastním virtuálním účtu děti uvidí, za co utrácejí a kolik už si našetřily.",
    navigation: "Hlavní navigace", language: "Jazyk", how: "Jak to funguje", faq: "Časté dotazy",
    heading: "Kapesné", highlight: "bez starostí.",
    intro: "Dopřejte dětem vlastní účet, kde uvidí, kolik mají kapesného, za co utrácejí a kolik už si našetřily.",
    action: "Jak to funguje", questions: "Časté dotazy",
    steps: [
      ["Založte rodinnou banku", "Každému dítěti vytvořte virtuální účet a zadejte, kolik má do začátku."],
      ["Nastavte kapesné", "Zvolte částku a jak často ji děti dostanou. Kdykoliv jim můžete přidat něco navíc."],
      ["Sledujte, jak úspory rostou", "Zapisujte společně nákupy. Děti hned uvidí, kolik jim zbývá."],
    ],
    answers: [
      ["Ukládají se do Kapeska skutečné peníze?", "Ne. Peníze zůstávají u vás. V Kapesku si vedete přehled o tom, kolik jste dětem dali a kolik utratily."],
      ["Může mít každé dítě vlastní účet?", "Ano. Každé dítě může mít vlastní zůstatek i přehled kapesného a nákupů."],
    ],
  },
] as const;

export type Home = (typeof homes)[number];
