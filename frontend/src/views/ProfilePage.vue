
<script setup>
import Post_mid from '@/components/post_mid.vue'
import Navbar from '@/components/navbar.vue'
import Footer from '@/components/footer.vue'
import Noti from '@/components/noti.vue'
import { bookmarkpost } from '@/composables/bookmark.vue'
import { analytics } from '@/composables/post_analytics.vue'
import { userdata } from '@/composables/get_userdata.vue'
import Skel_mid from '@/components/post_mid_skeleton.vue'
import Share_mod from '@/components/sharemodal.vue'
import Add_article from '@/components/writearticlemodal.vue'
import Post_big from '@/components/post_big.vue'
import Edit_article from '@/components/editarticlemodal.vue'
import { useRoute } from 'vue-router'
import { ref, onMounted, computed } from 'vue'

const { getcomments, getlike, getUserInfo } = analytics()
const { bookmarkedTitles, fetchBookmarks, toggleBookmark } = bookmarkpost()
const { getUserData, userData } = userdata()

const isUserLoggedIn = ref(false)
const isSuccess = ref(false)
const taskMsg = ref(null)
const recq = ref([])

const total_likes = ref(null)
const total_bookmarks = ref(null)
const bookmarkedPosts = ref([])

const form = ref({
  First_name: '',
  Last_name: '',
  email_new: '',
  Username: '',
})

const oldPass = ref('')
const newPass = ref('')
const confirmPass = ref('')
const errorMessage = ref('')
let isLoading = ref(true)

const previewSrc = ref('/static/Assets/ProfileImg/default.jpg')
const location = ref('')
const fileInput = ref(null)
const postData = ref(null)
const articlePosted = ref(null)
const Datapost = ref(null)

const userPosts = ref([])

function openShareModal(post) {
  postData.value = post
  console.log('sko: ', postData.value)
}

function openeditmodal(post) {
  Datapost.value = post
  console.log('skow', Datapost)
}

function copyLink(event) {
  const btn = event.currentTarget
  const input_container = btn.closest('.input-group')
  const input = input_container.querySelector('#copyLinkInput').value
  navigator.clipboard.writeText(input)

  const msg_container = input_container.closest('.copy-link-container')
  const msg = msg_container.querySelector('.text-success')

  if (!msg) {
    console.log('gaada')
  } else {
    msg.classList.remove('d-none')
    setTimeout(() => {
      msg.classList.add('d-none')
    }, 3000)
  }
}

async function deletePost(post) {
  try {
    const res = await fetch('/api/remove-user-posts', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Title: post.title }),
    })

    if (!res.ok) throw new Error('Error deleting post')

    userPosts.value = userPosts.value.filter(
      (t) => t.title !== post.title,
    )

    taskNoti({ message: 'Post deleted', success: true })
  } catch (error) {
    console.error('Error deleting post:', error)
    taskNoti({ message: 'Failed to delete post', success: false })
  }
}

async function get_total_likes() {
  try {
    const res = await fetch('/api/profile/get_total_likes')

    if (!res.ok) throw new Error('Failed to fetch session')

    const data = await res.json()
    total_likes.value = data.total_likes_by || 0
  } catch (err) {
    console.error('Error getting user info:', err)
    total_likes.value = 0
  }
}

async function get_total_bookmarks() {
  try {
    const res = await fetch('/api/profile/get_total_bookmarks')

    if (!res.ok) throw new Error('Failed to fetch session')

    const data = await res.json()
    total_bookmarks.value = data.total_bookmarks_by || 0
  } catch (err) {
    console.error('Error getting user info:', err)
    total_bookmarks.value = 0
  }
}

function capitalize(input) {
  if (!input) return ''

  return input.charAt(0).toUpperCase() + input.slice(1)
}

async function getBookmarkedPosts() {
  const res = await fetch('/api/user-bookmarks')
  const data = await res.json()

  if (data.bookmarks && data.bookmarks.length > 0) {
    const slicedNews = data.bookmarks.slice(0, 4)

    await getlike(slicedNews)
    await getcomments(slicedNews)

    return slicedNews.map((post) => ({
      ...post,
      sourceType: 'bookmarks',
    }))
  }

  return []
}

async function getuserposts() {
  const res = await fetch('/api/user-posts')
  const data = await res.json()

  if (data.posts && data.posts.length > 0) {
    const slicedNews = data.posts.slice(0, 4)

    await getlike(slicedNews)
    await getcomments(slicedNews)

    return slicedNews.map((post) => ({
      ...post,
      sourceType: 'userpost',
    }))
  }

  return []
}

async function gettotalarticles() {
  try {
    const res = await fetch('/api/user-posts')

    if (!res.ok) throw new Error('Failed to fetch session')

    const data = await res.json()
    articlePosted.value = data.total_items || 0
  } catch (err) {
    console.error('Error getting user info:', err)
    articlePosted.value = 0
  }
}

function previewImage(event) {
  const file = event.target.files[0]

  if (file && file.type.startsWith('image/')) {
    const reader = new FileReader()

    reader.onload = () => {
      previewSrc.value = reader.result
    }

    reader.readAsDataURL(file)
  }
}

async function handleBookmark(post) {
  try {
    await toggleBookmark(post)

    bookmarkedPosts.value = bookmarkedPosts.value.filter(
      (p) => p.title !== post.title,
    )

    taskNoti({
      message: 'Bookmark deleted',
      success: true,
    })
  } catch (error) {
    taskNoti({
      message: error || 'Deleting bookmark failed',
      success: false,
    })
  }
}

async function handleSubmitPassword() {
  errorMessage.value = ''

  const formData = new FormData()
  formData.append('Old_pass', oldPass.value)
  formData.append('New_pass', newPass.value)
  formData.append('Confirm_pass', confirmPass.value)

  try {
    const response = await fetch('/api/edit/password', {
      method: 'POST',
      body: formData,
    })

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value = data.detail || 'An unknown error occurred'
    } else {
      alert('Password updated successfully!')

      oldPass.value = ''
      newPass.value = ''
      confirmPass.value = ''
    }
  } catch (error) {
    errorMessage.value = 'Network error, please try again.'
  }
}

async function handleUploadPhoto() {
  const formData = new FormData()
  const file = fileInput.value?.files?.[0]

  if (file) {
    formData.append('file', file)
  }

  formData.append('Location', location.value || '')

  try {
    const response = await fetch('/api/edit', {
      method: 'POST',
      body: formData,
    })

    const result = await response.json()

    if (!response.ok) {
      console.error('Profile update failed:', result)

      taskNoti({
        message: result.detail || result.message || 'Upload failed',
        success: false,
      })

      return
    }

    taskNoti({
      message: result.message || 'Profile updated successfully',
      success: true,
    })

    await new Promise((resolve) => setTimeout(resolve, 1500))
    window.location.reload()
  } catch (err) {
    console.error('Profile upload error:', err)

    taskNoti({
      message: err.message || 'Upload failed',
      success: false,
    })
  }
}

const deletephoto = async () => {
  try {
    const response = await fetch('/api/delete-photo', {
      method: 'POST',
    })

    const result = await response.json()

    if (!response.ok) {
      taskNoti({
        message: result.message || 'Upload failed',
        success: false,
      })
    } else {
      taskNoti({
        message: result.message || 'Profile updated successfully',
        success: true,
      })
    }

    await new Promise((resolve) => setTimeout(resolve, 3500))
    window.location.reload()
  } catch (err) {
    taskNoti({
      message: err || 'Upload failed',
      success: false,
    })
  }
}

const submitPersonalInfo = async () => {
  const formData = new FormData()

  for (const key in form.value) {
    formData.append(key, form.value[key])
  }

  try {
    const res = await fetch('/api/edit/personal-info', {
      method: 'POST',
      body: formData,
    })

    if (!res.ok) throw new Error('Failed to update personal info')

    const data = await res.json()

    taskNoti({
      message: data.message || 'Profile updated successfully',
      success: true,
    })

    await new Promise((resolve) => setTimeout(resolve, 3500))
    window.location.reload()
  } catch (err) {
    taskNoti({
      message: err || 'Unknown error',
      success: false,
    })
  }
}

function taskNoti({ message, success }) {
  taskMsg.value = message
  isSuccess.value = success

  const noti = document.querySelector('.noti')
  noti.classList.add('show')

  setTimeout(() => {
    noti.classList.remove('show')
  }, 3000)
}

onMounted(async () => {
  isUserLoggedIn.value = await getUserInfo()

  await getUserData()
  await get_total_likes()
  await gettotalarticles()
  await get_total_bookmarks()

  bookmarkedPosts.value = await getBookmarkedPosts()
  userPosts.value = await getuserposts()

  form.value.First_name = userData.value.First_name || ''
  form.value.Last_name = userData.value.Last_name || ''
  form.value.email_new = userData.value.Email || ''
  form.value.Username = userData.value.Username || ''

  previewSrc.value =
    userData.value.ProfilePhoto || '/profile/default.jpg'

  const allTitles = bookmarkedPosts.value.map((p) => p.title)
  await fetchBookmarks(allTitles)

  isLoading.value = false

  console.log(userData.value)
})
</script>

<template>
  <Navbar
    :loggedIn="isUserLoggedIn"
    :profilephoto="userData.ProfilePhoto"
    @notify="taskNoti"
  />

  <div class="content-page mb-5 d-flex justify-content-start align-items-start flex-column">

    <!-- Profile Header -->
    <div class="content-top d-flex justify-content-between align-items-end w-100">

      <div class="profile-container d-flex justify-content-start align-center flex-row p-3">

        <div class="profile-picture m-3">
          <img
            class="rounded-circle profile-avatar"
            :src="userData.ProfilePhoto ? `${userData.ProfilePhoto}` : '/profile/default.jpg'"
            alt="Profile Picture"
          />
        </div>

        <div class="profile-content d-flex justify-content-between flex-column">

          <div class="profile-sum">

            <div class="Acc-Name">
              <h2>
                {{ capitalize(userData.First_name) }}
                {{ capitalize(userData.Last_name) }}
              </h2>
            </div>

            <div class="Username">
              <small class="small">@{{ userData.Username }}</small>
            </div>

            <div class="joined">
              <small class="small">Joined Since {{ userData.Joined }}</small>
            </div>

            <div class="location d-flex justify-content-start align-items-center flex-row my-1">
              <span class="material-symbols-outlined text-muted">home_pin</span>
              <small class="text-muted">
                {{ userData.Location || 'Location Unknown' }}
              </small>
            </div>

            <div class="profile-analytics d-flex justify-content-start align-items-center flex-row">

              <div class="likes d-flex justify-content-start align-items-center flex-row me-2">
                <p class="like-numbers me-1 mb-0">{{ articlePosted }}</p>
                <small class="small">Article Posted</small>
              </div>

              <div class="bookmarked-posts d-flex justify-content-start align-items-center flex-row">
                <p class="bookmark-numbers me-1 mb-0">{{ total_bookmarks }}</p>
                <small class="small">Posts Bookmarked</small>
              </div>

            </div>
          </div>

          <div class="profile-btns d-flex justify-content-end align-items-end flex-row gap-2">

            <div class="edit-profile d-flex justify-content-end align-items-end">
              <a
                href="#"
                data-bs-toggle="modal"
                data-bs-target="#profilemodal"
                class="btn edit-profile-btn"
              >
                Edit Profile
              </a>
            </div>

            <div class="edit-profile d-flex justify-content-end align-items-end">
              <a
                href="#"
                data-bs-toggle="modal"
                data-bs-target="#WriteArticle"
                data-bs-auto-close="outside"
                class="btn edit-profile-btn"
              >
                Write Article
              </a>
            </div>

          </div>
        </div>
      </div>

      <!-- Followed Topics -->
      <div
        class="preferences-container ms-2 d-flex justify-content-start align-items-center flex-column"
      >

        <div class="top-container d-flex justify-content-between align-items-center flex-row">

          <div class="title d-flex flex-column align-items-start justify-content-evenly">
            <h5>Followed</h5>
            <h5>Topics</h5>
          </div>

          <div class="editbtn">
            <a
              href="#"
              data-bs-toggle="modal"
              data-bs-target="#prefmodal"
              class="d-flex align-items-center"
            >
              <span class="material-symbols-outlined">edit_square</span>
              <p>Edit</p>
            </a>
          </div>

        </div>

        <div class="bottom-container">

          <div class="topics-grid">

            <div
              v-for="topic in preferredTopics.slice(0, 6)"
              :key="topic"
              class="news-cat d-flex justify-content-center align-items-center truncate"
              :class="topic.replace(/\s+/g, '-')"
            >
              <p class="px-1 mb-0">{{ topic }}</p>
            </div>

            <p
              v-if="preferredTopics.length === 0"
              class="text-muted empty-topics"
            >
              No Topic Has Been Selected
            </p>

          </div>
        </div>
      </div>
    </div>

    <!-- Bookmarked Posts -->
    <div class="bookmarkscontainer d-flex justify-content-start align-items-start flex-column">

      <div class="bookmarked-top d-flex justify-content-between align-items-center flex-row mt-4 w-100">

        <div class="bookmarked-posts-title">
          <h3>Bookmarked <span>Posts</span></h3>
        </div>

        <router-link to="/profile/bookmarks/seeall" class="seeall">
          See all
        </router-link>

      </div>

      <div class="bookmarkedpostscontainer w-100">

        <!-- Loading State -->
        <div
          v-if="isLoading"
          class="bookmarked-posts-profile d-flex mt-2"
        >
          <Skel_mid v-for="x in 2" :key="x" />
        </div>

        <!-- Empty State -->
        <div
          v-else-if="bookmarkedPosts.length === 0"
          class="bookmarked-empty d-flex justify-content-center align-items-center flex-column"
        >
          <span class="material-symbols-outlined">
            bookmark_remove
          </span>

          <h5>No Bookmarked Posts Yet</h5>

          <small>
            You haven't bookmarked any articles.
            Start exploring and save something interesting!
          </small>
        </div>

        <!-- Populated State -->
        <template v-else>

          <div class="bookmarked-posts-profile d-flex align-items-start mt-2">

            <Post_mid
              v-for="(post, index) in bookmarkedPosts.slice(0, 2)"
              :key="index"
              :post="post"
              :userdata="userData"
              :bookmarked="bookmarkedTitles.includes(post.title)"
              @toggleBookmark="() => handleBookmark(post)"
              @opensharemodal="openShareModal"
            />

          </div>

          <div
            v-if="bookmarkedPosts.length > 2"
            class="bookmarked-posts-profile d-flex mt-2"
          >

            <Post_mid
              v-for="(post, index) in bookmarkedPosts.slice(2, 4)"
              :key="index"
              :post="post"
              :userdata="userData"
              :bookmarked="bookmarkedTitles.includes(post.title)"
              @toggleBookmark="() => handleBookmark(post)"
              @opensharemodal="openShareModal"
            />

          </div>

        </template>
      </div>
    </div>

    <!-- Posted Articles -->
    <div
      class="bookmarkscontainer d-flex justify-content-start align-items-start flex-column"
      :class="articlePosted > 0 ? 'show' : 'd-none'"
    >

      <div class="bookmarked-top d-flex justify-content-between align-items-center flex-row mt-4 w-100">

        <div class="bookmarked-posts-title">
          <h3>Posted <span>Articles</span></h3>
        </div>

        <router-link to="/profile/article/posted/seeall" class="seeall">
          See all
        </router-link>

      </div>

      <div class="bookmarkedpostscontainer">

        <div v-if="isLoading" class="bookmarked-posts-profile d-flex mt-2">
          <Skel_mid v-for="x in 2" :key="x" />
        </div>

        <div v-else class="bookmarked-posts-profile d-flex align-items-start mt-2">

          <Post_mid
            v-for="(post, index) in userPosts.slice(0, 2)"
            :key="index"
            :post="post"
            :bookmarked="bookmarkedTitles.includes(post.title)"
            :userdata="userData"
            @toggleBookmark="() => handleBookmark(post)"
            @opensharemodal="openShareModal"
            @deletepost="deletePost"
            @openeditmodal="openeditmodal"
          />

        </div>

        <div v-if="isLoading" class="bookmarked-posts-profile d-flex mt-2">
          <Skel_mid v-for="x in 2" :key="x" />
        </div>

        <div v-else class="bookmarked-posts-profile d-flex mt-2">

          <Post_mid
            v-for="(post, index) in userPosts.slice(2, 4)"
            :key="index"
            :post="post"
            :bookmarked="bookmarkedTitles.includes(post.title)"
            :userdata="userData"
            @toggleBookmark="() => handleBookmark(post)"
            @opensharemodal="openShareModal"
            @deletepost="deletePost"
            @openeditmodal="openeditmodal"
          />

        </div>
      </div>

      <div
        v-if="!isLoading && userPosts.length === 0"
        class="bookmarkedpostscontainer d-flex justify-content-center align-items-center flex-column"
      >
        <span class="material-symbols-outlined" style="font-size: 8rem">
          article
        </span>
        <small>You haven't posted any articles yet</small>
      </div>

    </div>
  </div>

  <Noti :taskStatus="isSuccess" :taskMsg="taskMsg" />

  <!-- Settings Modal -->
  <div
    class="modal fade"
    id="settingsModal"
    tabindex="-1"
    aria-labelledby="settingsModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">

        <div class="modal-header d-flex justify-content-between align-items-center flex-row">
          <h5 class="modal-title" id="settingsModalLabel">Settings</h5>

          <a type="button" class="closebtn" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-symbols-outlined">close</span>
          </a>
        </div>

        <div class="modal-body">
          <div class="switch d-flex align-items-center justify-content-between flex-row">
            <p style="margin-bottom: 0 !important">Dark Mode</p>

            <div class="form-check form-switch">
              <input
                class="form-check-input custom-switch"
                type="checkbox"
                role="switch"
                id="theme-toggle"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  </div>

  <!-- Preferences Modal -->
  <div
    class="modal fade"
    id="prefmodal"
    tabindex="-1"
    aria-labelledby="prefmodallabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg">
      <div class="modal-content">

        <div class="modal-header d-flex justify-content-between align-items-center flex-row">
          <h2 class="modal-title" id="prefmodallabel">
            <span>Edit</span> Preferences
          </h2>

          <a type="button" class="closebtn" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-symbols-outlined">close</span>
          </a>
        </div>

        <div class="modal-body">
          <div class="edit-prefs">

            <div class="available-topics d-flex justify-content-start align-items-start flex-column mb-5">

              <h5>Available Topics</h5>

              <div
                class="categories-edit d-flex justify-content-start align-items-start flex-row"
                id="available-topics"
              >

                <div
                  v-for="topic in availableTopics"
                  :key="topic"
                  class="news-cat d-flex justify-content-between align-items-center mx-2 my-2"
                  :class="topic.replace(/\s+/g, '-')"
                  :data-topic="topic"
                >

                  <div class="cat-text">
                    <p class="px-1">{{ topic }}</p>
                  </div>

                  <div class="cat-btn">
                    <a href="#" @click.prevent="toggleTopic(topic)">
                      <span class="material-symbols-outlined">add</span>
                    </a>
                  </div>

                </div>
              </div>
            </div>

            <div class="preferred-topics d-flex justify-content-start align-items-start flex-column mt-5 mb-4">

              <h5>Preferred Topics</h5>

              <div
                class="pref-edit d-flex justify-content-start align-items-start flex-row"
                id="preferred-topics"
              >

                <div
                  v-for="topic in preferredTopics"
                  :key="topic"
                  class="news-cat d-flex justify-content-between align-items-center mx-2 my-2"
                  :class="topic.replace(/\s+/g, '-')"
                  :data-topic="topic"
                >

                  <div class="cat-text">
                    <p class="px-1">{{ topic }}</p>
                  </div>

                  <div class="cat-btn">
                    <a href="#" @click.prevent="toggleTopic(topic)">
                      <span class="material-symbols-outlined" style="transform: rotate(45deg)">
                        add
                      </span>
                    </a>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            @click="savePreferences"
            class="btn btn-save-changes"
            data-bs-dismiss="modal"
          >
            Save Changes
          </button>
        </div>

      </div>
    </div>
  </div>

  <!-- Edit Personal Info Modal -->
  <div
    class="modal fade"
    id="editModal"
    tabindex="-1"
    aria-labelledby="editModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">

        <div class="modal-header d-flex justify-content-between align-items-center flex-row">
          <h5 class="modal-title" id="editModalLabel">Edit Personal Info</h5>

          <a type="button" class="closebtn" data-bs-toggle="modal" data-bs-target="#profilemodal">
            <span class="material-symbols-outlined">close</span>
          </a>
        </div>

        <div class="modal-body">
          <form @submit.prevent="submitPersonalInfo">

            <div class="mb-3">
              <label for="First_name" class="form-label">First Name</label>
              <input
                type="text"
                class="input-form"
                id="First_name"
                v-model="form.First_name"
              />
            </div>

            <div class="mb-3">
              <label for="Last_name" class="form-label">Last Name</label>
              <input
                type="text"
                class="input-form"
                id="Last_name"
                v-model="form.Last_name"
              />
            </div>

            <div class="mb-3">
              <label for="Username" class="form-label">Username</label>
              <input
                type="text"
                class="input-form"
                id="Username"
                v-model="form.Username"
              />
            </div>

            <div class="modal-footer">

              <button
                type="button"
                class="btn btn-secondary"
                data-bs-toggle="modal"
                data-bs-target="#profilemodal"
              >
                Cancel
              </button>

              <button type="submit" class="btn btn-save-changes">
                Save Changes
              </button>

            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <!-- Update Password Modal -->
  <div
    class="modal fade"
    id="updatePasswordModal"
    tabindex="-1"
    aria-labelledby="updatePasswordModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">

        <div class="modal-header d-flex justify-content-between align-items-center flex-row">
          <h5 class="modal-title" id="updatePasswordModalLabel">Update Password</h5>

          <a type="button" class="closebtn" data-bs-toggle="modal" data-bs-target="#profilemodal">
            <span class="material-symbols-outlined">close</span>
          </a>
        </div>

        <div class="modal-body">
          <form @submit.prevent="handleSubmitPassword" id="passform">

            <div class="mb-3">
              <label for="oldPassword" class="form-label">Old Password</label>
              <input
                v-model="oldPass"
                type="password"
                class="input-form"
                id="oldPassword"
                required
              />
            </div>

            <div class="mb-3">
              <label for="newPassword" class="form-label">New Password</label>
              <input
                v-model="newPass"
                type="password"
                class="input-form"
                id="newPassword"
                required
              />
            </div>

            <div class="mb-3">
              <label for="confirmNewPassword" class="form-label">Confirm New Password</label>
              <input
                v-model="confirmPass"
                type="password"
                class="input-form"
                id="confirmNewPassword"
                required
              />

              <div
                v-if="errorMessage"
                style="color: red; margin-top: 1rem; font-size: 15px"
              >
                {{ errorMessage }}
              </div>
            </div>

            <div class="modal-footer">

              <button
                type="button"
                class="btn btn-secondary"
                data-bs-toggle="modal"
                data-bs-target="#profilemodal"
              >
                Cancel
              </button>

              <button type="submit" class="btn btn-save-changes">
                Update Password
              </button>

            </div>
          </form>
        </div>
      </div>
    </div>
  </div>

  <!-- Profile Modal -->
  <div
    class="modal fade"
    id="profilemodal"
    tabindex="-1"
    aria-labelledby="profilemodallabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-xl modal-dialog-centered">
      <div class="modal-content">

        <div class="modal-header d-flex justify-content-between align-items-center flex-row">
          <h2 class="modal-title" id="profilemodallabel">
            <span>Edit</span> Profile
          </h2>

          <a type="button" class="closebtn" data-bs-dismiss="modal" aria-label="Close">
            <span class="material-symbols-outlined">close</span>
          </a>
        </div>

        <div class="modal-body">
          <div class="editprofile-container">

            <form
              @submit.prevent="handleUploadPhoto"
              id="uploadphoto"
              enctype="multipart/form-data"
            >

              <div class="d-flex align-items-center mb-4">

                <div class="me-3">
                  <img
                    id="preview-img"
                    class="rounded-circle"
                    style="width: 100px; height: 100px; object-fit: cover"
                    :src="previewSrc"
                    alt="Profile Picture Preview"
                  />
                </div>

                <div class="container-editprofile">

                  <input
                    type="file"
                    id="fileInput"
                    name="file"
                    accept="image/png, image/jpeg"
                    @change="previewImage"
                    ref="fileInput"
                  />

                  <div class="container-edit-bottom d-flex justify-content-between align-items-center flex-row">

                    <p class="small text-muted mt-1" style="color: var(--grey) !important">
                      At least 800x800 px recommended.<br />
                      JPG or PNG is allowed
                    </p>

                    <button
                      type="button"
                      class="btn btn-save-changes ms-lg-auto"
                      data-bs-toggle="modal"
                      data-bs-target="#updatePasswordModal"
                    >
                      <i class="fas fa-pencil-alt me-1"></i>
                      Change Password
                    </button>

                  </div>
                </div>
              </div>

              <h5>Personal Info</h5>

              <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">

                <div>
                  <p class="mb-1">
                    <strong>Full Name</strong>:
                    {{ userData.First_name }} {{ userData.Last_name }}
                  </p>

                  <p class="mb-1">
                    <strong>Email</strong>: {{ userData.Email }}
                  </p>

                  <p class="mb-1">
                    <strong>Username</strong>: @{{ userData.Username }}
                  </p>
                </div>

                <div class="edit-profile d-flex justify-content-end align-items-end">
                  <a
                    href="#"
                    data-bs-toggle="modal"
                    data-bs-target="#editModal"
                    class="btn edit-profile-btn"
                  >
                    Edit Personal Info
                  </a>
                </div>

              </div>

              <h5>Location</h5>

              <div class="d-flex align-items-center mb-3">
                <textarea
                  v-model="location"
                  class="input-form me-3"
                  rows="5"
                  placeholder="e.g Bandung, Jawa Barat, Indonesia"
                  name="location"
                ></textarea>
              </div>

            </form>
          </div>
        </div>

        <div
          class="modal-footer d-flex justify-content-between align-items-center flex-row"
          style="width: 100%"
        >

          <form @submit.prevent="deletephoto" method="post">
            <button
              type="submit"
              class="btn btn-danger btn-sm"
              name="delete_photo"
            >
              Delete Profile Photo
            </button>
          </form>

          <div class="d-flex justify-content-end flex-row">

            <button
              type="button"
              data-bs-dismiss="modal"
              aria-label="Close"
              class="btn btn-secondary me-2"
            >
              Cancel
            </button>

            <button
              type="submit"
              name="submit"
              form="uploadphoto"
              class="btn btn-save-changes"
            >
              Save Changes
            </button>

          </div>
        </div>

      </div>
    </div>
  </div>

  <Footer />

  <Share_mod :postData="postData" />
  <Add_article @notify="taskNoti" />
  <Edit_article :postData="Datapost" @notify="taskNoti" />
</template>

<script>
export default {
  name: 'UserProfileBookmarks',

  data() {
    return {
      allTopics: [
        'Sports',
        'Science',
        'Technology',
        'Health',
        'Business',
        'Entertainment',
      ],

      preferredTopics: [],

      user: {
        ProfilePhoto: null,
        First_name: 'John',
        Last_name: 'Doe',
        Username: 'johndoe',
        Joined: 'January 2023',
        Location: null,
      },

      bookmarkedPosts: [
        {
          image: null,
          link: '#',
          category: '',
          title: '',
          views: '1.3K',
          shares: '1.3K',
          likes: 'Loading',
          bookmarked: true,
        },
        {
          image: null,
          link: '#',
          category: '',
          title: '',
          views: '1.3K',
          shares: '1.3K',
          likes: 'Loading',
          bookmarked: true,
        },
      ],
    }
  },

  computed: {
    availableTopics() {
      return this.allTopics.filter(
        (topic) => !this.preferredTopics.includes(topic),
      )
    },

    topTopics() {
      const shuffled = [...this.preferredTopics]

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }

      return shuffled.slice(0, 3)
    },

    bottomTopics() {
      const shuffled = [...this.preferredTopics]

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }

      return shuffled.slice(3, 6)
    },
  },

  mounted() {
    fetch('/api/user-preferences')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          this.preferredTopics = data.preferred_topics || []
        }
      })
      .catch((err) =>
        console.error('Error fetching user preferences:', err),
      )
  },

  methods: {
    toggleTopic(topic) {
      const index = this.preferredTopics.indexOf(topic)

      if (index > -1) {
        this.preferredTopics.splice(index, 1)

        fetch(`/api/remove-preference/${encodeURIComponent(topic)}`, {
          method: 'DELETE',
        })
          .then((res) => res.json())
          .then((data) => {
            if (data.error) {
              console.error(data.error)
            } else {
              console.log(`Topic ${topic} removed successfully.`)
            }
          })
          .catch((error) => {
            console.error('Error removing topic:', error)
          })
      } else {
        this.preferredTopics.push(topic)
      }
    },

    savePreferences() {
      fetch('/api/save-preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topics: this.preferredTopics,
        }),
      })
        .then((res) => {
          if (!res.ok) throw new Error('Saving Preferences Failed')
          return res.json()
        })
        .then((data) => {
          console.log('Preferences Saved:', data)
          location.reload()
        })
        .catch((err) => console.error(err))
    },
  },
}
</script>

<style>
/* Main page spacing */
.content-page {
  margin-top: 9rem;
  min-height: 70vh;
  padding-left: 5% !important;
  padding-right: 5% !important;
}

/* Profile photo */
.profile-picture {
  width: 150px;
  height: 150px;
  flex-shrink: 0;
}

.profile-avatar {
  display: block;
  width: 100%;
  height: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 50%;
}

/* Followed Topics container */
.preferences-container {
  height: 214px;
  min-height: 214px;
  box-sizing: border-box;
  flex-shrink: 0;
  padding: 20px !important;
}

.preferences-container .top-container {
  width: 100%;
  padding: 0 5px;
  margin-bottom: 12px !important;
}

.preferences-container .bottom-container {
  flex: 1;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 !important;
  padding: 8px 5px !important;
}

/* Followed Topics grid */
.topics-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: 10px;
  width: 100%;
  align-items: center;
  justify-items: center;
}

.topics-grid .news-cat {
  width: 100%;
  min-width: 0;
  min-height: 32px;
  margin: 0 !important;
  padding: 5px 8px;
  text-align: center;
}

.topics-grid .news-cat p {
  margin: 0;
  overflow-wrap: anywhere;
}

.empty-topics {
  grid-column: 1 / -1;
  text-align: center;
  margin: 0;
}

/* Bookmarked Posts empty state */
.bookmarked-empty {
  width: 100%;
  min-height: 250px;
  padding: 30px 20px;
  text-align: center;
  color: var(--grey);
}

.bookmarked-empty .material-symbols-outlined {
  font-size: 4rem;
  margin-bottom: 12px;
}

.bookmarked-empty h5 {
  margin-bottom: 8px;
  color: inherit;
}

.bookmarked-empty small {
  max-width: 350px;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .content-page {
    padding-left: 3% !important;
    padding-right: 3% !important;
  }

  .content-top {
    flex-direction: column !important;
    align-items: stretch !important;
    gap: 15px;
  }

  .profile-container {
    width: 100%;
  }

  .preferences-container {
    width: 100%;
    margin-left: 0 !important;
  }
}
</style>
