# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## NCR Metro Progressive Web App

The production build includes an installable web app manifest, Android and Apple home-screen icons, and a service worker that caches the app shell and built assets for offline use. Run `npm run build` and `npm run preview` to test the production version; service worker registration is disabled in development.

On supported browsers, choose **Install app** in the site navigation. On iPhone or iPad, open NCR Metro in Safari, tap **Share**, then choose **Add to Home Screen**.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
