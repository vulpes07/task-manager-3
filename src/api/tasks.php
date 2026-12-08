<?php
require_once __DIR__ . '/../db.php';

header('Content-Type: application/json; charset=utf-8');


function antwort($daten, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($daten, JSON_UNESCAPED_UNICODE);
    exit;
}

$methode = $_SERVER['REQUEST_METHOD'];


$eingabe = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($methode) {


    case 'GET':
        $stmt = $pdo->query("SELECT * FROM tasks ORDER BY created_at");
        antwort($stmt->fetchAll());
        break;


    case 'POST':
        $title       = trim($eingabe['title'] ?? '');
        $description = trim($eingabe['description'] ?? '');

        if ($title === '') {
            antwort(['fehler' => 'Titel fehlt'], 400);
        }

        $stmt = $pdo->prepare("INSERT INTO tasks (title, description) VALUES (?, ?)");
        $stmt->execute([$title, $description]);

        $stmt = $pdo->prepare("SELECT * FROM tasks WHERE id = ?");
        $stmt->execute([$pdo->lastInsertId()]);
        antwort($stmt->fetch(), 201);
        break;

 
    case 'PUT':
        $id = (int) ($_GET['id'] ?? 0);

        $stmt = $pdo->prepare("SELECT * FROM tasks WHERE id = ?");
        $stmt->execute([$id]);
        $task = $stmt->fetch();

        if (!$task) {
            antwort(['fehler' => 'Aufgabe nicht gefunden'], 404);
        }

        $title       = trim($eingabe['title'] ?? $task['title']);
        $description = trim($eingabe['description'] ?? $task['description'] ?? '');
        $status      = $eingabe['status'] ?? $task['status'];

        if ($title === '' || !in_array($status, ['offen', 'erledigt'], true)) {
            antwort(['fehler' => 'Ungültige Daten'], 400);
        }
        if ($title === '') {
        antwort(['fehler' => 'Titel fehlt'], 400);
        }
        if (mb_strlen($title) > 255) {
        antwort(['fehler' => 'Titel ist zu lang (max. 255 Zeichen)'], 400);
        }
        $stmt = $pdo->prepare(
            "UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ?"
        );
        $stmt->execute([$title, $description, $status, $id]);

        antwort(['id' => $id, 'title' => $title,
                 'description' => $description, 'status' => $status]);
        break;


    case 'DELETE':
        $id = (int) ($_GET['id'] ?? 0);

        $stmt = $pdo->prepare("DELETE FROM tasks WHERE id = ?");
        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            antwort(['fehler' => 'Aufgabe nicht gefunden'], 404);
        }
        antwort(['ok' => true]);
        break;

   
    default:
        antwort(['fehler' => 'Methode nicht erlaubt'], 405);
}