# VelaChat

Website-embeddable AI support agents with RAG, credit billing, and agency white-labeling.

Branding lives in [`brand.config.ts`](./brand.config.ts). Change the product name there.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Use **Open demo workspace** or sign in with `demo@velachat.app` / `demo1234`.

Optional keys: `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`. Without them, chat uses grounded RAG synthesis and billing uses demo upgrades.

## Scripts

- `npm run dev` — local server
- `npm run build` — production build
- `npm start` — production server
- `npm test` — automated tests
