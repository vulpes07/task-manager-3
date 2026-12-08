const API_URL = 'api/tasks.php';
// Grundtypen
let titel = "JavaScript lernen";
let taskId = 1;
let istErledigt = false;
// Array
let titelListe = ["Docker", "PHP", "MySQL"];
let idListe = [1, 2, 3];
// Union Types
let aktuellerFilter = "alle";
let bearbeiteId = null;
// any vs unknown
let beliebig = "Text";
beliebig = 123;
beliebig = true;
beliebig.toUpperCase();
let unbekannt = "Text";
// unbekannt.toUpperCase();     // Fehler! Erst prüfen:
if (typeof unbekannt === "string") {
    console.log(unbekannt.toUpperCase()); // jetzt ok
}
// Array mit mehreren Task-Objekten (Aufgabe 4.3)
const beispielTasks = [
    { id: 1, title: "Docker", description: "Container", status: "erledigt", created_at: "2026-12-01 10:00:00" },
    { id: 2, title: "PHP", description: null, status: "offen", created_at: "2026-12-01 10:05:00" }
];
console.log(beispielTasks.length);
export {};
