// Utilitários de CPF, reutilizáveis no cadastro e nas importações (partes 3/4)

// Remove tudo o que não é dígito: "111.444.777-35" -> "11144477735"
export function normalizeCpf(value: string): string {
  return value.replace(/\D/g, "");
}

// Valida os dois dígitos verificadores do CPF
export function isValidCpf(value: string): boolean {
  const cpf = normalizeCpf(value);
  if (cpf.length !== 11) return false;
  // Sequências repetidas (111.111.111-11 etc.) passam na conta, mas são inválidas
  if (/^(\d)\1{10}$/.test(cpf)) return false;

  for (const length of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(cpf[i]) * (length + 1 - i);
    }
    const check = (sum * 10) % 11;
    if ((check === 10 ? 0 : check) !== Number(cpf[length])) return false;
  }
  return true;
}

// "11144477735" -> "111.444.777-35"
export function formatCpf(value: string): string {
  const cpf = normalizeCpf(value);
  if (cpf.length !== 11) return value;
  return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`;
}