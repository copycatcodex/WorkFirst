// node test.js
const assert = require('assert');
const { lockState, isBlockedHost, fmtLeft, DEFAULTS: s } = require('./extension/schedule.js');
const at = (h, m, d = 14) => new Date(2026, 11, d, h, m); // 14 Des 2026 = Senin

assert.equal(lockState(s, at(7, 59)).work, false);
assert.equal(lockState(s, at(8, 0)).locked, true);
assert.equal(Math.round(lockState(s, at(8, 0)).minsLeft), 105);
assert.equal(lockState(s, at(9, 45)).locked, false);   // jeda 09:45-10:00
assert.equal(lockState(s, at(9, 59)).locked, false);
assert.equal(lockState(s, at(10, 0)).locked, true);
assert.equal(Math.round(lockState(s, at(16, 30)).minsLeft), 30); // dipotong jam pulang
assert.equal(lockState(s, at(17, 0)).locked, false);
assert.equal(lockState(s, at(10, 0, 13)).locked, false); // Minggu
assert.ok(isBlockedHost(s, 'm.facebook.com'));
assert.ok(isBlockedHost(s, 'www.youtube.com'));
assert.ok(!isBlockedHost(s, 'notfacebook.com'));
assert.equal(fmtLeft(105.5), '1:45:30');
assert.equal(fmtLeft(4.25), '4:15');
assert.equal(fmtLeft(-1), '0:00');
console.log('ok');
