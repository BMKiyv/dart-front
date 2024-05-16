<template>
  <div class="block_container header__landing header__wrapper">
    <div class="logo-icon" @click="goToHome">
      <svg-icon name="arms" />
    </div>
    <nav :class="{ 'sandwich-open': isSandwichOpen }" class="header__nav">
      <div v-if="getCurrentUser" class="login_block_mobile">
        <div class="open-btn">
          <p class="userName">{{ userName }}</p>
        </div>
        <span class="position">{{ $t(`sections.${userData.type}`) }}</span>
      </div>
      <div class="profile-item" @click="goToProfile">
        <p>{{ $t(`main.my_profile`) }}</p>
      </div>
      <router-link
        v-for="{ title, id, href } in headerMenu"
        :key="id"
        :to="href"
        class="nav__link"
        @click.native="closeSandwichMenu()"
      >
        {{ title }}
      </router-link>
      <div v-if="isSandwichOpen && !userData" class="sandwich__login-btns">
        <Button
          transparent
          medium
          isRightIcon
          iconName="exit-icon"
          @click.native="goToAuth('tour-operator')"
        >
          {{ $t(`profile.tour_operators`) }}
        </Button>
        <Button
          transparent
          medium
          isRightIcon
          iconName="exit-icon"
          @click.native="goToAuth('hotels')"
        >
          {{ $t(`profile.hotels`) }}
        </Button>
      </div>
      <Button
        v-else-if="isSandwichOpen && userData"
        class="btn_transparent sandwich-login"
        @click.native="logoutHandler"
      >
        {{ $t(`main.exit`) }}
        <svg-icon class="sandwich-icon" name="exit-icon" />
      </Button>
    </nav>
    <div v-if="getCurrentUser" class="option_user_menu">
      <div
        class="logout_menu__container"
        :class="isSubAuthMenuVisible ? '' : 'transparent-menu'"
      >
        <div
          class="login_block"
          @click="isSubAuthMenuVisible = !isSubAuthMenuVisible"
        >
          <div class="open-btn">
            <svg-icon
              class="bottom-arr"
              name="bottom-arr"
              :class="isSubAuthMenuVisible ? 'dropdown' : ''"
              @click="toggleMenu"
            />
            <p class="userName">{{ userName }}</p>
          </div>
          <span class="position">{{ $t(`sections.${userData.type}`) }}</span>
        </div>
        <div v-if="isSubAuthMenuVisible" class="menu-container">
          <ul class="menu_list">
            <li class="menu_list-item" @click="goToProfile">
              <div class="svg-icon__cont">
                <svg-icon class="sandwich-icon" name="men-icon" />
              </div>
              <p>{{ $t(`main.my_profile`) }}</p>
            </li>
            <li class="menu_list-item exit-item" @click="logoutHandler">
              <div class="svg-icon__cont">
                <svg-icon class="sandwich-icon" name="exit-icon" />
              </div>
              <p>{{ $t(`main.exit`) }}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div v-else class="login__block">
      <Button
        transparent
        medium
        isRightIcon
        iconName="exit-icon"
        @click.native="goToAuth('tour-operator')"
      >
        {{ $t(`profile.tour_operators`) }}
      </Button>
      <Button
        transparent
        medium
        isRightIcon
        iconName="exit-icon"
        @click.native="goToAuth('hotels')"
      >
        {{ $t(`profile.hotels`) }}
      </Button>
    </div>

    <div class="sandwich-menu" @click="toggleSandwichMenu()">
      <Hamburger :is-cross="isSandwichOpen" />
      <!-- <svg-icon v-if="!isSandwichOpen" class="sandwich-icon" name="sandwich" />
      <svg-icon v-else class="sandwich-icon" name="cross" /> -->
    </div>
  </div>
</template>

<script>
import Hamburger from '@/elements/Hamburger.vue'
import { mapGetters } from 'vuex'
import { getFromLS } from '@/library/helpers'

export default {
  components: { Hamburger },

  data() {
    return {
      isSandwichOpen: false,
      headerMenu: [
        {
          id: 'news',
          title: 'Новини',
          href: { name: 'landing-page', hash: '#news' },
        },
        {
          id: 'statistic',
          title: 'Статистика',
          href: { name: 'landing-page', hash: '#statistic' },
        },
        {
          id: 'register',
          title: 'Реєстр',
          href: '/registry',
        },
        {
          id: 'questions',
          title: 'Питання та відповіді',
          href: { name: 'landing-page', hash: '#questions' },
        },
        {
          id: 'contacts',
          title: 'Контакти',
          href: '/contacts',
        },
      ],
      userData: getFromLS('currentUser'),
      userRole: getFromLS('currentRole'),
      isSubAuthMenuVisible: false,
    }
  },
  computed: {
    ...mapGetters(['getCurrentUser', 'getCurrentProfilePath']),
    userName() {
      return this.getCurrentUser && this.getCurrentUser.name_of_legal_entity
        ? this.getCurrentUser.name_of_legal_entity
        : 'test user'
    },
  },
  watch: {
    isSandwichOpen: function () {
      if (this.isSandwichOpen) {
        document.documentElement.style.overflow = 'hidden'
        return
      }
      document.documentElement.style.overflow = 'auto'
    },
  },
  methods: {
    logoutHandler() {
      // this.$router.push({ name: 'auth-password' });
      this.$store.dispatch('userLogout')
    },

    goToAuth(name) {
      document.documentElement.style.overflow = 'auto'
      this.$router.push({ name: `auth-key-${name}` })
    },

    goToHome() {
      this.$router.push({ name: 'landing-page' })
    },
    toggleSandwichMenu() {
      this.isSandwichOpen = !this.isSandwichOpen
    },
    closeSandwichMenu() {
      this.isSandwichOpen = false
    },
    toggleMenu() {
      this.isSubAuthMenuVisible = !this.isSubAuthMenuVisible
    },
    goToProfile() {
      this.$router.push({ name: this.getCurrentProfilePath })
    },
  },
}
</script>

<style lang="sass" scoped>
.header__nav .login_block_mobile
  display: none
  @include s
    display: flex
    flex-wrap: wrap
    justify-content: right
.header__landing
  display: flex
  align-items: center
  justify-content: space-between
  width: 100%
  gap: 5rem
  position: sticky
  z-index: 100
  top: 0
  background: linear-gradient(282deg, #FCFBF2 -2.13%, #F9F7E5 -15.44%, #E4F0FF 69.05%)
  transition: all .3s ease 0s

.menu_list-item
  display: flex

.menu_list
  position: absolute
  padding: 10px
  li:first-child
    margin-bottom: 14px

div .menu_list
  @include xs
    position: static
    border: none

.header__nav
  display: flex
  justify-content: space-between
  align-items: center
  gap: 5rem

.profile-item
  padding-left: 1.6rem
  display: none
  width: 100%
  @include s
    display: block

.mobile_login__menu
  @include xs
    width: 100%
.bottom-arr.dropdown
  transform: rotate(180deg)
  transition: all 0.4s ease

.login__block
  @include s
    display: none
.option_user_menu
  transform: translateY(12px)
  @include s
    display: none
.header__nav
  @include s
    padding-top: 2.4rem
    display: flex
    flex-direction: column
    justify-content: start
    gap: 2.4rem
    position: fixed
    background-color: white
    width: 100%
    height: 100%
    z-index: 100
    left: 0
    bottom: 0
    top: -100%
    transition: top .8s
    transition-timing-function: ease-in-out

.bottom-arr
  width: 15px
  height: 15px
  margin-right: 10px
.header__nav a
  color: black
  @include s
    width: 100%
    position: relative
    padding-left: 2.4rem
    @include xs
      padding-left: 1.6rem

.header__nav a::after
  @include s
    content: ""
    position: absolute
    width: 100%
    height: 100%
    top: 1rem
    left: 0
.svg-icon__cont
  width: 24px
  height: 24px
  display: flex
  justify-content: center
  align-items: center
  border-radius: 3px
  background-color: #F3F3F3
  margin-right: 6px
.open-btn
  display: flex
  align-items: center
  margin-left: auto
.sandwich-menu
  margin-left: auto
  cursor: pointer

.sandwich-open
  top: 12.8rem
  transition: top .8s
  transition-timing-function: ease-in-out
  @include s
    top: 11.2rem
  @include xs
    top: 6.8rem

.sandwich-icon.svg-icon.icon-men-icon, .sandwich-icon.svg-icon.icon-exit-icon
  width: 11px
  height: 18px

.sandwich-login
  margin-top: 6rem
  display: none
  @include s
    display: flex

.router-link-active
  border-bottom: 1px solid $black
  @include s
    border-bottom: none
.userName
  font-size: 16px
  font-style: normal
  font-weight: 400
  line-height: 24px
  text-align: end
.position
  font-size: 12px
  font-style: normal
  font-weight: 400
  line-height: 24px
  color: #7F7F7F
  display: block
  width: 100%
  text-align: right
.login_block
  display: flex
  width: 100%
  // justify-content: end
  flex-wrap: wrap
  background-color: white
  border-top-left-radius: 5px
  border-top: 1px solid #D5D5D6
  border-left: 1px solid #D5D5D6
  border-right: 1px solid #D5D5D6
  padding: 14px 14px 12px
  cursor: pointer
  @include s
    border: none
.logout_menu__container
  display: flex
  flex-wrap: wrap
  justify-content: end
  width: 347px
  height: 75px
  @include m
    width: 247px

.menu-container
  width: 100%
.menu_list
  position: absolute
  width: 347px
  background-color: white
  border: 1px solid #D5D5D6
  border-bottom-left-radius: 5px
  border-bottom-right-radius: 5px
  cursor: pointer
  @include m
    width: 247px

.transparent-menu .login_block
  background-color: transparent
  border: 1px solid transparent
.exit-item
  position: relative
  z-index: 9999

.nav__link.router-link-active:hover
  margin-top: -1px

.nav__link:hover
  border-bottom: 1px solid #000000
  margin-top: 1px

.sandwich__login-btns
  display: none
  @include s
    display: flex
    gap: 16px
</style>

