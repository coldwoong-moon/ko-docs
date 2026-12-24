<!-- 원문: https://docs.python.org/3.15/library/tkinter.colorchooser.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter.colorchooser` — 색상 선택 대화 상자

**소스 코드:** [Lib/tkinter/colorchooser.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/colorchooser.py)

---

`tkinter.colorchooser` 모듈은 네이티브 색상 선택기 대화 상자에 대한 인터페이스로 [`Chooser`](#tkinter.colorchooser.Chooser "tkinter.colorchooser.Chooser") 클래스를 제공합니다. `Chooser`는 모달 색상 선택 대화 상자 창을 구현합니다. `Chooser` 클래스는 [`Dialog`](dialog.md#tkinter.commondialog.Dialog "tkinter.commondialog.Dialog") 클래스를 상속합니다.

**class tkinter.colorchooser.Chooser(*master=None*, *options*)**
  모달 색상 선택 대화 상자를 구현하는 클래스. 대부분의 응용 프로그램은 이 클래스를 직접 인스턴스화하지 않고 [`askcolor()`](#tkinter.colorchooser.askcolor "tkinter.colorchooser.askcolor") 편의 함수를 사용합니다.

**tkinter.colorchooser.askcolor(*color=None*, *options*)**
  모달 색상 선택 대화 상자를 표시하고 선택한 색상을 반환합니다. *color*는 대화 상자가 열릴 때 선택되어 있는 색상입니다. 반환 값은 튜플 `((r, g, b), hexstr)`인데, 여기서 `r`, `g` 및 `b`는 0–255 범위의 정수로 된 빨강, 초록 및 파랑 구성 요소이고 *hexstr*은 `'#ff8000'`과 같은 동등한 Tk 색상 문자열입니다. 사용자가 대화 상자를 취소하면, `\ (None, None)`이 반환됩니다.

  버전 3.10에서 변경: 이제 반환된 색상의 RGB 값은 float가 아니라 0–255 범위의 정수입니다.

더 보기

**모듈 [`tkinter.commondialog`](dialog.md#module-tkinter.commondialog "tkinter.commondialog: Tkinter base class for dialogs")**
  Tkinter 표준 대화 상자 모듈
