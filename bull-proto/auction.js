/* Bull Market prototype: a fake live auction. One lot at a time, a countdown, rival bots
   that bid at random, a bid in the last 12 seconds extends the clock. Shared by the phone
   (play.html?s=trial) and the projector. No network, no engine. */
(function (root) {
  'use strict';
  function Auction(opts) {
    opts = opts || {};
    this.lots = opts.lots; this.rivals = opts.rivals; this.me = opts.me || 'Sage Creek';
    this.caps = opts.caps || {}; this.secs = opts.secs || 60; this.extend = 12;
    this.idx = 0; this.feed = []; this.won = {}; this.sold = {}; this.heat = {};
    this.listeners = []; this.running = false; this.inc = 1000;
    this.openLot(0, opts.preset);
  }
  Auction.prototype.on = function (fn) { this.listeners.push(fn); };
  Auction.prototype.emit = function (type, data) { for (var i = 0; i < this.listeners.length; i++) this.listeners[i](type, data, this); };
  Auction.prototype.lot = function () { return this.lots[this.idx]; };
  Auction.prototype.openLot = function (i, preset) {
    var lot = this.lots[i]; this.idx = i;
    this.high = Math.round(lot.guide[0] * 0.75 / 500) * 500; this.who = null; this.left = this.secs; this.state = 'open';
    this.rivalCap = Math.round(lot.guide[1] * (0.75 + Math.random() * 0.55) / 500) * 500;
    this.feed = [];
    if (preset === 'out') { this.push(this.rivals[1], this.high + 2500); this.push(this.me, this.high + 1000); this.push(this.rivals[0], this.high + 1000); this.left = 23; }
    if (preset === 'win') { this.push(this.rivals[1], this.high + 2500); this.push(this.me, this.high + 1000); this.left = 9; }
    this.emit('lot', lot);
  };
  Auction.prototype.push = function (who, amount) {
    var wasMe = this.who === this.me;
    this.high = amount; this.who = who; this.feed.unshift({ who: who, amount: amount, t: this.left });
    if (this.feed.length > 8) this.feed.pop();
    this.heat[who] = (this.heat[who] || 0) + 1;
    if (this.left < this.extend) this.left = this.extend;
    this.emit('bid', { who: who, amount: amount, outbidMe: wasMe && who !== this.me });
  };
  Auction.prototype.bid = function () { if (this.state !== 'open') return false; this.push(this.me, this.high + this.inc); return true; };
  Auction.prototype.start = function () {
    if (this.running) return; this.running = true; var self = this;
    this.tick = setInterval(function () { self.step(); }, 1000);
    this.scheduleRival();
  };
  Auction.prototype.stop = function () { this.running = false; clearInterval(this.tick); clearTimeout(this.rt); };
  Auction.prototype.scheduleRival = function () {
    var self = this; clearTimeout(this.rt);
    this.rt = setTimeout(function () {
      if (self.state === 'open' && self.high < self.rivalCap && Math.random() < 0.75) {
        var pool = self.rivals.filter(function (r) { return r !== self.who; });
        var step = [500, 500, 1000, 1000, 1000, 2500][Math.floor(Math.random() * 6)];
        self.push(pool[Math.floor(Math.random() * pool.length)], self.high + step);
      }
      if (self.running) self.scheduleRival();
    }, 2000 + Math.random() * 5000);
  };
  Auction.prototype.step = function () {
    if (this.state !== 'open') return;
    this.left -= 1; this.emit('tick', this.left);
    if (this.left <= 0) {
      this.state = 'sold'; var lot = this.lot();
      this.sold[lot.lot] = { who: this.who, amount: this.high };
      if (this.who === this.me) this.won[lot.lot] = this.high;
      this.emit('sold', { lot: lot, who: this.who, amount: this.high, mine: this.who === this.me });
      var self = this;
      setTimeout(function () { if (self.idx + 1 < self.lots.length) self.openLot(self.idx + 1); else { self.state = 'done'; self.emit('done'); self.stop(); } }, 3500);
    }
  };
  root.Auction = Auction;
})(typeof window !== 'undefined' ? window : this);
