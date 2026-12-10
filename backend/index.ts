import { router, json, error, ai, db, requireAuth } from '@appdeploy/sdk';

type ToolKey = 'write' | 'lyrics' | 'music' | 'poster' | 'video' | 'ideas';
const allowed = new Set<ToolKey>([
  'write',
  'lyrics',
  'music',
  'poster',
  'video',
  'ideas',
]);
function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function userTable(userId: string): string {
  return 'gcreative_creations_' + userId.replace(/[^A-Za-z0-9_-]/g, '_');
}
export const handler = router({
  'GET /api/health': [async () => json({ ok: true, app: 'G-Creative AI' })],
  'POST /api/generate': [
    async ({ body }) => {
      const input = (body ?? {}) as { tool?: unknown; prompt?: unknown };
      const tool = cleanText(input.tool, 30) as ToolKey;
      const prompt = cleanText(input.prompt, 6000);
      if (!allowed.has(tool))
        return error('Wannan AI tool ba a gane shi ba.', 400);
      if (!prompt)
        return error('Da fatan shigar da abin da kake son kirkira.', 400);
      try {
        const guides: Record<ToolKey, string> = {
          write:
            'You are a professional multilingual creative writer. Produce polished, useful writing. Match the requested language and format.',
          lyrics:
            'You are an expert songwriter and arranger. Create original lyrics only. Structure with title, verses, chorus and optional bridge. Match requested language, faith context and genre respectfully.',
          music:
            'You are an expert music producer and prompt engineer. Create a detailed, practical music-generation prompt including genre, tempo, instruments, arrangement, vocal direction, mood and mix. Do not claim to generate audio.',
          poster:
            'You are a senior graphic design art director. Return a polished poster brief with hierarchy, exact copy, typography, palette, composition and image direction. Do not claim to render an image.',
          video:
            'You are a professional screenwriter and short-form video director. Return a coherent script with scenes, visual direction, dialogue, sound and continuity.',
          ideas:
            'You are a strategic creative consultant. Give distinctive, realistic ideas with concise execution steps.',
        };
        const result = await ai.generate({
          system:
            guides[tool] +
            ' Respond in the language the user requests. If the user writes Hausa, use natural Hausa. Never claim external actions, payments, government submissions, airtime/data delivery, or image/audio/video rendering unless a real integration exists. Be clear when something is a prompt or concept.',
          prompt,
          maxTokens: 2200,
          thinkingMode: 'FAST',
        });
        return json({ text: result.text, tool });
      } catch (e) {
        console.error('AI generation failed', e);
        return error(
          'AI bai samu damar kammala aikin ba. Ka sake gwadawa nan gaba.',
          502
        );
      }
    },
  ],
  'GET /api/creations': [
    requireAuth(),
    async ({ user }) => {
      try {
        const page = await db.list<{
          tool: ToolKey;
          prompt: string;
          result: string;
          createdAt: string;
        }>(userTable(user!.userId), { limit: 50, appdeploy_system_id: true });
        const items = page.items.map(
          ({ __appdeploy_ddb_id, tool, prompt, result, createdAt }) => ({
            id: __appdeploy_ddb_id,
            tool,
            prompt,
            result,
            createdAt,
          })
        );
        return json({ items });
      } catch (e) {
        console.error('Could not list creations', e);
        return error('Ba a iya bude library ba.', 500);
      }
    },
  ],
  'POST /api/creations': [
    requireAuth(),
    async ({ body, user }) => {
      const item = (body ?? {}) as {
        tool?: unknown;
        prompt?: unknown;
        result?: unknown;
      };
      const tool = cleanText(item.tool, 30) as ToolKey;
      const prompt = cleanText(item.prompt, 6000);
      const result = cleanText(item.result, 16000);
      if (!allowed.has(tool) || !prompt || !result)
        return error('Bayanan kirkira ba su cika ba.', 400);
      const createdAt = new Date().toISOString();
      try {
        const [id] = await db.add(userTable(user!.userId), [
          { tool, prompt, result, createdAt },
        ]);
        if (!id) return error('Ba a iya ajiye sakamakon ba.', 500);
        return json({ item: { id, tool, prompt, result, createdAt } }, 201);
      } catch (e) {
        console.error('Could not save creation', e);
        return error('Ba a iya ajiye sakamakon ba.', 500);
      }
    },
  ],
  'DELETE /api/creations/:id': [
    requireAuth(),
    async ({ params, user }) => {
      const id = cleanText(params.id, 120);
      if (!id) return error('ID bai dace ba.', 400);
      try {
        const [deleted] = await db.delete(userTable(user!.userId), [id]);
        if (!deleted) return error('Ba a sami wannan kirkira ba.', 404);
        return json({ deleted: true });
      } catch (e) {
        console.error('Could not delete creation', e);
        return error('Ba a iya gogewa ba.', 500);
      }
    },
  ],
});
