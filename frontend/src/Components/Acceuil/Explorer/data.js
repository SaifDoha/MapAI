export const pricingColors = {
  'Gratuit':   { bg: '#dcfce7', color: '#16a34a' },
  'Freemium':  { bg: '#dbeafe', color: '#2563eb' },
  'Payant':    { bg: '#fce7f3', color: '#db2777' },
}

export const categories = [
  'Tous', 'Chatbot', 'Image', 'Vidéo', 'Code',
  'Audio', 'Traduction', 'Design', 'Automatisation'
]

export const allTools = [
  { id: 1,  name: 'ChatGPT',           category: 'Chatbot',        emoji: '💬', rating: 4.8, pricing: 'Freemium', description: 'Assistant conversationnel polyvalent.' },
  { id: 2,  name: 'Midjourney',        category: 'Image',          emoji: '🎨', rating: 4.9, pricing: 'Payant',   description: "Générateur d'images artistiques." },
  { id: 3,  name: 'GitHub Copilot',    category: 'Code',           emoji: '⌨️', rating: 4.7, pricing: 'Payant',   description: 'Assistant de programmation.' },
  { id: 4,  name: 'ElevenLabs',        category: 'Audio',          emoji: '🎙️', rating: 4.8, pricing: 'Freemium', description: 'Synthèse vocale ultra réaliste.' },
  { id: 5,  name: 'DALL-E 3',          category: 'Image',          emoji: '🖼️', rating: 4.6, pricing: 'Payant',   description: "Création d'images par OpenAI." },
  { id: 6,  name: 'Claude',            category: 'Chatbot',        emoji: '🤖', rating: 4.8, pricing: 'Freemium', description: 'Assistant IA sûr et utile par Anthropic.' },
  { id: 7,  name: 'Runway',            category: 'Vidéo',          emoji: '🎬', rating: 4.7, pricing: 'Payant',   description: 'Création vidéo par IA.' },
  { id: 8,  name: 'Framer AI',         category: 'Design',         emoji: '🎭', rating: 4.6, pricing: 'Freemium', description: 'Sites web générés par IA.' },
  { id: 9,  name: 'DeepL',             category: 'Traduction',     emoji: '🌍', rating: 4.5, pricing: 'Freemium', description: 'Traduction professionnelle.' },
  { id: 10, name: 'Zapier AI',         category: 'Automatisation', emoji: '⚙️', rating: 4.4, pricing: 'Freemium', description: 'Automatisez vos workflows.' },
  { id: 11, name: 'Suno AI',           category: 'Audio',          emoji: '🎵', rating: 4.6, pricing: 'Freemium', description: 'Créez des chansons complètes.' },
  { id: 12, name: 'Stable Diffusion',  category: 'Image',          emoji: '🖌️', rating: 4.5, pricing: 'Gratuit',  description: "Génération d'images open-source." },
  { id: 13, name: 'Gemini',            category: 'Chatbot',        emoji: '✨', rating: 4.6, pricing: 'Freemium', description: 'Assistant IA multimodal de Google.' },
]