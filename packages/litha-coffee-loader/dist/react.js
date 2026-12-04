import { useRef as m, useState as y, useEffect as C, useCallback as L } from "react";
import { CoffeeLoader as R } from "./litha-coffee-loader.js";
function x(c = {}) {
  const r = m(null), s = m(c), [o, u] = y(!1);
  s.current = c, C(() => {
    const t = new R({
      ...s.current,
      onClose: (e) => {
        var l;
        u(!1), typeof ((l = s.current) == null ? void 0 : l.onClose) == "function" && s.current.onClose(e);
      }
    });
    return r.current = t, () => {
      t.destroy(), r.current = null;
    };
  }, []);
  const f = L((t) => {
    var e;
    u(!0), (e = r.current) == null || e.start({ ...s.current, ...t });
  }, []), i = L(() => {
    var t;
    (t = r.current) == null || t.stop();
  }, []), a = L((t) => {
    var e;
    (e = r.current) == null || e.setProgress(t);
  }, []), p = L((t) => {
    var e;
    (e = r.current) == null || e.setDrink(t);
  }, []);
  return {
    start: f,
    stop: i,
    setProgress: a,
    setDrink: p,
    isLoading: o
  };
}
function D({
  loading: c = !1,
  progress: r,
  drink: s = "espresso",
  messages: o,
  colors: u,
  sound: f = !1,
  reducedMotion: i,
  readyDelay: a,
  onClose: p
}) {
  const t = m(null), e = m(p);
  e.current = p, C(() => {
    const n = new R({
      drink: s,
      messages: o,
      colors: u,
      sound: f,
      reducedMotion: i,
      readyDelay: a,
      onClose: (w) => {
        var P;
        return (P = e.current) == null ? void 0 : P.call(e, w);
      }
    });
    return t.current = n, () => {
      n.destroy(), t.current = null;
    };
  }, []);
  const l = typeof r == "number", b = m(r);
  return b.current = r, C(() => {
    const n = t.current;
    n && (c ? (n.start({
      determinate: l,
      drink: s,
      messages: o,
      colors: u,
      sound: f,
      reducedMotion: i,
      readyDelay: a
    }), typeof b.current == "number" && n.setProgress(b.current)) : n.stop());
  }, [c, l, s, o, u, f, i, a]), C(() => {
    var n;
    c && typeof r == "number" && ((n = t.current) == null || n.setProgress(r));
  }, [c, r]), null;
}
export {
  D as LithaLoader,
  x as useCoffeeLoader
};
