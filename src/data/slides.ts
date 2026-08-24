export interface SlideMeta {
  id: string;
  section: string;
  title: string;
  subtitle?: string;
  number: number;
  total: number;
}

export const slidesMeta: SlideMeta[] = [
  { id: 'title', section: 'Inicio', title: 'SQL Injection — Taller Práctico', number: 1, total: 18 },
  { id: 'talktalk', section: 'Caso real', title: 'TalkTalk: octubre 2015', number: 2, total: 18 },
  { id: 'foundations', section: 'Fundamentos', title: 'Fundamentos de SQL', number: 3, total: 18 },
  { id: 'what-is-sqli', section: 'Teoría', title: '¿Qué es SQL Injection?', number: 4, total: 18 },
  { id: 'anatomy', section: 'Teoría', title: 'Anatomía de un Ataque', number: 5, total: 18 },
  { id: 'inband-error', section: 'Ataques In-Band', title: 'Error-Based SQLi', number: 6, total: 18 },
  { id: 'lab-error', section: 'Laboratorio', title: 'Lab 1: Error-Based SQLi', number: 7, total: 18 },
  { id: 'inband-union', section: 'Ataques In-Band', title: 'UNION-Based SQLi', number: 8, total: 18 },
  { id: 'lab-union', section: 'Laboratorio', title: 'Lab 2: UNION-Based SQLi', number: 9, total: 18 },
  { id: 'inferential-boolean', section: 'Ataques Inferenciales', title: 'Blind SQLi — Boolean-Based', number: 10, total: 18 },
  { id: 'lab-boolean', section: 'Laboratorio', title: 'Lab 3: Blind Boolean-Based', number: 11, total: 18 },
  { id: 'inferential-time', section: 'Ataques Inferenciales', title: 'Blind SQLi — Time-Based', number: 12, total: 18 },
  { id: 'lab-time', section: 'Laboratorio', title: 'Lab 4: Time-Based Blind', number: 13, total: 18 },
  { id: 'out-of-band', section: 'Ataques OOB', title: 'Out-of-Band SQLi', number: 14, total: 18 },
  { id: 'lab-oob', section: 'Laboratorio', title: 'Lab 5: OOB / Stacked', number: 15, total: 18 },
  { id: 'defenses', section: 'Defensas', title: 'Defensa y Mitigación', number: 16, total: 18 },
  { id: 'cheatsheet', section: 'Referencia', title: 'SQLi Cheatsheet', number: 17, total: 18 },
  { id: 'summary', section: 'Cierre', title: 'Conclusiones y Referencias', number: 18, total: 18 },
];
