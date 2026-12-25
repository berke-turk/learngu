; Şablondaki extractUsing7za'nın yerine geçer (app-builder-lib/templates/nsis/include/extractAppPackage.nsh).
; Neden: electron/installer.nsh

!macroundef extractUsing7za

!macro extractUsing7za FILE
  Push $R2
  Push $R3

  ; Yarıda kalmış bir kurulumdan artan varsa temizle
  SetOutPath "$INSTDIR"
  RMDir /r "$INSTDIR\.new"
  SetOutPath "$INSTDIR\.new"
  Nsis7z::Extract "${FILE}"
  SetOutPath "$INSTDIR"

  StrCpy $R1 0

  LearnguMove:
    IntOp $R1 $R1 + 1
    FindFirst $R3 $R2 "$INSTDIR\.new\*.*"

    LearnguMoveNext:
      StrCmp $R2 "" LearnguMoveEnd
      StrCmp $R2 "." LearnguMoveSkip
      StrCmp $R2 ".." LearnguMoveSkip
      Rename "$INSTDIR\.new\$R2" "$INSTDIR\$R2"
    LearnguMoveSkip:
      FindNext $R3 $R2
      Goto LearnguMoveNext

    LearnguMoveEnd:
    FindClose $R3

    ; Klasör boşaldıysa silinir; silinemiyorsa taşınmayan bir şey kalmıştır
    ClearErrors
    RMDir "$INSTDIR\.new"
    IfErrors 0 LearnguDone

    ; Virüs tarayıcı yeni dosyayı kısa süre açık tutabilir
    ${if} $R1 < 5
      Sleep 1000
      Goto LearnguMove
    ${endIf}

  ; Yerinde aynı adla dosya var ya da taşınamıyor: şablondaki gibi üzerine kopyala
  StrCpy $R1 0

  LearnguCopy:
    IntOp $R1 $R1 + 1
    ClearErrors
    CopyFiles /SILENT "$INSTDIR\.new\*" "$INSTDIR"
    IfErrors 0 LearnguCopied

    DetailPrint `Can't modify "${PRODUCT_NAME}"'s files.`
    ${if} $R1 < 5
      Sleep 1000
      Goto LearnguCopy
    ${endIf}
    MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "$(appCannotBeClosed)" /SD IDRETRY IDCANCEL LearnguAbort

    ; Son çare: doğrudan üzerine aç
    RMDir /r "$INSTDIR\.new"
    Nsis7z::Extract "${FILE}"
    Goto LearnguDone

  LearnguAbort:
    RMDir /r "$INSTDIR\.new"
    Quit

  LearnguCopied:
    RMDir /r "$INSTDIR\.new"

  LearnguDone:
  ClearErrors
  Pop $R3
  Pop $R2
!macroend
