(function () {
  const URL_GAS = 'https://script.google.com/macros/s/AKfycbw0A1i3pUMMrE6swKtj757qNa5o_Ev-6nf8RysOzPEVQOEu6stxAp2xznzjSnjVmxI49g/exec';
  const runner = (ok, fail) => new Proxy({}, {
    get(_, name) {
      if (name === 'withSuccessHandler') return f => runner(f, fail);
      if (name === 'withFailureHandler') return f => runner(ok, f);
      return (...args) => {
        let token = '';
        try { token = JSON.parse(localStorage.getItem('sessionInfo') || '{}').token || ''; } catch (e) {}
        fetch(URL_GAS, { method: 'POST', body: JSON.stringify({ api: name, args, token }) })
          .then(r => r.json())
          .then(j => {
            if (!j.ok) throw new Error(j.error);
            if (name === 'checkLogin' && j.result && j.result.token)
              localStorage.setItem('sessionInfo', JSON.stringify({ token: j.result.token, provider: 'password', timestamp: Date.now() }));
            if (ok) ok(j.result);
          })
          .catch(e => fail ? fail(e) : console.error(name, e));
      };
    }
  });
  window.google = { script: {
    get run() { return runner(); },
    url: { getLocation: cb => cb({ parameter: Object.fromEntries(new URLSearchParams(location.search)) }) }
  } };
})();
