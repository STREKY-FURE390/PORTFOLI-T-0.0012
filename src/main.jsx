import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/libre-caslon-text/400.css'
import '@fontsource/nothing-you-could-do/400.css'
import './styles.css'
import './chapters/chapters.css'
import App from './App'

// canvas textures draw text, so the faces must be ready first
Promise.all(
  ['400 20px Inter', '500 20px Inter', '20px "Libre Caslon Text"', '20px "Nothing You Could Do"'].map((f) => document.fonts.load(f)),
).finally(() => createRoot(document.getElementById('root')).render(<App />))
