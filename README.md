# Sobrevive a la Sobremesa

Juego 3D de reflejos, humor navideño y físicas realistas construido con **Three.js**, **Cannon.js (`cannon-es`)** y **React**.

## Alojamiento gratuito en GitHub Pages con GitHub Actions

El proyecto ya está completamente preparado para desplegarse gratis en GitHub Pages:

- `vite.config.ts` configurado con `base: './'` para funcionar en cualquier subruta de `github.io`.
- `.github/workflows/deploy.yml` listo para compilar con Vite, generar `.nojekyll` y `404.html`, y publicar automáticamente al hacer `push` a `main` o `master`.
- Página interactiva de configuración incluida en [`public/configurar-github.html`](./public/configurar-github.html) (disponible en `/configurar-github.html` una vez publicado).

### Pasos para activar tu sitio

1. Sube este repositorio a GitHub en la rama `main`.
2. Entra en **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.
3. Ve a la pestaña **Actions** y espera ~1 minuto a que termine el despliegue en verde.
4. Abre `https://<tu-usuario>.github.io/<tu-repositorio>/` y compártelo en la cena.

## Desarrollo local

```bash
npm install
npm run dev
```

## Créditos

- **Idea y Dirección**: Alberto Arce
- **Betatester Oficial**: Mario Arce
