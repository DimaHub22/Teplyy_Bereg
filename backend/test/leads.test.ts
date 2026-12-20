import { describe, expect, it, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';
import type { Notifier } from '../src/lib/notify.js';

const valid = {
  name: 'Анна', phone: '+7 (980) 123-45-67', consent: true, source: 'home/lead', page: '/', website: '', elapsed: 8000,
  interest: 'Домики', message: 'Хотим на выходные',
};

describe('POST /api/leads', () => {
  let deliver: ReturnType<typeof vi.fn>;
  let app: ReturnType<typeof createApp>;
  beforeEach(() => {
    deliver = vi.fn().mockResolvedValue({ channels: ['file'] });
    app = createApp({ ...config, rateLimit: { max: 3, windowMs: 60_000 } }, { deliver } as Notifier);
  });

  it('принимает корректную заявку', async () => {
    const r = await request(app).post('/api/leads').send(valid);
    expect(r.status).toBe(201);
    expect(r.body.ok).toBe(true);
    expect(deliver).toHaveBeenCalledOnce();
    expect(deliver.mock.calls[0][0]).not.toHaveProperty('website');
  });

  it('отклоняет неверный телефон и пустое согласие с пояснениями', async () => {
    const r = await request(app).post('/api/leads').send({ ...valid, phone: '123', consent: false });
    expect(r.status).toBe(422);
    expect(Object.keys(r.body.fields)).toEqual(expect.arrayContaining(['phone', 'consent']));
    expect(deliver).not.toHaveBeenCalled();
  });

  it('отклоняет лишние поля', async () => {
    const r = await request(app).post('/api/leads').send({ ...valid, admin: true });
    expect(r.status).toBe(422);
  });

  it('молча отбрасывает ботов (honeypot и слишком быстрая отправка)', async () => {
    expect((await request(app).post('/api/leads').send({ ...valid, website: 'http://spam' })).status).toBe(201);
    expect((await request(app).post('/api/leads').send({ ...valid, phone: '+7 (980) 000-00-01', elapsed: 300 })).status).toBe(201);
    expect(deliver).not.toHaveBeenCalled();
  });

  it('не дублирует повторную отправку', async () => {
    await request(app).post('/api/leads').send(valid);
    const r = await request(app).post('/api/leads').send(valid);
    expect(r.body.duplicate).toBe(true);
    expect(deliver).toHaveBeenCalledOnce();
  });

  it('ограничивает частоту запросов с одного IP', async () => {
    for (let i = 0; i < 3; i++) await request(app).post('/api/leads').send({ ...valid, phone: `+7 (980) 000-00-1${i}` });
    const r = await request(app).post('/api/leads').send({ ...valid, phone: '+7 (980) 000-00-19' });
    expect(r.status).toBe(429);
  });

  it('сообщает об ошибке доставки', async () => {
    deliver.mockRejectedValueOnce(new Error('down'));
    const r = await request(app).post('/api/leads').send(valid);
    expect(r.status).toBe(502);
  });

  it('запрещает чужой Origin и ставит заголовки безопасности', async () => {
    const r = await request(app).post('/api/leads').set('Origin', 'https://evil.example').send(valid);
    expect(r.status).toBe(403);
    const h = await request(app).get('/api/health');
    expect(h.headers['x-content-type-options']).toBe('nosniff');
    expect(h.headers['x-powered-by']).toBeUndefined();
  });

  it('отвечает 400 на битый JSON', async () => {
    const r = await request(app).post('/api/leads').set('content-type', 'application/json').send('{bad');
    expect(r.status).toBe(400);
  });
});
