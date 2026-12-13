import type {AnyAlgorithm, PresetRecipe} from '../algorithms/types';
import type {Lang} from './index';

/**
 * French text for the operations and preset recipes. English comes from the
 * algorithm definitions themselves; anything missing here falls back to it.
 */

interface AlgorithmText {
  name?: string;
  summary: string;
  animationPattern: string;
  params?: Record<string, string>;
}

const ALGORITHMS_FR: Record<string, AlgorithmText> = {
  'caesar-cipher': {
    name: 'Chiffre de César',
    summary: 'Décale chaque lettre d’un nombre fixe de positions dans l’alphabet de 26 lettres.',
    animationPattern: 'Ruban de caractères + règle alphabétique',
    params: {shift: 'Décalage', 'shift.unit': 'positions', decode: 'Décalage inverse (déchiffrer)'},
  },
  rot13: {
    summary: 'Décalage de César de 13. L’alphabet ayant 26 lettres, la même opération chiffre et déchiffre.',
    animationPattern: 'Ruban de caractères + règle alphabétique',
  },
  'vigenere-cipher': {
    name: 'Chiffre de Vigenère',
    summary:
      'Décale chaque lettre selon la lettre correspondante d’un mot-clé répété : un César dont le décalage change.',
    animationPattern: 'Ruban de clé répétée',
    params: {key: 'Clé (lettres)', decode: 'Déchiffrer'},
  },
  atbash: {
    summary: 'Remplace chaque lettre par son miroir dans l’alphabet (A↔Z). L’appliquer deux fois redonne le texte.',
    animationPattern: 'Alphabet miroir',
  },
  'base64-encode': {
    summary: 'Convertit entre des octets (texte UTF-8) et les symboles 6 bits de l’alphabet Base64.',
    animationPattern: 'Regroupement de bits en plusieurs phases',
    params: {decode: 'Mode décodage'},
  },
  'hex-encode': {
    name: 'Hexadécimal',
    summary: 'Écrit chaque octet du texte avec deux chiffres hexadécimaux (00–FF), ou les décode.',
    animationPattern: 'Octet → paire hexa',
    params: {decode: 'Décoder (hexa → texte)'},
  },
  'binary-encode': {
    name: 'Binaire',
    summary: 'Écrit chaque octet du texte avec 8 bits (base 2), ou les décode.',
    animationPattern: 'Octet → 8 bits',
    params: {decode: 'Décoder (binaire → texte)'},
  },
  'url-encode': {
    name: 'Encodage URL',
    summary: 'Encode en pourcentage les caractères non sûrs dans une URL (espace → %20, é → %C3%A9), ou les décode.',
    animationPattern: 'Échappements %XX',
    params: {decode: 'Décoder (%XX → texte)'},
  },
  'xor-cipher': {
    name: 'Chiffre XOR',
    summary: 'Applique un OU exclusif bit à bit entre chaque octet du texte et une clé répétée.',
    animationPattern: 'Matrice de portes 8 bits',
    params: {key: 'Clé XOR', hexOutput: 'Format octets hexa', decode: 'Déchiffrer'},
  },
  'reverse-text': {
    name: 'Inverser le texte',
    summary: 'Inverse l’ordre des caractères, avec inversion facultative de la casse.',
    animationPattern: 'Échange dans un tableau',
    params: {swapCase: 'Inverser la casse'},
  },
  sha256: {
    summary: 'Calcule une empreinte de 256 bits du texte. À sens unique : on ne peut pas retrouver le texte.',
    animationPattern: 'Remplissage + tours de compression',
  },
};

const PRESETS_FR: Record<string, {name: string; description: string}> = {
  'secret-envelope': {
    name: 'César + Base64',
    description: 'Décale les lettres de +3, puis encode le texte décalé en Base64.',
  },
  'obfuscate-xor': {
    name: 'Inversion + XOR',
    description: 'Inverse le texte avec changement de casse, puis applique XOR aux octets avec la clé « CS ».',
  },
  'caesar-roundtrip': {
    name: 'César + Inversion',
    description: 'Décale les caractères de +5 et inverse l’ordre du résultat.',
  },
};

export function algorithmText(algo: AnyAlgorithm, lang: Lang) {
  const fr = lang === 'fr' ? ALGORITHMS_FR[algo.id] : undefined;
  return {
    name: fr?.name ?? algo.name,
    summary: fr?.summary ?? algo.summary,
    animationPattern: fr?.animationPattern ?? algo.animationPattern,
    paramLabel: (key: string, fallback: string) => fr?.params?.[key] ?? fallback,
  };
}

/** Saved (custom) recipes keep the name their author gave them. */
export function presetText(recipe: PresetRecipe, lang: Lang) {
  const fr = lang === 'fr' && !recipe.isCustom ? PRESETS_FR[recipe.id] : undefined;
  return {name: fr?.name ?? recipe.name, description: fr?.description ?? recipe.description};
}
