import zlib from 'node:zlib';

/**
 * Curated catalog of placement-relevant skills mapped to skill_profiles categories.
 * Each entry has canonical skill_name, category, and matching aliases/patterns.
 */
const SKILL_CATALOG = [
  // Languages
  { name: 'C++', category: 'Language', patterns: ['c++', 'cpp'] },
  { name: 'C', category: 'Language', regex: /(?:^|[\s,;|(/])c(?:$|[\s,;|)/])/i },
  { name: 'Java', category: 'Language', patterns: ['java'], excludeIfOnly: ['javascript'] },
  { name: 'Python', category: 'Language', patterns: ['python'] },
  { name: 'JavaScript', category: 'Language', patterns: ['javascript', 'js', 'es6'] },
  { name: 'TypeScript', category: 'Language', patterns: ['typescript', 'ts'] },
  { name: 'SQL', category: 'Language', patterns: ['sql', 'pl/sql', 't-sql'] },
  { name: 'Go', category: 'Language', patterns: ['golang', 'go language'] },
  { name: 'Rust', category: 'Language', patterns: ['rust'] },
  { name: 'Kotlin', category: 'Language', patterns: ['kotlin'] },
  { name: 'Swift', category: 'Language', patterns: ['swift'] },
  { name: 'HTML/CSS', category: 'Language', patterns: ['html', 'css', 'html5', 'css3'] },

  // Frameworks & Tools
  { name: 'React', category: 'Framework/Tool', patterns: ['react', 'reactjs', 'react.js'] },
  { name: 'Next.js', category: 'Framework/Tool', patterns: ['next.js', 'nextjs'] },
  { name: 'Node.js', category: 'Framework/Tool', patterns: ['node.js', 'nodejs'] },
  { name: 'Express.js', category: 'Framework/Tool', patterns: ['express', 'express.js', 'expressjs'] },
  { name: 'Angular', category: 'Framework/Tool', patterns: ['angular'] },
  { name: 'Vue.js', category: 'Framework/Tool', patterns: ['vue.js', 'vuejs', 'vue'] },
  { name: 'Tailwind CSS', category: 'Framework/Tool', patterns: ['tailwind', 'tailwindcss'] },
  { name: 'Django', category: 'Framework/Tool', patterns: ['django'] },
  { name: 'Flask', category: 'Framework/Tool', patterns: ['flask'] },
  { name: 'Spring Boot', category: 'Framework/Tool', patterns: ['spring boot', 'springboot', 'spring'] },
  { name: 'MongoDB', category: 'Framework/Tool', patterns: ['mongodb', 'mongoose'] },
  { name: 'PostgreSQL', category: 'Framework/Tool', patterns: ['postgresql', 'postgres'] },
  { name: 'MySQL', category: 'Framework/Tool', patterns: ['mysql'] },
  { name: 'SQLite', category: 'Framework/Tool', patterns: ['sqlite'] },
  { name: 'Redis', category: 'Framework/Tool', patterns: ['redis'] },
  { name: 'Docker', category: 'Framework/Tool', patterns: ['docker', 'containerization'] },
  { name: 'Kubernetes', category: 'Framework/Tool', patterns: ['kubernetes', 'k8s'] },
  { name: 'AWS', category: 'Framework/Tool', patterns: ['aws', 'amazon web services', 'ec2', 's3', 'lambda'] },
  { name: 'Azure', category: 'Framework/Tool', patterns: ['azure', 'microsoft azure'] },
  { name: 'GCP', category: 'Framework/Tool', patterns: ['gcp', 'google cloud'] },
  { name: 'Git & GitHub', category: 'Framework/Tool', patterns: ['git', 'github', 'gitlab'] },
  { name: 'REST API', category: 'Framework/Tool', patterns: ['rest api', 'restful', 'rest apis'] },
  { name: 'GraphQL', category: 'Framework/Tool', patterns: ['graphql'] },
  { name: 'Firebase', category: 'Framework/Tool', patterns: ['firebase'] },
  { name: 'Linux', category: 'Framework/Tool', patterns: ['linux', 'ubuntu', 'bash', 'shell scripting'] },
  { name: 'CI/CD', category: 'Framework/Tool', patterns: ['ci/cd', 'github actions', 'jenkins'] },
  { name: 'Machine Learning', category: 'Framework/Tool', patterns: ['machine learning', 'deep learning', 'scikit-learn', 'sklearn'] },
  { name: 'TensorFlow', category: 'Framework/Tool', patterns: ['tensorflow', 'keras'] },
  { name: 'PyTorch', category: 'Framework/Tool', patterns: ['pytorch'] },
  { name: 'Pandas & NumPy', category: 'Framework/Tool', patterns: ['pandas', 'numpy'] },

  // Core CS
  { name: 'Data Structures & Algorithms', category: 'Core CS', patterns: ['data structures', 'algorithms', 'dsa', 'competitive programming'] },
  { name: 'Operating Systems', category: 'Core CS', patterns: ['operating systems', 'operating system', 'os', 'multithreading', 'concurrency'] },
  { name: 'DBMS', category: 'Core CS', patterns: ['dbms', 'database management', 'normalization', 'acid properties'] },
  { name: 'Computer Networks', category: 'Core CS', patterns: ['computer networks', 'networking', 'tcp/ip', 'http/https'] },
  { name: 'OOP', category: 'Core CS', patterns: ['oop', 'oops', 'object oriented', 'object-oriented'] },

  // System Design
  { name: 'System Design', category: 'System Design', patterns: ['system design', 'high level design', 'low level design', 'hld', 'lld'] },
  { name: 'Microservices', category: 'System Design', patterns: ['microservices', 'microservice', 'distributed systems', 'load balancing', 'kafka'] },

  // Aptitude
  { name: 'Aptitude & Reasoning', category: 'Aptitude', patterns: ['aptitude', 'quantitative', 'logical reasoning'] }
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countPatternMatches(text, pattern) {
  const escaped = escapeRegex(pattern);
  // Word-like boundary that still works for C++, Node.js, CI/CD, etc.
  const regex = new RegExp(`(?:^|[\\s,;|(/•\\-])${escaped}(?=$|[\\s,;|)/.!?\\-])`, 'gi');
  const matches = text.match(regex);
  return matches ? matches.length : 0;
}

/**
 * Pure-Node fallback PDF text extractor using zlib stream decompression
 * and PDF Tj/TJ text-operator parsing.
 */
function extractTextFromPdfBufferFallback(buffer) {
  const raw = buffer.toString('latin1');
  const chunks = [];

  // Extract from uncompressed or FlateDecode streams
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let match;
  while ((match = streamRegex.exec(raw)) !== null) {
    let streamContent = match[1];
    try {
      const compressed = Buffer.from(streamContent, 'latin1');
      const inflated = zlib.inflateSync(compressed);
      streamContent = inflated.toString('latin1');
    } catch {
      // Not flate-compressed or partial stream; keep as-is
    }

    // Extract text inside (...) Tj or [...] TJ
    const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let tjMatch;
    while ((tjMatch = tjRegex.exec(streamContent)) !== null) {
      chunks.push(tjMatch[1].replace(/\\([()\\])/g, '$1'));
    }

    const tjArrayRegex = /\[([\s\S]*?)\]\s*TJ/g;
    let arrMatch;
    while ((arrMatch = tjArrayRegex.exec(streamContent)) !== null) {
      const innerStrRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let inner;
      let word = '';
      while ((inner = innerStrRegex.exec(arrMatch[1])) !== null) {
        word += inner[1].replace(/\\([()\\])/g, '$1');
      }
      if (word.trim()) chunks.push(word);
    }
  }

  return chunks.join(' ').replace(/\s+/g, ' ').trim();
}

/**
 * Extract readable text from a base64 Data URL (PDF or TXT) if present.
 */
export async function extractTextFromFileUrl(fileUrl) {
  if (!fileUrl || typeof fileUrl !== 'string' || !fileUrl.startsWith('data:')) {
    return '';
  }

  const commaIdx = fileUrl.indexOf(',');
  if (commaIdx === -1) return '';

  const meta = fileUrl.slice(5, commaIdx).toLowerCase();
  const base64Data = fileUrl.slice(commaIdx + 1);
  const buffer = Buffer.from(base64Data, 'base64');

  if (meta.includes('text/plain')) {
    return buffer.toString('utf8');
  }

  if (meta.includes('application/pdf') || meta.includes('pdf')) {
    try {
      const pdfParseModule = await import('pdf-parse');
      const pdfParse = pdfParseModule.default || pdfParseModule;
      const parsed = await pdfParse(buffer);
      if (parsed?.text?.trim()) {
        return parsed.text;
      }
    } catch {
      // Fall back to pure-Node stream parser
    }
    return extractTextFromPdfBufferFallback(buffer);
  }

  // Generic UTF-8 fallback for other text-like files
  return buffer.toString('utf8').replace(/[^\x20-\x7E\r\n]/g, ' ');
}

/**
 * Extract structured skills from resume text.
 * Returns array of { skill_name, category, proficiency, notes }.
 */
export function extractSkillsFromResumeText(resumeText) {
  if (!resumeText || !resumeText.trim()) return [];

  const text = resumeText;
  const lower = text.toLowerCase();
  const extracted = [];

  for (const item of SKILL_CATALOG) {
    let hitCount = 0;

    if (item.regex) {
      const matches = text.match(new RegExp(item.regex.source, 'gi'));
      hitCount = matches ? matches.length : 0;
    } else if (item.patterns) {
      for (const pattern of item.patterns) {
        hitCount += countPatternMatches(lower, pattern);
      }
      // Special check for Java vs JavaScript
      if (item.name === 'Java' && hitCount > 0) {
        const jsHits = countPatternMatches(lower, 'javascript');
        if (hitCount <= jsHits && !/\bjava\b(?!script)/i.test(text)) {
          hitCount = 0;
        }
      }
    }

    if (hitCount > 0) {
      extracted.push({
        skill_name: item.name,
        category: item.category,
        proficiency: hitCount >= 3 ? 4 : 3,
        notes: 'Extracted from Resume'
      });
    }
  }

  return extracted;
}
