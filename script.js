// Blue-Themed Date Invite State & Logic Control

document.addEventListener("DOMContentLoaded", () => {
    // STATE MANAGERS
    let selectedFoods = [];
    let selectedDate = "";
    let selectedTime = "";

    // Parse name from URL query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const targetName = urlParams.get('name');
    const inviteTitle = document.getElementById("invite-title");
    if (targetName && inviteTitle) {
        inviteTitle.textContent = `${targetName}, will you go on a date with me?`;
    }

    // DOM ELEMENTS - CARDS
    const cardInvite = document.getElementById("card-invite");
    const cardFood = document.getElementById("card-food");
    const cardSchedule = document.getElementById("card-schedule");
    const cardConfirmation = document.getElementById("card-confirmation");

    // DOM ELEMENTS - BUTTONS
    const btnYes = document.getElementById("btn-yes");
    const btnNo = document.getElementById("btn-no");
    const btnFoodNext = document.getElementById("btn-food-next");
    const btnScheduleSubmit = document.getElementById("btn-schedule-submit");
    const btnWhatsapp = document.getElementById("btn-whatsapp");
    const btnClipboard = document.getElementById("btn-clipboard");
    const btnRestart = document.getElementById("btn-restart");

    // BACK NAVIGATION BUTTONS
    const backToInvite = document.getElementById("back-to-invite");
    const backToFood = document.getElementById("back-to-food");

    // INTERACTIVE FOOD ITEMS
    const foodItems = document.querySelectorAll(".food-item");

    // INPUT CONTROLS
    const datePicker = document.getElementById("date-picker");
    const timePicker = document.getElementById("time-picker");

    // SUMMARY TARGETS
    const summaryFood = document.getElementById("summary-food");
    const summaryDate = document.getElementById("summary-date");
    const summaryTime = document.getElementById("summary-time");
    const summaryTimeInline = document.getElementById("summary-time-inline");

    // TOAST
    const toast = document.getElementById("clipboard-toast");

    // Prevent date input in the past
    const today = new Date().toISOString().split("T")[0];
    datePicker.min = today;

    // --- NAVIGATION FRAMEWORK ---
    function navigateToCard(fromCard, toCard, direction = "next") {
        if (direction === "next") {
            fromCard.classList.add("slide-left");
            setTimeout(() => {
                fromCard.classList.remove("active", "slide-left");
                toCard.classList.add("active");
            }, 400); // match transition speed
        } else {
            fromCard.classList.add("slide-right");
            setTimeout(() => {
                fromCard.classList.remove("active", "slide-right");
                toCard.classList.remove("slide-left", "slide-right");
                toCard.classList.add("active");
            }, 400);
        }
    }

    // --- EVASIVE NO BUTTON LOGIC ---
    function moveNoButton(e) {
        // Prevent default tap behaviors on mobile to prevent accidental double clicks/taps
        if (e && e.type === 'touchstart') {
            e.preventDefault();
        }

        const btnWidth = btnNo.offsetWidth;
        const btnHeight = btnNo.offsetHeight;

        // Viewport boundaries
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;

        // Calculate max boundaries keeping safety margins
        const maxLeft = viewportWidth - btnWidth - 30;
        const maxTop = viewportHeight - btnHeight - 30;

        // Generate random placements
        let randomLeft = Math.floor(Math.random() * maxLeft);
        let randomTop = Math.floor(Math.random() * maxTop);

        // Avoid overlap with Yes button
        const yesRect = btnYes.getBoundingClientRect();
        const padding = 60; // safe zone around YES

        if (
            randomLeft + btnWidth > yesRect.left - padding &&
            randomLeft < yesRect.right + padding &&
            randomTop + btnHeight > yesRect.top - padding &&
            randomTop < yesRect.bottom + padding
        ) {
            // Reposition offset if overlapping
            randomLeft = (randomLeft + yesRect.width + padding) % maxLeft;
            randomTop = (randomTop + yesRect.height + padding) % maxTop;
        }

        // Apply styles
        btnNo.style.position = "fixed";
        btnNo.style.zIndex = "1000";
        btnNo.style.left = `${Math.max(15, randomLeft)}px`;
        btnNo.style.top = `${Math.max(15, randomTop)}px`;
        btnNo.style.margin = "0";
        
        // Add dynamic rotational flare
        const angle = (Math.random() - 0.5) * 30; // -15deg to +15deg
        const scale = 0.85 + Math.random() * 0.25; // slightly shrink or grow
        btnNo.style.transform = `rotate(${angle}deg) scale(${scale})`;
    }

    btnNo.addEventListener("mouseover", moveNoButton);
    btnNo.addEventListener("touchstart", moveNoButton, { passive: false });

    // Click protection: just in case they manage to click it
    btnNo.addEventListener("click", (e) => {
        e.preventDefault();
        moveNoButton();
    });

    // --- YES ACTIONS ---
    btnYes.addEventListener("click", () => {
        navigateToCard(cardInvite, cardFood, "next");
    });

    // --- FOOD INTERACTION ---
    foodItems.forEach(item => {
        item.addEventListener("click", () => {
            const foodName = item.getAttribute("data-food");
            
            if (item.classList.contains("selected")) {
                item.classList.remove("selected");
                selectedFoods = selectedFoods.filter(food => food !== foodName);
            } else {
                item.classList.add("selected");
                selectedFoods.push(foodName);
            }

            // Enable next button only if at least one option is chosen
            btnFoodNext.disabled = selectedFoods.length === 0;
        });
    });

    btnFoodNext.addEventListener("click", () => {
        navigateToCard(cardFood, cardSchedule, "next");
    });

    // --- BACK BUTTON HANDLING ---
    backToInvite.addEventListener("click", () => {
        navigateToCard(cardFood, cardInvite, "back");
    });

    backToFood.addEventListener("click", () => {
        navigateToCard(cardSchedule, cardFood, "back");
    });

    // --- DATE / TIME SELECTION ---
    btnScheduleSubmit.addEventListener("click", () => {
        selectedDate = datePicker.value;
        selectedTime = timePicker.value;

        // Visual validation feedback
        if (!selectedDate) {
            datePicker.focus();
            showToast("⚠️ Please select a day for our date!");
            return;
        }
        if (!selectedTime) {
            timePicker.focus();
            showToast("⚠️ Please select a time!");
            return;
        }

        // Format Date for Summary (e.g. "Tuesday, Jul 15")
        const dateOptions = { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' };
        const formattedDate = new Date(selectedDate).toLocaleDateString("en-US", dateOptions);

        // Update confirmation values
        summaryFood.textContent = selectedFoods.join(", ");
        summaryDate.textContent = formattedDate;
        summaryTime.textContent = selectedTime;
        summaryTimeInline.textContent = selectedTime.split(" (")[0];

        // Perform final transition & trigger celebration
        navigateToCard(cardSchedule, cardConfirmation, "next");
        triggerCelebration();
    });

    // --- GRAND CELEBRATION (CONFETTI) ---
    function triggerCelebration() {
        const duration = 4 * 1000;
        const end = Date.now() + duration;

        (function frame() {
            // Left launcher
            confetti({
                particleCount: 4,
                angle: 60,
                spread: 60,
                origin: { x: 0, y: 0.8 },
                colors: ['#0284c7', '#38bdf8', '#bae6fd', '#0284c7', '#ffffff']
            });
            // Right launcher
            confetti({
                particleCount: 4,
                angle: 120,
                spread: 60,
                origin: { x: 1, y: 0.8 },
                colors: ['#0284c7', '#38bdf8', '#bae6fd', '#0284c7', '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }

    // --- TOAST FEEDBACK ---
    function showToast(message) {
        toast.innerHTML = message;
        toast.classList.add("show");
        setTimeout(() => {
            toast.classList.remove("show");
        }, 3000);
    }

    // --- SHARING UTILITIES ---
    function buildRSVPMessage() {
        const dateOptions = { weekday: 'long', month: 'short', day: 'numeric' };
        const formattedDate = new Date(selectedDate).toLocaleDateString("en-US", dateOptions);
        
        let foodIconText = "";
        selectedFoods.forEach(food => {
            if (food === "Pizza") foodIconText += "🍕 ";
            if (food === "Burgers") foodIconText += "🍔 ";
            if (food === "Pilau x mango salsa") foodIconText += "🍚 ";
            if (food === "Smocha") foodIconText += "🌮🌭 ";
            if (food === "Chapo beans x ovacado") foodIconText += "🥑 ";
            if (food === "Dessert") foodIconText += "🍰 ";
        });

        return `Yes! I would love to go on a date with you! 💙\n\nCravings: ${selectedFoods.join(", ")} ${foodIconText}\nDate: ${formattedDate}\nTime: ${selectedTime}\n\nGlad I didn't say no! 😉🚗`;
    }

    btnWhatsapp.addEventListener("click", () => {
        const msg = buildRSVPMessage();
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
        window.open(whatsappUrl, "_blank");
    });

    btnClipboard.addEventListener("click", () => {
        const msg = buildRSVPMessage();
        navigator.clipboard.writeText(msg).then(() => {
            showToast("📋 RSVP details copied to clipboard!");
        }).catch(err => {
            console.error("Clipboard copy failed: ", err);
            showToast("❌ Failed to copy automatically. Please try again.");
        });
    });

    // --- RESET / PLAY AGAIN ---
    btnRestart.addEventListener("click", (e) => {
        e.preventDefault();

        // Reset variables
        selectedFoods = [];
        selectedDate = "";
        selectedTime = "";

        // Reset inputs
        datePicker.value = "";
        timePicker.selectedIndex = 0;

        // Reset food items classes
        foodItems.forEach(item => item.classList.remove("selected"));
        btnFoodNext.disabled = true;

        // Reset No button styles
        btnNo.style.position = "";
        btnNo.style.left = "";
        btnNo.style.top = "";
        btnNo.style.transform = "";
        btnNo.style.margin = "";

        // Reset card stack visibility
        cardConfirmation.classList.remove("active");
        cardInvite.classList.add("active");
        
        // Remove slide tags from all cards
        document.querySelectorAll(".card").forEach(card => {
            card.classList.remove("slide-left", "slide-right");
        });
    });
});
