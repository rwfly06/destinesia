import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import YAML from 'yaml';

const specPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'openapi.yaml');
const spec = YAML.parse(readFileSync(specPath, 'utf8'));

export const swaggerRouter = Router();
swaggerRouter.use('/', swaggerUi.serve, swaggerUi.setup(spec, { customSiteTitle: 'Destinesia API Docs' }));
