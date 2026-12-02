<script setup>
import Noti from '@/components/noti.vue'
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[#d4d4d4]">
    <div
      class="auth-container relative min-h-[80vh] w-[80%] max-w-full overflow-hidden rounded-[20px] bg-white shadow-[0_5px_15px_rgba(0,0,0,0.35)]"
      :class="{ active: isSignUp }"
      id="container"
    >
      <!-- SIGN UP -->
      <div
        class="auth-signup form-container absolute left-[40%] top-0 z-[1] flex h-full w-[60%] flex-col items-center justify-center opacity-0"
      >
        <div class="mb-4">
          <h1 class="text-[2.5rem] font-normal">
            Sign <span class="text-[2.5rem] font-extrabold text-red-600">Up</span>
          </h1>
        </div>

        <form
          @submit.prevent="submitSignUp"
          id="formsignup"
          class="flex w-full flex-col items-center justify-center bg-white px-10"
        >
          <!-- Names -->
          <div class="flex w-3/4 flex-row items-start gap-4">
            <div class="w-1/2">
              <h3 class="text-[15px] font-semibold">First Name</h3>
              <input
                type="text"
                v-model="signup.First_name"
                placeholder="First Name"
                required
                class="my-2 w-full rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
              />
            </div>

            <div class="w-1/2">
              <h3 class="text-[15px] font-semibold">Last Name</h3>
              <input
                type="text"
                v-model="signup.Last_name"
                placeholder="Last Name"
                required
                class="my-2 w-full rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
              />
            </div>
          </div>

          <!-- Email -->
          <div class="flex w-3/4 items-start">
            <h3 class="text-[15px] font-semibold">Email Address</h3>
          </div>

          <input
            type="email"
            v-model="signup.Email"
            placeholder="Email"
            required
            class="my-2 w-3/4 rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
          />

          <!-- Username -->
          <div class="flex w-3/4 items-start">
            <h3 class="text-[15px] font-semibold">Create Username</h3>
          </div>

          <input
            type="text"
            v-model="signup.Username"
            placeholder="Username"
            required
            class="my-2 w-3/4 rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
          />

          <!-- Passwords -->
          <div class="flex w-3/4 flex-row items-start gap-4">
            <div class="w-1/2">
              <h3 class="text-[15px] font-semibold">Enter Password</h3>
              <input
                type="password"
                v-model="signup.Password"
                placeholder="Enter Password"
                minlength="8"
                required
                class="my-2 w-full rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
              />
            </div>

            <div class="w-1/2">
              <h3 class="text-[15px] font-semibold">Re-enter Password</h3>
              <input
                type="password"
                v-model="signup.Confirm_Password"
                placeholder="Confirm Password"
                minlength="8"
                required
                class="my-2 w-full rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
              />
            </div>
          </div>

          <!-- Submit -->
          <button
            type="submit"
            class="my-4 w-3/4 rounded-lg bg-[#dc0000d3] px-8 py-[10px] text-xs font-semibold uppercase tracking-[0.5px] text-white transition-colors duration-300 hover:bg-[#b50000d3]"
          >
            Sign <span class="font-extrabold">Up</span>
          </button>
        </form>

        <!-- Mobile Sign In -->
        <div class="mobile-switch hidden items-center justify-center">
          <p class="mr-1 text-sm">Already Have an Account?</p>
          <button
            class="!bg-transparent !p-0 !text-xs !font-semibold !text-black underline hover:!text-red-600"
            @click="isSignUp = false"
          >
            Sign In
          </button>
        </div>

        <!-- Google Auth -->
        <div class="flex w-[70%] flex-col items-center justify-center px-10">
          <div class="flex w-full items-center justify-center">
            <hr class="w-full border-gray-300" />
            <h4 class="mx-4 text-base">Or</h4>
            <hr class="w-full border-gray-300" />
          </div>

          <a
            @click.prevent="handleGoogleAuth"
            class="mt-4 flex cursor-pointer flex-row items-center justify-center rounded-md border border-[#ba0000e4] px-4 py-1 transition-colors duration-300 hover:bg-[#dc0000d3] hover:text-white"
          >
            <img src="/image-assets/Google_logo.webp" alt="Google" class="h-5 w-5" />
            <h4 class="ml-2 text-[10px] font-normal">
              Continue With <span class="font-bold">Google</span>
            </h4>
          </a>
        </div>
      </div>

      <!-- SIGN IN -->
      <div
        class="auth-signin form-container absolute left-[40%] top-0 z-[2] flex h-full w-[60%] flex-col items-center justify-center"
      >
        <div class="mb-4">
          <h1 class="text-[2.5rem] font-normal">
            Sign <span class="text-[2.5rem] font-extrabold text-red-600">In</span>
          </h1>
        </div>

        <form
          @submit.prevent="submitLogin"
          id="formsignin"
          class="mt-8 flex w-full flex-col items-center justify-center bg-white px-10"
        >
          <div class="flex w-3/4 items-start">
            <h3 class="text-[15px] font-semibold">Email Address</h3>
          </div>

          <input
            type="email"
            v-model="signin.Email"
            placeholder="Email"
            required
            class="my-2 w-3/4 rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
          />

          <div class="flex w-3/4 items-start">
            <h3 class="text-[15px] font-semibold">Password</h3>
          </div>

          <input
            type="password"
            v-model="signin.Password"
            placeholder="Password"
            required
            class="my-2 w-3/4 rounded-lg border-0 bg-[#eee] px-[15px] py-[10px] text-[13px] outline-none"
          />

          <button
            type="submit"
            class="my-8 w-3/4 rounded-lg bg-[#dc0000d3] px-8 py-[10px] text-xs font-semibold uppercase tracking-[0.5px] text-white transition-colors duration-300 hover:bg-[#b50000d3]"
          >
            Sign <span class="font-extrabold">In</span>
          </button>
        </form>

        <!-- Mobile Sign Up -->
        <div class="mobile-switch hidden items-center justify-center">
          <p class="mr-1 text-sm">Don't Have an Account?</p>
          <button
            class="!bg-transparent !p-0 !text-xs !font-semibold !text-black underline hover:!text-red-600"
            @click="isSignUp = true"
          >
            Sign Up
          </button>
        </div>

        <!-- Google Auth -->
        <div class="flex w-[70%] flex-col items-center justify-center px-10">
          <div class="flex w-full items-center justify-center">
            <hr class="w-full border-gray-300" />
            <h4 class="mx-4 text-base">Or</h4>
            <hr class="w-full border-gray-300" />
          </div>

          <a
            @click.prevent="handleGoogleAuth"
            class="mt-4 flex cursor-pointer flex-row items-center justify-center rounded-md border border-[#ba0000e4] px-4 py-1 transition-colors duration-300 hover:bg-[#dc0000d3] hover:text-white"
          >
            <img src="/image-assets/Google_logo.webp" alt="Google" class="h-5 w-5" />
            <h4 class="ml-2 text-[10px] font-normal">
              Continue With <span class="font-bold">Google</span>
            </h4>
          </a>
        </div>
      </div>

      <!-- TOGGLE PANEL -->
      <div
        class="auth-toggle-container absolute left-0 top-0 z-[1000] h-full w-[40%] overflow-hidden"
      >
        <div
          class="auth-toggle relative flex h-full w-full translate-x-0 flex-col bg-white text-black"
          :class="{ active: isSignUp }"
          id="tooogle"
        >
          <!-- LEFT PANEL -->
          <div
            class="auth-toggle-left toggle-panel absolute top-0 flex h-full w-full translate-x-[-200%] flex-col items-center justify-center px-[30px] text-center"
          >
            <div
              class="flex h-full w-full flex-col items-center justify-center rounded-[20px] bg-[#9a9a9a7f] p-[5%] backdrop-blur-sm"
            >
              <div class="flex h-full flex-col items-center justify-center">
                <div class="text-right text-white">
                  <h1 class="text-3xl font-extrabold">
                    Stay Informed, Stay Ahead—Bringing You the News That Matters.
                  </h1>
                </div>

                <div class="w-full text-right text-white">
                  <p class="my-5 text-sm font-medium leading-5">
                    Welcome, Sign Up to Access the Website Full Feature
                  </p>
                </div>
              </div>

              <div class="flex w-full flex-col items-end justify-center">
                <p class="mb-2 text-right text-sm text-white">Already Have an Account?</p>
                <button
                  class="!bg-transparent !p-0 !text-xs !font-semibold !text-white underline transition-colors hover:!text-red-600"
                  @click="isSignUp = false"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>

          <!-- RIGHT PANEL -->
          <div
            class="auth-toggle-right toggle-panel absolute right-0 top-0 flex h-full w-full translate-x-0 flex-col items-center justify-center px-[30px] text-center"
          >
            <div
              class="flex h-full w-full flex-col items-center justify-center rounded-[20px] bg-[#9a9a9a7f] p-[5%] backdrop-blur-sm"
            >
              <div class="flex h-full flex-col items-center justify-center">
                <div class="text-left text-white">
                  <h1 class="text-3xl font-extrabold">
                    Stay Informed, Stay Ahead—Bringing You the News That Matters.
                  </h1>
                </div>

                <div class="w-full text-left text-white">
                  <p class="my-5 text-sm font-medium leading-5">
                    Welcome, Sign In to Access the Website Full Feature
                  </p>
                </div>
              </div>

              <div class="flex w-full flex-col items-start justify-center">
                <p class="mb-2 text-left text-sm text-white">Don't Have an Account?</p>
                <button
                  class="!bg-transparent !p-0 !text-xs !font-semibold !text-white underline transition-colors hover:!text-red-600"
                  @click="isSignUp = true"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <Noti :taskStatus="isSuccess" :taskMsg="taskMsg" />
</template>

<script>
export default {
  name: 'AuthPage',
  props: {
    prefill: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      isSuccess: false,
      taskMsg: '',
      isSignUp: false,
      signupError: '',
      signup: {
        First_name: this.prefill.first_name || '',
        Last_name: this.prefill.last_name || '',
        Email: this.prefill.email || '',
        Username: '',
        Password: '',
        Confirm_Password: '',
      },
      signin: {
        Email: '',
        Password: '',
      },
      loginError: '',
    }
  },
  mounted() {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    if (token) this.isSignUp = true

    this.getUserToken()
  },
  methods: {
    async submitSignUp() {
      if (this.signup.Password !== this.signup.Confirm_Password) {
        this.signupError = 'Passwords do not match'
        this.taskNoti({ message: this.signupError || 'An unknown error occurred', success: false })
        return
      }

      const formData = new FormData()
      for (const key in this.signup) {
        if (key !== 'confirmPassword') {
          formData.append(key, this.signup[key])
        }
      }

      console.log(formData)

      const response = await fetch('/api/signup', {
        method: 'POST',
        body: formData,
      })

      let data = {}

      try {
        const contentType = response.headers.get('content-type')
        if (contentType && contentType.includes('application/json')) {
          data = await response.json()
        } else {
          const text = await response.text()
          console.error('Non-JSON response:', text)
          data = { detail: text }
        }
      } catch (e) {
        console.error('Failed to parse JSON:', e)
        data = { detail: 'Invalid server response' }
      }

      if (!response.ok) {
        this.signupError = data.detail || 'An unknown error occurred'
        this.taskNoti({ message: this.signupError || 'An unknown error occurred', success: false })
      } else {
        this.taskNoti({ message: 'Account created successfully!', success: true })
        this.resetForm()
      }
    },
    async submitLogin() {
      const formData = new FormData()
      formData.append('Email', this.signin.Email)
      formData.append('Password', this.signin.Password)

      try {
        const response = await fetch('/api/login', {
          method: 'POST',
          body: formData,
          credentials: 'include',
        })

        const data = await response.json()

        if (!response.ok) {
          console.error(data.detail || 'Login failed')
          this.loginError = data.detail || 'Login failed'
          await this.taskNoti({ message: data.detail || 'Login failed', success: false })
        } else {
          await this.taskNoti({ message: 'Login Success!', success: true })
          this.$router.push('/')
        }
      } catch (err) {
        console.error('Login error:', err)
        this.loginError = 'Something went wrong.'

        this.taskNoti({ message: 'Something went wrong.', success: false })
      }
    },
    resetForm() {
      this.signup = {
        First_name: '',
        Last_name: '',
        Email: '',
        Username: '',
        Password: '',
        Confirm_Password: '',
      }
      this.signupError = ''
    },
    handleGoogleAuth() {
      window.location.href = '/auth/google'
    },
    async getUserToken() {
      try {
        const response = await fetch('/api/auth' + window.location.search)
        const data = await response.json()

        if (!response.ok) {
          console.error(data.detail || 'Fetching Token failed')
          alert(data.detail || 'Fetching Token failed')
        } else {
          this.signup.First_name = data.prefill.first_name || ''
          this.signup.Last_name = data.prefill.last_name || ''
          this.signup.Email = data.prefill.email || ''
        }
      } catch (err) {
        console.error('Error:', err)
      }
    },
    taskNoti({ message, success }) {
      return new Promise((resolve) => {
        this.taskMsg = message
        this.isSuccess = success
        const noti = document.querySelector('.noti')
        noti.classList.add('show')

        setTimeout(() => {
          noti.classList.remove('show')
          setTimeout(() => {
            resolve()
          }, 300)
        }, 2000)
      })
    },
  },
}
</script>

<style scoped>
/* Font */
.auth-container,
.auth-container * {
  font-family: 'Quicksand', sans-serif;
  box-sizing: border-box;
}

/* Main form animation */
.form-container {
  transition: all 0.6s ease-in-out;
}

.auth-container.active .auth-signin {
  transform: translateX(-150%);
}

.auth-signup {
  animation: none;
}

.auth-container.active .auth-signup {
  transform: translateX(-66.5%);
  opacity: 1;
  z-index: 5;
  animation: move 0.6s;
}

@keyframes move {
  0%,
  49.99% {
    opacity: 0;
    z-index: 1;
  }

  50%,
  100% {
    opacity: 1;
    z-index: 5;
  }
}

/* Toggle panel */
.auth-toggle-container {
  transition: all 0.6s ease-in-out;
}

.auth-container.active .auth-toggle-container {
  transform: translateX(150%);
}

.auth-toggle {
  transition: all 0.6s ease-in-out;
}

.auth-container.active .auth-toggle {
  transform: translateX(50%);
}

.toggle-panel {
  transition: all 0.6s ease-in-out;
}

.auth-container.active .auth-toggle-left {
  transform: translateX(0);
}

.auth-container.active .auth-toggle-right {
  transform: translateX(200%);
}

/* Background image */
.auth-toggle {
  background-image: url('/image-assets/BG_Login.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* Tablet and smaller screens */
@media (max-width: 1025px) {
  .auth-signup form,
  .auth-signin form {
    padding-left: 30px;
    padding-right: 30px;
  }
}

@media (max-width: 1000px) {
  .auth-toggle-container {
    display: none;
  }

  .auth-signin {
    left: 0;
    width: 100%;
  }

  .auth-signup {
    left: 66.5%;
    width: 100%;
  }

  .auth-signin,
  .auth-signup {
    transition: all 0.6s ease-in-out;
  }

  .auth-signup .mobile-switch,
  .auth-signin .mobile-switch {
    display: flex;
  }
}

/* Mobile */
@media (max-width: 480px) {
  .auth-container {
    min-height: 60vh;
  }

  .auth-signup h1,
  .auth-signin h1 {
    font-size: 1.5rem;
  }

  .auth-signup form,
  .auth-signin form {
    padding-left: 20px;
    padding-right: 20px;
  }

  .auth-signup h3,
  .auth-signin h3 {
    font-size: 12px;
  }

  .auth-signup input,
  .auth-signin input {
    font-size: 12px;
  }

  .auth-signup button[type='submit'],
  .auth-signin button[type='submit'] {
    width: 100%;
  }

  .auth-signup > div:last-child,
  .auth-signin > div:last-child {
    width: 100%;
  }
}

@media (max-width: 375px) {
  .auth-container {
    min-height: 50vh;
  }

  .auth-signup h3,
  .auth-signin h3 {
    font-size: 10px;
  }

  .auth-signup input,
  .auth-signin input {
    font-size: 9px;
  }

  .auth-signup .mobile-switch p,
  .auth-signin .mobile-switch p {
    font-size: 9px;
  }

  .auth-signup .mobile-switch button,
  .auth-signin .mobile-switch button {
    font-size: 9px !important;
  }

  .auth-container button[type='submit'] {
    font-size: 9px;
    padding: 8px 20px;
  }
}
</style>
