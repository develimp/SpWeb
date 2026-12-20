<script setup lang="ts">
import { ref } from 'vue'
import { specialEvent } from '@/data/specialEvent'
import type { SpecialEventSponsor } from '@/data/specialEvent'

defineOptions({
  name: 'SpecialEvent',
})

const showPoster = ref(false)
const showSponsor = ref(false)
const activeSponsor = ref<SpecialEventSponsor | null>(null)

function openSponsor(sponsor: SpecialEventSponsor) {
  activeSponsor.value = sponsor
  showSponsor.value = true
}
</script>

<template>
  <q-page class="special-event-page">
    <section class="hero-small q-py-xl">
      <div class="container text-center">
        <div class="event-eyebrow q-mb-sm">Esdeveniment especial</div>
        <h1 class="text-h3 text-weight-bold text-secondary q-mb-md">
          {{ specialEvent.title }}
        </h1>
        <div class="text-h6 text-grey-8 q-mb-md">{{ specialEvent.subtitle }}</div>

        <div class="row justify-center q-gutter-sm">
          <q-chip color="primary" text-color="white" icon="event">
            {{ specialEvent.date }}
          </q-chip>
          <q-chip color="secondary" text-color="white" icon="place">
            {{ specialEvent.location }}
          </q-chip>
        </div>
      </div>
    </section>

    <div class="container q-pa-lg">
      <div class="row q-col-gutter-xl items-start">
        <div class="col-12 col-md-5">
          <button
            type="button"
            class="poster-button"
            aria-label="Amplia el cartell de l'esdeveniment"
            @click="showPoster = true"
          >
            <q-img
              :src="specialEvent.poster"
              :alt="specialEvent.posterAlt"
              :ratio="7 / 10"
              fit="contain"
              class="poster-image"
            />
            <span class="poster-hint" aria-hidden="true">
              <q-icon name="zoom_in" size="32px" />
              <span class="poster-hint-text">Fes clic per a ampliar</span>
            </span>
          </button>
        </div>

        <div class="col-12 col-md-7">
          <h2 class="text-h5 text-weight-bold text-secondary q-mb-md">
            <q-icon name="info_outline" color="primary" class="q-mr-sm" />
            Sobre l'esdeveniment
          </h2>
          <p class="event-description text-body1 text-grey-9">
            {{ specialEvent.description }}
          </p>
        </div>
      </div>

      <section class="sponsors-section q-mt-xl">
        <div class="text-center q-mb-lg">
          <h2 class="text-h5 text-weight-bold text-secondary q-mb-xs">
            Amb la col·laboració de
          </h2>
          <div class="text-body2 text-grey-7">
            Gràcies a tots els patrocinadors que fan possible aquest esdeveniment
          </div>
        </div>

        <div class="sponsors-grid">
          <div
            v-for="sponsor in specialEvent.sponsors"
            :key="sponsor.id"
            class="sponsor-card"
          >
            <button
              type="button"
              class="sponsor-image-button"
              :aria-label="`Amplia la imatge de ${sponsor.name}`"
              @click="openSponsor(sponsor)"
            >
              <q-img
                :src="sponsor.image"
                :alt="sponsor.name"
                :ratio="2"
                fit="contain"
                class="sponsor-image"
              />
              <span class="sponsor-image-hint" aria-hidden="true">
                <q-icon name="zoom_in" size="28px" />
              </span>
            </button>

            <div class="sponsor-name">{{ sponsor.name }}</div>

            <a
              v-if="sponsor.website"
              :href="sponsor.website"
              target="_blank"
              rel="noopener noreferrer"
              class="sponsor-link"
              :aria-label="`Visita la web de ${sponsor.name}`"
            >
              <q-icon name="open_in_new" size="14px" />
              Visitar web
            </a>
          </div>
        </div>
      </section>
    </div>

    <q-dialog v-model="showPoster">
      <q-card class="poster-dialog-card">
        <q-img
          :src="specialEvent.poster"
          :alt="specialEvent.posterAlt"
          fit="contain"
          class="expanded-poster-image"
        />
        <q-btn
          v-close-popup
          round
          dense
          flat
          icon="close"
          color="white"
          aria-label="Tanca el cartell"
          class="poster-dialog-close"
        />
      </q-card>
    </q-dialog>
    <q-dialog v-model="showSponsor">
      <q-card v-if="activeSponsor" class="sponsor-dialog-card">
        <q-img
          :src="activeSponsor.image"
          :alt="activeSponsor.name"
          :ratio="2"
          fit="contain"
          class="expanded-sponsor-image"
        />
        <div class="sponsor-dialog-footer">
          <div class="text-subtitle1 text-weight-bold text-white">
            {{ activeSponsor.name }}
          </div>
          <div class="row items-center q-gutter-sm q-mt-sm">
            <q-btn
              v-if="activeSponsor.website"
              color="primary"
              text-color="white"
              icon="open_in_new"
              label="Visitar web"
              :href="activeSponsor.website"
              target="_blank"
              rel="noopener noreferrer"
              unelevated
              no-caps
            />
            <q-btn v-close-popup flat color="white" label="Tanca" no-caps />
          </div>
        </div>
        <q-btn
          v-close-popup
          round
          dense
          flat
          icon="close"
          color="white"
          aria-label="Tanca la imatge del patrocinador"
          class="poster-dialog-close"
        />
      </q-card>
    </q-dialog>
  </q-page>
</template>

<style lang="scss" scoped>
.container {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
}

.hero-small {
  background: linear-gradient(135deg, #f5f5f5 0%, #f9f9f9 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 50% 0%, rgba(232, 98, 26, 0.1) 0%, transparent 55%),
      radial-gradient(circle at 10% 100%, rgba(212, 160, 23, 0.08) 0%, transparent 50%);
  }
}

.event-eyebrow {
  font-family: 'Oswald', sans-serif;
  font-size: 0.9rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--primary);
}

.poster-button {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  border-radius: 16px;
  overflow: hidden;
  background: #fff;
  box-shadow: 0 12px 32px rgba(17, 17, 17, 0.12);
  cursor: zoom-in;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;
}

.poster-button:hover,
.poster-button:focus-visible {
  transform: translateY(-3px);
  box-shadow: 0 18px 40px rgba(17, 17, 17, 0.18);
}

.poster-button:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 3px;
}

.poster-image {
  display: block;
  background: #fff;
}

.poster-hint {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #fff;
  background: rgba(17, 17, 17, 0.45);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.poster-hint-text {
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.poster-button:hover .poster-hint,
.poster-button:focus-visible .poster-hint {
  opacity: 1;
}

.event-description {
  white-space: pre-line;
  line-height: 1.8;
}

.sponsors-section {
  border-top: 1px solid rgba(17, 17, 17, 0.08);
  padding-top: 2.5rem;
}

.sponsors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.sponsor-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border: 1px solid rgba(17, 17, 17, 0.08);
  border-radius: 14px;
  background: #fff;
}

.sponsor-image-button {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  cursor: zoom-in;
}

.sponsor-image-button:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 3px;
}

.sponsor-image {
  display: block;
  width: 100%;
  background: #fff;
  transition: transform 0.25s ease;
}

.sponsor-image-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgba(17, 17, 17, 0.45);
  opacity: 0;
  transition: opacity 0.25s ease;
}

.sponsor-image-button:hover .sponsor-image {
  transform: scale(1.03);
}

.sponsor-image-button:hover .sponsor-image-hint,
.sponsor-image-button:focus-visible .sponsor-image-hint {
  opacity: 1;
}

.sponsor-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--secondary);
  text-align: center;
}

.sponsor-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--primary);
}

.sponsor-link:hover {
  text-decoration: underline;
}

.poster-dialog-card {
  position: relative;
  width: min(90vw, 900px);
  max-width: 900px;
  background: #111;
}

.expanded-poster-image {
  max-height: 88vh;
}

.poster-dialog-close {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 1;
  background: rgba(0, 0, 0, 0.55);
}

.sponsor-dialog-card {
  position: relative;
  width: min(90vw, 800px);
  max-width: 800px;
  background: #111;
}

.expanded-sponsor-image {
  background: #fff;
}

.sponsor-dialog-footer {
  padding: 16px 20px 20px;
}

@media (max-width: 599px) {
  .poster-button {
    max-width: 420px;
    margin: 0 auto;
  }
}
</style>
