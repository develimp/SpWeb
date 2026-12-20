<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api } from 'boot/axios'
import HeroSection from '@/components/HeroSection.vue'
import { specialEvent } from '@/data/specialEvent'
import AnthemSection from '@/components/AnthemSection.vue'
import type { Monument } from '@/types/monument'
import type { Position } from '@/types/position'
import {
  resolveImageUrl,
  resolveMonumentImageUrl,
} from '@/utils/imagePlaceholders'

const currentYear = ref<number | null>(null)
const loadingYear = ref(true)
const yearError = ref<string | null>(null)
const totalAdultMembers = ref<number | null>(null)
const loadingAdultMembers = ref(true)
const adultMembersError = ref<string | null>(null)
const totalChildishMembers = ref<number | null>(null)
const loadingChildishMembers = ref(true)
const childishMembersError = ref<string | null>(null)
const positions = ref<Position[]>([])
const loadingPositions = ref(false)
const positionsError = ref<string | null>(null)
const monuments = ref<Monument[]>([])

function getMonumentImageUrl(monument: Monument | null | undefined, type: 'gran' | 'infantil' = 'gran') {
  return resolveMonumentImageUrl(monument, type)
}

function getPositionImageUrl(imageKey: string | null | undefined) {
  return resolveImageUrl(imageKey)
}

function getAwardLabel(monument: Monument | undefined) {
  if (!monument) return ''
  if (!monument.isCelebrated) return 'No celebrada'
  if (!monument.awardType || monument.award === null) {
    return monument.section ? `Secció ${monument.section}` : ''
  }

  const awardType =
    monument.awardType === 'accèssit' ? 'Accèssit' : `${monument.award}r Premi`
  return `${awardType}${monument.section ? ` Secció ${monument.section}` : ''}`
}

const fetchCurrentYear = async () => {
  loadingYear.value = true
  yearError.value = null
  try {
    const response = await api.get('/falla-years/current')
    currentYear.value = response.data.code
  } catch (error) {
        console.error('Error obtenint l\'exercici actual:', error)
    currentYear.value = null
    yearError.value =
         'No s\'ha pogut carregar l\'exercici actual. Torna-ho a provar més tard.'
  } finally {
    loadingYear.value = false
  }
}

const fetchCountAdultMembers = async () => {
  loadingAdultMembers.value = true
  adultMembersError.value = null

  try {
    const response = await api.get('members/count', {
      params: {
        where: {
          isRegistered: true,
          or: [{ categoryFk: 1 }, { categoryFk: 2 }],
        },
      },
    })
    totalAdultMembers.value = response.data.count
  } catch (error) {
        console.error('Error obtenint el nombre d\'adults:', error)
    totalAdultMembers.value = null
    adultMembersError.value =
         'No s\'ha pogut carregar el nombre d\'adults. Torna-ho a provar més tard.'
  } finally {
    loadingAdultMembers.value = false
  }
}

const fetchCountChildishMembers = async () => {
  loadingChildishMembers.value = true
  childishMembersError.value = null

  try {
    const response = await api.get('members/count', {
      params: {
        where: {
          isRegistered: true,
          or: [{ categoryFk: 3 }, { categoryFk: 4 }, { categoryFk: 5 }],
        },
      },
    })
    totalChildishMembers.value = response.data.count
  } catch (error) {
        console.error('Error obtenint el nombre de menors:', error)
    totalChildishMembers.value = null
    childishMembersError.value =
         'No s\'ha pogut carregar el nombre de menors. Torna-ho a provar més tard.'
  } finally {
    loadingChildishMembers.value = false
  }
}

const fetchPositions = async () => {
  loadingPositions.value = true
  positionsError.value = null
  try {
    const response = await api.get('/positions')
    positions.value = response.data
  } catch (error) {
        console.error('Error obtenint els representants:', error)
    positions.value = []
    positionsError.value =
         'No s\'han pogut carregar els representants. Torna-ho a provar més tard.'
  } finally {
    loadingPositions.value = false
  }
}

const fetchMonuments = async () => {
  try {
    const response = await api.get('/monuments')
    monuments.value = response.data
  } catch (error) {
    console.error('Error obtenint els monuments:', error)
    monuments.value = []
  }
}

onMounted(() => {
  fetchCurrentYear()
  fetchCountAdultMembers()
  fetchCountChildishMembers()
  fetchPositions()
  fetchMonuments()
})

const featuredYear = computed(() => {
  if (currentYear.value === null) return null

  const yearMonuments = monuments.value.filter(
    (monument) => monument.fallaYear === currentYear.value,
  )
  if (yearMonuments.length === 0) return null

  const getMonument = (type: Monument['type']) =>
    yearMonuments.find((monument) => monument.type === type)
  const gran = getMonument('gran')
  const infantil = getMonument('infantil')

  return {
    year: currentYear.value,
    gran: {
      title: gran?.title || '',
      artist: gran?.artist || '',
      award: getAwardLabel(gran),
      description: gran?.description || '',
      isCelebrated: gran?.isCelebrated ?? true,
      image: getMonumentImageUrl(gran, 'gran'),
    },
    infantil: {
      title: infantil?.title || '',
      artist: infantil?.artist || '',
      award: getAwardLabel(infantil),
      description: infantil?.description || '',
      isCelebrated: infantil?.isCelebrated ?? true,
      image: getMonumentImageUrl(infantil, 'infantil'),
    },
  }
})

const monumentDialogOpen = ref(false)
const selectedMonumentType = ref<'gran' | 'infantil'>('gran')

const dialogMonument = computed(() =>
  selectedMonumentType.value === 'gran'
    ? featuredYear.value?.gran
    : featuredYear.value?.infantil,
)

const openMonumentDialog = (type: 'gran' | 'infantil') => {
  selectedMonumentType.value = type
  monumentDialogOpen.value = true
}

const positionDialogOpen = ref(false)
const selectedPosition = ref<Position | null>(null)

const openPositionDialog = (position: Position) => {
  selectedPosition.value = position
  positionDialogOpen.value = true
}

const hasNumbersError = computed(
  () => !!adultMembersError.value || !!childishMembersError.value,
)
const isNumbersLoading = computed(
  () => loadingAdultMembers.value || loadingChildishMembers.value,
)

const currentYearPositions = computed(() => {
  if (currentYear.value === null) return []

  const roleOrder: Record<string, number> = {
    'Fallera Major': 0,
    President: 1,
    'Fallera Major Infantil': 2,
    'President Infantil': 3,
  }

  return positions.value
    .filter((position) => position.fallaYear === currentYear.value)
    .filter((position) => Object.keys(roleOrder).includes(position.role))
    .sort((a, b) => {
      const orderA = roleOrder[a.role] ?? Number.MAX_SAFE_INTEGER
      const orderB = roleOrder[b.role] ?? Number.MAX_SAFE_INTEGER
      if (orderA !== orderB) {
        return orderA - orderB
      }
      return a.name.localeCompare(b.name)
    })
})

const quickLinks = [
  {
    title: 'Història',
    desc: '60 anys de tradició',
    icon: 'history_edu',
    to: '/history',
    color: 'primary',
  },
  {
    title: 'Monuments',
    desc: 'Les nostres falles',
    icon: 'architecture',
    to: '/monuments',
    color: 'accent',
  },
  {
    title: 'Representants',
    desc: 'La nostra família fallera',
    icon: 'groups',
    to: '/positions',
    color: 'secondary',
  },
  {
    title: 'Esdeveniments',
    desc: 'El calendari festiu',
    icon: 'event',
    to: '/events',
    color: 'info',
  },
  {
    title: 'Galeria',
    desc: 'Moments inoblidables',
    icon: 'photo_library',
    to: '/gallery',
    color: 'positive',
  },
  {
    title: 'Contacte',
    desc: 'Uneix-te a nosaltres',
    icon: 'mail',
    to: '/contact',
    color: 'warning',
  },
]

const scrollRef = ref<HTMLElement | null>(null)

const scrollToContent = () => {
  scrollRef.value?.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <q-page>
    <HeroSection @scroll="scrollToContent" />

    <div ref="scrollRef" class="q-pa-md q-py-xl container">
      <!-- Banner d'esdeveniment especial (temporal) -->
      <section class="q-mb-xl">
        <router-link
          to="/special-event"
          class="special-event-banner"
          :aria-label="`Descobreix ${specialEvent.title}`"
        >
          <div class="banner-content">
            <div class="banner-eyebrow">
              <q-icon name="auto_awesome" size="16px" />
              Esdeveniment especial
            </div>
            <h2 class="banner-title">{{ specialEvent.title }}</h2>
            <p class="banner-subtitle">{{ specialEvent.subtitle }}</p>

            <div class="banner-meta">
              <span>
                <q-icon name="event" size="18px" />
                {{ specialEvent.date }}
              </span>
              <span>
                <q-icon name="place" size="18px" />
                {{ specialEvent.location }}
              </span>
            </div>

            <span class="banner-cta">
              Descobreix l'esdeveniment
              <q-icon name="arrow_forward" size="18px" />
            </span>
          </div>

          <div class="banner-poster">
            <q-img
              :src="specialEvent.poster"
              :alt="specialEvent.posterAlt"
              fit="cover"
              class="banner-poster-image"
            />
          </div>
        </router-link>
      </section>

      <!-- Featured Year -->
      <section class="q-mb-xl">
        <!-- Loading state -->
        <div v-if="loadingYear" class="row justify-center q-pa-xl">
          <q-spinner color="primary" size="48px" />
        </div>

        <!-- Error state -->
        <div v-else-if="yearError" class="row justify-center q-pa-xl">
          <div class="col-12 col-md-8 text-center">
            <q-icon
              name="error_outline"
              color="negative"
              size="48px"
              class="q-mb-sm"
            />
            <div class="text-subtitle1 text-negative text-weight-bold q-mb-sm">
              {{ yearError }}
            </div>
            <q-btn
              color="primary"
              label="Tornar a intentar"
              icon="refresh"
              outline
              @click="fetchCurrentYear"
            />
          </div>
        </div>

        <!-- No data for the fetched year -->
        <div v-else-if="!featuredYear" class="row justify-center q-pa-xl">
          <div class="col-12 col-md-8 text-center text-grey-7">
            No s'han trobat dades de monuments per a l'any actual.
          </div>
        </div>

        <!-- Content -->
        <div v-else class="row justify-center">
          <div class="col-12 col-md-10">
            <div
              class="text-h3 text-center q-mb-lg text-secondary text-weight-bold"
            >
              Exercici {{ featuredYear.year }}
            </div>

            <!-- Main Positions Section -->
            <div class="q-mb-xl">
              <div
                class="text-h5 text-center q-mb-md text-grey-8 text-weight-bold"
              >
                Els nostres representants
              </div>
              <div class="row q-col-gutter-md">
                <div
                  v-for="position in currentYearPositions"
                  :key="position.name"
                  class="col-12 col-sm-6 col-md-3"
                >
                  <q-card flat bordered class="position-card full-height">
                    <q-img
                      :src="getPositionImageUrl(position.imageKey)"
                      :ratio="1"
                      class="cursor-pointer"
                      @click="openPositionDialog(position)"
                    />
                    <q-card-section class="text-center">
                      <div
                        class="text-h6 text-weight-bold text-secondary q-mb-xs"
                      >
                        {{ position.role }}
                      </div>
                      <div class="text-body2 text-grey-8">
                        {{ position.name }}
                      </div>
                    </q-card-section>
                  </q-card>
                </div>
              </div>

              <div class="text-center q-mt-md">
                <q-btn
                  flat
                  color="primary"
                  label="Veure tots els representants"
                  icon="arrow_forward"
                  to="/positions"
                />
              </div>
            </div>

            <div
              class="text-h5 text-center q-mb-md text-grey-8 text-weight-bold"
            >
              Els nostres monuments
            </div>

            <div class="row q-col-gutter-lg">
              <div class="col-12 col-md-6">
                <q-card flat bordered class="featured-monument full-height">
                  <q-img
                    :src="featuredYear.gran.image"
                    :ratio="16 / 9"
                    fit="contain"
                    class="monument-image cursor-pointer"
                    @click="openMonumentDialog('gran')"
                  />
                  <q-card-section>
                    <div class="text-caption text-grey-7 q-mb-xs">
                      Monument Gran
                    </div>
                    <div
                      v-if="featuredYear.gran.title"
                      class="text-subtitle2 text-weight-bold text-primary q-mb-xs"
                    >
                      {{ featuredYear.gran.title }}
                    </div>
                    <div class="text-caption text-grey-8">
                      <q-icon name="person" class="q-mr-xs" />{{
                        featuredYear.gran.artist
                      }}
                    </div>
                    <q-badge color="accent" class="q-mt-sm">
                      {{ featuredYear.gran.award }}
                    </q-badge>
                    <p class="text-body2 text-grey-9 q-mt-sm">
                      {{ featuredYear.gran.description }}
                    </p>
                  </q-card-section>
                </q-card>
              </div>

              <div class="col-12 col-md-6">
                <q-card flat bordered class="featured-monument full-height">
                  <q-img
                    :src="featuredYear.infantil.image"
                    :ratio="16 / 9"
                    fit="contain"
                    class="monument-image cursor-pointer"
                    @click="openMonumentDialog('infantil')"
                  />
                  <q-card-section>
                    <div class="text-caption text-grey-7 q-mb-xs">
                      Monument Infantil
                    </div>
                    <div
                      v-if="featuredYear.infantil.title"
                      class="text-subtitle2 text-weight-bold text-primary q-mb-xs"
                    >
                      {{ featuredYear.infantil.title }}
                    </div>
                    <div class="text-caption text-grey-8">
                      <q-icon name="person" class="q-mr-xs" />{{
                        featuredYear.infantil.artist
                      }}
                    </div>
                    <q-badge color="accent" class="q-mt-sm">
                      {{ featuredYear.infantil.award }}
                    </q-badge>
                    <p class="text-body2 text-grey-9 q-mt-sm">
                      {{ featuredYear.infantil.description }}
                    </p>
                  </q-card-section>
                </q-card>
              </div>
            </div>

            <div class="text-center q-mt-md">
              <q-btn
                flat
                color="primary"
                label="Veure tots els monuments"
                icon="arrow_forward"
                to="/monuments"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- Quick Access -->
      <section class="q-mb-xl q-pt-lg">
        <div
          class="text-h4 text-center q-mb-lg text-secondary text-weight-bold"
        >
          Explora la nostra falla
        </div>

        <div class="row q-col-gutter-md justify-center">
          <div
            v-for="link in quickLinks"
            :key="link.to"
            class="col-12 col-sm-6 col-md-4"
          >
            <router-link :to="link.to" class="text-decoration-none">
              <q-card flat bordered class="quick-link-card full-height">
                <q-card-section class="text-center q-pa-lg">
                  <q-avatar
                    :color="link.color"
                    text-color="white"
                    :icon="link.icon"
                    size="56px"
                    class="q-mb-md"
                  />
                  <div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">
                    {{ link.title }}
                  </div>
                  <div class="text-body2 text-grey-7">
                    {{ link.desc }}
                  </div>
                </q-card-section>
              </q-card>
            </router-link>
          </div>
        </div>
      </section>

      <!-- Numbers Section -->
      <section class="q-mb-xl q-pt-lg">
        <q-card class="bg-secondary text-white" flat>
          <q-card-section class="q-pa-xl">
            <div v-if="isNumbersLoading" class="row justify-center q-pa-md">
              <q-spinner color="primary" size="48px" />
            </div>
            <div v-else-if="hasNumbersError" class="row justify-center q-pa-md">
              <div class="col-12 col-md-8 text-center">
                <q-icon
                  name="error_outline"
                  color="negative"
                  size="48px"
                  class="q-mb-sm"
                />
                <div
                  class="text-subtitle1 text-negative text-weight-bold q-mb-sm"
                >
                  No s'han pogut carregar les dades de la secció
                  d'estadístiques. Torna-ho a provar més tard.
                </div>
                <q-btn
                  color="primary"
                  label="Tornar a intentar"
                  icon="refresh"
                  outline
                  @click="
                    () => {
                      fetchCountAdultMembers()
                      fetchCountChildishMembers()
                    }
                  "
                />
              </div>
            </div>
            <div v-else class="row justify-center q-col-gutter-lg text-center">
              <div class="col-6 col-md-3">
                <div class="text-h2 text-primary text-weight-bold">60+</div>
                <div class="text-subtitle1">Anys d'història</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="text-h2 text-primary text-weight-bold">
                  {{ (totalAdultMembers ?? 0) + (totalChildishMembers ?? 0) }}
                </div>
                <div class="text-subtitle1">Membres</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="text-h2 text-primary text-weight-bold">
                  {{ totalAdultMembers }}
                </div>
                <div class="text-subtitle1">Membres comissió gran</div>
              </div>
              <div class="col-6 col-md-3">
                <div class="text-h2 text-primary text-weight-bold">
                  {{ totalChildishMembers }}
                </div>
                <div class="text-subtitle1">Membres comissió infantil</div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </section>

      <!-- Himne de la falla -->
      <AnthemSection />

      <!-- CTA -->
      <section class="text-center q-py-xl">
        <div class="text-h4 q-mb-mb text-weight-bold text-secondary">
          Vols formar part de la nostra família fallera?
        </div>
        <div
          class="text-body1 text-grey-8 q-mb-lg"
          style="max-width: 600px; margin: 0 auto"
        >
          Uneix-te a la Falla Sants Patrons i viu de prop la millor experiència
          fallera.
        </div>
        <q-btn
          color="primary"
          label="Contacta'ns"
          icon="mail"
          to="/contact"
          size="lg"
          unelevated
          class="q-mt-md"
        />
      </section>
    </div>

    <q-dialog v-model="monumentDialogOpen">
      <q-card
        style="
          width: 85vw;
          max-width: 1000px;
          max-height: 85vh;
          background: #000;
        "
      >
        <q-img
          :src="dialogMonument?.image"
          fit="contain"
          class="monument-image"
          style="min-height: 60vh"
        />
        <q-card-section class="bg-secondary text-white">
          <div class="text-h6">
            {{
              selectedMonumentType === 'gran'
                ? 'Monument Gran'
                : 'Monument Infantil'
            }}
          </div>
          <div class="text-subtitle1">{{ dialogMonument?.title }}</div>
          <div class="text-subtitle2">{{ dialogMonument?.artist }}</div>
        </q-card-section>
        <q-btn
          v-close-popup
          round
          color="primary"
          icon="close"
          class="absolute-top-right q-ma-md"
        />
      </q-card>
    </q-dialog>

    <q-dialog v-model="positionDialogOpen">
      <q-card
        style="
          width: 85vw;
          max-width: 1000px;
          max-height: 85vh;
          background: #000;
        "
      >
        <q-img
          :src="getPositionImageUrl(selectedPosition?.imageKey)"
          fit="contain"
          class="monument-image"
          style="min-height: 60vh"
        />
        <q-card-section class="bg-secondary text-white">
          <div class="text-h6">{{ selectedPosition?.role }}</div>
          <div class="text-subtitle1">{{ selectedPosition?.name }}</div>
        </q-card-section>
        <q-btn
          v-close-popup
          round
          color="primary"
          icon="close"
          class="absolute-top-right q-ma-md"
        />
      </q-card>
    </q-dialog>
  </q-page>
</template>

<style lang="scss" scoped>
.container {
  max-width: 1400px;
  margin: 0 auto;
}

.special-event-banner {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  min-height: 260px;
  overflow: hidden;
  border-radius: 20px;
  color: #fff;
  text-decoration: none;
  background:
    radial-gradient(circle at 12% 15%, rgba(232, 98, 26, 0.4), transparent 45%),
    linear-gradient(115deg, #111 0%, #1d1510 60%, #3a1f10 100%);
  box-shadow: 0 18px 45px rgba(17, 17, 17, 0.2);
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px);
    background-size: 22px 22px;
    opacity: 0.55;
    pointer-events: none;
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 24px 55px rgba(17, 17, 17, 0.28);

    .banner-cta .q-icon {
      transform: translateX(4px);
    }

    :deep(.q-img__image) {
      transform: scale(1.05);
    }
  }

  &:focus-visible {
    outline: 3px solid var(--primary);
    outline-offset: 4px;
  }
}

.banner-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(24px, 4vw, 44px);
}

.banner-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'Oswald', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #ffb98c;
}

.banner-title {
  margin: 8px 0 6px;
  font-size: clamp(1.8rem, 4vw, 3rem);
  line-height: 1.05;
  color: #fff;
}

.banner-subtitle {
  max-width: 560px;
  margin: 0;
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.78);
}

.banner-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
  margin-top: 16px;
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.9);

  span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
}

.banner-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 22px;
  padding: 10px 20px;
  border-radius: 999px;
  background: var(--primary);
  color: #fff;
  font-weight: 700;
  font-size: 0.9rem;
  transition: background 0.25s ease;

  .q-icon {
    transition: transform 0.25s ease;
  }
}

.special-event-banner:hover .banner-cta {
  background: #d55412;
}

.banner-poster {
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.banner-poster-image {
  width: 100%;
  height: 100%;
  min-height: 260px;

  :deep(.q-img__image) {
    transition: transform 0.4s ease;
  }
}

@media (max-width: 767px) {
  .special-event-banner {
    grid-template-columns: 1fr;
  }

  .banner-poster {
    order: -1;
    height: 190px;
  }

  .banner-poster-image {
    min-height: 190px;
  }
}

.text-decoration-none {
  text-decoration: none;
}

.featured-monument {
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
  }
}

.monument-image {
  background: #000;

  :deep(.q-img__image) {
    transform: scale(1.002);
  }
}

.cursor-pointer {
  cursor: pointer;
}

.position-card {
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15);
  }
}

.quick-link-card {
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 32px rgba(232, 98, 26, 0.2);

    .q-avatar {
      transform: scale(1.1);
    }
  }
}
</style>
