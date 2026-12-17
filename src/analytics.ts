export function isAnalyticsSite(hostname: string, pathname: string): boolean {
  return hostname === 'younghwi-ko.github.io' &&
    (pathname === '/bioscience-question-bank' || pathname.startsWith('/bioscience-question-bank/'))
}

export function installAnalytics(): void {
  if (!import.meta.env.PROD || !isAnalyticsSite(window.location.hostname, window.location.pathname)) return
  if (navigator.doNotTrack === '1' || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) return
  if (document.querySelector('script[data-goatcounter]')) return

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://gc.zgo.at/count.js'
  script.dataset.goatcounter = 'https://koyounghwi.goatcounter.com/count'
  script.dataset.goatcounterSettings = JSON.stringify({
    path: '/bioscience-question-bank/',
    referrer: '',
  })
  document.head.appendChild(script)
}
