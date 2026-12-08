
import type { Task } from './types.ts';


type Filter = "alle" | "offen" | "erledigt";


const API_URL: string = 'api/tasks.php';
const tbody = document.getElementById('aufgaben-liste') as HTMLTableSectionElement;
const meldung = document.getElementById('meldung') as HTMLParagraphElement;
const sucheInput = document.getElementById('suche') as HTMLInputElement;
const formular = document.getElementById('aufgabe-formular') as HTMLFormElement;
const speichernButton = formular.querySelector('button[type="submit"]') as HTMLButtonElement;
const abbrechenButton = document.getElementById('abbrechen') as HTMLButtonElement;
const filterButtons = document.querySelectorAll<HTMLButtonElement>('.filter-btn');

let aktuellerFilter: Filter = 'alle';
let suchbegriff: string = '';
let bearbeiteId: string | null = null;


async function apiAnfrage<T>(url: string, methode: string, daten?: object): Promise<T> {
    const optionen: RequestInit = { method: methode };

    if (daten) {
        optionen.headers = { 'Content-Type': 'application/json' };
        optionen.body = JSON.stringify(daten);
    }

    const response: Response = await fetch(url, optionen);
    const antwort = await response.json();

    if (!response.ok) {
        throw new Error(antwort.fehler ?? 'HTTP-Fehler ' + response.status);
    }
  
    return antwort as T;
}


function fehlerText(fehler: unknown): string {
    return fehler instanceof Error ? fehler.message : 'Unbekannter Fehler';
}



async function aufgabenLaden(): Promise<void> {
    try {
        const aufgaben: Task[] = await apiAnfrage<Task[]>(API_URL, 'GET');
        meldung.textContent = '';
        aufgabenAnzeigen(aufgaben);
    } catch (fehler) {
        console.error(fehler);
        meldung.textContent = 'Aufgaben konnten nicht geladen werden.';
    }
}



function zelleErstellen(text: string | number | null, klasse?: string): HTMLTableCellElement {
    const td = document.createElement('td');
    td.textContent = String(text ?? '');
    if (klasse) {
        td.className = klasse;
    }
    return td;
}

function buttonErstellen(text: string, klasse: string): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn ' + klasse;
    button.textContent = text;
    return button;
}

function zeileErstellen(task: Task): HTMLTableRowElement {
    const tr = document.createElement('tr');
    tr.className = 'aufgabe';
    tr.dataset.status = task.status;
    tr.dataset.id = String(task.id);  

    tr.append(zelleErstellen(task.id));
    tr.append(zelleErstellen(task.title, 'titel'));

    const tdBeschreibung = document.createElement('td');
    const span = document.createElement('span');
    span.className = 'beschreibung';
    span.textContent = task.description ?? '';
    tdBeschreibung.append(span);
    tr.append(tdBeschreibung);

    tr.append(zelleErstellen(task.status, 'status-' + task.status));
    tr.append(zelleErstellen(task.created_at));

    const tdAktionen = document.createElement('td');
    tdAktionen.className = 'aktionen';
    tdAktionen.append(
        buttonErstellen(task.status === 'offen' ? 'Erledigt' : 'Wieder öffnen', 'btn-status'),
        buttonErstellen('Beschreibung', 'btn-beschreibung'),
        buttonErstellen('Markieren', 'btn-markieren'),
        buttonErstellen('Bearbeiten', 'btn-bearbeiten'),
        buttonErstellen('Löschen', 'btn-loeschen')
    );
    tr.append(tdAktionen);

    return tr;
}

function aufgabenAnzeigen(aufgaben: Task[]): void {
    tbody.replaceChildren(...aufgaben.map(zeileErstellen));
    filterAnwenden();
    statistikAktualisieren();
}


function bearbeitenStarten(zeile: HTMLTableRowElement): void {
    const titelFeld = formular.elements.namedItem('title') as HTMLInputElement;
    const beschreibungFeld = formular.elements.namedItem('description') as HTMLTextAreaElement;

    bearbeiteId = zeile.dataset.id ?? null;
    titelFeld.value = zeile.querySelector('.titel')?.textContent ?? '';
    beschreibungFeld.value = zeile.querySelector('.beschreibung')?.textContent ?? '';
    speichernButton.textContent = 'Änderungen speichern';
    abbrechenButton.hidden = false;
    formular.scrollIntoView({ behavior: 'smooth' });
    titelFeld.focus();
}

function bearbeitenBeenden(): void {
    bearbeiteId = null;
    formular.reset();
    speichernButton.textContent = 'Aufgabe hinzufügen';
    abbrechenButton.hidden = true;
}

abbrechenButton.addEventListener('click', bearbeitenBeenden);



formular.addEventListener('submit', async function (event: SubmitEvent): Promise<void> {
    event.preventDefault();

    const formData = new FormData(formular);
    const daten = {
        title: formData.get('title'),
        description: formData.get('description')
    };

    try {
        if (bearbeiteId === null) {
            await apiAnfrage<Task>(API_URL, 'POST', daten);
        } else {
            await apiAnfrage<Task>(API_URL + '?id=' + bearbeiteId, 'PUT', daten);
        }

        meldung.textContent = '';
        bearbeitenBeenden();
        await aufgabenLaden();
    } catch (fehler) {
        console.error(fehler);
        meldung.textContent = fehlerText(fehler);
    }
});



tbody.addEventListener('click', async function (event: MouseEvent): Promise<void> {
    const button = (event.target as HTMLElement).closest('button');
    if (!button) {
        return;
    }
    const zeile = button.closest('tr') as HTMLTableRowElement;
    const id = zeile.dataset.id;

    try {
        if (button.classList.contains('btn-beschreibung')) {
            zeile.querySelector('.beschreibung')?.classList.toggle('versteckt');

        } else if (button.classList.contains('btn-markieren')) {
            zeile.classList.toggle('markiert');

        } else if (button.classList.contains('btn-status')) {
            const neuerStatus: Task["status"] = zeile.dataset.status === 'offen' ? 'erledigt' : 'offen';
            await apiAnfrage<Task>(API_URL + '?id=' + id, 'PUT', { status: neuerStatus });
            await aufgabenLaden();

        } else if (button.classList.contains('btn-bearbeiten')) {
            bearbeitenStarten(zeile);

        } else if (button.classList.contains('btn-loeschen')) {
            if (!confirm('Aufgabe wirklich löschen?')) {
                return;
            }
            await apiAnfrage<{ ok: boolean }>(API_URL + '?id=' + id, 'DELETE');
            if (bearbeiteId === id) {
                bearbeitenBeenden();
            }
            await aufgabenLaden();
        }
    } catch (fehler) {
        console.error(fehler);
        meldung.textContent = fehlerText(fehler);
    }
});



function filterAnwenden(): void {
    const zeilen = document.querySelectorAll<HTMLTableRowElement>('#aufgaben-liste tr');

    zeilen.forEach(function (zeile: HTMLTableRowElement): void {
        const status = zeile.dataset.status;
        const titel = (zeile.querySelector('.titel')?.textContent ?? '').toLowerCase();
        const passtStatus = (aktuellerFilter === 'alle') || (aktuellerFilter === status);
        const passtSuche = titel.includes(suchbegriff.toLowerCase());
        zeile.style.display = (passtStatus && passtSuche) ? '' : 'none';
    });
}

sucheInput.addEventListener('input', function (): void {
    suchbegriff = sucheInput.value;
    filterAnwenden();
});

filterButtons.forEach(function (button: HTMLButtonElement): void {
    button.addEventListener('click', function (): void {
        aktuellerFilter = button.dataset.filter as Filter;
        filterAnwenden();
    });
});


// ---------- Statistik ----------
function statistikAktualisieren(): void {
    const alleZeilen = Array.from(document.querySelectorAll<HTMLTableRowElement>('#aufgaben-liste tr'));

    const offene = alleZeilen.filter((zeile) => zeile.dataset.status === 'offen');
    const erledigte = alleZeilen.filter((zeile) => zeile.dataset.status === 'erledigt');

    (document.getElementById('stat-alle') as HTMLElement).textContent = String(alleZeilen.length);
    (document.getElementById('stat-offen') as HTMLElement).textContent = String(offene.length);
    (document.getElementById('stat-erledigt') as HTMLElement).textContent = String(erledigte.length);
}


aufgabenLaden();


export {};