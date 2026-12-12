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
  description: `Les falles Sants Patrons i Sant Judes Tadeu organitzen un monòleg amb Óscar Tramoyeres on les rises estan assegurades.

  El preu de l'entrada es de 12€ i es pot adquirir els divendres als casals de les falles organitzadores o al Café del Mercat (Faustino Blasco, 18).

  Es poden reservar les entrades via whatsapp al 665 98 54 91 o al 647 63 10 35.

  L'aforament és limitat i es recomana adquirir les entrades amb antelació.

  No t'ho pots perdre!`,
  poster:
    '/cartell.webp',
  posterAlt: 'Cartell',
  sponsors: [
    {
      id: 'sponsor-1',
      name: 'Patrocinador 1',
      image: 'https://placehold.co/400x200/FFFFFF/111111/png?text=Patrocinador+1',
      website: 'https://www.example.com',
    },
    {
      id: 'sponsor-2',
      name: 'Patrocinador 2',
      image: 'https://placehold.co/400x200/FFFFFF/111111/png?text=Patrocinador+2',
      website: 'https://www.example.com',
    },
    {
      id: 'sponsor-3',
      name: 'Patrocinador 3',
      image: 'https://placehold.co/400x200/FFFFFF/111111/png?text=Patrocinador+3',
    },
    {
      id: 'sponsor-4',
      name: 'Patrocinador 4',
      image: 'https://placehold.co/400x200/FFFFFF/111111/png?text=Patrocinador+4',
    },
  ],
}
