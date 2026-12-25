export interface SpecialEventSponsor {
  id: string
  name: string
  image: string
  website?: string
}

export interface SpecialEvent {
  title: string
  subtitle: string
  date: string
  location: string
  description: string
  poster: string
  posterAlt: string
  sponsors: SpecialEventSponsor[]
}

export const specialEvent: SpecialEvent = {
  title: 'Monòleg Óscar Tramoyeres',
  subtitle: 'Organitzen: Falla Sants Patrons i Falla Sant Judes Tadeu',
  date: 'Dissabte 30 de gener a les 18:30',
  location: 'Casal de la Falla Sants Patrons (Taronger, 23)',
  description: `"Vaig a intentar fer un xicotet resum de qui soc, encara que la millor manera de conéixer-me de veritat és venint a vore els meus monòlegs en directe.

  És ahí, damunt d'un escenari, on trac el meu verdader jo, i et promet que tornaràs a casa amb uns quants somriures de més.

  Monologuista, actor, presentador, còmic de Valencia Comedy i rostre habitual de la televisió autonòmica valenciana, À Punt, en programes com ara:
  Atrapa’m si pots, Comediants, No temin trellat, Assumptes interns, Així dona gust, TAP Zàping o el Programa Campanades de Cap d’Any, entre altres."
  
  Les falles Sants Patrons i Sant Judes Tadeu organitzen un monòleg amb Óscar Tramoyeres on les rises estan assegurades.

  El preu de l'entrada es de 12€ i es pot adquirir els divendres als casals de les falles organitzadores o al Café del Mercat (Faustino Blasco, 18).

  Es poden reservar les entrades via whatsapp al 665 98 54 91 o al 647 63 10 35.

  L'aforament és limitat i es recomana adquirir les entrades amb antelació.

  No t'ho pots perdre!`,
  poster:
    '/monoleg-tramoyeres.webp',
  posterAlt: 'Cartell',
  sponsors: [
    {
      id: 'sponsor-1',
      name: 'Café del Mercat',
      image: '/cafe-mercat.webp',
      // website: 'https://www.example.com',
    },
    {
      id: 'sponsor-2',
      name: 'Digit Imprés',
      image: '/digit-impres.webp',
      // website: 'https://www.example.com',
    },
    {
      id: 'sponsor-3',
      name: 'Abel Pérez',
      image: '/abel-perez.webp',
      // website: 'https://www.example.com',
    },
    {
      id: 'sponsor-4',
      name: 'Fruites i Verdures García Torrent',
      image: '/garcia-torrent.webp',
    },
    {
      id: 'sponsor-5',
      name: 'Oskiñez',
      image: '/oskinez.webp',
    },
  ],
}
