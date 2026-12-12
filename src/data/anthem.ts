export interface AnthemStanza {
  id: number
  lines: string[]
}

export interface Anthem {
  title: string
  subtitle: string
  description: string
  audioSrc: string
  coverImage: string
  lyrics: AnthemStanza[]
}

export const anthem: Anthem = {
  title: "Barri i falla",
  subtitle: "Falla Sants Patrons",
  description:
    "Música: Rafael Talens\nLletra: Juan S. Murgui\nTranscripció exacta de la lletra original de l'època",
  audioSrc: 'https://spweb-storage.ams3.cdn.digitaloceanspaces.com/audio/himne-falla.mp3',
  coverImage: '/logo falla web.png',
  lyrics: [
    {
      id: 1,
      lines: [
        "Avui cantem tots units a la Falla,",
        "donem solta a la festa i als trons,",
        "que s'ascolte l'alegre rialla",
        "en el Barri dels Sants Patrons.",
      ],
    },
    {
      id: 2,
      lines: [
        "Comissió molt esforçada",
        "i veïnat mol sanser,",
        "Barriada eres d'Alzira",
        "lo millor del mon Faller.",
      ],
    },
    {
      id: 3,
      lines: [
        "Les senyeres juguen en el aire",
        "alegrant-mos als fallers el cor,",
        "pasacalles de xiquetes guapes,",
        "son del Barri el ramellet de flor.",
      ],
    },
    {
      id: 4,
      lines: [
        "Barriada dels Sants Patrons,",
        "Falla de la nostra vida,",
        "Eres el fruit de il·lusions",
        "i de germanor sentida.",
      ],
    },
  ],
}
