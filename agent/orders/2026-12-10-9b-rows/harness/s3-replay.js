"use strict";
var R = "/home/claude/lantern_office_suite/";
var JSDOM = require(R+"node_modules/jsdom").JSDOM, VirtualConsole = require(R+"node_modules/jsdom").VirtualConsole;
var fs = require("fs");
var inner = fs.readFileSync(R+"src/lantern.inner.html", "utf8");
var JS = inner.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
var vc = new VirtualConsole(), errs = [];
vc.on("jsdomError", function (e) { if (!/Not implemented/.test(String(e.message))) errs.push(String(e.message).slice(0, 200)); });
var dom = new JSDOM("<!DOCTYPE html><html><head></head><body></body></html>", { url: "http://127.0.0.1:8080/", runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
var w = dom.window;
w.alert = function () {}; w.confirm = function () { return true; }; w.scrollTo = function () {};
w.HTMLElement.prototype.scrollIntoView = function () {};
w.HTMLCanvasElement.prototype.getContext = function () { return null; };
w.fetch = function () { return Promise.reject(new Error("no network")); };
w.eval(JS);
var e = w.document.createEvent("Event"); e.initEvent("DOMContentLoaded", true, true); w.document.dispatchEvent(e);
setTimeout(function () {
  var L = w.Lantern, act = L.aiAct;
  var Q = L.aiBench.questions("a").concat(L.aiBench.questions("b"));
  function item(id) { return Q.filter(function (q) { return q.id === id; })[0]; }
  module.exports.run({L:L, act:act, item:item, errs:errs, w:w});
}, 80);
module.exports = {};
