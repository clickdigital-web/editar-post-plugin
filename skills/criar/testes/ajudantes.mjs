// Ajudantes só dos testes: pastas de trabalho temporárias.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Pasta de trabalho temporária com espaço e acento no nome (o caso do Windows "Documentos/Edição Post").
export function criarTrabalhoTemp() {
  const base = mkdtempSync(join(tmpdir(), 'edição post '));
  mkdirSync(join(base, '.editar-post'), { recursive: true });
  writeFileSync(join(base, 'padrao-geral.md'), '# Padrão geral\n');
  return base;
}

export function criarPeca(trabalho, cliente = 'j2-scooters', nome = 'post-1') {
  const p = join(trabalho, cliente, nome);
  mkdirSync(join(p, 'imagens'), { recursive: true });
  mkdirSync(join(trabalho, cliente, 'marca'), { recursive: true });
  return p;
}
