
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApiNode } from './server/api.js';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));

// Load local environment variables.
// .env takes priority; .env.example is only a fallback.
dotenv.config({
  path: path.join(projectRoot, '.env'),
  override: false,
});

dotenv.config({
  path: path.join(projectRoot, '.env.example'),
  override: false,
});

function generateSampleHeatmap() {
  const counts = {};
  const secondYearCounts = {};
  const now = new Date();

  for (let offset = 0; offset < 75; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);

    const key = d.toISOString().slice(0, 10);

    if (offset % 2 === 0 || offset % 3 === 0) {
      const total = ((offset * 7 + 13) % 28) + 1;
      const secondYear = Math.max(1, Math.floor(total * 0.6));

      counts[key] = total;
      secondYearCounts[key] = secondYear;
    }
  }

  return { counts, secondYearCounts };
}

const sampleStudents = [
  {
    name: 'Aarav Sharma',
    department: 'Technical',
    studyYear: 'second-year',
    leetcodeUsername: 'aarav_sharma',
    avatarStyle: 'bottts',
    avatarSeed: 'aarav',
    questionId: 217,
  },
  {
    name: 'Diya Patel',
    department: 'Core Team',
    studyYear: 'second-year',
    leetcodeUsername: 'diya_p',
    avatarStyle: 'lorelei',
    avatarSeed: 'diya',
    questionId: 217,
  },
  {
    name: 'Rohan Verma',
    department: 'Technical',
    studyYear: 'third-year',
    leetcodeUsername: 'rohan_v',
    avatarStyle: 'avataaars',
    avatarSeed: 'rohan',
    questionId: 217,
  },
  {
    name: 'Sneha Gupta',
    department: 'PR & Outreach',
    studyYear: 'second-year',
    leetcodeUsername: 'sneha_g',
    avatarStyle: 'thumbs',
    avatarSeed: 'sneha',
    questionId: 217,
  },
  {
    name: 'Kabir Mehta',
    department: 'Event',
    studyYear: 'fourth-year',
    leetcodeUsername: 'kabir_m',
    avatarStyle: 'pixel-art',
    avatarSeed: 'kabir',
    questionId: 217,
  },
  {
    name: 'Ananya Roy',
    department: 'Graphics',
    studyYear: 'second-year',
    leetcodeUsername: 'ananya_r',
    avatarStyle: 'personas',
    avatarSeed: 'ananya',
    questionId: 217,
  },
];

function localApi() {
  return {
    name: 'dsavation-local-api',

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) {
          return next();
        }

        // Use mock data only when MongoDB URI is unavailable.
        if (!process.env.MONGODB_URI) {
          const parsed = new URL(req.url, 'http://localhost');
          const pathname = parsed.pathname;

          if (pathname === '/api/auth/me') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              ok: true,
              user: {
                id: 'admin-dev',
                name: 'Vedant (Admin Preview)',
                email: 'admin@abes.ac.in',
                role: 'admin',
                department: 'Technical',
                studyYear: 'second-year',
                approvalStatus: 'approved',
                defaultSubmissionMethod: 'github',
              },
            }));
          }

          if (pathname === '/api/admin/submissions-heatmap') {
            const data = generateSampleHeatmap();

            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify(data));
          }

          if (pathname === '/api/admin/submissions-by-date') {
            const date = parsed.searchParams.get('date') || '';
            const studyYear = parsed.searchParams.get('studyYear');

            let list = sampleStudents;

            if (studyYear === 'second-year') {
              list = list.filter(
                (s) => s.studyYear === 'second-year'
              );
            }

            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              date,
              count: list.length,
              submissions: list.map((s, idx) => ({
                userId: `dev-user-${idx + 1}`,
                email: `${s.name.toLowerCase().replace(/[^a-z]/g, '')}@abes.ac.in`,
                submittedAt: new Date().toISOString(),
                ...s,
              })),
            }));
          }

          if (pathname === '/api/admin/members') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              members: [
                {
                  id: 'admin-dev',
                  name: 'Vedant (Admin Preview)',
                  email: 'admin@abes.ac.in',
                  role: 'admin',
                  department: 'Technical',
                  studyYear: 'second-year',
                  approvalStatus: 'approved',
                  createdAt: new Date().toISOString(),
                },
              ],
              counts: {
                pending: 0,
                approved: 1,
                leetcodePending: 0,
              },
              pagination: {
                page: 1,
                pageSize: 20,
                total: 1,
                totalPages: 1,
              },
            }));
          }

          if (pathname === '/api/admin/submissions') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              submissions: [],
              pagination: {
                page: 1,
                pageSize: 10,
                total: 0,
                totalPages: 1,
              },
            }));
          }

          if (pathname === '/api/admin/activity') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              activity: [],
              pagination: {
                page: 1,
                pageSize: 10,
                total: 0,
                totalPages: 1,
              },
            }));
          }

          if (pathname === '/api/club/today') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              assignment: null,
              acceptedCount: 6,
              todayLeaderboard: [],
            }));
          }

          if (pathname === '/api/progress') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              progress: [],
            }));
          }

          if (pathname === '/api/members') {
            res.setHeader('Content-Type', 'application/json');

            return res.end(JSON.stringify({
              members: sampleStudents.map((s, idx) => ({
                id: `dev-user-${idx + 1}`,
                name: s.name,
                department: s.department,
                studyYear: s.studyYear,
                points: 10 + idx,
                blaze: 150,
                leetcodeUsername: s.leetcodeUsername,
                avatarStyle: s.avatarStyle,
                avatarSeed: s.avatarSeed,
              })),
              departments: [
                'Core Team',
                'Technical',
                'Graphics',
                'Event',
                'PR & Outreach',
              ],
              pagination: {
                page: 1,
                pageSize: 60,
                total: sampleStudents.length,
                totalPages: 1,
              },
            }));
          }
        }

        // Forward all non-mock requests to the actual backend.
        return handleApiNode(req, res).catch(next);
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  Object.assign(
    process.env,
    loadEnv(mode, projectRoot, '')
  );

  console.log(
    '[DSAvation] MongoDB URI loaded:',
    Boolean(process.env.MONGODB_URI)
  );

  return {
    root: 'client',

    plugins: [
      react(),
      localApi(),
    ],

    build: {
      outDir: '../dist',
      emptyOutDir: true,
    },
  };
});
