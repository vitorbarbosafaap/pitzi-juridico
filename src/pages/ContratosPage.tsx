import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useDataStore } from '../store/DataStore';
import type { AnaliseContrato } from '../types';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1] || '');
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

const NIVEL_META: Record<string, { bg: string; fg: string }> = {
  Alto: { bg: '#FECACA', fg: '#7F1D1D' },
  Médio: { bg: '#FDE68A', fg: '#92400E' },
  Baixo: { bg: '#A7F3D0', fg: '#065F46' },
};

function AnaliseView({ analise }: { analise: AnaliseContrato }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 6 }}>Resumo</div>
        <div style={{ fontSize: 13, color: '#3E485C', lineHeight: 1.6 }}>{analise.resumo}</div>
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 6 }}>Riscos identificados</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {analise.riscos.map((r, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13, padding: '8px 12px', border: '1px solid var(--border-default)', borderRadius: 6 }}>
              <span style={{ padding: '2px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: NIVEL_META[r.nivel]?.bg, color: NIVEL_META[r.nivel]?.fg, flex: 'none' }}>{r.nivel}</span>
              <span style={{ color: '#3E485C' }}>{r.descricao}</span>
            </div>
          ))}
          {analise.riscos.length === 0 && <span style={{ fontSize: 12, color: '#A3ADC2' }}>Nenhum risco identificado.</span>}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 6 }}>Cláusulas-chave</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#3E485C', lineHeight: 1.6 }}>
            {analise.clausulasChave.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 6 }}>Obrigações</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#3E485C', lineHeight: 1.6 }}>
            {analise.obrigacoes.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </div>
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 6 }}>Prazos identificados</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#3E485C', lineHeight: 1.6 }}>
          {analise.prazosIdentificados.map((c, i) => <li key={i}>{c}</li>)}
        </ul>
      </div>
    </div>
  );
}

export function ContratosPage() {
  const { contratos, addContrato } = useDataStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<{ fileName: string; analise: AnaliseContrato } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLoading(true);
    setError(null);
    setResultado(null);
    try {
      const base64 = await fileToBase64(file);
      const resp = await fetch('/api/analisar-contrato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, mimeType: file.type, base64 }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Erro ao analisar o contrato.');
      setResultado({ fileName: file.name, analise: data });
      addContrato({ id: uid(), fileName: file.name, analise: data, criadoEm: new Date().toISOString() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '24px 32px 64px', maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 9 }}>
        <i className="fa-solid fa-file-contract" style={{ color: '#0055FF', fontSize: 15 }} /> Análise de contratos
      </h2>
      <div style={{ fontSize: 12, color: '#667799', marginBottom: 20 }}>
        Envie um contrato (PDF, DOCX ou TXT) para extrair cláusulas, riscos, obrigações e prazos com IA. Arquivos até ~3&nbsp;MB.
      </div>

      <div style={{ background: '#fff', border: '1px dashed var(--border-input)', borderRadius: 8, padding: 28, textAlign: 'center', marginBottom: 20 }}>
        <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" style={{ display: 'none' }} onChange={handleFile} />
        <i className="fa-solid fa-file-arrow-up" style={{ fontSize: 26, color: '#0055FF', marginBottom: 10 }} />
        <div style={{ fontSize: 13, color: '#3E485C', marginBottom: 14 }}>Selecione um arquivo de contrato para analisar</div>
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', borderRadius: 6, border: 0,
            background: 'var(--pitzi-blue-600)', color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1,
          }}
        >
          <i className={loading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-upload'} />
          {loading ? 'Analisando...' : 'Selecionar arquivo'}
        </button>
      </div>

      {error && (
        <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 8, fontSize: 13, background: '#FEF2F2', color: '#B1181B', border: '1px solid #FECACA' }}>
          <i className="fa-solid fa-circle-exclamation" style={{ marginRight: 8 }} />{error}
        </div>
      )}

      {resultado && (
        <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20, marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>{resultado.fileName}</div>
          <AnaliseView analise={resultado.analise} />
        </div>
      )}

      {contratos.length > 0 && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 10 }}>Histórico de análises</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {contratos.map((c) => (
              <details key={c.id} style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                <summary style={{ cursor: 'pointer', display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: '#001133' }}>{c.fileName}</strong>
                  <span style={{ color: '#667799', fontSize: 12 }}>{new Date(c.criadoEm).toLocaleString('pt-BR')}</span>
                </summary>
                <div style={{ marginTop: 12 }}><AnaliseView analise={c.analise} /></div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
