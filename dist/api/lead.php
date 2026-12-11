<?php
/**
 * CarGo — обробник заявок із сайту.
 * Приймає POST (JSON або form-data), надсилає лист на пошту школи
 * і (за бажанням) повідомлення в Telegram. Відповідає JSON {ok: bool}.
 *
 * Налаштування: заповніть константи нижче.
 */
const LEAD_EMAIL    = 'shofer.lviv@gmail.com';
const MAIL_FROM     = 'no-reply@car-go.school';
const TG_BOT_TOKEN  = '';   // напр. 123456:ABC... (необов'язково)
const TG_CHAT_ID    = '';   // напр. -1001234567890 (необов'язково)
const ALLOWED_HOSTS = ['car-go.school', 'www.car-go.school'];

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function out(int $code, array $body): void { http_response_code($code); echo json_encode($body, JSON_UNESCAPED_UNICODE); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['ok' => false, 'error' => 'method']);

// Захист від надсилання з чужих сайтів
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
  $host = parse_url($origin, PHP_URL_HOST);
  if (!in_array($host, ALLOWED_HOSTS, true)) out(403, ['ok' => false, 'error' => 'origin']);
}

$raw = file_get_contents('php://input', false, null, 0, 20000);
$in = json_decode($raw ?: '', true);
if (!is_array($in)) $in = $_POST;

function field(array $in, string $k, int $max = 300): string {
  $v = isset($in[$k]) && is_scalar($in[$k]) ? (string)$in[$k] : '';
  $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $v);
  return mb_substr(trim($v), 0, $max);
}

// Honeypot: боти заповнюють приховане поле — тихо «приймаємо»
if (field($in, 'website') !== '') out(200, ['ok' => true]);

$name  = field($in, 'name', 80);
$phone = field($in, 'phone', 40);
$digits = preg_replace('/\D/', '', $phone);
if (strpos($digits, '38') === 0) $digits = substr($digits, 2);
if (mb_strlen($name) < 2 || !preg_match('/^0\d{9}$/', $digits)) out(422, ['ok' => false, 'error' => 'validation']);

// Простий rate limit: 5 заявок / 10 хв з однієї IP
$ip = $_SERVER['REMOTE_ADDR'] ?? '0';
$rl = sys_get_temp_dir() . '/cargo_rl_' . md5($ip);
$hits = array_filter(json_decode(@file_get_contents($rl) ?: '[]', true) ?: [], fn($t) => $t > time() - 600);
if (count($hits) >= 5) out(429, ['ok' => false, 'error' => 'rate']);
$hits[] = time(); @file_put_contents($rl, json_encode(array_values($hits)));

$labels = [
  'course' => 'Курс', 'gear' => 'Коробка передач', 'quiz' => 'Відповіді калькулятора', 'note' => 'Деталі',
  'message' => 'Повідомлення', 'source' => 'Форма', 'page' => 'Сторінка', 'title' => 'Заголовок сторінки',
  'utm_source' => 'utm_source', 'utm_medium' => 'utm_medium', 'utm_campaign' => 'utm_campaign',
  'utm_content' => 'utm_content', 'utm_term' => 'utm_term', 'gclid' => 'gclid', 'fbclid' => 'fbclid', 'referrer' => 'Джерело переходу',
];
$lines = ["Ім'я: $name", "Телефон: +38$digits"];
foreach ($labels as $k => $label) {
  $v = field($in, $k, $k === 'message' || $k === 'quiz' ? 2000 : 300);
  if ($v !== '') $lines[] = "$label: $v";
}
$lines[] = 'Час: ' . date('d.m.Y H:i');
$text = implode("\n", $lines);

$sent = false;

// E-mail
$subject = '=?UTF-8?B?' . base64_encode('Нова заявка з сайту CarGo — ' . $name) . '?=';
$headers = implode("\r\n", [
  'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit',
  'From: CarGo <' . MAIL_FROM . '>',
]);
if (@mail(LEAD_EMAIL, $subject, $text, $headers)) $sent = true;

// Telegram (необов'язково)
if (TG_BOT_TOKEN !== '' && TG_CHAT_ID !== '' && function_exists('curl_init')) {
  $ch = curl_init('https://api.telegram.org/bot' . TG_BOT_TOKEN . '/sendMessage');
  curl_setopt_array($ch, [
    CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8,
    CURLOPT_POSTFIELDS => ['chat_id' => TG_CHAT_ID, 'text' => "🚗 Нова заявка\n\n" . $text, 'disable_web_page_preview' => 'true'],
  ]);
  $res = curl_exec($ch);
  if ($res !== false && curl_getinfo($ch, CURLINFO_HTTP_CODE) === 200) $sent = true;
  curl_close($ch);
}

out($sent ? 200 : 500, ['ok' => $sent]);
