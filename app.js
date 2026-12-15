
const SUPABASE_URL = "https://cmijfxoivrlaczuudyis.supabase.co";

const SUPABASE_KEY = "sb_publishable_71T0wlHO1C6jz5WoBK0yLg_LeIYg6Wh";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Στοιχεία περιβάλλοντος
const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const errorMessage = document.getElementById("errorMessage");

const loginSection = document.getElementById("loginSection");
const resultSection = document.getElementById("resultSection");

const receiverName = document.getElementById("receiverName");
const logoutButton = document.getElementById("logoutButton");

// Στοιχεία διαχείρισης
const adminToggle = document.getElementById("adminToggle");
const adminPanel = document.getElementById("adminPanel");
const adminForm = document.getElementById("adminForm");
const adminPin = document.getElementById("adminPin");
const adminButton = document.getElementById("adminButton");
const adminMessage = document.getElementById("adminMessage");

// Εμφάνιση / απόκρυψη διαχείρισης
adminToggle.addEventListener("click", () => {
    adminPanel.classList.toggle("hidden");
    adminMessage.textContent = "";
});

// Σύνδεση και εμφάνιση προσωπικής κλήρωσης
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    errorMessage.textContent = "";

    const groupCode = document.getElementById("groupCode").value.trim();
    const participantName = document.getElementById("participantName").value;
    const pin = document.getElementById("pin").value;

    if (!groupCode || !participantName || !pin) {
        errorMessage.textContent = "Συμπλήρωσε όλα τα πεδία.";
        return;
    }

    loginButton.disabled = true;
    loginButton.textContent = "ΕΛΕΓΧΟΣ PIN...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "login_secret_santa",
            {
                p_group_code: groupCode,
                p_display_name: participantName,
                p_pin: pin
            }
        );

        if (error) {
            console.error("Supabase error:", error);
            throw new Error("Το όνομα ή το PIN δεν είναι σωστό.");
        }

        if (!data || !data.receiver) {
            throw new Error("Δεν βρέθηκε αποτέλεσμα κλήρωσης.");
        }

        receiverName.textContent = data.receiver;

        loginSection.classList.add("hidden");
        resultSection.classList.remove("hidden");

        document.getElementById("pin").value = "";

    } catch (error) {
        console.error(error);
        errorMessage.textContent =
            error.message || "Παρουσιάστηκε πρόβλημα. Δοκίμασε ξανά.";

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "ΑΠΟΚΑΛΥΨΕ ΤΗΝ ΚΛΗΡΩΣΗ";
    }
});

// Έξοδος από την εμφάνιση αποτελέσματος
logoutButton.addEventListener("click", () => {
    receiverName.textContent = "";

    resultSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    loginForm.reset();

    document.getElementById("groupCode").value = "SANTA2026";
    errorMessage.textContent = "";
});

// Νέα κλήρωση από διαχειριστή
adminForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    adminMessage.textContent = "";

    const groupCode = document.getElementById("groupCode").value.trim();
    const pin = adminPin.value;

    if (!pin) {
        adminMessage.textContent = "Πληκτρολόγησε το Admin PIN.";
        return;
    }

    const confirmed = window.confirm(
        "ΠΡΟΣΟΧΗ!\n\n" +
        "Θα διαγραφούν οι προηγούμενες αναθέσεις και θα δημιουργηθεί νέα κλήρωση για όλους τους συμμετέχοντες.\n\n" +
        "Τα ονόματα και τα προσωπικά PIN θα παραμείνουν ίδια.\n\n" +
        "Θέλεις σίγουρα να συνεχίσεις;"
    );

    if (!confirmed) {
        adminPin.value = "";
        return;
    }

    adminButton.disabled = true;
    adminButton.textContent = "ΔΗΜΙΟΥΡΓΙΑ ΝΕΑΣ ΚΛΗΡΩΣΗΣ...";

    try {
        const { data, error } = await supabaseClient.rpc(
            "admin_new_draw",
            {
                p_group_code: groupCode,
                p_admin_pin: pin
            }
        );

        if (error) {
            console.error("Admin draw error:", error);
            throw new Error("Το Admin PIN δεν είναι σωστό ή απέτυχε η κλήρωση.");
        }

        if (!data || data.success !== true) {
            throw new Error("Δεν επιβεβαιώθηκε η ολοκλήρωση της κλήρωσης.");
        }

        adminMessage.textContent = "Η νέα κλήρωση ολοκληρώθηκε επιτυχώς! 🎄";
        adminMessage.classList.add("success-message");

        // Καθαρισμός προηγούμενης εμφάνισης
        receiverName.textContent = "";
        resultSection.classList.add("hidden");
        loginSection.classList.remove("hidden");

        loginForm.reset();
        document.getElementById("groupCode").value = groupCode;

    } catch (error) {
        console.error(error);
        adminMessage.textContent =
            error.message || "Παρουσιάστηκε σφάλμα.";
        adminMessage.classList.remove("success-message");

    } finally {
        adminPin.value = "";
        adminButton.disabled = false;
        adminButton.textContent = "🎁 ΞΕΚΙΝΑ ΝΕΑ ΚΛΗΡΩΣΗ";
    }
});
// Εμφάνιση / απόκρυψη PIN
document.querySelectorAll(".toggle-password").forEach((button) => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "🙈";
        } else {
            input.type = "password";
            button.textContent = "👁";
        }
    });
});