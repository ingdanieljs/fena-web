<script setup>
import brand from "~/constants/brand.js";

// prefix: "main-menu" (páginas interiores) o "main-menu-two" (home).
const props = defineProps({
  prefix: { type: String, default: "main-menu" },
  logo: { type: String, default: brand.logoWhite },
});

const ui = useUiStore();
const { menuItems, isActive } = useMenu();
const p = (name) => `${props.prefix}__${name}`;
const logoSize = computed(() => (props.logo === brand.logo ? brand.logoSize : brand.logoWhiteSize));

// El dropdown se abre con :hover. Al elegir una opción se cierra aunque el cursor
// siga encima, y vuelve a abrirse recién cuando el mouse sale del ítem.
const closedItem = ref(null);
</script>

<template>
  <div :class="p('wrapper')">
    <div :class="p('wrapper-inner')">
      <div :class="p('left')">
        <div :class="p('logo')">
          <NuxtLink to="/">
            <img :src="logo" :alt="brand.name" v-bind="logoSize">
          </NuxtLink>
        </div>
      </div>
      <div :class="p('main-menu-box')">
        <button
          type="button" class="mobile-nav__toggler" aria-label="Abrir menú"
          :aria-expanded="ui.mobileNavOpen" @click="ui.toggleMobileNav()">
          <i class="fa fa-bars" aria-hidden="true"></i>
        </button>
        <ul class="main-menu__list">
          <li
            v-for="item in menuItems"
            :key="item.label"
            :class="{ dropdown: item.children, current: isActive(item), 'is-closed': closedItem === item.label }"
            @mouseleave="closedItem = null"
          >
            <a v-if="item.href" :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
            <NuxtLink v-else-if="item.to" :to="item.to" @click="closedItem = item.label">{{ item.label }}</NuxtLink>
            <a v-else href="#" @click.prevent>{{ item.label }}</a>
            <ul v-if="item.children" class="shadow-box">
              <li
                v-for="child in item.children"
                :key="child.to"
                :class="{ current: isActive(child) }"
              >
                <a v-if="child.disabled" class="menu-item--disabled" aria-disabled="true">
                  {{ child.label }}<span class="menu-item__soon">Próximamente</span>
                </a>
                <NuxtLink v-else :to="child.to" @click="closedItem = item.label">{{ child.label }}</NuxtLink>
              </li>
            </ul>
          </li>
        </ul>
      </div>
      <div :class="p('right')">
        <div :class="p('nav-sidebar-icon')">
          <a class="navSidebar-button" href="#" @click.prevent.stop="ui.openSidebar()">
            <span class="icon-dots-menu-one"></span>
            <span class="icon-dots-menu-two"></span>
            <span class="icon-dots-menu-three"></span>
          </a>
        </div>
        <div :class="p('btn-box')">
          <NuxtLink to="/calendario" class="thm-btn">
            Ver calendario<span class="far fa-chevron-right"></span>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
