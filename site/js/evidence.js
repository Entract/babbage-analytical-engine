function follow() {
  const panel=document.getElementById(location.hash.slice(1))
  if (panel?.tagName==='DETAILS') {
    panel.open=true
    panel.scrollIntoView({block:'start'})
  }
}
window.addEventListener('hashchange',follow)
follow()
