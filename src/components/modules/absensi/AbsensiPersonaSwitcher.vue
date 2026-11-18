<script setup>
import { ref, computed } from 'vue'
import { useAbsensiPersona, PERSONA_ROLES } from '@/composables/useAbsensiPersona'
import {
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Crown,
  ChevronDown,
  Info,
  Check,
} from 'lucide-vue-next'

const {
  activePersona,
  selectedGuruName,
  currentPersonaInfo,
  setPersona,
  setGuruName,
  isGuru,
  isKepala,
} = useAbsensiPersona()

const isMenuOpen = ref(false)

// Daftar ustadz dan ustadzah untuk simulasi login guru
const guruSimulasiOptions = [
  { nama: 'Ust. Fadlu Ainul Izzi', kode: 'FA', gender: 'PA', mapel: 'Tajwid & Fasholatan' },
  { nama: 'Ust. Ahmad Wasil', kode: 'AW', gender: 'PA', mapel: 'Nahwu Jurumiyah' },
  { nama: 'Ust. Anwaril Yunus', kode: 'AY', gender: 'PA', mapel: 'Shorof Amtsilah' },
  { nama: 'Ust. M. Wahyu Amrulloh', kode: 'WA', gender: 'PA', mapel: 'Fiqih Mabadi' },
  { nama: 'Ustd. Lilik Zuliyatin', kode: 'LZ', gender: 'PI', mapel: 'Akhlaq & Pegon' },
  { nama: 'Ustd. Siti Maf\'udah', kode: 'SM', gender: 'PI', mapel: 'Tajwid & Fasholatan' },
  { nama: 'K.H. Moh. Rusydi', kode: 'RS', gender: 'PA', mapel: 'Kepala Madin / Fathul Qorib' },
]

const getRoleIcon = (roleId) => {
  switch (roleId) {
    case 'admin_it':
      return ShieldCheck
    case 'admin_pengurus':
      return UserCheck
    case 'guru':
      return GraduationCap
    case 'kepala_madin':
      return Crown
    default:
      return UserCheck
  }
}
</script>

<template>
  <div class="p-3 sm:p-3.5 rounded-2xl bg-base-100 border border-base-200 shadow-xs">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <!-- Info Role Saat Ini -->
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          :class="[
            activePersona === 'admin_it' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50' : '',
            activePersona === 'admin_pengurus' ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/50' : '',
            activePersona === 'guru' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50' : '',
            activePersona === 'kepala_madin' ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50' : '',
          ]"
        >
          <component :is="getRoleIcon(activePersona)" class="w-5 h-5" />
        </div>

        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-base-content">
              Simulasi Peran: {{ currentPersonaInfo.label }}
            </span>
            <span
              class="badge badge-xs font-semibold"
              :class="[
                activePersona === 'admin_it' ? 'badge-primary' : '',
                activePersona === 'admin_pengurus' ? 'badge-info' : '',
                activePersona === 'guru' ? 'badge-success text-white' : '',
                activePersona === 'kepala_madin' ? 'badge-warning text-white' : '',
              ]"
            >
              {{ activePersona === 'guru' ? selectedGuruName : currentPersonaInfo.userNama }}
            </span>
          </div>
          <p class="text-[11px] text-base-content/65 mt-0.5 truncate">
            {{ currentPersonaInfo.sublabel }}
          </p>
        </div>
      </div>

      <!-- Selector Switch Role -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Switch Buttons -->
        <div class="join border border-base-300 rounded-xl bg-base-200/40 p-0.5">
          <button
            v-for="role in PERSONA_ROLES"
            :key="role.id"
            type="button"
            class="join-item btn btn-xs border-0 gap-1 font-semibold"
            :class="activePersona === role.id ? 'btn-primary text-white shadow-2xs' : 'btn-ghost text-base-content/70'"
            @click="setPersona(role.id)"
          >
            <component :is="getRoleIcon(role.id)" class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">{{ role.label.split(' ')[0] }}</span>
            <span class="sm:hidden">{{ role.label.substring(0, 4) }}</span>
          </button>
        </div>

        <!-- Pilih Nama Guru Jika Mode Guru Aktif -->
        <div v-if="isGuru" class="relative">
          <label for="select-simulasi-guru" class="sr-only">Pilih Ustadz / Ustadzah</label>
          <select
            id="select-simulasi-guru"
            :value="selectedGuruName"
            class="select select-xs select-bordered rounded-xl text-xs bg-base-100 font-semibold"
            @change="setGuruName($event.target.value)"
          >
            <option
              v-for="g in guruSimulasiOptions"
              :key="g.nama"
              :value="g.nama"
            >
              {{ g.nama }} ({{ g.gender }})
            </option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>
