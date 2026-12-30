// smooth scrolling (Lenis), left off for anyone who asked for less motion
if(window.Lenis&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  document.documentElement.style.scrollBehavior='auto';          // Lenis does the easing; the browser's own would fight it
  window.lenis=new Lenis({autoRaf:true,anchors:true,allowNestedScroll:true});
}
