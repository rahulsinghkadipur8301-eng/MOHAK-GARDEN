import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildBookingReference,
  isValidIndianPhone,
  normalizeIndianPhone,
  sanitizeText,
  type BuyingTimeline,
  type ConfigType,
  type LeadRecord,
  type LeadStatus,
  type SiteVisitRecord,
  type VisitMode,
} from './src/utils/propertyLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CONFIGS = new Set<ConfigType>(['1 BHK', '2 BHK', '3 BHK', '1, 2 & 3 BHK']);
const ALLOWED_TIMELINES = new Set<BuyingTimeline>([
  'Immediately',
  'Within 3 Months',
  '3 to 6 Months',
  'Exploring Options',
]);
const ALLOWED_STATUSES = new Set<LeadStatus>(['New', 'Contacted', 'Visit Scheduled', 'Offer Shared']);
const ALLOWED_VISIT_MODES = new Set<VisitMode>([
  'In-Person Show Flat Tour',
  'Complimentary Chauffeur Pick-up',
  'Live 3D & Video Walkthrough',
]);

let leadSeq = 104;
let bookingSeq = 309;

const leads: LeadRecord[] = [
  {
    id: 'lead-103',
    name: 'Siddharth Deshpande',
    phone: '9820411892',
    configuration: '3 BHK',
    timeline: 'Within 3 Months',
    budgetFit: '₹75 L – ₹85 L',
    openToVirarEast: 'Yes, Virar East works well',
    source: '3D 7-Tower Masterplan',
    status: 'Visit Scheduled',
    createdAt: new Date(Date.now() - 1000 * 60 * 38).toISOString(),
    notes: 'Interested in E-Block 3 BHK (790+ usable sq.ft.) on higher floor.',
  },
  {
    id: 'lead-102',
    name: 'Priya Nair',
    phone: '9819745210',
    configuration: '1 BHK',
    timeline: 'Immediately',
    budgetFit: '₹33 L – ₹40 L',
    openToVirarEast: 'Yes, commutes daily from Virar Station',
    source: 'Grand Launch Enquiry',
    status: 'Offer Shared',
    createdAt: new Date(Date.now() - 1000 * 60 * 115).toISOString(),
    notes: 'Shared 1 BHK (425+ sq.ft., ₹33.90 Lakh*) launch sheet and E-Block layout.',
  },
  {
    id: 'lead-101',
    name: 'Rohan & Anjali Patil',
    phone: '9769332045',
    configuration: '2 BHK',
    timeline: '3 to 6 Months',
    budgetFit: '₹58 L – ₹65 L',
    openToVirarEast: 'Comparing Virar East & Vasai',
    source: '3D Virtual Show Flat',
    status: 'Contacted',
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    notes: 'Requested Sunday morning chauffeur pick-up from Virar Railway Station.',
  },
];

const bookings: SiteVisitRecord[] = [
  {
    id: 'visit-308',
    referenceCode: 'MGC-0308',
    name: 'Siddharth Deshpande',
    phone: '9820411892',
    configuration: '2 BHK',
    visitMode: 'In-Person Show Flat Tour',
    date: '2026-12-08',
    timeSlot: '11:30 AM',
    guests: 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    status: 'Confirmed',
  },
];

const sseClients = new Set<express.Response>();

function broadcastEvent(event: string, payload: unknown) {
  const data = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, project: 'Mohak Garden City' });
  });

  app.get('/api/public-config', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      googleMapsApiKey: process.env.VITE_GOOGLE_MAPS_API_KEY ?? '',
    });
  });

  app.get('/api/leads', (_req, res) => {
    res.json({ leads, bookings });
  });

  app.get('/api/leads/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`event: snapshot\ndata: ${JSON.stringify({ leads, bookings })}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  app.post('/api/leads', (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(String(body.name ?? ''), 80);
    const phoneRaw = String(body.phone ?? '');
    const configuration = body.configuration as ConfigType;
    const timeline = body.timeline as BuyingTimeline;
    const budgetFit = sanitizeText(String(body.budgetFit ?? 'Flexible'), 60);
    const openToVirarEast = sanitizeText(String(body.openToVirarEast ?? 'Yes'), 80);
    const source = sanitizeText(String(body.source ?? 'Website Lead Capture'), 60);
    const consent = Boolean(body.consent);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name (at least 2 characters).' });
      return;
    }
    if (!isValidIndianPhone(phoneRaw)) {
      res.status(400).json({ error: 'Please provide a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!consent) {
      res.status(400).json({ error: 'Authorization consent is required to request a callback.' });
      return;
    }

    const record: LeadRecord = {
      id: `lead-${leadSeq++}`,
      name,
      phone: normalizeIndianPhone(phoneRaw),
      configuration: ALLOWED_CONFIGS.has(configuration) ? configuration : '2 BHK',
      timeline: ALLOWED_TIMELINES.has(timeline) ? timeline : 'Within 3 Months',
      budgetFit: budgetFit || 'Flexible',
      openToVirarEast: openToVirarEast || 'Yes',
      source: source || 'Website Lead Capture',
      status: 'New',
      createdAt: new Date().toISOString(),
      notes: 'Callback requested online — awaiting advisor assignment.',
    };

    leads.unshift(record);
    if (leads.length > 100) leads.pop();

    broadcastEvent('lead_created', record);
    res.status(201).json({ lead: record });
  });

  app.patch('/api/leads/:id/status', (req, res) => {
    const id = sanitizeText(String(req.params.id ?? ''), 40);
    const status = req.body?.status as LeadStatus;
    const notes = typeof req.body?.notes === 'string' ? sanitizeText(req.body.notes, 200) : undefined;

    if (!ALLOWED_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid lead status.' });
      return;
    }

    const target = leads.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Lead record not found.' });
      return;
    }

    target.status = status;
    if (notes !== undefined) {
      target.notes = notes;
    }

    broadcastEvent('lead_updated', target);
    res.json({ lead: target });
  });

  app.post('/api/bookings', (req, res) => {
    const body = req.body ?? {};
    const name = sanitizeText(String(body.name ?? ''), 80);
    const phoneRaw = String(body.phone ?? '');
    const configuration = body.configuration as ConfigType;
    const visitMode = body.visitMode as VisitMode;
    const date = sanitizeText(String(body.date ?? ''), 20);
    const timeSlot = sanitizeText(String(body.timeSlot ?? ''), 30);
    const guests = Number(body.guests ?? 2);

    if (name.length < 2) {
      res.status(400).json({ error: 'Please provide your full name.' });
      return;
    }
    if (!isValidIndianPhone(phoneRaw)) {
      res.status(400).json({ error: 'Please provide a valid 10-digit Indian mobile number.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !timeSlot) {
      res.status(400).json({ error: 'Please select a valid visit date and time slot.' });
      return;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 6) {
      res.status(400).json({ error: 'Visitor count must be between 1 and 6.' });
      return;
    }

    const seq = bookingSeq++;
    const booking: SiteVisitRecord = {
      id: `visit-${seq}`,
      referenceCode: buildBookingReference(seq),
      name,
      phone: normalizeIndianPhone(phoneRaw),
      configuration: ALLOWED_CONFIGS.has(configuration) ? configuration : '2 BHK',
      visitMode: ALLOWED_VISIT_MODES.has(visitMode) ? visitMode : 'In-Person Show Flat Tour',
      date,
      timeSlot,
      guests,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
    };

    bookings.unshift(booking);
    if (bookings.length > 100) bookings.pop();

    const linkedLead: LeadRecord = {
      id: `lead-${leadSeq++}`,
      name: booking.name,
      phone: booking.phone,
      configuration: booking.configuration,
      timeline: 'Immediately',
      budgetFit:
        booking.configuration === '1 BHK'
          ? '₹33 L – ₹40 L'
          : booking.configuration === '3 BHK'
            ? '₹75 L – ₹85 L'
            : '₹58 L – ₹65 L',
      openToVirarEast: 'Scheduled Site Visit',
      source: `Site Visit (${booking.referenceCode})`,
      status: 'Visit Scheduled',
      createdAt: booking.createdAt,
      notes: `${booking.visitMode} on ${booking.date} at ${booking.timeSlot} (${booking.guests} guests).`,
    };
    leads.unshift(linkedLead);
    if (leads.length > 100) leads.pop();

    broadcastEvent('booking_created', { booking, lead: linkedLead });
    res.status(201).json({ booking, lead: linkedLead });
  });

  const isProd = process.env.NODE_ENV === 'production';

  const parseArg = (flag: string): string | undefined => {
    const idx = process.argv.indexOf(flag);
    if (idx !== -1 && process.argv[idx + 1]) {
      return process.argv[idx + 1];
    }
    const prefix = `${flag}=`;
    const found = process.argv.find((arg) => arg.startsWith(prefix));
    return found ? found.slice(prefix.length) : undefined;
  };

  const cliPort = parseArg('--port');
  const cliHost = parseArg('--host');
  const envPort =
    !isProd && process.env.PORT && process.env.PORT === process.env.NGINX_PORT
      ? undefined
      : process.env.PORT;
  const port = Number(cliPort ?? envPort ?? process.env.DEFAULT_APP_PORT ?? 3000) || 3000;
  const host = cliHost ?? process.env.HOST ?? '0.0.0.0';

  const { createServer: createHttpServer } = await import('node:http');
  const httpServer = createHttpServer(app);

  let viteServer: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;

  if (!isProd) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const viteReady = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: {
          middlewareMode: true,
          allowedHosts: true,
          hmr: disableHmr ? false : { server: httpServer },
          ws: disableHmr ? false : undefined,
          watch: disableHmr ? null : undefined,
        },
        appType: 'spa',
      }),
    );

    viteReady
      .then((server) => {
        viteServer = server;
      })
      .catch((err) => {
        console.error('Failed to initialize Vite middleware:', err);
      });

    app.use((req, res, next) => {
      if (viteServer) {
        viteServer.middlewares(req, res, next);
        return;
      }
      viteReady
        .then((server) => {
          server.middlewares(req, res, next);
        })
        .catch(next);
    });
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  await new Promise<void>((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(port, host, () => {
      httpServer.off('error', reject);
      console.log(`Mohak Garden City server running on http://${host}:${port}`);
      resolve();
    });
  });

  const shutdown = () => {
    for (const res of sseClients) {
      try {
        res.end();
      } catch {
        // ignore closed streams
      }
    }
    sseClients.clear();
    Promise.resolve(viteServer?.close())
      .catch(() => {})
      .finally(() => {
        httpServer.close(() => process.exit(0));
      });
  };

  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
