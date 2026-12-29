; Estudio · ganchos del instalador de Windows (NSIS).
;
; El instalador de Tauri pregunta a Windows (Restart Manager) si algún programa
; tiene abierto estudio.exe. Si lo tiene Estudio mientras se cierra, o un programa
; con más permisos (por ejemplo, un antivirus o un servicio), se cancela con
; «Insufficient permissions to close Estudio».
;
; Antes de esa comprobación quitamos el estudio.exe viejo:
;   1. Se intenta borrar durante 10 segundos (mientras Estudio esté abierto, Windows no deja).
;   2. Si no se puede, se cierra Estudio y se intenta una vez más.
;   3. Si aún lo retiene otro programa, se le cambia el nombre para apartarlo.
; Los datos de Estudio están en otra carpeta y no se tocan.
!macro ESTUDIO_LIBERAR_EXE
  Push $R8
  Push $R9
  Delete "$INSTDIR\estudio-anterior.old"
  StrCpy $R9 0
  ${While} ${FileExists} "$INSTDIR\${MAINBINARYNAME}.exe"
    Delete "$INSTDIR\${MAINBINARYNAME}.exe"
    ${IfNot} ${FileExists} "$INSTDIR\${MAINBINARYNAME}.exe"
      ${ExitWhile}
    ${EndIf}
    IntOp $R9 $R9 + 1
    ${If} $R9 > 20
      nsExec::Exec 'taskkill /F /T /IM "${MAINBINARYNAME}.exe"'
      Pop $R8
      Sleep 1000
      Delete "$INSTDIR\${MAINBINARYNAME}.exe"
      ${If} ${FileExists} "$INSTDIR\${MAINBINARYNAME}.exe"
        Rename "$INSTDIR\${MAINBINARYNAME}.exe" "$INSTDIR\estudio-anterior.old"
      ${EndIf}
      ${ExitWhile}
    ${EndIf}
    Sleep 500
  ${EndWhile}
  ClearErrors
  Pop $R9
  Pop $R8
!macroend

!macro NSIS_HOOK_PREINSTALL
  !insertmacro ESTUDIO_LIBERAR_EXE
!macroend

!macro NSIS_HOOK_PREUNINSTALL
  !insertmacro ESTUDIO_LIBERAR_EXE
!macroend
