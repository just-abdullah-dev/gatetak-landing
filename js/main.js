(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-btn");
  var menuBtn = document.getElementById("menu-btn");
  var panel = document.getElementById("nav-panel");
  var menuLabel = document.getElementById("menu-label");
  var year = document.getElementById("year");
  var dock = document.querySelector(".dock");
  var whatsapp = (document.body.dataset.whatsapp || "").replace(/\D/g, "");

  if (year) year.textContent = String(new Date().getFullYear());

  if (themeBtn) {
    function themeLabel() {
      var dark = root.getAttribute("data-theme") === "dark";
      themeBtn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.content = dark ? "#141110" : "#FFF6F4";
    }

    themeLabel();

    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("gatetak-theme", next); } catch (error) {}
      themeLabel();
    });
  }

  function closeMenu() {
    panel.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuLabel.textContent = "Open menu";
  }

  function openMenu() {
    panel.classList.add("is-open");
    menuBtn.setAttribute("aria-expanded", "true");
    menuLabel.textContent = "Close menu";
    var first = panel.querySelector("a");
    if (first) first.focus();
  }

  menuBtn.addEventListener("click", function () {
    if (panel.classList.contains("is-open")) closeMenu();
    else openMenu();
  });

  panel.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", function (event) {
    if (!panel.classList.contains("is-open")) return;
    if (panel.contains(event.target) || menuBtn.contains(event.target)) return;
    closeMenu();
  });

  var flowSteps = [
    { file: "home", label: "Home", alt: "GateTak home screen with restaurants, grocery, pharmacy, and sweets" },
    { file: "search", label: "Search", alt: "Search screen with popular searches and items from shops in Haripur" },
    { file: "results", label: "Choose", alt: "Search results for places and items you can order" },
    { file: "custom", label: "Custom order", alt: "Custom order screen for typing anything that is not listed" },
    { file: "cart", label: "Cart", alt: "Cart with the item price, delivery fee, and one total" },
    { file: "checkout", label: "Checkout", alt: "Checkout screen with cash on delivery and the amount to pay" },
    { file: "placed", label: "Order placed", alt: "Order placed confirmation" },
    { file: "pin", label: "Rider pin", alt: "Delivery pin to share with the rider when they arrive" },
    { file: "tracking", label: "On the way", alt: "Order status with the estimated arrival and tracking steps" },
    { file: "details", label: "Delivered", alt: "Order details after delivery, with a place to rate the order" }
  ];

  var flowA = document.getElementById("flow-a");
  var flowB = document.getElementById("flow-b");
  var flowCount = document.getElementById("flow-count");
  var flowLabel = document.getElementById("flow-label");
  var flowBar = document.getElementById("flow-bar");
  var flowPrev = document.getElementById("flow-prev");
  var flowNext = document.getElementById("flow-next");
  var flowPause = document.getElementById("flow-pause");
  var heroPhone = document.getElementById("hero-phone");

  if (flowA && flowB) {
    var flowIndex = 0;
    var flowLayer = flowA;
    var flowBusy = false;
    var flowPaused = reduce;
    var flowHover = false;
    var flowSeen = true;
    var flowTimer = 0;

    function flowSrc(file) {
      return "assets/screens/" + file + "-780.webp";
    }

    function flowSet(file, img) {
      var src = flowSrc(file);
      img.src = src;
      img.srcset = "assets/screens/" + file + "-480.webp 480w, " + src + " 780w";
    }

    function paintStep(index) {
      flowCount.textContent = (index + 1) + " of " + flowSteps.length;
      flowLabel.textContent = flowSteps[index].label;
      flowBar.style.transform = "scaleX(" + ((index + 1) / flowSteps.length) + ")";
    }

    function stopFlow() {
      window.clearTimeout(flowTimer);
    }

    function queueFlow() {
      stopFlow();
      if (flowPaused || flowHover || !flowSeen || document.hidden) return;
      flowTimer = window.setTimeout(function () {
        showFlow((flowIndex + 1) % flowSteps.length, 1);
      }, 2800);
    }

    function finishSwap(incoming, outgoing, index) {
      outgoing.className = "flow-img";
      outgoing.alt = "";
      outgoing.setAttribute("aria-hidden", "true");
      incoming.className = "flow-img is-current";
      incoming.removeAttribute("aria-hidden");
      flowLayer = incoming;
      flowIndex = index;
      flowBusy = false;
      queueFlow();
    }

    function showFlow(index, direction) {
      if (flowBusy || index === flowIndex) return;
      var item = flowSteps[index];
      var incoming = flowLayer === flowA ? flowB : flowA;
      var outgoing = flowLayer;
      flowBusy = true;
      stopFlow();
      paintStep(index);

      var started = false;
      function run() {
        if (started) return;
        started = true;
        incoming.alt = item.alt;
        if (reduce) {
          finishSwap(incoming, outgoing, index);
          return;
        }
        var enterClass = direction < 0 ? "is-enter-back" : "is-enter";
        var leaveClass = direction < 0 ? "is-leave-back" : "is-leave";
        var settled = false;
        function done() {
          if (settled) return;
          settled = true;
          incoming.removeEventListener("animationend", done);
          finishSwap(incoming, outgoing, index);
        }
        incoming.className = "flow-img " + enterClass;
        outgoing.classList.add(leaveClass);
        incoming.addEventListener("animationend", done);
        window.setTimeout(done, 520);
      }

      var nextSrc = flowSrc(item.file);
      if (incoming.getAttribute("src") === nextSrc) run();
      else {
        incoming.onload = function () {
          incoming.onload = null;
          run();
        };
        incoming.onerror = function () {
          incoming.onerror = null;
          run();
        };
        flowSet(item.file, incoming);
        if (incoming.complete && incoming.naturalWidth) {
          incoming.onload = null;
          run();
        }
      }
    }

    flowPrev.addEventListener("click", function () {
      showFlow((flowIndex - 1 + flowSteps.length) % flowSteps.length, -1);
    });
    flowNext.addEventListener("click", function () {
      showFlow((flowIndex + 1) % flowSteps.length, 1);
    });
    flowPause.addEventListener("click", function () {
      flowPaused = !flowPaused;
      flowPause.setAttribute("aria-pressed", flowPaused ? "true" : "false");
      flowPause.setAttribute("aria-label", flowPaused ? "Play the order preview" : "Pause the order preview");
      if (flowPaused) stopFlow();
      else queueFlow();
    });
    heroPhone.addEventListener("mouseenter", function () {
      flowHover = true;
      stopFlow();
    });
    heroPhone.addEventListener("mouseleave", function () {
      flowHover = false;
      queueFlow();
    });
    heroPhone.addEventListener("focusin", function () {
      flowHover = true;
      stopFlow();
    });
    heroPhone.addEventListener("focusout", function () {
      flowHover = false;
      queueFlow();
    });
    document.addEventListener("visibilitychange", queueFlow);

    function phoneOnScreen() {
      var rect = heroPhone.getBoundingClientRect();
      return rect.bottom > 80 && rect.top < window.innerHeight - 40;
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        flowSeen = entries[0].isIntersecting;
        queueFlow();
      }, { threshold: 0 }).observe(heroPhone);
    }

    paintStep(0);
    flowSeen = phoneOnScreen();
    queueFlow();
    if (reduce) {
      flowPause.setAttribute("aria-pressed", "true");
      flowPause.setAttribute("aria-label", "Play the order preview");
    }
    window.addEventListener("load", function () {
      flowSteps.forEach(function (step) {
        var preload = new Image();
        preload.src = flowSrc(step.file);
      });
      queueFlow();
    });
  }

  var shots = [
    {
      id: "home",
      file: "home",
      alt: "GateTak home screen with search, restaurants, grocery, pharmacy, and sweets",
      text: "Open the app and you are in Haripur. Search for food, or browse restaurants, grocery, pharmacy, and sweets."
    },
    {
      id: "custom",
      file: "custom",
      alt: "Custom order screen where you type anything you need, such as apples, a notebook, or a medicine",
      text: "If it is not listed, type it. A notebook, a medicine, one kilo of apples. You approve the price before we deliver."
    },
    {
      id: "cart",
      file: "cart",
      alt: "Cart screen with one grocery item, a delivery fee, and a single total",
      text: "Everything sits in one cart. You see the item price, the delivery fee, and one total before you checkout."
    },
    {
      id: "tracking",
      file: "tracking",
      alt: "Order status screen with an estimated arrival and the tracking steps",
      text: "After you order, follow it. The app shows the steps from accepted, to a rider, to your gate."
    }
  ];

  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var shot = document.getElementById("shot");
  var shotText = document.getElementById("shot-text");
  var panelShot = document.getElementById("shot-panel");

  function showShot(index) {
    var item = shots[index];
    tabs.forEach(function (tab, tabIndex) {
      var selected = tabIndex === index;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    panelShot.setAttribute("aria-labelledby", tabs[index].id);
    shotText.textContent = item.text;
    var src = "assets/screens/" + item.file + "-780.webp";
    var srcset = "assets/screens/" + item.file + "-480.webp 480w, " + src + " 780w";
    if (shot.getAttribute("src") === src) {
      shot.alt = item.alt;
      return;
    }
    function apply() {
      shot.src = src;
      shot.srcset = srcset;
      shot.alt = item.alt;
      shot.classList.remove("is-fading");
    }
    if (reduce) {
      apply();
      return;
    }
    shot.classList.add("is-fading");
    var loader = new Image();
    loader.onload = function () { window.setTimeout(apply, 140); };
    loader.onerror = apply;
    loader.src = src;
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { showShot(index); });
  });

  var tablist = document.querySelector(".tabs");
  tablist.addEventListener("keydown", function (event) {
    var current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    var next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    showShot(next);
  });

  function fieldError(field) {
    return document.getElementById(field.id + "-error");
  }

  function checkField(field) {
    var error = fieldError(field);
    var message = "";
    var value = field.value.trim();
    if (!value) message = field.tagName === "SELECT" ? "Please choose one." : "Please fill this in.";
    else if (field.type === "tel" && value.replace(/\D/g, "").length < 10) {
      message = "Enter a phone number with at least 10 digits.";
    }
    if (error) error.textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return message;
  }

  function buildMessage(form) {
    var kind = form.dataset.kind === "rider" ? "Rider" : "Shop";
    var lines = ["GateTak " + kind + " join request", ""];
    Array.prototype.forEach.call(form.elements, function (field) {
      if (!field.name || field.name === "website" || field.type === "submit") return;
      var label = form.querySelector('label[for="' + field.id + '"]');
      var name = label ? label.textContent.replace("*", "").trim() : field.name;
      lines.push(name + ": " + field.value.trim());
    });
    return lines.join("\n");
  }

  document.querySelectorAll(".join-form").forEach(function (form) {
    var note = form.querySelector(".form-note");
    if (whatsapp && note) {
      note.textContent = "This opens WhatsApp with your message. We only use it to talk to you about joining.";
    }

    form.addEventListener("focusout", function (event) {
      var field = event.target;
      if (!field.matches || !field.matches("input, select")) return;
      if (field.getAttribute("aria-invalid") === "true") checkField(field);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var website = form.querySelector('[name="website"]');
      if (website && website.value.trim()) return;

      var summary = form.querySelector(".error-summary");
      var invalid = [];
      Array.prototype.forEach.call(form.querySelectorAll("input, select"), function (field) {
        if (!field.name || field.name === "website" || !field.required) return;
        if (checkField(field)) invalid.push(field);
      });

      if (invalid.length) {
        summary.hidden = false;
        summary.replaceChildren();
        var intro = document.createElement("p");
        intro.textContent = invalid.length === 1
          ? "Please fix this field:"
          : "Please fix these fields:";
        summary.append(intro);
        invalid.forEach(function (field) {
          var link = document.createElement("a");
          link.href = "#" + field.id;
          var label = form.querySelector('label[for="' + field.id + '"]');
          link.textContent = label ? label.textContent.replace("*", "").trim() : field.name;
          link.addEventListener("click", function (clickEvent) {
            clickEvent.preventDefault();
            field.focus();
          });
          summary.append(link);
        });
        summary.focus();
        return;
      }

      summary.hidden = true;
      var message = buildMessage(form);
      var button = form.querySelector('[type="submit"]');
      button.disabled = true;
      window.setTimeout(function () { button.disabled = false; }, 700);

      if (whatsapp) {
        window.location.href = "https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(message);
      } else {
        var email = (form.getAttribute("action") || "").replace(/^mailto:/i, "").split("?")[0];
        var subject = form.dataset.kind === "rider" ? "GateTak rider join" : "GateTak shop join";
        window.location.href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message);
      }

      var status = form.querySelector(".form-status");
      status.replaceChildren();
      var lead = document.createElement("p");
      lead.textContent = whatsapp
        ? "WhatsApp should open with your message. Send it, and we will reply."
        : "Your email app should open with this message. If it does not, copy the message and send it to the address in the footer.";
      var preview = document.createElement("pre");
      preview.textContent = message;
      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn";
      copy.textContent = "Copy message";
      copy.addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(message).then(function () {
            copy.textContent = "Copied";
          }).catch(function () {
            copy.textContent = "Select the message and copy it";
          });
        }
      });
      status.append(lead, preview, copy);
      status.hidden = false;
    });
  });

  var heroActions = document.querySelector(".hero-actions");
  var download = document.getElementById("download");
  var heroGone = false;
  var downloadSeen = false;

  function syncDock() {
    var on = heroGone && !downloadSeen && window.innerWidth < 900;
    dock.classList.toggle("is-on", on);
    document.body.classList.toggle("has-dock", on);
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        heroGone = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      });
      syncDock();
    }).observe(heroActions);

    new IntersectionObserver(function (entries) {
      downloadSeen = entries[0].isIntersecting;
      syncDock();
    }, { threshold: 0.3 }).observe(download);

    var navLinks = Array.prototype.slice.call(panel.querySelectorAll('a[href^="#"]'));
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          var on = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("is-active", on);
          if (on) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    navLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section) sectionObserver.observe(section);
    });
  }

  window.addEventListener("resize", syncDock);
})();
