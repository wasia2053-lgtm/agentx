/* Hero robot, Spline scene, loaded from Spline's own public CDN,
   the same source the live AgentX site uses. Why not the local
   vendored copies? The preview tunnel cannot deliver the 2MB
   runtime reliably, so the robot payload loads straight from the
   CDN in the visitor's browser and the tunnel can no longer block
   it. The vendored copies stay in the project (js/vendor/,
   assets/) for the final self-hosted deploy if ever wanted.
   If the CDN is unreachable the catch still fires robot-ready,
   so the page and loader never wait on the robot.

   Mobile lightening (preview, user approved 2027-01-02): on
   screens up to the site's 760px breakpoint the Spline renderer
   pixel ratio is capped at 1 instead of the phone's full
   devicePixelRatio (often 2-3). The canvas keeps its CSS size,
   so the robot looks the same size, shape and movement; it is
   simply drawn at fewer pixels and scaled up by the browser,
   which is far less work for a phone GPU. Laptop/desktop is
   untouched. Applied before robot-ready fires, while the canvas
   is still transparent and the loader is still up, so there is
   no visible resize or blank banner.

   Offscreen pause (preview fix4, 2027-01-02): mobile only, the
   Spline render loop is stopped with the runtime's own app.stop()
   only once the hero is more than ~1.5 viewports away, and resumed
   with app.play() while it is still ~1.5 viewports away on the way
   back, so the robot is already moving long before it is visible.
   Canvas size and pixel ratio are never touched on pause/resume,
   so there is no resize and no big-to-small re-render seam (the
   failure the owner rejected in an earlier preview). Desktop is
   untouched. If stop/play are missing, the robot simply keeps
   rendering as before. */
import('https://cdn.jsdelivr.net/npm/@splinetool/runtime@1.12.98/build/runtime.js')
  .then(function(mod){
    var app = new mod.Application(document.getElementById('robotCanvas'));
    return app.load('https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode')
      .then(function(){ return app; });
  })
  .then(function(app){
    try {
      var mq = window.matchMedia('(max-width: 760px)');
      var applyRatio = function(){
        var renderer = app && app._renderer;
        if (!renderer || typeof renderer.setPixelRatio !== 'function') return;
        var target = mq.matches ? 1 : (window.devicePixelRatio || 1);
        if (typeof renderer.getPixelRatio === 'function' &&
            renderer.getPixelRatio() === target) return;
        renderer.setPixelRatio(target);
        /* Force render targets to resize at the new ratio. */
        if (typeof app._resize === 'function') app._resize(true);
      };
      applyRatio();
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', applyRatio);
      }
    } catch (e) { /* robot still shows at full ratio */ }
    var r = document.querySelector('.hero .robot');
    if (r) r.classList.add('on');
    /* Offscreen pause, mobile only (see header note). The expanded
       root means "near" = within ~1.5 viewports of the hero: play
       while near, stop only when well past it. State changes only,
       no resize, guarded so a runtime without stop/play just keeps
       rendering. */
    try {
      var hero = document.querySelector('.hero');
      if (hero && 'IntersectionObserver' in window &&
          typeof app.stop === 'function' && typeof app.play === 'function') {
        var paused = false;
        var setPaused = function(want){
          if (want === paused) return;
          paused = want;
          try { want ? app.stop() : app.play(); } catch (e) { paused = false; }
        };
        new IntersectionObserver(function(entries){
          var near = entries[0].isIntersecting;
          /* desktop never pauses; if the viewport grows past the
             breakpoint while paused, resume immediately */
          setPaused(!near && mq.matches);
        }, { rootMargin: '150% 0px 150% 0px', threshold: 0 }).observe(hero);
        if (typeof mq.addEventListener === 'function') {
          mq.addEventListener('change', function(){ if (!mq.matches) setPaused(false); });
        }
      }
    } catch (e) { /* robot keeps rendering, as before */ }
    /* app.load() resolving does not mean the robot is visible yet:
       shaders/textures can still be compiling and the scene's own
       entrance animation plays after load, which is why the robot
       appeared 1-2s after the loader lifted. The canvas fade is
       gone (CSS), and robot-ready now waits until the robot has
       had ~1.2s of rendered time behind the loader, so the loader
       exit reveals it already present at full size. Tradeoff: the
       loader stays up about a second longer. */
    var frames = 0, fired = false, start = performance.now();
    var fire = function(){
      if (fired) return; fired = true;
      window.__robotReady = true;
      window.dispatchEvent(new Event('robot-ready'));
    };
    var tick = function(){
      frames++;
      if (frames >= 20 && performance.now() - start >= 1200) { fire(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(fire, 3000); /* never trap the loader on rAF */
  })
  .catch(function(){
    window.__robotReady = true;
    window.dispatchEvent(new Event('robot-ready'));
  });
