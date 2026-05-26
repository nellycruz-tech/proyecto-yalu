# =====================================================
# CREAR ESTRUCTURA DE IDIOMAS UTF-8 SIN BOM (.NET)
# Ejecutar: .\crear-locales.ps1
# =====================================================

$ErrorActionPreference = "Stop"

$basePath = "C:\Users\Alexander\Desarrollo\YALU-Docker\Y-FrontReactV_1-0\src"
$localesPath = Join-Path $basePath "locales"

# UTF8 sin BOM
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# Diccionarios
$translations = @{
    "es" = @'
{
  "header": {
    "send_to": "Enviar a",
    "language": "Idioma",
    "currency": "Moneda",
    "save": "Guardar",
    "welcome": "¡Bienvenido!",
    "anonymous": "Invitado"
  }
}
'@

    "en" = @'
{
  "header": {
    "send_to": "Deliver to",
    "language": "Language",
    "currency": "Currency",
    "save": "Save",
    "welcome": "Welcome!",
    "anonymous": "Guest"
  }
}
'@

    "qu" = @'
{
  "header": {
    "send_to": "Apachiy",
    "language": "Simi",
    "currency": "Qullqi",
    "save": "Waqaychay",
    "welcome": "¡Allin hamusqa!",
    "anonymous": "Mana sutiyuq"
  }
}
'@

    "ay" = @'
{
  "header": {
    "send_to": "Apayaña",
    "language": "Aru",
    "currency": "Qullqi",
    "save": "Imaña",
    "welcome": "¡Waliki jutam!",
    "anonymous": "Jan sutini"
  }
}
'@
}

Write-Host "`nCreando estructura de idiomas..." -ForegroundColor Cyan

foreach ($lang in $translations.Keys) {

    $langFolder = Join-Path $localesPath $lang
    $jsonFile = Join-Path $langFolder "translation.json"

    if (!(Test-Path $langFolder)) {
        New-Item -ItemType Directory -Path $langFolder -Force | Out-Null
        Write-Host "Creado: $langFolder" -ForegroundColor Green
    }

    [System.IO.File]::WriteAllText(
        $jsonFile,
        $translations[$lang],
        $utf8NoBom
    )

    Write-Host "OK -> $jsonFile" -ForegroundColor Yellow
}

Write-Host "`nTodo listo sin BOM uwu" -ForegroundColor Magenta