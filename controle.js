const formulaire = document.getElementById("formulaire");
const saisie = document.getElementById("saisie");
const erreur = document.getElementById("erreur");
const liste = document.getElementById("liste");
const compteur = document.getElementById("compteur");
const boutonsFiltre = document.querySelectorAll(".filtres button");

// Lit les tâches sauvegardées (tableau vide s'il n'y en a pas)
function charger() {
  try {
    return JSON.parse(localStorage.getItem("taches")) || [];
  } catch {
    return [];
  }
}

let taches = charger();
let filtre = "toutes";

function sauvegarder() {
  localStorage.setItem("taches", JSON.stringify(taches));
}

function creerBouton(texte, action) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.addEventListener("click", action);
  return bouton;
}

// Remplace le texte d'une tâche par un champ de modification
function modifier(tache, element) {
  const champ = document.createElement("input");
  champ.type = "text";
  champ.maxLength = 100;
  champ.value = tache.texte;
  champ.setAttribute("aria-label", "Modifier la tâche");

  function valider() {
    const texte = champ.value.trim();
    if (texte !== "") {
      tache.texte = texte;
      sauvegarder();
      afficher();
    }
  }

  champ.addEventListener("keydown", (evenement) => {
    if (evenement.key === "Enter") valider();
    if (evenement.key === "Escape") afficher();
  });

  element.replaceChildren(champ, creerBouton("OK", valider), creerBouton("Annuler", afficher));
  champ.focus();
}

function creerElement(tache) {
  const element = document.createElement("li");
  element.className = "tache";
  element.classList.toggle("terminee", tache.terminee);

  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.checked = tache.terminee;
  caseACocher.setAttribute("aria-label", `Terminer : ${tache.texte}`);
  caseACocher.addEventListener("change", () => {
    tache.terminee = caseACocher.checked;
    sauvegarder();
    afficher();
  });

  const texte = document.createElement("span");
  texte.className = "texte";
  texte.textContent = tache.texte;

  const boutonModifier = creerBouton("Modifier", () => modifier(tache, element));
  const boutonSupprimer = creerBouton("Supprimer", () => {
    taches = taches.filter((t) => t.id !== tache.id);
    sauvegarder();
    afficher();
  });
  boutonSupprimer.className = "supprimer";

  element.append(caseACocher, texte, boutonModifier, boutonSupprimer);
  return element;
}

// Affiche les tâches selon le filtre et met à jour le compteur
function afficher() {
  const visibles = taches.filter((tache) => {
    if (filtre === "actives") return !tache.terminee;
    if (filtre === "terminees") return tache.terminee;
    return true;
  });

  liste.replaceChildren(...visibles.map(creerElement));

  const restantes = taches.filter((tache) => !tache.terminee).length;
  compteur.textContent = `Tâches restantes : ${restantes}`;
}

formulaire.addEventListener("submit", (evenement) => {
  evenement.preventDefault();
  const texte = saisie.value.trim();

  if (texte === "") {
    erreur.textContent = "Écrivez une tâche avant d'ajouter.";
    return;
  }

  erreur.textContent = "";
  taches.push({ id: Date.now(), texte: texte, terminee: false });
  saisie.value = "";
  sauvegarder();
  afficher();
});

boutonsFiltre.forEach((bouton) => {
  bouton.addEventListener("click", () => {
    filtre = bouton.dataset.filtre;
    boutonsFiltre.forEach((b) => b.classList.toggle("actif", b === bouton));
    afficher();
  });
});

afficher();