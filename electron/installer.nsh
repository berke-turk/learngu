; electron-builder'ın kurulum şablonuna ek (electron-builder.yml → nsis.include).
;
; Şablon paketi önce geçici klasöre açar, sonra on binlerce dosyayı ilerleme göstermeden kurulum klasörüne
; bir daha kopyalar: sürenin dörtte üçü buydu ve kurulum takılmış görünüyordu. Burada dosyalar kurulum
; klasörünün içine açılıp taşınır (aynı diskte yalnızca ad değişir). Yeni makro: electron/installer-extract.nsh
;
; Şablonun makrosu kurulum bölümünün içinde tanımlandığı için ancak ondan sonra değiştirilebilir; bölümde
; dosyalar açılmadan önce çağrılan tek kanca customCheckAppRunning. Denetimin kendisi şablondakiyle aynı.

!define LEARNGU_NSIS_DIR "${__FILEDIR__}"

; customCheckAppRunning tanımlıyken şablon bunları eklemez
!macro customHeader
  !include "getProcessInfo.nsh"
  Var pid
!macroend

!macro customCheckAppRunning
  !insertmacro IS_POWERSHELL_AVAILABLE
  !insertmacro _CHECK_APP_RUNNING
  !ifndef BUILD_UNINSTALLER
    !include "${LEARNGU_NSIS_DIR}\installer-extract.nsh"
  !endif
!macroend
