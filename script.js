
// ==========================================
// 1. RÉCUPÉRER LES ÉLÉMENTS HTML
// ==========================================

const form = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const totalStudents = document.getElementById("totalStudents");
const fieldStats = document.getElementById("fieldStats");
const message = document.getElementById("message");
const search = document.getElementById("search");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");

// ==========================================
// 2. INITIALISER LES DONNÉES
// ==========================================

let students = JSON.parse(localStorage.getItem("students")) || [];
let editingNumero = null;

// ==========================================
// 3. SÉCURISER L'AFFICHAGE HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// 4. SAUVEGARDER LES ÉTUDIANTS
// ==========================================

function saveStudents() {
    localStorage.setItem("students", JSON.stringify(students));
}

// ==========================================
// 5. AFFICHER LES ÉTUDIANTS
// ==========================================

function displayStudents() {

    studentList.innerHTML = "";

    const query = search.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        Object.values(student).some(value =>
            value.toLowerCase().includes(query)
        )
    );

    filteredStudents.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.numero)}</td>
            <td>${escapeHTML(student.nom)}</td>
            <td>${escapeHTML(student.prenom)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${escapeHTML(student.filiere)}</td>
            <td>${escapeHTML(student.niveau)}</td>
            <td>
                <button class="edit-btn"
                    data-action="edit"
                    data-numero="${escapeHTML(student.numero)}">
                    Modifier
                </button>

                <button class="delete-btn"
                    data-action="delete"
                    data-numero="${escapeHTML(student.numero)}">
                    Supprimer
                </button>
            </td>
        `;

        studentList.appendChild(row);
    });

    updateStatistics();
}

// ==========================================
// 6. AJOUTER OU MODIFIER UN ÉTUDIANT
// ==========================================

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const student = {
        numero: document.getElementById("numero").value.trim(),
        nom: document.getElementById("nom").value.trim(),
        prenom: document.getElementById("prenom").value.trim(),
        email: document.getElementById("email").value.trim(),
        filiere: document.getElementById("filiere").value,
        niveau: document.getElementById("niveau").value
    };

    // Vérifier les doublons
    const duplicate = students.some(s =>
        s.numero === student.numero &&
        s.numero !== editingNumero
    );

    if (duplicate) {
        message.textContent = "Ce numéro existe déjà !";
        return;
    }

    // Modification
    if (editingNumero !== null) {

        const index = students.findIndex(s =>
            s.numero === editingNumero
        );

        if (index === -1) return;

        students[index] = student;

        message.textContent = "Étudiant modifié avec succès !";

    } else {

        // Ajout
        students.push(student);

        message.textContent = "Étudiant ajouté avec succès !";
    }

    saveStudents();

    form.reset();

    editingNumero = null;

    submitBtn.textContent = "Ajouter l'étudiant";

    cancelEdit.hidden = true;

    displayStudents();
});

// ==========================================
// 7. MODIFIER OU SUPPRIMER UN ÉTUDIANT
// ==========================================

studentList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const numero = button.dataset.numero;
    const action = button.dataset.action;

    const student = students.find(s =>
        s.numero === numero
    );

    // Modifier
    if (action === "edit" && student) {

        document.getElementById("numero").value = student.numero;
        document.getElementById("nom").value = student.nom;
        document.getElementById("prenom").value = student.prenom;
        document.getElementById("email").value = student.email;
        document.getElementById("filiere").value = student.filiere;
        document.getElementById("niveau").value = student.niveau;

        editingNumero = numero;

        submitBtn.textContent = "Enregistrer les modifications";

        cancelEdit.hidden = false;

        message.textContent = "Modification en cours.";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Supprimer
    if (action === "delete" && student) {

        if (confirm("Voulez-vous supprimer cet étudiant ?")) {

            students = students.filter(s =>
                s.numero !== numero
            );

            saveStudents();

            displayStudents();

            message.textContent = "Étudiant supprimé.";

            if (editingNumero === numero) {
                resetForm();
            }
        }
    }
});

// ==========================================
// 8. RÉINITIALISER LE FORMULAIRE
// ==========================================

function resetForm() {

    form.reset();

    editingNumero = null;

    submitBtn.textContent = "Ajouter l'étudiant";

    cancelEdit.hidden = true;
}

cancelEdit.addEventListener("click", resetForm);

// ==========================================
// 9. RECHERCHER UN ÉTUDIANT
// ==========================================

search.addEventListener("input", displayStudents);

// ==========================================
// 10. CALCULER LES STATISTIQUES
// ==========================================

function updateStatistics() {

    totalStudents.textContent = students.length;

    const fields = {};

    students.forEach(student => {

        fields[student.filiere] =
            (fields[student.filiere] || 0) + 1;

    });

    fieldStats.innerHTML = "";

    Object.entries(fields).forEach(([field, count]) => {

        const li = document.createElement("li");

        li.textContent = `${field} : ${count} étudiant(s)`;

        fieldStats.appendChild(li);
    });
}

// ==========================================
// 11. AFFICHER LES DONNÉES AU DÉMARRAGE
// ==========================================

displayStudents();
