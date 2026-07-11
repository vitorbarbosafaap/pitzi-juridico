import type { ProcessRecord, Tipo, Escritorio, Seguradora, Status, Risco } from '../types';

interface UfMeta {
  uf: string;
  portal: boolean;
  cs: string[];
  w: number;
  tr: string;
}

const UFS: UfMeta[] = [
  { uf: 'SP', portal: true, cs: ['São Paulo', 'Campinas', 'Guarulhos', 'Santo André', 'Osasco'], w: 22, tr: '8.26' },
  { uf: 'CE', portal: true, cs: ['Fortaleza', 'Caucaia', 'Sobral', 'Juazeiro do Norte'], w: 14, tr: '8.06' },
  { uf: 'MA', portal: false, cs: ['São Luís', 'Imperatriz', 'Timon'], w: 9, tr: '8.10' },
  { uf: 'PR', portal: true, cs: ['Curitiba', 'Londrina', 'Maringá'], w: 12, tr: '8.16' },
  { uf: 'RJ', portal: true, cs: ['Rio de Janeiro', 'Niterói', 'Duque de Caxias'], w: 11, tr: '8.19' },
  { uf: 'MG', portal: true, cs: ['Belo Horizonte', 'Uberlândia', 'Contagem'], w: 10, tr: '8.13' },
  { uf: 'BA', portal: false, cs: ['Salvador', 'Feira de Santana'], w: 7, tr: '8.05' },
  { uf: 'RS', portal: true, cs: ['Porto Alegre', 'Caxias do Sul'], w: 6, tr: '8.21' },
  { uf: 'PE', portal: false, cs: ['Recife', 'Jaboatão dos Guararapes'], w: 5, tr: '8.17' },
  { uf: 'GO', portal: false, cs: ['Goiânia', 'Aparecida de Goiânia'], w: 4, tr: '8.09' },
];

const FIRST_NAMES = [
  'Ana', 'Bruno', 'Carla', 'Diego', 'Eduardo', 'Fernanda', 'Gabriel', 'Helena', 'Igor', 'Juliana',
  'Lucas', 'Mariana', 'Nathan', 'Otávio', 'Paula', 'Rafael', 'Sofia', 'Tiago', 'Vanessa', 'Wesley',
  'Beatriz', 'Camila', 'Daniel', 'Renata', 'Marcelo', 'Patrícia', 'Rodrigo', 'Larissa',
];
const LAST_NAMES = [
  'Silva', 'Souza', 'Oliveira', 'Santos', 'Pereira', 'Lima', 'Costa', 'Ferreira', 'Almeida', 'Gomes',
  'Ribeiro', 'Carvalho', 'Araújo', 'Barbosa', 'Rocha', 'Martins', 'Cardoso', 'Teixeira', 'Moreira', 'Nascimento',
];

type WeightedPair<T> = [T, number];

function makeRng(initialSeed: number) {
  let seed = initialSeed;
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gera o dataset de exemplo (112 processos plausíveis) usando um RNG com seed fixa, para saída estável. */
export function generateSampleData(today: Date): ProcessRecord[] {
  const rnd = makeRng(20260708);
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
  const wpick = <T,>(pairs: WeightedPair<T>[]): T => {
    const tot = pairs.reduce((s, p) => s + p[1], 0);
    let x = rnd() * tot;
    for (const p of pairs) {
      x -= p[1];
      if (x < 0) return p[0];
    }
    return pairs[0][0];
  };

  const dUntil = (d: Date) => Math.round((d.getTime() - today.getTime()) / 86400000);

  const recs: ProcessRecord[] = [];
  const N = 112;
  for (let i = 0; i < N; i++) {
    const u = wpick(UFS.map((x): WeightedPair<UfMeta> => [x, x.w]));
    const tipo = wpick<Tipo>([
      ['Judicial', 55],
      ['PROCON', 26],
      ['Sinistro', 19],
    ]);
    const risco = wpick<Risco>([
      ['Provável', 26],
      ['Possível', 45],
      ['Remota', 29],
    ]);
    let status: Status;
    if (tipo === 'Judicial') {
      status = wpick<Status>([
        ['Ativo', 30],
        ['Aguardando', 14],
        ['Sentença', 16],
        ['Cumprimento de Sentença', 14],
        ['Recurso', 12],
        ['Encerrado', 14],
      ]);
    } else if (tipo === 'PROCON') {
      status = wpick<Status>([
        ['Ativo', 44],
        ['Aguardando', 26],
        ['Encerrado', 30],
      ]);
    } else {
      status = wpick<Status>([
        ['Ativo', 40],
        ['Aguardando', 30],
        ['Encerrado', 30],
      ]);
    }
    let seguradora: Seguradora = 'N/A';
    if (tipo === 'Sinistro') {
      seguradora = wpick<Seguradora>([
        ['Kakau', 52],
        ['Generali', 48],
      ]);
    } else if (rnd() < 0.32) {
      seguradora = pick<Seguradora>(['Kakau', 'Generali']);
    }
    const escritorio = wpick<Escritorio>([
      ['Viseu', 42],
      ['CGV', 33],
      ['Interno', 25],
    ]);
    const valorCausa = Math.round((3000 + rnd() * 57000) / 50) * 50;
    const pf =
      risco === 'Provável' ? 0.6 + rnd() * 0.3 : risco === 'Possível' ? 0.28 + rnd() * 0.22 : 0.04 + rnd() * 0.11;
    const valorProv = status === 'Encerrado' ? 0 : Math.round((valorCausa * pf) / 50) * 50;
    const distDaysAgo = Math.floor(25 + rnd() * 400);
    const dataDist = new Date(today);
    dataDist.setDate(dataDist.getDate() - distDaysAgo);

    let prazo: Date | null = null;
    let descr = '—';
    if (status !== 'Encerrado') {
      const bucket = wpick<'vencido' | '0-7' | '8-30' | '30-90'>([
        ['vencido', 14],
        ['0-7', 16],
        ['8-30', 34],
        ['30-90', 36],
      ]);
      let d: number;
      if (bucket === 'vencido') d = -(1 + Math.floor(rnd() * 12));
      else if (bucket === '0-7') d = Math.floor(rnd() * 8);
      else if (bucket === '8-30') d = 8 + Math.floor(rnd() * 23);
      else d = 31 + Math.floor(rnd() * 60);
      prazo = new Date(today);
      prazo.setDate(prazo.getDate() + d);
      descr =
        tipo === 'PROCON'
          ? pick(['Resposta ao PROCON', 'Aditamento de resposta'])
          : tipo === 'Sinistro'
            ? pick(['Regulação de sinistro', 'Resposta à negativa', 'Notificação de resolução'])
            : pick([
                'Contestação',
                'Audiência de conciliação',
                'Recurso inominado',
                'Réplica',
                'Manifestação sobre laudo',
                'Cumprimento voluntário',
              ]);
    }

    const tutela =
      tipo === 'Judicial' && ['Ativo', 'Sentença', 'Cumprimento de Sentença'].includes(status)
        ? wpick<'Pendente de cumprimento' | 'Cumprida' | 'N/A'>([
            ['Pendente de cumprimento', 28],
            ['Cumprida', 52],
            ['N/A', 20],
          ])
        : 'N/A';
    const pagamento =
      status === 'Cumprimento de Sentença'
        ? wpick<'Em dia' | 'Em atraso'>([
            ['Em dia', 58],
            ['Em atraso', 42],
          ])
        : status === 'Encerrado' && valorProv > 0
          ? 'Em dia'
          : 'N/A';
    const statusRegulacao =
      tipo === 'Sinistro'
        ? wpick<'Em análise' | 'Negativa enviada' | 'Resolução notificada' | 'Prazo em risco'>([
            ['Em análise', 34],
            ['Negativa enviada', 24],
            ['Resolução notificada', 22],
            ['Prazo em risco', 20],
          ])
        : null;
    const proconStatus =
      tipo === 'PROCON'
        ? status === 'Encerrado'
          ? 'Respondido'
          : prazo && dUntil(prazo) < 0
            ? 'Vencido'
            : 'Dentro do prazo'
        : null;

    const seq = String(3000000 + Math.floor(rnd() * 999999)).padStart(7, '0');
    const dv = String(10 + Math.floor(rnd() * 89));
    const org = String(1 + Math.floor(rnd() * 90)).padStart(4, '0');
    const numero = `${seq}-${dv}.${dataDist.getFullYear()}.${u.tr}.${org}`;

    recs.push({
      id: i,
      numero,
      tipo,
      uf: u.uf,
      portal: u.portal,
      comarca: pick(u.cs),
      parte: `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
      escritorio,
      seguradora,
      status,
      risco,
      valorCausa,
      valorProv,
      dataDist,
      prazo,
      descr,
      tutela,
      pagamento,
      statusRegulacao,
      proconStatus,
    });
  }
  return recs;
}
