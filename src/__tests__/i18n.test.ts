import {describe, expect, it} from 'vitest';
import {ALGORITHMS, PRESET_RECIPES} from '../algorithms/registry';
import {format, translate, translatePlural} from '../i18n';
import {algorithmText, presetText} from '../i18n/algorithms';
import {en, fr, type MessageKey} from '../i18n/messages';

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('i18n messages', () => {
  it.each(Object.keys(en) as MessageKey[])('%s: French has the same placeholders and is not empty', (key) => {
    expect(fr[key].trim()).not.toBe('');
    expect(placeholders(fr[key])).toEqual(placeholders(en[key]));
  });

  it('formats placeholders and leaves unknown ones', () => {
    expect(format('{a} and {b}', {a: 1})).toBe('1 and {b}');
    expect(translate('fr', 'stage.position', {current: 2, total: 5})).toBe('Étape 2 sur 5');
  });

  it('uses French and English plural rules', () => {
    expect(translatePlural('en', 'recipe.operations', 0)).toBe('0 operations');
    expect(translatePlural('en', 'recipe.operations', 1)).toBe('1 operation');
    expect(translatePlural('fr', 'recipe.operations', 0)).toBe('0 opération');
    expect(translatePlural('fr', 'recipe.operations', 2)).toBe('2 opérations');
  });
});

describe('Operation and recipe translations', () => {
  it.each(ALGORITHMS.map((a) => [a.id, a] as const))('%s has French text', (_id, algo) => {
    const text = algorithmText(algo, 'fr');
    expect(text.summary).not.toBe(algo.summary);
    expect(text.animationPattern).not.toBe(algo.animationPattern);
    for (const field of algo.paramSchema) {
      expect(text.paramLabel(field.key, '')).not.toBe('');
    }
  });

  it('keeps English text in English', () => {
    for (const algo of ALGORITHMS) expect(algorithmText(algo, 'en').summary).toBe(algo.summary);
  });

  it.each(PRESET_RECIPES.map((r) => [r.id, r] as const))('preset %s has a French name', (_id, recipe) => {
    expect(presetText(recipe, 'fr').name).not.toBe(recipe.name);
  });

  it('never translates the name of a recipe the user saved', () => {
    const saved = {...PRESET_RECIPES[0], isCustom: true};
    expect(presetText(saved, 'fr').name).toBe(saved.name);
  });
});
