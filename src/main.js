import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

const app = createApp(App)
const pinia = createPinia()

// Global Vue Application Error Handler
app.config.errorHandler = (err, instance, info) => {
  console.group('%c[Vue Global Error Handled]', 'background: #dc2626; color: white; padding: 2px 6px; border-radius: 4px; font-weight: bold;')
  console.error('Error detail:', err)
  console.info('Component instance:', instance)
  console.info('Error lifecycle/render info:', info)
  console.groupEnd()

  // Prevent catastrophic failure by preventing unhandled exceptions from terminating execution
}

// Global Vue Warning Handler
app.config.warnHandler = (msg, instance, trace) => {
  // Only log warnings in development to keep console tidy
  if (import.meta.env.DEV) {
    console.groupCollapsed('%c[Vue Advisory Warning]', 'background: #f59e0b; color: black; padding: 2px 6px; border-radius: 4px; font-weight: bold;')
    console.warn(msg)
    if (trace) console.info('Trace:', trace)
    console.groupEnd()
  }
}

// Window Unhandled Promise Rejection Interceptor
window.addEventListener('unhandledrejection', (event) => {
  console.warn('[Global Unhandled Promise Rejection Caught]:', event.reason)
  // Prevent browser devtools from logging uncaught errors if non-critical
  if (
    event.reason?.message?.includes('Navigation cancelled') ||
    event.reason?.message?.includes('Avoided redundant navigation')
  ) {
    event.preventDefault()
  }
})

// Window Global Error Interceptor
window.addEventListener('error', (event) => {
  console.warn('[Global Window Error Caught]:', event.message, event.filename, event.lineno)
})

app.use(pinia)
app.use(router)

app.mount('#app')
