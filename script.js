document.addEventListener("DOMContentLoaded", () => {
  // Set footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Toast helper
  const toast = document.getElementById("toast");
  let toastTimeout;
  function showToast(msg) {
    if (!toast) return;
    clearTimeout(toastTimeout);
    toast.textContent = msg;
    toast.classList.add("show");
    toastTimeout = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  // ================= PORTFOLIO LOGIC =================
  const schoolGrid = document.getElementById("schoolActivitiesGrid");
  if (schoolGrid) {
    const activities = [
      { num: "01", title: "Activity 1: Basic HTML Page", desc: "My first HTML page with a title and heading.", file: "activities/activity1.html" },
      { num: "02", title: "Activity 2: Lists and Background Image", desc: "Ordered and unordered lists of favorite fruits with an image background.", file: "activities/activity2.html" },
      { num: "03", title: "Activity 3: Image Table", desc: "A table of animal pictures with labels.", file: "activities/activity3.html" },
      { num: "04", title: "Activity 4: Website Pages", desc: "Starter HTML pages: activity, home, and contact.", file: "activities/activity4.html" },
      { num: "05", title: "Activity 5: JavaScript Alert", desc: "A button that shows a JavaScript alert box.", file: "activities/activity5.html" },
      { num: "06", title: "Activity 6: JavaScript Prompt", desc: "Asks for the user's full name and displays a greeting.", file: "activities/activity6.html" },
      { num: "07", title: "Activity 7: Arithmetic Operators", desc: "Computes sum, difference, product, quotient, and remainder of two numbers.", file: "activities/activity7.html" },
      { num: "08", title: "Activity 8: Loops", desc: "Examples of loops in JavaScript, including the for loop.", file: "activities/activity8.html" },
      { num: "09", title: "Activity 9: Random Number Generator", desc: "Generates a random number with a Generate and Clear button.", file: "activities/activity9.html" },
      { num: "10", title: "Activity 10: HTML DOM Events", desc: "Counts mouse events such as onmouseenter, onmouseover, and onmousemove.", file: "activities/activity10.html" },
      { num: "11", title: "Activity 11: Array Random Name Picker", desc: "Enter a list of names and pick one at random.", file: "activities/activity11.html" },
      { num: "12", title: "Activity 12: API Integration (User Directory)", desc: "Fetches a list of users from an API and displays their name, email, and city as cards.", file: "activities/activity12.html" },
    ];

    activities.forEach((act) => {
      const card = document.createElement("article");
      card.className = "activity-card";
      card.innerHTML = `
        <div>
          <span class="activity-badge">ACTIVITY ${act.num}</span>
          <h3>${act.title}</h3>
          <p>${act.desc}</p>
        </div>
        <div class="activity-actions">
          <a href="${act.file}" class="btn-act-primary">View Activity</a>
          <button type="button" class="btn-act-outline view-code-btn" data-title="${act.title}" data-file="${act.file}">View Code</button>
        </div>
      `;
      schoolGrid.appendChild(card);
    });

    // Added Activities (localStorage)
    const STORAGE_KEY = "axel_added_activities";
    const addedGrid = document.getElementById("addedActivitiesGrid");
    const emptyAddedMsg = document.getElementById("emptyAddedMsg");
    const addFilesInput = document.getElementById("addFilesInput");
    const addFolderInput = document.getElementById("addFolderInput");

    function loadAddedActivities() {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      addedGrid.innerHTML = "";
      emptyAddedMsg.style.display = saved.length ? "none" : "block";

      saved.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "activity-card";
        card.innerHTML = `
          <div>
            <span class="activity-badge">ADDED ${String(index + 1).padStart(2, "0")}</span>
            <h3>${item.name}</h3>
            <p>${item.desc}</p>
          </div>
          <div class="activity-actions">
            <button type="button" class="btn-act-outline remove-act-btn" data-index="${index}">Remove</button>
          </div>
        `;
        addedGrid.appendChild(card);
      });

      addedGrid.querySelectorAll(".remove-act-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          saved.splice(Number(btn.dataset.index), 1);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
          loadAddedActivities();
          showToast("Activity removed.");
        });
      });
    }

    function handleSelection(fileList, isFolder) {
      if (!fileList || !fileList.length) return;
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (isFolder) {
        const folderName = (fileList[0].webkitRelativePath || "").split("/")[0] || "Uploaded Folder";
        saved.push({ name: folderName, desc: `Folder containing ${fileList.length} file(s).` });
      } else {
        Array.from(fileList).forEach((file) => {
          saved.push({ name: file.name, desc: `File size: ${(file.size / 1024).toFixed(1)} KB` });
        });
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      loadAddedActivities();
      showToast("Activity added!");
    }

    if (addFilesInput) {
      addFilesInput.addEventListener("change", (e) => {
        handleSelection(e.target.files, false);
        e.target.value = "";
      });
    }

    if (addFolderInput) {
      addFolderInput.addEventListener("change", (e) => {
        handleSelection(e.target.files, true);
        e.target.value = "";
      });
    }

    loadAddedActivities();

    // Code Modal
    const codeModal = document.getElementById("codeModal");
    const codeModalTitle = document.getElementById("codeModalTitle");
    const codeModalContent = document.getElementById("codeModalContent");
    const closeCodeModal = document.getElementById("closeCodeModal");

    document.querySelectorAll(".view-code-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        codeModalTitle.textContent = btn.dataset.title;
        codeModalContent.textContent = "Loading code...";
        codeModal.classList.add("open");
        codeModal.setAttribute("aria-hidden", "false");
        try {
          const res = await fetch(btn.dataset.file);
          if (!res.ok) throw new Error("Not found");
          codeModalContent.textContent = await res.text();
        } catch {
          codeModalContent.textContent = `Could not load "${btn.dataset.file}". Make sure this file exists in your repository folder.`;
        }
      });
    });

    const closeModal = () => {
      codeModal.classList.remove("open");
      codeModal.setAttribute("aria-hidden", "true");
    };
    if (closeCodeModal) closeCodeModal.addEventListener("click", closeModal);
    if (codeModal) {
      codeModal.addEventListener("click", (e) => {
        if (e.target === codeModal) closeModal();
      });
    }
  }

  // ================= CONTACT LOGIC =================
  const form = document.getElementById("contactForm");
  if (form) {
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const subjectInput = document.getElementById("subject");
    const messageInput = document.getElementById("message");
    const charCount = document.getElementById("charCount");
    const eventLog = document.getElementById("eventLog");
    const consoleStatus = document.getElementById("consoleStatus");
    const MAX_LEN = 500;

    function logEvent(tag, text, status = "ACTIVE") {
      const li = document.createElement("li");
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      li.innerHTML = `<span class="log-time">[${time}]</span> <strong>${tag}:</strong> ${text}`;
      eventLog.prepend(li);
      consoleStatus.textContent = status;
    }

    function setError(input, id, msg) {
      document.getElementById(id).textContent = msg;
      input.classList.toggle("invalid", Boolean(msg));
      return !msg;
    }

    const validateName = () =>
      nameInput.value.trim() ? setError(nameInput, "nameError", "") : setError(nameInput, "nameError", "Please enter your name.");

    const validateEmail = () =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim())
        ? setError(emailInput, "emailError", "")
        : setError(emailInput, "emailError", "Enter a valid email address.");

    const validateSubject = () =>
      subjectInput.value.trim() ? setError(subjectInput, "subjectError", "") : setError(subjectInput, "subjectError", "Please enter a subject.");

    const validateMessage = () => {
      const v = messageInput.value.trim();
      if (v.length < 10) return setError(messageInput, "messageError", "Message must be at least 10 characters.");
      if (v.length > MAX_LEN) return setError(messageInput, "messageError", `Keep under ${MAX_LEN} characters.`);
      return setError(messageInput, "messageError", "");
    };

    nameInput.addEventListener("input", validateName);
    emailInput.addEventListener("input", validateEmail);
    subjectInput.addEventListener("input", validateSubject);
    messageInput.addEventListener("input", () => {
      charCount.textContent = `${messageInput.value.length} / ${MAX_LEN}`;
      validateMessage();
    });

    document.getElementById("copyEmailBtn").addEventListener("click", async () => {
      const email = document.getElementById("emailAddress").textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        logEvent("clipboard", `Copied ${email}`, "COPIED");
        showToast("Email copied to clipboard!");
      } catch {
        showToast("Could not copy email.");
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!(validateName() & validateEmail() & validateSubject() & validateMessage())) {
        logEvent("validation", "Blocked submit — fix errors.", "ERROR");
        showToast("Please fix the errors before sending.");
        return;
      }
      const btn = document.getElementById("submitBtn");
      btn.disabled = true;
      btn.querySelector(".btn-text").textContent = "Dispatching...";
      logEvent("submit", `Dispatching message from ${nameInput.value.trim()}...`, "SENDING");
      setTimeout(() => {
        btn.disabled = false;
        btn.querySelector(".btn-text").textContent = "Dispatch Message";
        form.reset();
        charCount.textContent = `0 / ${MAX_LEN}`;
        logEvent("success", "Message dispatched successfully.", "SENT");
        showToast("Message sent successfully!");
      }, 900);
    });

    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-question");
      const ans = item.querySelector(".faq-answer");
      btn.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item").forEach((other) => {
          other.classList.remove("open");
          other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
          other.querySelector(".faq-answer").style.maxHeight = null;
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
          ans.style.maxHeight = `${ans.scrollHeight}px`;
        }
      });
    });
  }
});
