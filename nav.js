const toggle = document.querySelector('.menu')
const navigation = document.getElementById('nav')
function showMenu(open) {
  toggle.setAttribute('aria-expanded',String(open))
  toggle.textContent = open ? 'Close' : 'Menu'
}
toggle.hidden = false
toggle.addEventListener('click',()=>showMenu(toggle.getAttribute('aria-expanded')==='false'))
navigation.addEventListener('click',()=>showMenu(false))
document.addEventListener('keydown',event=>{
  if (event.key==='Escape' && toggle.getAttribute('aria-expanded')==='true') {
    showMenu(false)
    toggle.focus()
  }
})
