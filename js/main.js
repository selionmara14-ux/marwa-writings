/* ============================================================
   الموقع الشخصي — مروة حمدى
   سكربت واحد مشترك بين كل الصفحات
   ============================================================ */
(function () {
  "use strict";

  /* ---------- 0. أدوات مساعدة ---------- */
  function toArabicDigits(value) {
    return String(value).replace(/[0-9]/g, function (digit) {
      return "٠١٢٣٤٥٦٧٨٩"[Number(digit)];
    });
  }

  /* ---------- 1. الوضع الليلي ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");

  function isDark() {
    return root.getAttribute("data-theme") === "dark";
  }

  function syncThemeButton() {
    if (!themeToggle) return;
    themeToggle.setAttribute("aria-pressed", isDark() ? "true" : "false");
    themeToggle.setAttribute(
      "aria-label",
      isDark() ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"
    );
  }

  if (themeToggle) {
    syncThemeButton();
    themeToggle.addEventListener("click", function () {
      if (isDark()) {
        root.removeAttribute("data-theme");
      } else {
        root.setAttribute("data-theme", "dark");
      }
      try {
        localStorage.setItem("theme", isDark() ? "dark" : "light");
      } catch (e) {}
      syncThemeButton();
    });
  }

  /* ---------- 2. قائمة الموبايل ---------- */
  var navToggle = document.getElementById("navToggle");
  var siteNav = document.getElementById("siteNav");

  function closeNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "فتح قائمة التنقّل");
  }

  function openNav() {
    if (!siteNav || !navToggle) return;
    siteNav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "إغلاق قائمة التنقّل");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      if (siteNav.classList.contains("is-open")) {
        closeNav();
      } else {
        openNav();
      }
    });

    siteNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", function (event) {
      if (!siteNav.classList.contains("is-open")) return;
      if (event.target.closest("#siteNav") || event.target.closest("#navToggle")) return;
      closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) closeNav();
    });
  }

  /* ---------- 3. أكورديون الخواطر ---------- */
  var accButtons = document.querySelectorAll(".acc-btn");

  Array.prototype.forEach.call(accButtons, function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;

    btn.addEventListener("click", function () {
      var isOpen = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      panel.hidden = isOpen;
    });
  });

  /* ---------- 4. فلترة الأعمال ---------- */
  var filterButtons = document.querySelectorAll(".filter-btn");
  var worksGrid = document.getElementById("worksGrid");
  var filterStatus = document.getElementById("filterStatus");
  var emptyState = document.getElementById("emptyState");

  if (filterButtons.length && worksGrid) {
    var cards = worksGrid.querySelectorAll(".work-card");
    var total = cards.length;

    var applyFilter = function (type) {
      var shown = 0;
      Array.prototype.forEach.call(cards, function (card) {
        var match = type === "all" || card.getAttribute("data-type") === type;
        card.hidden = !match;
        if (match) shown += 1;
      });

      if (filterStatus) {
        filterStatus.textContent =
          "يُعرض " + toArabicDigits(shown) + " من " + toArabicDigits(total) + " أعمال";
      }
      if (emptyState) {
        emptyState.classList.toggle("is-visible", shown === 0);
      }
    };

    Array.prototype.forEach.call(filterButtons, function (btn) {
      btn.addEventListener("click", function () {
        Array.prototype.forEach.call(filterButtons, function (other) {
          other.setAttribute("aria-pressed", other === btn ? "true" : "false");
        });
        applyFilter(btn.getAttribute("data-filter"));
      });
    });
  }

  /* ---------- 5. التحقق من نموذج التواصل ---------- */
  var form = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");

  if (form) {
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var rules = {
      name: function (value) {
        if (value.trim().length < 3) return "اكتب اسمك كاملًا، ثلاثة أحرف على الأقل.";
        return "";
      },
      email: function (value) {
        if (!value.trim()) return "البريد الإلكتروني مطلوب حتى أستطيع الرد.";
        if (!emailPattern.test(value.trim())) return "صيغة البريد غير صحيحة، مثال: name@example.com";
        return "";
      },
      subject: function (value) {
        if (!value) return "اختر نوع الرسالة من القائمة.";
        return "";
      },
      message: function (value) {
        var text = value.trim();
        if (!text) return "اكتب نص الرسالة.";
        if (text.length < 20) return "الرسالة قصيرة جدًا، اكتب ٢٠ حرفًا على الأقل.";
        return "";
      }
    };

    var setFieldError = function (field, message) {
      var wrapper = field.closest(".field");
      var errorBox = document.getElementById(field.id + "Error");
      if (errorBox) errorBox.textContent = message;
      if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");
    };

    var validateField = function (field) {
      var rule = rules[field.name];
      if (!rule) return true;
      var message = rule(field.value);
      setFieldError(field, message);
      return !message;
    };

    var fields = form.querySelectorAll("input[name], select[name], textarea[name]");

    Array.prototype.forEach.call(fields, function (field) {
      field.addEventListener("blur", function () {
        validateField(field);
      });
      field.addEventListener("input", function () {
        if (field.closest(".field").classList.contains("has-error")) {
          validateField(field);
        }
      });
      field.addEventListener("change", function () {
        validateField(field);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalid = null;
      Array.prototype.forEach.call(fields, function (field) {
        var ok = validateField(field);
        if (!ok && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        if (formStatus) {
          formStatus.className = "form-status is-error";
          formStatus.textContent = "راجع الحقول المعلّمة بالأحمر ثم أعد الإرسال.";
        }
        firstInvalid.focus();
        return;
      }

      if (formStatus) {
        formStatus.className = "form-status is-success";
        formStatus.textContent =
          "شكرًا لك، تم إرسال رسالتك بنجاح. سأقرأها وأردّ عليك في أقرب وقت.";
        formStatus.focus();
      }

      form.reset();
      Array.prototype.forEach.call(fields, function (field) {
        setFieldError(field, "");
      });
    });
  }

  /* ---------- 6. سنة التذييل ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
