/* Video series on the case study. Each list item's data-video holds a
   YouTube or Loom share link, or the path to a video file in the site
   (for example ../assets/video/part-1.mp4). An optional data-poster sets
   the still shown before a video file plays. Items without a video show
   "Coming soon". Nothing autoplays on page load. */
(function () {
  "use strict";

  function youTubeId(value) {
    if (!value) return "";
    value = value.trim();
    var m = value.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(value) ? value : "";
  }

  // Returns the embed address for a YouTube or Loom link, or "" if not recognized.
  function embedUrl(value, autoplay) {
    if (!value) return "";
    var loom = value.match(/loom\.com\/(?:share|embed)\/([a-f0-9]{32})/i);
    if (loom) return "https://www.loom.com/embed/" + loom[1] + "?hide_owner=true&hide_share=true&hideEmbedTopBar=true";
    var yt = youTubeId(value);
    if (yt) return "https://www.youtube-nocookie.com/embed/" + yt + "?rel=0&modestbranding=1" + (autoplay ? "&autoplay=1" : "");
    return "";
  }

  // True when the value points to a video file hosted with the site.
  function isFile(value) {
    return !!value && /\.(mp4|webm|m4v)([?#].*)?$/i.test(value.trim());
  }

  function init() {
    var series = document.querySelector(".video-series");
    if (!series) return;
    var frame = series.querySelector(".vs-player .media-frame");
    var now = series.querySelector(".vs-now");
    var capTitle = series.querySelector(".vs-cap-title");
    var capDesc = series.querySelector(".vs-cap-desc");
    var items = Array.prototype.slice.call(series.querySelectorAll(".vs-item"));
    var total = items.length;

    items.forEach(function (btn) {
      var v = btn.getAttribute("data-video");
      var ready = isFile(v) || !!embedUrl(v);
      btn.classList.toggle("is-ready", ready);
      var len = btn.querySelector(".vs-length");
      if (len && !len.textContent.trim()) len.remove();
    });

    function show(index, autoplay) {
      var btn = items[index];
      var value = btn.getAttribute("data-video");
      var file = isFile(value) ? value.trim() : "";
      var src = file ? "" : embedUrl(value, autoplay);
      var title = btn.getAttribute("data-title");
      items.forEach(function (b, i) {
        b.classList.toggle("is-active", i === index);
        b.setAttribute("aria-current", i === index ? "true" : "false");
      });
      frame.innerHTML = "";
      if (file) {
        var video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        var poster = btn.getAttribute("data-poster");
        if (poster) video.poster = poster;
        video.src = file;
        video.setAttribute("aria-label", title);
        frame.appendChild(video);
        if (autoplay) {
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        }
      } else if (src) {
        var iframe = document.createElement("iframe");
        iframe.src = src;
        iframe.title = title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen = true;
        iframe.loading = "lazy";
        frame.appendChild(iframe);
      } else {
        var ph = document.createElement("div");
        ph.className = "media-placeholder vs-placeholder";
        ph.innerHTML = '<span class="vs-ph-title"></span><span>Video coming soon</span>';
        ph.querySelector(".vs-ph-title").textContent = title;
        frame.appendChild(ph);
      }
      now.textContent = "Part " + (index + 1) + " of " + total;
      capTitle.textContent = title;
      var desc = btn.querySelector(".vs-desc");
      capDesc.textContent = desc ? desc.textContent : "";
    }

    items.forEach(function (btn, i) {
      btn.addEventListener("click", function () { show(i, true); });
    });
    // Open on the first part that has a video, so visitors never land on "coming soon".
    var first = 0;
    for (var k = 0; k < total; k++) {
      if (items[k].classList.contains("is-ready")) { first = k; break; }
    }
    show(first, false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
