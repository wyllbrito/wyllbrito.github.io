// Gera ../site.css. Rode de dentro desta pasta: npx tailwindcss@3 -c tailwind.config.js -i input.css -o ../site.css --minify
// Necessário sempre que index.html, projetos.js ou paginas.js ganharem classes Tailwind novas.
// A pasta _build não é publicada pelo GitHub Pages.
module.exports = {
  content: ['../index.html', '../projetos.js', '../paginas.js', '../textos.js'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        offwhite: '#F3EFE6',
        pureblack: '#000000',
        accent: { DEFAULT: '#49A046', hover: '#3a8038', light: 'rgba(73, 160, 70, 0.1)' }
      },
      fontFamily: {
        display: ['Fondamento', 'serif'],
        sans: ['Satoshi', 'sans-serif']
      }
    }
  }
};
