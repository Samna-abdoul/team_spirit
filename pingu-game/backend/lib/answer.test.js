'use strict';
const assert = require('assert');
const floors = require('../data/floors.json');
const { isCorrect } = require('./answer');

const byYear = Object.fromEntries(floors.map((f) => [f.year, f]));
const ok = (y, a) => assert.strictEqual(isCorrect(a, byYear[y]), true, `${y} devrait accepter « ${a} »`);
const ko = (y, a) => assert.strictEqual(isCorrect(a, byYear[y]), false, `${y} devrait refuser « ${a} »`);

// Étages alignés sur les œuvres du musée (data/floors.json)
ok(2006, 'HPV'); ok(2006, 'le papillomavirus'); ko(2006, 'VIH');
ok(2007, 'la fibre optique'); ok(2007, 'fibre'); ok(2007, 'fibbre'); ko(2007, 'ADSL');
ok(2012, 'le boson de Higgs'); ok(2012, 'higgs'); ko(2012, 'Einstein');
ok(2015, 'ondes gravitationnelles'); ok(2015, 'gravitationelles'); ko(2015, 'radio');
ok(2019, 'un trou noir'); ok(2019, 'Trou Noir'); ko(2019, 'trou blanc');
ok(2021, 'le paludisme'); ok(2021, 'malaria'); ko(2021, 'covid');
ok(2026, "la Nuit de l'Info"); ok(2026, "nuit de l'info"); ko(2026, 'hackathon');
ok(2030, 'Internet'); ok(2030, 'le web'); ko(2030, 'radio');
ok(2040, 'la fusion nucléaire'); ok(2040, 'fusion'); ko(2040, 'fission');
ok(2046, 'le musée'); ok(2046, 'musee'); ko(2046, 'école');
ko(2007, ''); ko(2007, '   ');

console.log('✔ Tous les tests de réponses (2006–2046) passent');
