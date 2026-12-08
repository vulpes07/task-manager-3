const API_URL = 'api/tasks.php';

// Grundtypen
let titel: string = "JavaScript lernen";
let taskId: number = 1;
let istErledigt: boolean = false;

// Array
let titelListe: string[] = ["Docker", "PHP", "MySQL"];
let idListe: number[] = [1, 2, 3];

// Union Types
let aktuellerFilter: "alle" | "offen" | "erledigt" = "alle";
let bearbeiteId: string | null = null;

// any vs unknown
let beliebig: any = "Text";
beliebig = 123;            
beliebig = true;          
beliebig.toUpperCase();    

let unbekannt: unknown = "Text";
// unbekannt.toUpperCase();     // Fehler! Erst prüfen:
if (typeof unbekannt === "string") {
    console.log(unbekannt.toUpperCase());   // jetzt ok
}


export {};


