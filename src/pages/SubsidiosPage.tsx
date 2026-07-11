import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDataStore } from '../store/DataStore';
import { SUBSIDIO_TIPOS } from '../types';
import type { SubsidioTipo } from '../types';
import { fmt0 } from '../utils/format';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SubsidiosPage() {
  const { all, subsidios, addSubsidio } = useDataStore();
  const [searchParams] = useSearchParams();
  const casoInicial = searchParams.get('caso') || '';

  const [caseNumero, setCaseNumero] = useState(casoInicial);
  const [tipo, setTipo] = useState<SubsidioTipo>(SUBSIDIO_TIPOS[0]);
  const [instrucoes, setInstrucoes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [copiado, setCopiado] = useState(false);

  const selectedCase = useMemo(() => all.find((r) => r.numero === caseNumero) || null, [all, caseNumero]);

  const gerar = async () => {
    setLoading(true);
    setError(null);
    setCopiado(false);
    try {
      const caso = selectedCase
        ? {
            numero: selectedCase.numero,
            tipo: selectedCase.tipo,
            uf: selectedCase.uf,
            comarca: selectedCase.comarca,
            parte: selectedCase.parte,
            escritorio: selectedCase.escritorio,
            seguradora: selectedCase.seguradora,
            status: selectedCase.status,
            risco: selectedCase.risco,
            valorCausa: fmt0(selectedCase.valorCausa),
            valorProv: fmt0(selectedCase.valorProv),
            descrPrazo: selectedCase.descr,
          }
        : null;
      const resp = await fetch('/api/gerar-subsidio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo, instrucoes, caso }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Erro ao gerar o subsídio.');
      setTexto(data.texto);
      addSubsidio({ id: uid(), caseNumero: selectedCase?.numero ?? null, tipo, instrucoes, texto: data.texto, criadoEm: new Date().toISOString() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido.');
    } finally {
      setLoading(false);
    }
  };

  const copiar = () => {
    navigator.clipboard.writeText(texto).then(() => {
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    });
  };

  return (
    <div style={{ padding: '24px 32px 64px', maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 9 }}>
        <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#0055FF', fontSize: 15 }} /> Subsídios automáticos
      </h2>
      <div style={{ fontSize: 12, color: '#667799', marginBottom: 20 }}>
        Gera uma minuta inicial com IA a partir dos dados do caso — revise sempre antes do protocolo.
      </div>

      <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#667799', textTransform: 'uppercase', letterSpacing: '.04em' }}>Caso (opcional)</span>
            <select value={caseNumero} onChange={(e) => setCaseNumero(e.target.value)} style={{ padding: '9px 12px', border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 14 }}>
              <option value="">Nenhum — usar dados genéricos</option>
              {all.map((r) => (
                <option key={r.id} value={r.numero}>{r.numero} — {r.parte}</option>
              ))}
            </select>
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#667799', textTransform: 'uppercase', letterSpacing: '.04em' }}>Tipo de subsídio</span>
            <select value={tipo} onChange={(e) => setTipo(e.target.value as SubsidioTipo)} style={{ padding: '9px 12px', border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 14 }}>
              {SUBSIDIO_TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 14 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: '#667799', textTransform: 'uppercase', letterSpacing: '.04em' }}>Instruções adicionais (opcional)</span>
          <textarea
            value={instrucoes}
            onChange={(e) => setInstrucoes(e.target.value)}
            placeholder="Ex.: enfatizar ausência de nexo causal, mencionar laudo técnico anexo..."
            rows={3}
            style={{ padding: '9px 12px', border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 14, resize: 'vertical', fontFamily: 'var(--font-product)' }}
          />
        </label>
        <button
          onClick={gerar}
          disabled={loading}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderRadius: 6, border: 0,
            background: 'var(--pitzi-blue-600)', color: '#fff', fontWeight: 700, fontSize: 14, cursor: loading ? 'default' : 'pointer', opacity: loading ? 0.7 : 1,
          }}
        >
          <i className={loading ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-wand-magic-sparkles'} />
          {loading ? 'Gerando...' : 'Gerar com IA'}
        </button>
      </div>

      {error && (
        <div style={{ marginBottom: 20, padding: '12px 16px', borderRadius: 8, fontSize: 13, background: '#FEF2F2', color: '#B1181B', border: '1px solid #FECACA' }}>
          <i className="fa-solid fa-circle-exclamation" style={{ marginRight: 8 }} />{error}
        </div>
      )}

      {texto && (
        <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#001133' }}>Minuta gerada</div>
            <button onClick={copiar} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', border: '1px solid var(--border-input)', borderRadius: 6, background: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              <i className={copiado ? 'fa-solid fa-check' : 'fa-solid fa-copy'} /> {copiado ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={16}
            style={{ width: '100%', padding: 12, border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 13, lineHeight: 1.6, fontFamily: 'var(--font-product)', resize: 'vertical' }}
          />
        </div>
      )}

      {subsidios.length > 0 && (
        <div>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 10 }}>Histórico de gerações</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {subsidios.map((s) => (
              <div key={s.id} style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: '#001133' }}>{s.tipo}</strong>
                  <span style={{ color: '#667799', fontSize: 12 }}>{new Date(s.criadoEm).toLocaleString('pt-BR')}</span>
                </div>
                <div style={{ color: '#667799', marginTop: 2 }}>{s.caseNumero || 'Sem caso associado'}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
