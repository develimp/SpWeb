<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { anthem } from '@/data/anthem'

const audioRef = ref<HTMLAudioElement | null>(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(0.8)
const isMuted = ref(false)

const progress = computed(() =>
  duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0,
)

const lyricColumns = computed(() => {
  const middle = Math.ceil(anthem.lyrics.length / 2)
  return [anthem.lyrics.slice(0, middle), anthem.lyrics.slice(middle)]
})

const formatTime = (value: number) => {
  if (!Number.isFinite(value) || value < 0) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

const togglePlay = async () => {
  const audio = audioRef.value
  if (!audio) return

  if (audio.paused) {
    try {
      await audio.play()
    } catch (error) {
      console.error("No s'ha pogut reproduir l'himne:", error)
    }
  } else {
    audio.pause()
  }
}

const syncTime = () => {
  const audio = audioRef.value
  if (!audio) return
  currentTime.value = audio.currentTime
  if (Number.isFinite(audio.duration)) {
    duration.value = audio.duration
  }
}

const seek = (event: Event) => {
  const audio = audioRef.value
  if (!audio) return
  const time = Number((event.target as HTMLInputElement).value)
  audio.currentTime = time
  currentTime.value = time
}

const changeVolume = (event: Event) => {
  const audio = audioRef.value
  if (!audio) return
  const value = Number((event.target as HTMLInputElement).value)
  volume.value = value
  audio.volume = value
  isMuted.value = value === 0
  audio.muted = value === 0
}

const toggleMute = () => {
  const audio = audioRef.value
  if (!audio) return
  audio.muted = !audio.muted
  isMuted.value = audio.muted
}

const handlePlay = () => {
  isPlaying.value = true
}

const handlePause = () => {
  isPlaying.value = false
}

const handleEnded = () => {
  isPlaying.value = false
  currentTime.value = 0
}

onMounted(() => {
  if (audioRef.value) {
    audioRef.value.volume = volume.value
  }
})

onBeforeUnmount(() => {
  audioRef.value?.pause()
})
</script>

<template>
  <section id="himne" class="anthem-section q-py-xl">
    <div class="anthem-container">
      <div class="anthem-heading text-center q-mb-xl">
        <div class="anthem-eyebrow">
          <q-icon name="music_note" size="18px" />
          <span>Himne de la falla</span>
        </div>
        <h2 class="anthem-title">{{ anthem.title }}</h2>
        <p class="anthem-subtitle">{{ anthem.subtitle }}</p>
        <p class="anthem-description">{{ anthem.description }}</p>
      </div>

      <div class="anthem-layout">
        <!-- Reproductor -->
        <div class="anthem-player">
          <div class="anthem-disc" :class="{ 'is-playing': isPlaying }">
            <div class="anthem-disc__label">
              <img
                :src="anthem.coverImage"
                alt="Escut Falla Sants Patrons"
                loading="lazy"
              />
            </div>
            <span class="anthem-disc__hole" />
          </div>

          <div class="anthem-player__info text-center">
            <div class="anthem-player__title">{{ anthem.title }}</div>
            <div class="anthem-player__artist">{{ anthem.subtitle }}</div>
          </div>

          <!-- L'element real que reprodueix l'àudio -->
          <audio
            ref="audioRef"
            :src="anthem.audioSrc"
            preload="metadata"
            @timeupdate="syncTime"
            @loadedmetadata="syncTime"
            @durationchange="syncTime"
            @play="handlePlay"
            @pause="handlePause"
            @ended="handleEnded"
          ></audio>

          <div class="anthem-controls">
            <q-btn
              round
              unelevated
              color="primary"
              size="lg"
              class="anthem-play-btn"
              :icon="isPlaying ? 'pause' : 'play_arrow'"
              :aria-label="isPlaying ? 'Pausar himne' : 'Reproduir himne'"
              @click="togglePlay"
            />

            <div class="anthem-track">
              <input
                class="anthem-range"
                type="range"
                min="0"
                :max="duration || 0"
                step="0.1"
                :value="currentTime"
                :style="{ '--progress': `${progress}%` }"
                aria-label="Posició de l'himne"
                @input="seek"
              />
              <div class="anthem-times">
                <span>{{ formatTime(currentTime) }}</span>
                <span>{{ formatTime(duration) }}</span>
              </div>
            </div>
          </div>

          <div class="anthem-volume">
            <q-btn
              flat
              dense
              round
              :icon="isMuted ? 'volume_off' : 'volume_up'"
              :aria-label="isMuted ? 'Activar so' : 'Silenciar'"
              @click="toggleMute"
            />
            <input
              class="anthem-range anthem-range--sm"
              type="range"
              min="0"
              max="1"
              step="0.01"
              :value="isMuted ? 0 : volume"
              :style="{ '--progress': `${(isMuted ? 0 : volume) * 100}%` }"
              aria-label="Volum"
              @input="changeVolume"
            />
          </div>
        </div>

        <!-- Lletra -->
        <div class="anthem-lyrics">
          <div class="anthem-lyrics__header">
            <q-icon name="lyrics" size="22px" />
            <span>Lletra</span>
          </div>

          <div class="anthem-lyrics__scroll">
            <div class="anthem-lyrics__grid">
              <div
                v-for="(column, columnIndex) in lyricColumns"
                :key="columnIndex"
                class="anthem-lyrics__column"
              >
                <div
                  v-for="stanza in column"
                  :key="stanza.id"
                  class="anthem-stanza"
                >
                  <p v-for="(line, lineIndex) in stanza.lines" :key="lineIndex">
                    {{ line }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.anthem-section {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 15% 10%, rgba(232, 98, 26, 0.28), transparent 45%),
    radial-gradient(circle at 85% 90%, rgba(212, 160, 23, 0.16), transparent 50%),
    linear-gradient(150deg, #111111 0%, #1b120c 55%, #2a1408 100%);
  color: #ffffff;
}

.anthem-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.anthem-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.06);
  color: #f2c037;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.anthem-title {
  margin: 1rem 0 0.25rem;
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.anthem-subtitle {
  margin: 0;
  color: #f2c037;
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: 0.05em;
}

.anthem-description {
  max-width: 640px;
  margin: 1rem auto 0;
  color: rgba(255, 255, 255, 0.72);
  line-height: 1.7;
  white-space: pre-line;
}

.anthem-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 1.75rem;
  align-items: stretch;
}

.anthem-player,
.anthem-lyrics {
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(6px);
}

.anthem-player {
  padding: 2rem 1.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

/* Disc */
.anthem-disc {
  position: relative;
  width: 210px;
  height: 210px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: repeating-radial-gradient(
    circle at center,
    #1b1b1b 0 3px,
    #242424 3px 6px
  );
  box-shadow:
    0 24px 60px rgba(0, 0, 0, 0.55),
    inset 0 0 0 8px rgba(255, 255, 255, 0.04);
  animation: anthem-spin 14s linear infinite;
  animation-play-state: paused;

  &.is-playing {
    animation-play-state: running;
  }
}

.anthem-disc__label {
  width: 58%;
  height: 58%;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10%;
  background: radial-gradient(circle at 50% 35%, #fff7ea, #f2c037);
  box-shadow: inset 0 0 0 2px rgba(17, 17, 17, 0.18);

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.anthem-disc__hole {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #111111;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.35);
  transform: translate(-50%, -50%);
}

.anthem-player__title {
  font-size: 1.3rem;
  font-weight: 700;
}

.anthem-player__artist {
  margin-top: 0.15rem;
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.92rem;
}

/* Controls */
.anthem-controls {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.anthem-play-btn {
  flex-shrink: 0;
  box-shadow: 0 12px 30px rgba(232, 98, 26, 0.45);
}

.anthem-track {
  flex: 1;
  min-width: 0;
}

.anthem-range {
  -webkit-appearance: none;
  appearance: none;
  display: block;
  width: 100%;
  height: 6px;
  margin: 0;
  border-radius: 999px;
  cursor: pointer;
  background: linear-gradient(
    to right,
    #e8621a 0%,
    #e8621a var(--progress, 0%),
    rgba(255, 255, 255, 0.18) var(--progress, 0%),
    rgba(255, 255, 255, 0.18) 100%
  );
  outline: none;
}

.anthem-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #ffffff;
  border: 3px solid #e8621a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
}

.anthem-range::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ffffff;
  border: 3px solid #e8621a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.45);
}

.anthem-range--sm {
  height: 4px;
}

.anthem-range--sm::-webkit-slider-thumb {
  width: 12px;
  height: 12px;
  border-width: 2px;
}

.anthem-times {
  display: flex;
  justify-content: space-between;
  margin-top: 0.4rem;
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
}

.anthem-volume {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
}

/* Lletra */
.anthem-lyrics {
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 1.5rem 0 1.5rem;
}

.anthem-lyrics__header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1.75rem 1rem;
  color: #f2c037;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  font-size: 0.85rem;
}

.anthem-lyrics__scroll {
  flex: 1;
  min-height: 0;
  max-height: 460px;
  overflow-y: auto;
  padding: 0 1.75rem;

  scrollbar-width: thin;
  scrollbar-color: rgba(232, 98, 26, 0.65) transparent;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 999px;
    background: rgba(232, 98, 26, 0.65);
  }
}

.anthem-lyrics__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 2rem;
}

.anthem-lyrics__column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.anthem-stanza {
  p {
    margin: 0 0 0.35rem;
    color: rgba(255, 255, 255, 0.82);
    line-height: 1.65;
    font-size: 0.98rem;
  }
}

@keyframes anthem-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 900px) {
  .anthem-layout {
    grid-template-columns: 1fr;
  }

  .anthem-lyrics__scroll {
    max-height: 360px;
  }
}

@media (max-width: 600px) {
  .anthem-container {
    padding: 0 1rem;
  }

  .anthem-player {
    padding: 1.5rem 1.1rem;
  }

  .anthem-disc {
    width: 170px;
    height: 170px;
  }

  .anthem-lyrics__grid {
    grid-template-columns: 1fr;
  }

  .anthem-lyrics__header,
  .anthem-lyrics__scroll {
    padding-left: 1.1rem;
    padding-right: 1.1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .anthem-disc {
    animation: none;
  }
}
</style>
