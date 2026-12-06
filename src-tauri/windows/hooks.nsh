; Estudio · ganchos del instalador de Windows (NSIS).
; Al actualizar desde la propia app, Estudio se cierra justo cuando arranca el
; instalador. Esta espera le da tiempo a cerrarse del todo antes de que el
; instalador compruebe si sigue abierto (si no, falla con «Insufficient permissions»).
!macro NSIS_HOOK_PREINSTALL
  Sleep 3000
!macroend
