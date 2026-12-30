import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateMoney, formatMoney, moneyToInput, parseMoney } from '../registry/app/lib/money.ts';

const french = { locale: 'fr-FR', currency: 'EUR' };
const english = { locale: 'en-GB', currency: 'EUR' };

/** Intl writes narrow and non-breaking spaces: plain ones make the expected values readable. */
const spaced = (text) => text.replace(/\s/g, ' ');

test('formatMoney writes cents in the language of the reader', () => {
    assert.equal(spaced(formatMoney(123456, french)), '1 234,56 €');
    assert.equal(formatMoney(123456, english), '€1,234.56');
    assert.equal(spaced(formatMoney(-2156, french)), '-21,56 €');
    assert.equal(spaced(formatMoney(123456, { ...french, whole: true })), '1 235 €');
});

test('formatMoney never writes a negative zero', () => {
    assert.equal(spaced(formatMoney(-0, french)), '0,00 €');
    assert.equal(spaced(formatMoney(-30, { ...french, whole: true })), '0 €');
});

test('parseMoney reads what people type and paste', () => {
    const amounts = {
        '1 234,56': 123456,
        '1234.56': 123456,
        '1234,5': 123450,
        '21 €': 2100,
        '€21.50': 2150,
        '-21,56': -2156,
        '−21,56': -2156,
        '+5': 500,
        '1.234,56': 123456,
        '1,234.56': 123456,
        '1.234.567,8': 123456780,
        '0,07': 7,
        '12,': 1200,
        '-0': 0,
    };

    for (const [typed, cents] of Object.entries(amounts)) {
        assert.equal(parseMoney(typed), cents, typed);
    }
});

test('parseMoney refuses what is not an amount, or can be read two ways', () => {
    for (const typed of ['', 'abc', '12a', '1,2,3', '1.234', '1,234', '12.345,6.7', '1.23,45', '--5', ',50']) {
        assert.equal(parseMoney(typed), null, typed);
    }
});

test('a formatted amount reads back to the same cents', () => {
    for (const locale of ['fr-FR', 'es-ES', 'en-GB', 'de-DE', 'sv-SE']) {
        for (const cents of [0, 7, -7, 99999, 123456, -98765432]) {
            assert.equal(parseMoney(formatMoney(cents, { locale, currency: 'EUR' })), cents, `${locale} ${cents}`);
            assert.equal(parseMoney(moneyToInput(cents, locale)), cents, `${locale} ${cents} in a field`);
        }
    }
});

test('moneyToInput follows the decimal sign of the language', () => {
    assert.equal(moneyToInput(123456, 'fr-FR'), '1234,56');
    assert.equal(moneyToInput(123456, 'en-GB'), '1234.56');
    assert.equal(moneyToInput(-50, 'fr-FR'), '-0,50');
    assert.equal(moneyToInput(-0, 'fr-FR'), '0,00');
});

test('evaluateMoney adds and subtracts', () => {
    assert.equal(evaluateMoney('650+20'), 67000);
    assert.equal(evaluateMoney('100-12,50'), 8750);
    assert.equal(evaluateMoney('100 − 12,50 €'), 8750);
    assert.equal(evaluateMoney('0,10+0,20'), 30);
    assert.equal(evaluateMoney('42'), 4200);
});

test('evaluateMoney refuses an unfinished or unknown sum', () => {
    for (const typed of ['', '650+', '+', '650++20', '6*7', '650+abc']) {
        assert.equal(evaluateMoney(typed), null, typed);
    }
});
