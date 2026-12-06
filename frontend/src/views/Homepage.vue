
<script setup>
import { ref, onMounted } from 'vue'
import Navbar from '@/components/navbar.vue'
import Footer from '@/components/footer.vue'
import Post_big from '@/components/post_big.vue'
import Post_mid from '@/components/post_mid.vue'
import Noti from '@/components/noti.vue'
import Skel from '@/components/post_big_skeleton.vue'
import Skel_mid from '@/components/post_mid_skeleton.vue'
import Share_mod from '@/components/sharemodal.vue'
import '@/assets/style.css'
import { bookmarkpost } from '@/composables/bookmark.vue'
import { analytics } from '@/composables/post_analytics.vue'
import { userdata } from '@/composables/get_userdata.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const { bookmarkedTitles, fetchBookmarks, toggleBookmark } = bookmarkpost(router)
const { userData, getUserData } = userdata()
const { getlike, getcomments, getUserInfo } = analytics()

const headlinePost = ref([])
const sportsPosts = ref([])
const popularPosts = ref([])
const recoPosts = ref([])
const recoPosts2 = ref([])
const thisWeekPosts = ref([])
const userMadePosts = ref([])

const isSuccess = ref(false)
const taskMsg = ref(null)
const isLoading = ref(true)
const isUserLoggedIn = ref(false)
const postData = ref(null)
const preferredTopics = ref([])
const userBookmarkCount = ref(0)

function getNewsList(section, sectionName, limit) {
  if (!Array.isArray(section?.news)) {
    console.warn(
      `[Homepage] ${sectionName} did not return a valid news array:`,
      section,
    )
    return []
  }

  return section.news.slice(0, limit)
}

function openShareModal(post) {
  postData.value = post
  console.log('Share post:', postData.value)
}

async function fetchUserPref() {
  const res = await fetch('/api/user-preferences')

  if (!res.ok) {
    throw new Error('Failed to fetch user preferences')
  }

  const data = await res.json()

  preferredTopics.value = Array.isArray(data.preferred_topics)
    ? data.preferred_topics
    : []
}

async function getUserbookmarksCount() {
  const res = await fetch('/api/user-bookmarks')

  if (!res.ok) {
    throw new Error('Failed to fetch bookmark count')
  }

  const data = await res.json()
  userBookmarkCount.value = Number(data.total_items) || 0
}

async function fetchNews() {
  const res = await fetch('/api/homepage_news')

  if (!res.ok) {
    throw new Error(`Failed to fetch news: HTTP ${res.status}`)
  }

  const data = await res.json()

  console.log('========== HOMEPAGE NEWS DEBUG ==========')
  console.log('HTTP Status:', res.status)
  console.log('API Response:', data)

  console.log('headlineNews:', data.headlineNews)
  console.log('popularNews:', data.popularNews)
  console.log('sportsNews:', data.sportsNews)
  console.log('newsReco:', data.newsReco)
  console.log('newsRecoActv:', data.newsRecoActv)
  console.log('newsThisWeek:', data.newsThisWeek)

  console.log('========== END DEBUG ==========')

  const HeadlineNews = getNewsList(data.headlineNews, 'headlineNews', 10)
  const PopularNews = getNewsList(data.popularNews, 'popularNews', 3)
  const SportsNews = getNewsList(data.sportsNews, 'sportsNews', 3)
  const RecoNews = getNewsList(data.newsReco, 'newsReco', 3)
  const RecoActv = getNewsList(data.newsRecoActv, 'newsRecoActv', 5)
  const ThisweekNews = getNewsList(data.newsThisWeek, 'newsThisWeek', 7)

  const homeNews = [
    ...HeadlineNews.map((post) => ({ ...post, sourceType: 'headline' })),
    ...PopularNews.map((post) => ({ ...post, sourceType: 'not_headline' })),
    ...SportsNews.map((post) => ({ ...post, sourceType: 'headline' })),
    ...RecoNews.map((post) => ({ ...post, sourceType: 'headline' })),
    ...RecoActv.map((post) => ({ ...post, sourceType: 'not_headline' })),
    ...ThisweekNews.map((post) => ({ ...post, sourceType: 'not_headline' })),
  ]

  try {
    if (homeNews.length > 0) {
      await Promise.all([
        getlike(homeNews),
        getcomments(homeNews),
      ])
    }
  } catch (error) {
    console.error('[Homepage] Failed to fetch news analytics:', error)
  }

  function addEngagement(posts, sourceType) {
    return posts.map((post) => {
      const matchingPost = homeNews.find(
        (item) => item.title === post.title,
      )

      return {
        ...post,
        sourceType,
        total_likes: matchingPost?.total_likes || 0,
        total_comments: matchingPost?.total_comments || 0,
      }
    })
  }

  headlinePost.value = addEngagement(HeadlineNews, 'headline')
  popularPosts.value = addEngagement(PopularNews, 'not_headline')
  sportsPosts.value = addEngagement(SportsNews, 'headline')
  recoPosts.value = addEngagement(RecoNews, 'headline')
  recoPosts2.value = addEngagement(RecoActv, 'not_headline')
  thisWeekPosts.value = addEngagement(ThisweekNews, 'not_headline')

  console.log('Fetched headline posts:', headlinePost.value)
  console.log('Fetched sports posts:', sportsPosts.value)
  console.log('Fetched popular posts:', popularPosts.value)
  console.log('Fetched recommendation posts:', recoPosts.value)
  console.log('Fetched activity recommendations:', recoPosts2.value)
  console.log('Fetched this-week posts:', thisWeekPosts.value)
}

async function getUserMadePosts() {
  const res = await fetch('/api/get-user-articles')

  if (!res.ok) {
    throw new Error('Failed to fetch user articles')
  }

  const data = await res.json()

  if (!Array.isArray(data.posts) || data.posts.length === 0) {
    return []
  }

  const slicedNews = data.posts.slice(0, 3)

  try {
    await Promise.all([
      getlike(slicedNews),
      getcomments(slicedNews),
    ])
  } catch (error) {
    console.error('[Homepage] Failed to fetch user post analytics:', error)
  }

  return slicedNews.map((post) => ({
    ...post,
    sourceType: 'userpost',
  }))
}

function taskNoti({ message, success }) {
  taskMsg.value = message
  isSuccess.value = success

  const noti = document.querySelector('.noti')

  if (!noti) return

  noti.classList.add('show')

  setTimeout(() => {
    noti.classList.remove('show')
  }, 3000)
}

onMounted(async () => {
  try {
    isUserLoggedIn.value = await getUserInfo()
    console.log('User logged in:', isUserLoggedIn.value)

    await getUserData()

    try {
      await fetchNews()
    } catch (error) {
      console.error('[Homepage] Failed to fetch homepage news:', error)
    }

    try {
      userMadePosts.value = await getUserMadePosts()
    } catch (error) {
      console.error('[Homepage] Failed to fetch user-made posts:', error)
      userMadePosts.value = []
    }

    if (isUserLoggedIn.value) {
      try {
        await fetchUserPref()
      } catch (error) {
        console.error('[Homepage] Failed to fetch preferences:', error)
        preferredTopics.value = []
      }

      try {
        await getUserbookmarksCount()
      } catch (error) {
        console.error('[Homepage] Failed to fetch bookmark count:', error)
        userBookmarkCount.value = 0
      }

      const allTitles = [
        ...headlinePost.value,
        ...sportsPosts.value,
        ...popularPosts.value,
      ]
        .map((post) => post.title)
        .filter(Boolean)

      try {
        await fetchBookmarks(allTitles)
      } catch (error) {
        console.error('[Homepage] Failed to fetch bookmarks:', error)
      }
    }

    console.log('User-made posts:', userMadePosts.value)
  } catch (error) {
    console.error('[Homepage] Initialization error:', error)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <Navbar
    :loggedIn="isUserLoggedIn"
    :profilephoto="userData?.ProfilePhoto"
    @notify="taskNoti"
  />

  <div class="content mb-5">
    <!-- TODAY'S HEADLINES -->
    <div class="todays-headline">
      <div class="headline-title">
        <h3 class="Headline-top">Todays</h3>
        <h2 class="Headline-bottom">Headlines</h2>
      </div>

      <div v-if="isLoading" class="top d-flex flex-column align-items-start">
        <div class="post-big-container">
          <Skel class="headline" />
        </div>

        <div class="top reco" style="overflow-x: auto; width: 100%">
          <div class="d-flex flex-row align-items-start" style="min-width: max-content">
            <Skel_mid v-for="x in 5" :key="x" />
          </div>
        </div>
      </div>

      <div
        v-else
        class="top d-flex flex-column align-items-start"
        style="overflow-x: hidden"
      >
        <div class="post-big-container">
          <Post_big
            v-if="headlinePost.length > 0"
            class="headline"
            :post="headlinePost[0]"
            :bookmarked="bookmarkedTitles.includes(headlinePost[0].title)"
            :userdata="userData"
            @toggleBookmark="() => toggleBookmark(headlinePost[0], taskNoti)"
            @opensharemodal="openShareModal"
          />
        </div>

        <div class="top reco" style="overflow-x: auto; width: 100%">
          <div class="d-flex flex-row align-items-start" style="min-width: max-content">
            <Post_mid
              v-for="(post, index) in headlinePost.slice(1, 6)"
              :key="index"
              :post="post"
              :bookmarked="bookmarkedTitles.includes(post.title)"
              :userdata="userData"
              @toggleBookmark="toggleBookmark(post, taskNoti)"
              @opensharemodal="openShareModal"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- POPULAR HEADLINES -->
    <div class="popular mt-5">
      <div class="popular-title d-flex">
        <div class="headline-title">
          <h3 class="Headline-top">Popular</h3>
          <h2 class="Headline-bottom">Headliners</h2>
        </div>
      </div>

      <div v-if="isLoading" class="top d-flex flex-row align-items-start">
        <div class="popular-mid mt-2">
          <Skel_mid v-for="x in 2" :key="x" />
        </div>
        <Skel />
      </div>

      <div v-else class="top d-flex flex-row align-items-start">
        <div class="popular-mid mt-2">
          <Post_mid
            v-for="(post, index) in popularPosts.slice(1, 3)"
            :key="index"
            :post="post"
            :bookmarked="bookmarkedTitles.includes(post.title)"
            :userdata="userData"
            @toggleBookmark="() => toggleBookmark(post, taskNoti)"
            @opensharemodal="openShareModal"
          />
        </div>

        <Post_big
          v-if="popularPosts.length > 0"
          :post="popularPosts[0]"
          :bookmarked="bookmarkedTitles.includes(popularPosts[0].title)"
          :userdata="userData"
          @toggleBookmark="() => toggleBookmark(popularPosts[0], taskNoti)"
          @opensharemodal="openShareModal"
        />
      </div>
    </div>

    <!-- THIS WEEK -->
    <div class="thisweek mt-5">
      <div class="headline-title">
        <h3 class="Headline-top">Happening</h3>
        <h2 class="Headline-bottom">This Week</h2>
      </div>

      <div
        v-if="isLoading"
        class="top reco d-flex flex-row align-items-start"
        style="overflow-x: scroll"
      >
        <Skel_mid v-for="x in 7" :key="x" />
      </div>

      <div
        v-else
        class="top reco d-flex flex-row align-items-start"
        style="overflow-x: scroll"
      >
        <Post_mid
          v-for="(post, index) in thisWeekPosts.slice(0, 7)"
          :key="index"
          :post="post"
          :bookmarked="bookmarkedTitles.includes(post.title)"
          :userdata="userData"
          @toggleBookmark="toggleBookmark(post, taskNoti)"
          @opensharemodal="openShareModal"
        />
      </div>
    </div>

    <!-- SPORTS -->
    <div class="sports-headline mt-5">
      <div class="headline-title">
        <h3 class="Headline-top">Sports</h3>
        <h2 class="Headline-bottom">Headliners</h2>
      </div>

      <div v-if="isLoading" class="top d-flex flex-row align-items-start">
        <Skel />
        <div class="sports">
          <div class="sports-container d-flex justify-content-start align-items-center">
            <Skel_mid v-for="x in 2" :key="x" />
          </div>
        </div>
      </div>

      <div v-else class="top d-flex flex-row align-items-start">
        <Post_big
          v-if="sportsPosts.length > 0"
          :post="sportsPosts[0]"
          :bookmarked="bookmarkedTitles.includes(sportsPosts[0].title)"
          :userdata="userData"
          @toggleBookmark="() => toggleBookmark(sportsPosts[0], taskNoti)"
          @opensharemodal="openShareModal"
        />

        <div class="sports">
          <div class="sports-container d-flex justify-content-start align-items-center">
            <Post_mid
              v-for="(post, index) in sportsPosts.slice(1, 3)"
              :key="index"
              :post="post"
              :bookmarked="bookmarkedTitles.includes(post.title)"
              :userdata="userData"
              @toggleBookmark="toggleBookmark(post, taskNoti)"
              @opensharemodal="openShareModal"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- USER-MADE POSTS -->
    <div
      v-if="userMadePosts.length > 0"
      class="userpost-headline mt-5">
      <div class="headline-title">
        <h3 class="Headline-top">Made In</h3>
        <h2 class="Headline-bottom">Waduh News</h2>
      </div>

      <div v-if="isLoading" class="top d-flex flex-row align-items-start">
        <Skel />
        <div class="sports">
          <div class="sports-container d-flex justify-content-start align-items-center">
            <Skel_mid v-for="x in 2" :key="x" />
          </div>
        </div>
      </div>

      <div v-else class="top d-flex flex-row align-items-start">
        <Post_big
          v-if="userMadePosts.length > 0"
          :post="userMadePosts[0]"
          :bookmarked="bookmarkedTitles.includes(userMadePosts[0].title)"
          :userdata="userData"
          @toggleBookmark="() => toggleBookmark(userMadePosts[0], taskNoti)"
          @opensharemodal="openShareModal"
        />

        <div class="sports">
          <div class="sports-container d-flex justify-content-start align-items-center">
            <Post_mid
              v-for="(post, index) in userMadePosts.slice(1, 3)"
              :key="index"
              :post="post"
              :bookmarked="bookmarkedTitles.includes(post.title)"
              :userdata="userData"
              @toggleBookmark="toggleBookmark(post, taskNoti)"
              @opensharemodal="openShareModal"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- PREFERENCE-BASED NEWS -->
    <div
      class="prefnews popular mt-5"
      :class="preferredTopics.length > 0 ? 'show' : 'd-none'"
    >
      <div class="headline-title">
        <h3 class="Headline-top">Based</h3>
        <h2 class="Headline-bottom">On your preferences</h2>
      </div>

      <div v-if="isLoading" class="top d-flex flex-row align-items-start">
        <div class="popular-mid mt-2">
          <Skel_mid v-for="x in 2" :key="x" />
        </div>
        <Skel />
      </div>

      <div v-else class="top d-flex flex-row align-items-start">
        <div class="popular-mid mt-2">
          <Post_mid
            v-for="(post, index) in recoPosts.slice(1, 3)"
            :key="index"
            :post="post"
            :bookmarked="bookmarkedTitles.includes(post.title)"
            :userdata="userData"
            @toggleBookmark="() => toggleBookmark(post, taskNoti)"
            @opensharemodal="openShareModal"
          />
        </div>

        <Post_big
          v-if="recoPosts.length > 0"
          :post="recoPosts[0]"
          :bookmarked="bookmarkedTitles.includes(recoPosts[0].title)"
          :userdata="userData"
          @toggleBookmark="() => toggleBookmark(recoPosts[0], taskNoti)"
          @opensharemodal="openShareModal"
        />
      </div>
    </div>

    <!-- ACTIVITY-BASED RECOMMENDATIONS -->
    <div
      class="recomended mt-5"
      :class="userBookmarkCount > 0 ? 'show' : 'd-none'"
    >
      <div class="headline-title">
        <h3 class="Headline-top">Based</h3>
        <h2 class="Headline-bottom">on your activities</h2>
      </div>

      <div
        v-if="isLoading"
        class="top reco d-flex flex-row align-items-start"
        style="overflow-x: scroll"
      >
        <Skel_mid v-for="x in 5" :key="x" />
      </div>

      <div
        v-else
        class="top reco d-flex flex-row align-items-start"
        style="overflow-x: scroll"
      >
        <Post_mid
          v-for="(post, index) in recoPosts2.slice(0, 5)"
          :key="index"
          :post="post"
          :bookmarked="bookmarkedTitles.includes(post.title)"
          :userdata="userData"
          @toggleBookmark="toggleBookmark(post, taskNoti)"
          @opensharemodal="openShareModal"
        />
      </div>
    </div>

    <Noti :taskStatus="isSuccess" :taskMsg="taskMsg" />
    <Share_mod :postData="postData" />
  </div>

  <Footer />
</template>
