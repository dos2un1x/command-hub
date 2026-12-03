<?php
declare(strict_types=1);

/**
 * 站点搜索词聚合接口（隐私安全版）。
 *
 * 只记录归一化后的查询词、结果数、命中次数和日期；不存原始 IP、UA 或页面 URL。
 * 前端只在用户提交搜索时上报，DNT 访客不上报。
 *
 * 部署：与 visit.php 放在同一 api/ 目录，复用 config.php 的 allowed_origins、
 * rate_limit、secret 与数据库配置。首次请求自动建表；无 CREATE 权限时导入 schema.sql。
 */

define('SEARCH_APP', true);
// 复用 visit.php 的 config.php：该文件用 VISITS_APP 作为入口守卫。
define('VISITS_APP', true);

date_default_timezone_set('Asia/Shanghai');
ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, max-age=0');

const BOT_PATTERN = '/bot\b|crawler|spider|slurp|scraper|baiduspider|yisouspider|bytespider|petalbot|sogou|360spider|yandex|semrush|ahrefs|mj12bot|dotbot|facebookexternalhit|twitterbot|telegrambot|discordbot|whatsapp|headlesschrome|lighthouse|pagespeed|pingdom|statuscake|uptime|zabbix|nagios|curl\/|wget\/|python-requests|go-http-client|okhttp|java\/|libwww|axios\/|node-fetch|undici|^node$/i';

const DEFAULT_ALLOWED_ORIGINS = [
    'https://www.dos2unix.cn',
    'https://dos2unix.cn',
    'http://www.dos2unix.cn',
    'http://dos2unix.cn',
    'https://dos2un1x.github.io',
];

function respond(int $status, ?array $body = null): void
{
    http_response_code($status);
    if ($status === 405) header('Allow: POST');
    if ($body !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    exit;
}

function originAllowed(string $origin, array $allowed): bool
{
    return $origin !== '' && in_array($origin, $allowed, true);
}

function keyHash(string $value, string $secret): string
{
    return $secret !== '' ? hash_hmac('sha256', $value, $secret) : hash('sha256', $value);
}

function loadConfig(): array
{
    $envPath = getenv('VISITS_CONFIG');
    $path = ($envPath !== false && $envPath !== '') ? $envPath : __DIR__ . '/config.php';
    if (!is_file($path)) return [];
    $config = require $path;
    return is_array($config) ? $config : [];
}

/** @return array{0: PDO, 1: string} */
function connect(array $config): array
{
    $driver = (($config['driver'] ?? 'sqlite') === 'mysql') ? 'mysql' : 'sqlite';
    if ($driver === 'mysql') {
        $dsn = $config['dsn'] ?? '';
        $user = $config['user'] ?? '';
        $pass = $config['pass'] ?? '';
        if (!is_string($dsn) || $dsn === '' || !is_string($user) || $user === '') {
            throw new RuntimeException('MySQL config missing dsn/user');
        }
        $pdo = new PDO($dsn, $user, (string) $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 5,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return [$pdo, 'mysql'];
    }
    $dbPath = $config['sqlite_path'] ?? getenv('VISITS_DB');
    if (!is_string($dbPath) || $dbPath === '') $dbPath = __DIR__ . '/data/visits.sqlite';
    $dbDir = dirname($dbPath);
    if (!is_dir($dbDir) && !mkdir($dbDir, 0770, true) && !is_dir($dbDir)) {
        throw new RuntimeException('cannot create data dir ' . $dbDir);
    }
    $pdo = new PDO('sqlite:' . $dbPath, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL');
    $pdo->exec('PRAGMA synchronous = NORMAL');
    $pdo->exec('PRAGMA busy_timeout = 5000');
    return [$pdo, 'sqlite'];
}

function tryExec(PDO $pdo, string $sql): void
{
    try {
        $pdo->exec($sql);
    } catch (Throwable $e) {
        error_log('search schema: ' . $e->getMessage());
    }
}

function initSchema(PDO $pdo, string $driver): void
{
    if ($driver === 'mysql') {
        tryExec($pdo, 'CREATE TABLE IF NOT EXISTS search_daily (day DATE NOT NULL, query_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, query VARCHAR(100) NOT NULL, branch VARCHAR(32) NOT NULL DEFAULT \'\', results INT UNSIGNED NOT NULL DEFAULT 0, hits INT UNSIGNED NOT NULL DEFAULT 0, PRIMARY KEY (day, query_hash, branch)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
        tryExec($pdo, 'CREATE TABLE IF NOT EXISTS search_rate (ip_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL, minute INT UNSIGNED NOT NULL, hits INT UNSIGNED NOT NULL DEFAULT 0, PRIMARY KEY (ip_hash, minute)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
        return;
    }
    tryExec($pdo, 'CREATE TABLE IF NOT EXISTS search_daily (day TEXT NOT NULL, query_hash TEXT NOT NULL, query TEXT NOT NULL, branch TEXT NOT NULL DEFAULT \'\', results INTEGER NOT NULL DEFAULT 0, hits INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, query_hash, branch)) WITHOUT ROWID');
    tryExec($pdo, 'CREATE TABLE IF NOT EXISTS search_rate (ip_hash TEXT NOT NULL, minute INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (ip_hash, minute)) WITHOUT ROWID');
}

function rateLimited(PDO $pdo, string $driver, string $ipHash, int $limit): bool
{
    if ($limit <= 0) return false;
    $minute = intdiv(time(), 60);
    if ($driver === 'mysql') {
        $pdo->prepare('INSERT INTO search_rate (ip_hash, minute, hits) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1')
            ->execute([$ipHash, $minute]);
    } else {
        $pdo->prepare('INSERT INTO search_rate (ip_hash, minute, hits) VALUES (?, ?, 1) ON CONFLICT(ip_hash, minute) DO UPDATE SET hits = hits + 1')
            ->execute([$ipHash, $minute]);
    }
    $stmt = $pdo->prepare('SELECT hits FROM search_rate WHERE ip_hash = ? AND minute = ?');
    $stmt->execute([$ipHash, $minute]);
    $hits = (int) ($stmt->fetchColumn() ?: 0);
    if (random_int(1, 200) === 1) {
        try {
            $pdo->prepare('DELETE FROM search_rate WHERE minute < ?')->execute([$minute - 60]);
        } catch (Throwable $e) {
            error_log('search rate cleanup: ' . $e->getMessage());
        }
    }
    return $hits > $limit;
}

function normalizeQuery(string $value): string
{
    $value = preg_replace('/[\x00-\x1f\x7f]+/u', ' ', $value);
    if ($value === null) {
        $value = preg_replace('/[\x00-\x1f\x7f]+/', ' ', $value) ?? '';
    }
    $value = preg_replace('/\s+/u', ' ', $value);
    if ($value === null) $value = '';
    $value = trim($value);
    if (preg_match('/^.{0,100}/us', $value, $match) === 1) return $match[0];
    return substr($value, 0, 100);
}

function recordSearch(PDO $pdo, string $driver, string $day, string $query, string $branch, int $results, string $secret): void
{
    $hash = keyHash('search|' . $query, $secret);
    if ($driver === 'mysql') {
        $pdo->prepare('INSERT INTO search_daily (day, query_hash, query, branch, results, hits) VALUES (?, ?, ?, ?, ?, 1) ON DUPLICATE KEY UPDATE hits = hits + 1, results = VALUES(results)')
            ->execute([$day, $hash, $query, $branch, $results]);
        return;
    }
    $pdo->prepare('INSERT INTO search_daily (day, query_hash, query, branch, results, hits) VALUES (?, ?, ?, ?, ?, 1) ON CONFLICT(day, query_hash, branch) DO UPDATE SET hits = hits + 1, results = excluded.results')
        ->execute([$day, $hash, $query, $branch, $results]);
}

$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if (!preg_match('#/api/search(?:\.php)?$#', $path)) respond(404);

$method = $_SERVER['REQUEST_METHOD'] ?? '';
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

try {
    $config = loadConfig();
} catch (Throwable $e) {
    error_log('search config: ' . $e->getMessage());
    respond(503, ['error' => 'unavailable']);
}
$allowedOrigins = $config['allowed_origins'] ?? DEFAULT_ALLOWED_ORIGINS;
if (!is_array($allowedOrigins)) $allowedOrigins = DEFAULT_ALLOWED_ORIGINS;
$allowedOrigins = array_values(array_filter($allowedOrigins, 'is_string'));
$secret = is_string($config['secret'] ?? null) ? $config['secret'] : '';

if ($method === 'OPTIONS') {
    $requested = strtoupper($_SERVER['HTTP_ACCESS_CONTROL_REQUEST_METHOD'] ?? '');
    if ($requested === 'POST') {
        if (!originAllowed($origin, $allowedOrigins)) {
            header('Vary: Origin');
            respond(403);
        }
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Access-Control-Allow-Methods: POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type');
        header('Access-Control-Max-Age: 86400');
        header('Vary: Origin');
        respond(204);
    }
    respond(405);
}

if ($method !== 'POST') respond(405);
if (!originAllowed($origin, $allowedOrigins)) {
    header('Vary: Origin');
    respond(403);
}
header('Access-Control-Allow-Origin: ' . $origin);
header('Vary: Origin');

$ua = $_SERVER['HTTP_USER_AGENT'] ?? '';
if ($ua === '' || preg_match(BOT_PATTERN, $ua) === 1) respond(204);

$raw = file_get_contents('php://input');
if ($raw === false || strlen($raw) > 4096) respond(400, ['error' => 'bad request']);
$data = json_decode($raw, true);
if (!is_array($data)) respond(400, ['error' => 'bad request']);

$query = normalizeQuery((string) ($data['q'] ?? ''));
if ($query === '') respond(204);
$results = max(0, min(100000, (int) ($data['n'] ?? 0)));
$branch = strtolower((string) ($data['b'] ?? ''));
$branch = preg_replace('/[^a-z0-9-]/', '', $branch) ?? '';
$branch = substr($branch, 0, 32);
$day = date('Y-m-d');
$ip = $_SERVER['REMOTE_ADDR'] ?? '';

try {
    $rateLimit = max(0, (int) ($config['rate_limit'] ?? 120));
    [$pdo, $driver] = connect($config);
    initSchema($pdo, $driver);
    if ($ip !== '') {
        $ipHash = keyHash('search-rate|' . $ip, $secret);
        if (rateLimited($pdo, $driver, $ipHash, $rateLimit)) respond(204);
    }
    recordSearch($pdo, $driver, $day, $query, $branch, $results, $secret);
    respond(204);
} catch (Throwable $e) {
    error_log('search: ' . $e->getMessage());
    respond(503, ['error' => 'unavailable']);
}
