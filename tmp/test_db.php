<?php
try {
    $dsn = "mysql:host=localhost;port=3305;dbname=eventify";
    $user = "root";
    $pass = "";
    $dbh = new PDO($dsn, $user, $pass);
    echo "Connected successfully";
} catch (PDOException $e) {
    echo "Connection failed: " . $e->getMessage();
}
