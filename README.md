# LectureCraft — AI-Powered Lesson Planning

A significantly more powerful alternative to LectureForge, built with Next.js 14 and the Anthropic Claude API. Deploy to Vercel in minutes.

## ✨ Features (vs LectureForge)

| Feature | LectureForge | LectureCraft |
|---------|-------------|--------------|
| Lesson notes | ✅ | ✅ |
| Multi-step wizard | ❌ | ✅ |
| 5-phase lesson structure | ❌ | ✅ (Hook → Core → Practice → Activity → Review) |
| Learning objectives (Bloom's) | ❌ | ✅ |
| Key vocabulary table | ❌ | ✅ |
| Differentiation strategies | ❌ | ✅ (SEN, ELL, gifted, support) |
| Built-in quiz + answer key | ❌ | ✅ (10 questions) |
| Formative & summative assessment | ❌ | ✅ |
| Curriculum standards alignment | ❌ | ✅ (WAEC, Cambridge, NGSS, etc.) |
| Class profile selector | ❌ | ✅ |
| Lesson history (localStorage) | ❌ | ✅ (last 20 lessons) |
| Streaming output | ❌ | ✅ |
| Copy to clipboard | ❌ | ✅ |
| Download as Markdown | ❌ | ✅ |
| Regenerate | ❌ | ✅ |
| Teacher notes section | ❌ | ✅ |
| Cross-curricular connections | ❌ | ✅ |

## 🚀 Deploy to Vercel

### Option 1: One-click (recommended)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push this repo to GitHub
2. Import in Vercel
3. Add `ANTHROPIC_API_KEY` in Environment Variables
4. Deploy!

### Option 2: Vercel CLI
```bash
npm i -g vercel
vercel
# Follow prompts, add ANTHROPIC_API_KEY when asked
```

## 🛠 Local Development

```bash
npm install
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🔑 Getting an API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account / sign in
3. Navigate to API Keys → Create Key
4. Add it to your Vercel environment variables as `ANTHROPIC_API_KEY`

## 🏗 Architecture

```
lecturecraft/
├── app/
│   ├── layout.tsx          # Root layout (fonts, metadata)
│   ├── page.tsx            # Main UI (3-step wizard + output)
│   ├── globals.css         # Design system + prose styles
│   └── api/
│       └── generate/
│           └── route.ts    # Edge API route → Anthropic streaming
├── vercel.json             # Vercel config
└── .env.example            # Environment variable template
```

The API route runs on the **Edge runtime** for ultra-low latency streaming.

## 📝 Customisation

- **Subjects/levels**: Edit the `LEVELS`, `SUBJECTS` constants in `app/page.tsx`
- **Prompt**: Modify `SYSTEM_PROMPT` in `app/api/generate/route.ts`
- **Styling**: CSS variables are in `app/globals.css`
- **Max tokens**: Adjust `max_tokens` in the API route (currently 4000)
