<template>
  <div class="min-h-screen bg-white text-gray-800 flex flex-col">
    <!-- Header -->
    <header class="w-full border-b border-gray-200">
      <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <h1 class="text-2xl font-bold tracking-tight text-center">Kizuna</h1>
      </div>
    </header>

    <!-- Hero Section -->
    <main class="flex-1 flex items-center justify-center">
      <section class="max-w-4xl mx-auto px-6 py-20 text-center">

        <h2 class="text-4xl md:text-6xl font-bold leading-tight mb-6">
          Connect. Share. Build
          <span class="block">Meaningful Bonds.</span>
        </h2>

        <p class="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          Kizuna is a social platform where people connect, share moments,
          and create stronger communities through meaningful interactions.
        </p>

        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink
            to="/register"
            class="px-8 py-4 rounded-2xl border border-gray-300 font-medium hover:bg-gray-100 transition"
          >
            Get Started
          </NuxtLink>

          <NuxtLink
            to="/"
            class="px-8 py-4 rounded-2xl border border-gray-300 font-medium hover:bg-gray-100 transition"
          >
            Login Now
          </NuxtLink>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-gray-200 py-6 text-center text-sm text-gray-500">
      © 2026 Kizuna. All rights reserved.
    </footer>
  </div>
</template>

<script setup>
definePageMeta({
  layout: false
})
</script>
