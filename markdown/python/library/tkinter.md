<!-- 원문: https://docs.python.org/3.15/library/tkinter.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter` — Tcl/Tk 파이썬 인터페이스

**소스 코드:** [Lib/tkinter/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/__init__.py)

---

`tkinter` 패키지(“Tk 인터페이스”)는 Tcl/Tk GUI 툴킷에 대한 표준 파이썬 인터페이스입니다. Tk와 `tkinter`는 모두 macOS를 포함한 대부분의 유닉스 플랫폼과 윈도우 시스템에서 사용할 수 있습니다.

명령 줄에서 `python -m tkinter`를 실행하면 간단한 Tk 인터페이스를 보여주는 창이 열립니다. 이를 통해 `tkinter`가 시스템에 제대로 설치되었는지 알 수 있고, 설치된 Tcl/Tk의 버전도 표시되므로 그 버전에 해당하는 Tcl/Tk 설명서를 읽을 수 있습니다.

Tkinter는 스레드 지원을 포함하거나 포함하지 않고 빌드된 다양한 Tcl/Tk 버전을 지원합니다. 지원되는 최소 버전은 Tcl/Tk 8.5.12입니다; 공식 파이썬 바이너리 릴리스에는 Tcl/Tk 9.0이 포함되어 있습니다. 지원되는 버전에 대한 자세한 정보는 [`_tkinter`](#module-_tkinter "_tkinter: A binary module that contains the low-level interface to Tcl/Tk.") 모듈의 소스 코드를 참조하세요.

버전 3.11에서 변경: 8.5.12보다 오래된 Tcl/Tk 버전에 대한 지원이 제거되었습니다.

Tkinter는 얇은 래퍼가 아니며, 더 파이썬다운 경험을 제공하기 위해 상당한 양의 자체 논리를 추가합니다. 이 설명서는 이러한 추가 사항과 변경 사항에 집중하며, 바뀌지 않은 세부 사항은 공식 Tcl/Tk 설명서를 참조하도록 안내합니다.

참고

Tcl/Tk 8.5(2007년)는 테마를 지원하는 현대적인 사용자 인터페이스 컴포넌트 집합과 이를 사용하기 위한 새로운 API를 도입했습니다([`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set")를 참조하세요). 이전 API와 새 API를 모두 계속 사용할 수 있습니다. 온라인에서 찾을 수 있는 대부분의 설명서는 여전히 이전 API를 사용하며 매우 낡은 것일 수 있습니다.

이것은 [선택적 모듈](../glossary.md#term-optional-module)입니다. CPython 사본에 이 모듈이 없으면, 배포자(즉, 여러분에게 파이썬을 제공한 주체)의 설명서를 찾아보세요. 여러분이 배포자라면, [선택적 모듈의 요구 사항](../using/configure.md#optional-module-requirements)를 참조하세요.

더 보기

- **[TkDocs](https://tkdocs.com/)**
    Tkinter로 사용자 인터페이스를 만드는 방법에 대한 광범위한 자습서. 핵심 개념을 설명하고, 현대적인 API를 사용하는 권장 접근 방식을 보여줍니다.
- **[Tkinter 8.5 reference: a GUI for Python](https://www.tkdocs.com/shipman/)**
    사용 가능한 클래스, 메서드, 옵션을 자세히 설명하는 Tkinter 8.5 참조 설명서.

Tcl/Tk 자료:

- **[Tk commands](https://www.tcl-lang.org/man/tcl9.0/TkCmd/index.html)**
    Tkinter가 사용하는 하부 Tcl/Tk 명령 각각에 대한 포괄적인 레퍼런스.
- **[Tcl/Tk 홈 페이지](https://www.tcl.tk)**
    추가 설명서와 Tcl/Tk 코어 개발에 대한 링크.

서적:

- **[Modern Tkinter for Busy Python Developers](https://tkdocs.com/book.html)**
    Mark Roseman 지음. (ISBN 978-1999149567)
- **[Python GUI programming with Tkinter](https://www.packtpub.com/en-us/product/python-gui-programming-with-tkinter-9781788835886)**
    Alan D. Moore 지음. (ISBN 978-1788835886)
- **[Programming Python](https://learning-python.com/about-pp4e.html)**
    Mark Lutz 지음; 탁월하게 Tkinter를 다루고 있습니다. (ISBN 978-0596158101)
- **[Tcl and the Tk Toolkit (2nd edition)](https://www.amazon.com/exec/obidos/ASIN/032133633X)**
    Tcl/Tk를 발명한 John Ousterhout와 Ken Jones 지음; Tkinter는 다루지 않습니다. (ISBN 978-0321336330)

## 아키텍처

Tcl/Tk는 하나의 라이브러리가 아니라 몇 개의 서로 다른 모듈로 구성되며, 각 모듈은 별도의 기능과 자체 공식 설명서를 가지고 있습니다. 파이썬의 바이너리 릴리스는 여기에 추가 모듈도 함께 제공합니다.

**Tcl**
  Tcl은 파이썬과 마찬가지로 동적 인터프리터 프로그래밍 언어입니다. 범용 프로그래밍 언어로 단독으로 사용할 수도 있지만, 스크립트 엔진이나 Tk 툴킷에 대한 인터페이스로 C 응용 프로그램에 내장하는 경우가 가장 많습니다. Tcl 라이브러리에는 하나 이상의 Tcl 인터프리터 인스턴스를 만들고 관리하고, 그 인스턴스에서 Tcl 명령과 스크립트를 실행하고, Tcl이나 C로 구현된 사용자 정의 명령을 추가하는 C 인터페이스가 있습니다. 각 인터프리터에는 이벤트 큐가 있으며, 여기에 이벤트를 보내고 처리하는 기능이 있습니다. 파이썬과 달리 Tcl의 실행 모델은 협력형 멀티태스킹을 중심으로 설계되었으며, Tkinter가 이 차이를 메워줍니다(자세한 내용은 [스레드 모델](#threading-model)를 참조하세요).

**Tk**
  Tk는 GUI 위젯을 만들고 조작하는 사용자 정의 명령을 추가하는, C로 구현된 [Tcl 패키지](https://wiki.tcl-lang.org/37432)입니다. 각 [`Tk`](#tkinter.Tk "tkinter.Tk") 객체는 Tk가 로드된 자체 Tcl 인터프리터 인스턴스를 내장합니다. Tk의 위젯은 사용자 정의의 폭이 매우 넓지만, 대신 외관이 구식입니다. Tk는 Tcl의 이벤트 큐를 사용하여 GUI 이벤트를 생성하고 처리합니다.

**Ttk**
  테마 Tk(Ttk)는 더 새로운 Tk 위젯군으로, 여러 플랫폼에서 많은 고전 Tk 위젯보다 훨씬 나은 외관을 제공합니다. Ttk는 Tk 버전 8.5부터 Tk의 일부로 배포됩니다. 파이썬 바인딩은 별도의 모듈인 [`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set")에서 제공됩니다.

내부적으로 Tk와 Ttk는 하부 운영 체제의 기능을 사용합니다. 즉, 유닉스/X11에서는 Xlib, macOS에서는 Cocoa, 윈도우에서는 GDI를 사용합니다.

예를 들어 위젯을 만들기 위해 파이썬 응용 프로그램이 Tkinter의 클래스를 사용하면, `tkinter` 모듈은 먼저 Tcl/Tk 명령 문자열을 조립합니다. 이 Tcl 명령 문자열을 내부 [`_tkinter`](#module-_tkinter "_tkinter: A binary module that contains the low-level interface to Tcl/Tk.") 바이너리 모듈에 전달하고, 이 모듈은 Tcl 인터프리터를 호출하여 문자열을 평가합니다. 그러면 Tcl 인터프리터는 Tk 및/또는 Ttk 패키지를 호출하고, 이 패키지들은 다시 Xlib, Cocoa 또는 GDI를 호출합니다.

## Tkinter 모듈

Tkinter 지원은 여러 모듈에 나누어져 있습니다. 대부분의 응용 프로그램에는 주 `tkinter` 모듈과 함께, 현대적인 테마 위젯 집합과 API를 제공하는 [`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set") 모듈이 필요합니다:

```python
from tkinter import *
from tkinter import ttk
```

Tk 지원을 제공하는 모듈은 다음과 같습니다:

**`tkinter`**
  주 Tkinter 모듈.

**[`tkinter.colorchooser`](tkinter.colorchooser.md#module-tkinter.colorchooser "tkinter.colorchooser: Color choosing dialog")**
  사용자가 색상을 선택할 수 있게 하는 대화 상자.

**[`tkinter.commondialog`](dialog.md#module-tkinter.commondialog "tkinter.commondialog: Tkinter base class for dialogs")**
  여기에 나열된 다른 모듈에 정의된 대화 상자의 베이스 기본 클래스.

**[`tkinter.filedialog`](dialog.md#module-tkinter.filedialog "tkinter.filedialog: Dialog classes for file selection")**
  사용자가 열거나 저장할 파일을 지정할 수 있도록 하는 일반 대화 상자입니다.

**[`tkinter.font`](tkinter.font.md#module-tkinter.font "tkinter.font: Tkinter font-wrapping class")**
  글꼴과 관련된 작업에 도움이 되는 유틸리티.

**[`tkinter.messagebox`](tkinter.messagebox.md#module-tkinter.messagebox "tkinter.messagebox: Various types of alert dialogs")**
  표준 Tk 대화 상자에 액세스합니다.

**[`tkinter.scrolledtext`](tkinter.scrolledtext.md#module-tkinter.scrolledtext "tkinter.scrolledtext: Text widget with a vertical scroll bar.")**
  세로 스크롤 막대가 내장된 Text 위젯.

**[`tkinter.simpledialog`](dialog.md#module-tkinter.simpledialog "tkinter.simpledialog: Simple dialog windows")**
  기본 대화 상자와 편리 함수.

**[`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set")**
  Tk 8.5에서 도입된 테마 위젯 집합으로, 주 `tkinter` 모듈의 많은 고전 위젯에 대한 현대적인 대안을 제공합니다.

추가 모듈:

**[`_tkinter`](#module-_tkinter "_tkinter: A binary module that contains the low-level interface to Tcl/Tk.")**
  Tcl/Tk에 대한 저수준 인터페이스가 들어 있는 바이너리 모듈. 주 `tkinter` 모듈이 자동으로 임포트하며, 응용 프로그램 프로그래머가 직접 사용해서는 안 됩니다. 보통은 공유 라이브러리(또는 DLL)이지만, 경우에 따라 파이썬 인터프리터에 정적으로 링크될 수도 있습니다.

**[`idlelib`](idle.md#module-idlelib "idlelib: Implementation package for the IDLE shell/editor.")**
  파이썬의 통합 개발 및 학습 환경(IDLE). `tkinter`를 기반으로 합니다.

**`tkinter.constants`**
  Tkinter 호출에 다양한 매개변수를 전달할 때 문자열 대신 사용할 수 있는 기호 상수. 주 `tkinter` 모듈이 자동으로 임포트합니다.

**[`tkinter.dnd`](tkinter.dnd.md#module-tkinter.dnd "tkinter.dnd: Tkinter drag-and-drop interface")**
  (실험적) `tkinter`를 위한 드래그 앤드 드롭 지원. Tk DND로 대체되면 폐지될 것입니다.

**[`turtle`](turtle.md#module-turtle "turtle: An educational framework for simple graphics applications")**
  Tk 창에서의 터틀(turtle) 그래픽.

## Tkinter 구명조끼

이 절은 Tk나 Tkinter에 대한 완전한 자습서로 설계된 것이 아닙니다. 그런 용도로는 앞에서 언급한 외부 자료 중 하나를 참조하세요. 대신, 이 절은 Tkinter 응용 프로그램이 어떤 모습인지 아주 빠르게 안내하고, 기초적인 Tk 개념을 짚어주며, Tkinter 래퍼가 어떤 구조로 되어 있는지 설명합니다.

이 절의 나머지 부분은 Tkinter 응용 프로그램에 필요한 클래스, 메서드, 옵션을 식별하는 방법과, 공식 Tcl/Tk 레퍼런스 매뉴얼을 포함해 그에 대한 더 자세한 설명서를 어디에서 찾을 수 있는지를 아는 데 도움이 될 것입니다.

### Hello World 프로그램

Tkinter로 만든 “Hello World” 응용 프로그램을 살펴보는 것으로 시작하겠습니다. 이것이 작성할 수 있는 가장 작은 프로그램은 아니지만, 알아야 할 몇 가지 핵심 개념을 보여주기에는 충분합니다.

```python
from tkinter import *
from tkinter import ttk
root = Tk()
frm = ttk.Frame(root, padding=10)
frm.grid()
ttk.Label(frm, text="Hello World!").grid(column=0, row=0)
ttk.Button(frm, text="Quit", command=root.destroy).grid(column=1, row=0)
root.mainloop()
```

임포트 다음 줄은 [`Tk`](#tkinter.Tk "tkinter.Tk") 클래스의 인스턴스를 만드는데, 이는 Tk를 초기화하고 연관된 Tcl 인터프리터를 만듭니다. 또한 루트 창이라고 하는 최상위 창을 만드는데, 이 창은 응용 프로그램의 주 창 역할을 합니다.

다음 줄은 프레임 위젯을 만듭니다. 여기에는 이어서 만들 레이블과 버튼이 들어갑니다. 프레임은 루트 창 안에 배치됩니다.

다음 줄은 정적 텍스트 문자열을 담는 레이블 위젯을 만듭니다. [`grid()`](#tkinter.Grid.grid "tkinter.Grid.grid") 메서드는 레이블을 담고 있는 프레임 위젯 안에서 레이블의 상대적인 배치(위치)를 지정하는 데 사용되며, HTML의 표가 작동하는 방식과 비슷합니다.

그런 다음 버튼 위젯을 만들어 레이블의 오른쪽에 배치합니다. 누르면 루트 창의 [`destroy()`](#tkinter.Misc.destroy "tkinter.Misc.destroy") 메서드를 호출합니다.

마지막으로, [`mainloop()`](#tkinter.mainloop "tkinter.mainloop") 메서드는 모든 것을 화면에 표시하고, 프로그램이 종료될 때까지 사용자 입력에 응답합니다.

### 중요한 Tk 개념

이렇게 간단한 프로그램도 다음과 같은 주요 Tk 개념을 보여줍니다:

**위젯**
  Tkinter 사용자 인터페이스는 개별 *위젯*으로 구성됩니다. 각 위젯은 [`ttk.Frame`](tkinter.ttk.md#tkinter.ttk.Frame "tkinter.ttk.Frame"), [`ttk.Label`](tkinter.ttk.md#tkinter.ttk.Label "tkinter.ttk.Label"), [`ttk.Button`](tkinter.ttk.md#tkinter.ttk.Button "tkinter.ttk.Button")과 같은 클래스로부터 인스턴스를 만든 파이썬 객체로 표현됩니다.

**위젯 계층 구조**
  위젯은 *계층 구조*로 배열됩니다. 레이블과 버튼은 프레임 안에 들어 있고, 프레임은 다시 루트 창 안에 들어 있습니다. 각 *자식* 위젯을 만들 때, 그 *부모* 위젯을 위젯 생성자의 첫 번째 인자로 전달합니다.

**구성 옵션**
  위젯에는 레이블이나 버튼에 표시할 텍스트처럼 외관과 동작을 수정하는 *구성 옵션*이 있습니다. 위젯의 클래스마다 옵션 집합이 다릅니다.

**지오메트리 관리**
  위젯은 만들어질 때 사용자 인터페이스에 자동으로 추가되지 않습니다. `grid`와 같은 *지오메트리 관리자*가 사용자 인터페이스에서 위젯이 배치되는 위치를 제어합니다.

**이벤트 루프**
  Tkinter는 *이벤트 루프*를 능동적으로 실행 중일 때만 사용자 입력과 프로그램에서 일어난 변경에 반응하고, 화면을 새로 고치는 것조차 그때만 합니다. 프로그램이 이벤트 루프를 실행하고 있지 않으면 사용자 인터페이스가 갱신되지 않습니다.

### Tkinter가 Tcl/Tk를 감싸는 방법 이해하기

응용 프로그램이 Tkinter의 클래스와 메서드를 사용할 때, 내부적으로 Tkinter는 Tcl/Tk 명령을 나타내는 문자열을 조립하고, 응용 프로그램의 [`Tk`](#tkinter.Tk "tkinter.Tk") 인스턴스에 연결된 Tcl 인터프리터에서 그 명령을 실행합니다.

참조 설명서를 탐색하든, 올바른 메서드나 옵션을 찾든, 기존 코드를 고쳐 쓰든, Tkinter 응용 프로그램을 디버깅하든, 그 바탕이 되는 Tcl/Tk 명령이 어떤 모습인지 이해하는 것이 유용할 때가 있습니다.

예를 들어, 다음은 위 Tkinter 스크립트의 주요 부분에 해당하는 Tcl/Tk 코드입니다.

```python
ttk::frame .frm -padding 10
grid .frm
grid [ttk::label .frm.lbl -text "Hello World!"] -column 0 -row 0
grid [ttk::button .frm.btn -text "Quit" -command "destroy ."] -column 1 -row 0
```

Tcl의 문법은 많은 셸 언어와 비슷해서, 첫 번째 단어가 실행할 명령이고, 그 명령에 대한 인자가 공백으로 구분되어 뒤따릅니다. 너무 자세한 내용은 다루지 않고, 다음 사항에 주목하세요:

- 위젯을 만드는 데 사용되는 명령(`ttk::frame`과 같은)은 Tkinter의 위젯 클래스에 해당합니다.
- Tcl 위젯 옵션(`-text`와 같은)은 Tkinter의 키워드 인자에 해당합니다.
- 위젯은 Tcl에서 *경로명*(`.frm.btn`과 같은)으로 참조되지만, Tkinter는 이름이 아니라 객체 참조를 사용합니다.
- 위젯 계층 구조에서 위젯의 위치는 (계층적인) 경로명에 인코딩되며, 경로명은 `.`(점)을 경로 구분자로 사용합니다. 루트 창의 경로명은 그냥 `.`(점)입니다. Tkinter에서는 계층 구조가 경로명이 아니라 각 자식 위젯을 만들 때 부모 위젯을 지정함으로써 정의됩니다.
- Tcl에서 별도의 *명령*으로 구현된 연산(`grid`나 `destroy`와 같은)은 Tkinter 위젯 객체의 *메서드*로 표현됩니다. 곧 보게 되겠지만, 다른 경우에 Tcl은 위젯 객체에 대한 메서드 호출처럼 보이는 것을 사용하며, 이는 Tkinter에서 사용되는 것과 더 비슷합니다.

### …은 어떻게 합니까? 어떤 옵션이 …을 합니까?

Tkinter에서 무언가를 하는 방법을 잘 모르겠고, 사용 중인 자습서나 참조 설명서에서도 바로 찾을 수 없다면, 도움이 될 만한 몇 가지 전략이 있습니다.

먼저, 개별 위젯이 작동하는 방식의 세부 사항은 Tkinter와 Tcl/Tk 양쪽의 버전에 따라 다를 수 있음을 기억하세요. 설명서를 검색할 때는, 시스템에 설치된 파이썬과 Tcl/Tk 버전에 해당하는 것인지 확인하세요.

API 사용법을 검색할 때는, 사용 중인 클래스, 옵션 또는 메서드의 정확한 이름을 알면 도움이 됩니다. 대화형 파이썬 셸이나 [`print()`](../builtins/functions.md#print "print")를 이용한 인트로스펙션은 필요한 것을 식별하는 데 도움이 될 수 있습니다.

위젯에서 사용할 수 있는 구성 옵션을 알아보려면, 그 위젯의 [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure") 메서드를 호출하세요. 이 메서드는 기본값과 현재 값을 포함하여 각 객체에 대한 다양한 정보가 담긴 딕셔너리를 반환합니다. 각 옵션의 이름만 얻으려면 [`keys()`](#tkinter.Misc.keys "tkinter.Misc.keys")를 사용하세요.

```python
btn = ttk.Button(frm, ...)
print(btn.configure().keys())
```

대부분의 위젯은 많은 구성 옵션을 공통으로 가지고 있으므로, 어떤 옵션이 특정 위젯 클래스에만 있는 것인지 알아내면 유용할 수 있습니다. 옵션 목록을 프레임과 같은 더 단순한 위젯의 옵션 목록과 비교하는 것이 한 가지 방법입니다.

```python
print(set(btn.configure().keys()) - set(frm.configure().keys()))
```

마찬가지로, 표준 [`dir()`](../builtins/functions.md#dir "dir") 함수를 사용하여 위젯 객체에서 사용할 수 있는 메서드를 찾을 수 있습니다. 해 보면 200개가 넘는 공통 위젯 메서드가 있음을 알 수 있으므로, 이 경우에도 위젯 클래스에만 있는 메서드를 식별하는 것이 도움이 됩니다.

```python
print(dir(btn))
print(set(dir(btn)) - set(dir(frm)))
```

### Tcl/Tk 레퍼런스 매뉴얼 탐색하기

언급했듯이, 공식 [Tk 명령](https://www.tcl-lang.org/man/tcl9.0/TkCmd/index.html) 레퍼런스 매뉴얼(man 페이지)은 위젯에 대한 특정 연산이 하는 일을 가장 정확하게 설명하는 경우가 많습니다. 필요한 옵션이나 메서드의 이름을 알고 있더라도 찾아볼 곳이 여러 군데일 수 있습니다.

Tkinter의 모든 연산은 위젯 객체에 대한 메서드 호출로 구현되지만, 앞에서 보았듯이 많은 Tcl/Tk 연산은 위젯 경로명을 첫 번째 매개변수로 받고 선택적 매개변수가 뒤따르는 명령의 형태를 띱니다. 예를 들면 다음과 같습니다

```python
destroy .
grid .frm.btn -column 0 -row 0
```

그러나 다른 것들은 위젯 객체에 대해 호출되는 메서드에 더 가깝습니다(사실, Tcl/Tk에서 위젯을 만들면 위젯 경로명을 이름으로 하는 Tcl 명령이 만들어지며, 그 명령의 첫 번째 매개변수는 호출할 메서드의 이름입니다).

```python
.frm.btn invoke
.frm.lbl configure -text "Goodbye"
```

공식 Tcl/Tk 참조 설명서에서, 메서드 호출처럼 보이는 대부분의 연산은 특정 위젯의 매뉴얼 페이지에서 찾을 수 있습니다(예를 들어, [`invoke()`](tkinter.ttk.md#tkinter.ttk.Button.invoke "tkinter.ttk.Button.invoke") 메서드는 [ttk::button](https://www.tcl-lang.org/man/tcl9.0/TkCmd/ttk_button.html) 매뉴얼 페이지에 있습니다). 반면 위젯을 매개변수로 받는 함수에는 자체 매뉴얼 페이지가 있는 경우가 많습니다(예를 들어, [grid](https://www.tcl-lang.org/man/tcl9.0/TkCmd/grid.html)).

많은 공통 옵션과 메서드는 [options](https://www.tcl-lang.org/man/tcl9.0/TkCmd/options.html)나 [ttk::widget](https://www.tcl-lang.org/man/tcl9.0/TkCmd/ttk_widget.html) 매뉴얼 페이지에서 찾을 수 있고, 다른 것들은 특정 위젯 클래스의 매뉴얼 페이지에서 찾을 수 있습니다.

또한 많은 Tkinter 메서드가 복합 이름을 가지고 있음을 알 수 있습니다. 예를 들면 [`winfo_x()`](#tkinter.Misc.winfo_x "tkinter.Misc.winfo_x"), [`winfo_height()`](#tkinter.Misc.winfo_height "tkinter.Misc.winfo_height"), [`winfo_viewable()`](#tkinter.Misc.winfo_viewable "tkinter.Misc.winfo_viewable")이 있습니다. 이들 모두에 대한 설명은 [winfo](https://www.tcl-lang.org/man/tcl9.0/TkCmd/winfo.html) 매뉴얼 페이지에서 찾을 수 있습니다.

참고

다소 혼란스럽게도, 모든 Tkinter 위젯에는 실제로는 그 위젯에 작용하지 않고, 위젯과 무관하게 전역 스코프에서 작용하는 메서드도 있습니다. 클립보드나 시스템 벨에 접근하는 메서드가 그 예입니다. (이들은 모든 Tkinter 위젯이 상속하는 베이스 [`Widget`](#tkinter.Widget "tkinter.Widget") 클래스의 메서드로 구현되어 있을 뿐입니다).

## 스레드 모델

파이썬과 Tcl/Tk는 스레드 모델이 매우 다르며, `tkinter`는 그 차이를 메우려고 합니다. 스레드를 사용한다면 이 점을 알고 있어야 할 수 있습니다.

파이썬 인터프리터에는 많은 스레드가 연결될 수 있습니다. Tcl에서도 여러 스레드를 만들 수 있지만, 각 스레드에는 별도의 Tcl 인터프리터 인스턴스가 연결됩니다. 스레드는 둘 이상의 인터프리터 인스턴스를 만들 수도 있지만, 각 인터프리터 인스턴스는 그것을 만든 스레드에서만 사용할 수 있습니다.

`tkinter`가 만든 각 [`Tk`](#tkinter.Tk "tkinter.Tk") 객체는 Tcl 인터프리터를 포함합니다. 또한 어떤 스레드가 그 인터프리터를 만들었는지도 추적합니다. `tkinter`에 대한 호출은 모든 파이썬 스레드에서 할 수 있습니다. 내부적으로, `Tk` 객체를 만든 스레드가 아닌 스레드에서 호출이 오면, 인터프리터의 이벤트 큐에 이벤트가 게시되고, 실행되면 그 결과가 호출한 파이썬 스레드로 반환됩니다.

Tcl/Tk 응용 프로그램은 일반적으로 이벤트 구동형입니다. 즉, 초기화 후에 인터프리터는 이벤트 루프(곧, [`Tk.mainloop`](#tkinter.Misc.mainloop "tkinter.Misc.mainloop"))를 실행하고 이벤트에 응답합니다. 단일 스레드이기 때문에 이벤트 처리기는 빠르게 응답해야 하며, 그렇지 않으면 다른 이벤트의 처리를 막게 됩니다. 이를 피하려면, 오래 실행되는 계산은 이벤트 처리기에서 실행하지 말고, 타이머를 사용하여 더 작은 조각으로 나누거나 다른 스레드에서 실행해야 합니다. 이는 이벤트 처리기를 포함한 모든 응용 프로그램 코드와 완전히 분리된 스레드에서 GUI가 실행되는 많은 GUI 툴킷과 다릅니다.

Tcl 인터프리터가 이벤트 루프를 실행하며 이벤트를 처리하고 있지 않으면, Tcl 인터프리터를 실행하는 스레드가 아닌 다른 스레드에서 한 모든 `tkinter` 호출은 실패합니다.

몇 가지 특수한 경우가 있습니다:

- 스레드 지원 없이 빌드된 Tcl/Tk 라이브러리는 이제 드뭅니다: Tcl/Tk 9.0(함께 제공되는 버전)은 항상 스레드를 인식하므로, 이 경우는 일부 오래된 8.x 빌드에서만 발생합니다. 라이브러리가 스레드를 인식하지 않으면, `tkinter`는 Tcl 인터프리터를 만든 스레드와 다르더라도 호출이 시작된 파이썬 스레드에서 라이브러리를 호출합니다. 전역 록이 한 번에 하나의 호출만 일어나도록 보장합니다.
- `tkinter`는 (자체 인터프리터가 있는) [`Tk`](#tkinter.Tk "tkinter.Tk") 객체의 인스턴스를 둘 이상 만드는 것을 허용하지만, 같은 스레드에 속하는 모든 인터프리터는 공통 이벤트 큐를 공유하며, 이는 금세 골치 아파집니다. 실제로는 한 번에 둘 이상의 `Tk` 인스턴스를 만들지 마세요. 꼭 필요하다면, 별도의 스레드에서 만들고 스레드를 인식하는 Tcl/Tk 빌드를 실행하고 있는지 확인하는 것이 가장 좋습니다.
- 이벤트 처리기를 블록하는 것만이 Tcl 인터프리터가 이벤트 루프에 다시 진입하지 못하게 하는 유일한 방법은 아닙니다. 여러 개의 중첩된 이벤트 루프를 실행하거나 이벤트 루프를 완전히 버리는 것도 가능합니다. 이벤트나 스레드와 관련하여 까다로운 작업을 하고 있다면, 이러한 가능성을 염두에 두세요.
- 현재 Tcl 인터프리터를 만든 스레드에서 호출할 때만 작동하는 `tkinter` 함수가 몇 개 있습니다.

## 간편한 레퍼런스

### 옵션 설정하기

옵션은 위젯의 색상과 테두리 너비와 같은 것을 제어합니다. 옵션은 세 가지 방법으로 설정할 수 있습니다:

**객체 생성 시, 키워드 인자 사용하기**
  ```python
  fred = Button(self, fg="red", bg="blue")
  ```

**객체 생성 후, 딕셔너리 인덱스처럼 옵션 이름을 다루기**
  ```python
  fred["fg"] = "red"
  fred["bg"] = "blue"
  ```

**config() 메서드를 사용하여 객체 생성 이후 여러 어트리뷰트를 갱신하기.**
  ```python
  fred.config(fg="red", bg="blue")
  ```

참고

여기서 사용된 `fg`와 `bg` 옵션, 그리고 위젯의 외관을 제어하는 다른 옵션들은 고전 `tkinter` 위젯에 속합니다. 소개에서 권장한 테마 [`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set") 위젯은 이 옵션들을 받아들이지 않습니다; 대신 [`ttk.Style`](tkinter.ttk.md#tkinter.ttk.Style "tkinter.ttk.Style") 클래스를 통해 테마 위젯의 스타일을 지정하세요. 위에서 보인 옵션을 설정하는 세 가지 방법은 두 위젯 집합 모두에 적용됩니다.

주어진 옵션과 그 동작에 대한 완전한 설명은, 해당 위젯의 Tk 매뉴얼 페이지를 참조하십시오.

매뉴얼 페이지는 각 위젯에 대해 “표준 옵션(STANDARD OPTIONS)”과 “위젯 특정 옵션(WIDGET SPECIFIC OPTIONS)”을 나열합니다. 전자는 많은 위젯에 공통적인 옵션 목록이며, 후자는 그 위젯에만 적용되는 옵션입니다. 표준 옵션은 *[options(3)](https://manpages.debian.org/options(3))* 매뉴얼 페이지에 설명되어 있습니다.

이 문서에서는 표준과 위젯 특정 옵션을 구분하지 않습니다. 일부 옵션은 일부 위젯에 적용되지 않습니다. 특정 위젯이 특정 옵션에 응답하는지는 위젯의 클래스에 따라 다릅니다; 버튼에는 `command` 옵션이 있는데, 레이블은 그렇지 않습니다.

주어진 위젯이 지원하는 옵션은 그 위젯의 매뉴얼 페이지에 나열되어 있으며, 실행 시간에 인자 없이 [`config()`](#tkinter.Misc.config "tkinter.Misc.config") 메서드를 호출하거나 해당 위젯에서 [`keys()`](#tkinter.Misc.keys "tkinter.Misc.keys") 메서드를 호출하여 조회할 수도 있습니다. 이러한 호출의 반환 값은 키가 옵션의 이름인 문자열(예를 들어, `'relief'`)이고 값이 5-튜플인 딕셔너리입니다.

`bg`와 같은 일부 옵션은 이름이 긴 공통 옵션의 동의어입니다(`bg`는 “background”의 줄임말입니다).

| 인덱스 | 의미 | 예 |
| --- | --- | --- |
| 0 | 옵션 이름 | `'relief'` |
| 1 | 데이터베이스 조회를 위한 옵션 이름 | `'relief'` |
| 2 | 데이터베이스 조회를 위한 옵션 클래스 | `'Relief'` |
| 3 | 기본값 | `'raised'` |
| 4 | 현재 값 | `'groove'` |

예:

```python
>>> print(fred.config())
{'relief': ('relief', 'relief', 'Relief', 'raised', 'groove')}
```

물론, 인쇄된 딕셔너리에는 사용 가능한 모든 옵션과 해당 값이 포함됩니다. 이것은 예시일뿐입니다.

### 지오메트리 관리

위젯을 만든다고 해서 화면에 표시되지는 않습니다. 위젯은 *지오메트리 관리자*에게 맡겨진 후에야 나타납니다. 지오메트리 관리자는 컨테이너 안에서 위젯의 크기와 위치를 계산하고, 컨테이너의 크기가 조정되거나 내용이 바뀔 때 배치를 최신 상태로 유지합니다. 지오메트리 관리자를 호출하는 것을 잊는 것은 초기에 흔한 실수입니다: 위젯은 만들어지지만 아무것도 나타나지 않습니다.

Tk는 세 가지 지오메트리 관리자를 제공합니다. 모든 위젯이 각각을 상속하므로, 어떤 위젯이든 이 중 어느 것으로도 관리할 수 있습니다(그러나 grid와 pack의 비호환성에 대한 아래의 경고를 참조하세요). 선택은 원하는 배치의 종류에 따라 달라집니다.

**[`grid`](#tkinter.Grid.grid_configure "tkinter.Grid.grid_configure")**
  위젯을 행과 열의 2차원 표로 배열합니다. 가장 유연한 관리자이며 기본적으로 선택할 만한 것입니다: 그렇지 않으면 여러 개의 중첩된 프레임이 필요할 배치를 하나의 격자로 표현할 수 있는 경우가 많고, 행과 열이 여분의 공간을 흡수하는 방식을 지정할 수 있습니다.

  ```python
  ttk.Label(frm, text="Name:").grid(column=0, row=0, sticky="w")
  ttk.Entry(frm).grid(column=1, row=0)
  ttk.Button(frm, text="OK").grid(column=1, row=1, sticky="e")
  ```

**[`pack`](#tkinter.Pack.pack_configure "tkinter.Pack.pack_configure")**
  위젯을 컨테이너의 한쪽 면(`"top"`(기본값), `"bottom"`, `"left"` 또는 `"right"`)에 붙여 쌓으며, 남은 공간을 채우거나 그 공간으로 확장하게 할 수 있습니다. 위젯의 단일 행이나 열, 또는 도구 모음과 상태 표시줄로 둘러싸인 내용 영역과 같은 간단한 배열에 편리합니다.

  ```python
  toolbar.pack(side="top", fill="x")
  status.pack(side="bottom", fill="x")
  body.pack(side="left", expand=True, fill="both")
  ```

**[`place`](#tkinter.Place.place_configure "tkinter.Place.place_configure")**
  각 위젯을 명시적인 지점에 배치하며, 이 지점은 절대 화면 거리나 컨테이너 크기에 대한 비율로 지정합니다. 가장 많은 제어를 제공하지만 자동 동작은 가장 적으며, 가장 적게 사용됩니다; 겹치는 위젯이나 정밀한 사용자 정의 배치와 같은 특수한 경우에 적합합니다.

  ```python
  background.place(x=0, y=0, relwidth=1.0, relheight=1.0)
  badge.place(relx=1.0, rely=0.0, anchor="ne")
  ```

배치는 중첩으로 구성됩니다: 프레임을 포함한 위젯을 프레임이나 최상위 창 안에 grid나 pack으로 배치합니다. 최상위 창은 OS 창 관리자가 관리합니다. 고전 위젯과 테마 [`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set") 위젯은 서로 바꿔가며 관리할 수 있습니다.

경고

같은 컨테이너를 공유하는 두 위젯에 `pack()`과 `grid()`를 함께 적용하지 마세요. 두 관리자는 호환되지 않는 방식으로 크기를 협상하며, 서로에 맞서 컨테이너의 크기를 반복해서 조정하느라 응용 프로그램이 멈출 수 있습니다. 둘을 결합하려면, 각 관리자의 위젯을 별도의 프레임에 두세요.

각 관리자가 받아들이는 옵션의 전체 집합과 그 값 및 기본값은 [`Grid.grid_configure()`](#tkinter.Grid.grid_configure "tkinter.Grid.grid_configure"), [`Pack.pack_configure()`](#tkinter.Pack.pack_configure "tkinter.Pack.pack_configure"), [`Place.place_configure()`](#tkinter.Place.place_configure "tkinter.Place.place_configure")에 설명되어 있습니다; *[grid(3tk)](https://manpages.debian.org/grid(3tk))*, *[pack(3tk)](https://manpages.debian.org/pack(3tk))*, *[place(3tk)](https://manpages.debian.org/place(3tk))* 매뉴얼 페이지도 참조하세요.

### 위젯 변수 결합하기

일부 위젯은 현재 값을 프로그램 변수에 직접 묶어, 둘이 동기화된 상태를 유지하게 할 수 있습니다. `variable`, `textvariable`, `value`, `onvalue`, `offvalue`와 같은 옵션이 이 연결을 설정합니다: 사용자가 위젯을 변경하면 변수가 갱신되고, 변수가 설정되면 위젯이 그에 맞게 다시 그려집니다.

위젯은 일반 파이썬 변수가 아니라 [`Variable`](#tkinter.Variable "tkinter.Variable") 객체에만 연결할 수 있습니다. 이것은 `tkinter`의 제한이 아니라 두 언어의 차이에서 오는 결과입니다: 이 연결은 값이 바뀔 때마다 Tcl이 알림을 받는 것에 의존하는데, 파이썬은 일반 변수가 다시 대입될 때 반응할 방법을 제공하지 않습니다. `Variable`은 값을 Tcl 인터프리터 안에 보관하고 명시적인 [`get()`](#tkinter.Variable.get "tkinter.Variable.get")과 [`set()`](#tkinter.Variable.set "tkinter.Variable.set") 메서드를 통해 노출함으로써 이 문제를 비껴갑니다.

미리 만들어진 서브 클래스들이 흔한 형을 다룹니다: [`StringVar`](#tkinter.StringVar "tkinter.StringVar"), [`IntVar`](#tkinter.IntVar "tkinter.IntVar"), [`DoubleVar`](#tkinter.DoubleVar "tkinter.DoubleVar"), [`BooleanVar`](#tkinter.BooleanVar "tkinter.BooleanVar"). 이 중 하나를 위젯의 `textvariable`(또는 `variable`) 옵션으로 전달한 다음, [`get()`](#tkinter.Variable.get "tkinter.Variable.get")과 [`set()`](#tkinter.Variable.set "tkinter.Variable.set")으로 읽고 갱신하세요; 더 이상의 작업 없이도 위젯이 이를 추적합니다.

위젯이 변수를 사용하는 동안에는 변수에 대한 참조를 유지하세요. 예를 들면 어트리뷰트로 저장하면 됩니다. 가비지 수거되는 [`Variable`](#tkinter.Variable "tkinter.Variable")은 하부 Tcl 변수를 제거하여 위젯과의 연결을 끊습니다(`Variable`을 참조하세요).

예를 들면:

```python
import tkinter as tk
from tkinter import ttk

root = tk.Tk()

# Create the application variable and give it an initial value.
contents = tk.StringVar(value="this is a variable")

# Tell the entry widget to track the variable.
entry = ttk.Entry(root, textvariable=contents)
entry.pack()

# Print the current value whenever the user presses Return.
def print_contents(event):
    print("The current entry content is:", contents.get())

entry.bind("<Return>", print_contents)

# Setting the variable from the program updates the entry through the
# same link.
def clear():
    contents.set("")

ttk.Button(root, text="Clear", command=clear).pack()

root.mainloop()
```

### 창 관리자

*창 관리자*는 각 최상위 창 주위에 그려지는 제목 표시줄, 테두리, 컨트롤과 창의 제목, 위치, 크기, 아이콘 등을 담당하는 데스크톱의 일부입니다. Tk는 [`Wm`](#tkinter.Wm "tkinter.Wm") 믹스인을 통해 이들에 대한 접근을 제공하며, [`Tk`](#tkinter.Tk "tkinter.Tk") 루트 창과 모든 [`Toplevel`](#tkinter.Toplevel "tkinter.Toplevel")이 이 믹스인을 상속합니다. 따라서 창 관리자 메서드는 최상위 창에 대해 직접 호출합니다. 각 메서드에는 짧은 이름과 `wm_` 접두사가 붙은 동등한 이름이 있습니다. 예를 들면 [`title()`](#tkinter.Wm.title "tkinter.Wm.title")과 [`wm_title()`](#tkinter.Wm.wm_title "tkinter.Wm.wm_title")입니다.

이 메서드들은 창의 내용이 고전 위젯으로 만들어졌든 테마 [`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set") 위젯으로 만들어졌든 최상위 창에 작용합니다. 임의의 위젯을 포함하는 최상위 창을 얻으려면, 그 위젯의 [`winfo_toplevel()`](#tkinter.Misc.winfo_toplevel "tkinter.Misc.winfo_toplevel") 메서드를 호출하세요.

예를 들면:

```python
import tkinter as tk
from tkinter import ttk

root = tk.Tk()
root.title("My Application")
root.geometry("640x480")
root.minsize(320, 240)

ttk.Label(root, text="Hello").pack(padx=20, pady=20)

root.mainloop()
```

창 관리자 메서드의 전체 집합은 [`Wm`](#tkinter.Wm "tkinter.Wm")을 참조하세요.

### Tk 옵션 데이터형

레퍼런스에 설명된 많은 위젯 옵션은 여기에서 설명하는 소수의 공통 형의 값을 받아들입니다. 표준 옵션과 그 형은 *[options(3tk)](https://manpages.debian.org/options(3tk))* 매뉴얼 페이지에 설명되어 있습니다.

**anchor**
  유효한 값은 나침반의 방위입니다: `"n"`, `"ne"`, `"e"`, `"se"`, `"s"`, `"sw"`, `"w"`, `"nw"`, 그리고 `"center"`. [`LabelFrame`](#tkinter.LabelFrame "tkinter.LabelFrame")과 [`ttk.LabelFrame`](tkinter.ttk.md#tkinter.ttk.LabelFrame "tkinter.ttk.LabelFrame")의 *labelanchor* 옵션은 `"en"`, `"es"`, `"wn"`, `"ws"`도 받아들입니다. grid 지오메트리 관리자의 *sticky* 옵션은 `"nsew"`와 같은 나침반 방향의 조합이나 빈 문자열을 받아들입니다.

**bitmap**
  이름이 있는 내장 비트맵이 10개 있습니다: `'error'`, `'gray12'`, `'gray25'`, `'gray50'`, `'gray75'`, `'hourglass'`, `'info'`, `'questhead'`, `'question'`, `'warning'`. macOS에서는 다음 비트맵도 사용할 수 있습니다: `'application'`, `'accessory'`, `'folder'`, `'pfolder'`, `'trash'`, `'floppy'`, `'ramdisk'`, `'cdrom'`, `'preferences'`, `'querydoc'`, `'stop'`, `'note'`, `'caution'`. X 비트맵 파일을 지정하려면, `"@/usr/contrib/bitmap/gumby.bit"`처럼 앞에 `@`를 붙인 파일의 전체 경로를 제공하세요.

**boolean**
  정수 0이나 1, `True`나 `False`, 또는 문자열 `"0"`, `"1"`, `"yes"`, `"no"`, `"true"`, `"false"`, `"on"`, `"off"`를 전달할 수 있습니다. 문자열은 대소 문자를 무시하고 일치시키며, `"t"`와 같이 모호하지 않은 접두사로도 충분합니다. 0이 아닌 모든 정수는 참을 의미합니다.

**callback**
  임의의 콜러블 객체입니다. 대부분의 콜백은 인자를 받지 않습니다. 예를 들면:

  ```python
  def print_it():
      print("hi there")
  fred["command"] = print_it
  ```

  새 값을 인자로 호출되는 [`Scale`](#tkinter.Scale "tkinter.Scale")의 *command* 옵션처럼, 일부 옵션은 인자를 전달하여 콜러블을 호출합니다.

**color**
  색상은 `"red"`나 `"light blue"`와 같은 기호 이름으로, 또는 4비트: `"#RGB"`, 8비트: `"#RRGGBB"`, 12비트: `"#RRRGGGBBB"`, 16비트: `"#RRRRGGGGBBBB"` 범위의 RGB 값을 나타내는 문자열로 지정할 수 있습니다. 여기서 R,G,B는 유효한 임의의 16진 숫자를 나타냅니다. Tk는 모든 플랫폼에서 사용할 수 있는 이식성 있는 기호 이름 집합을 제공합니다; 대소 문자와 공백을 무시하고 일치시키므로, `"light blue"`, `"Light Blue"`, `"lightblue"`는 같은 색입니다. 현재 시스템 색상에 대한 플랫폼별 이름(예를 들어 윈도우의 `"systemButtonFace"`나 macOS의 `"systemWindowBody"`)을 포함한 전체 이름 목록은 *[colors(3tk)](https://manpages.debian.org/colors(3tk))* 매뉴얼 페이지에 있습니다. [`winfo_rgb()`](#tkinter.Misc.winfo_rgb "tkinter.Misc.winfo_rgb")는 색상의 빨강, 초록, 파랑 성분을 반환합니다.

**compound**
  위젯에 표시되는 이미지와 텍스트를 결합하는 방법을 결정합니다. 유효한 값은 `"none"`(이미지가 있으면 이미지를, 없으면 텍스트를 표시합니다), `"text"`, `"image"`, `"center"`(이미지의 중앙에 텍스트를 표시합니다), 그리고 `"top"`, `"bottom"`, `"left"`, `"right"`(이미지를 텍스트의 위, 아래, 왼쪽 또는 오른쪽에 표시합니다)입니다. 테마 위젯은 이 값들을 모두 받아들이고, 고전 위젯은 `"text"`와 `"image"`를 제외한 모든 값을 받아들입니다.

**cursor**
  포인터가 위젯 위에 있는 동안 표시할 마우스 커서의 이름. Tk는 모든 플랫폼에서 사용할 수 있는 이식성 있는 커서 이름 집합을 제공합니다(예를 들어 `"arrow"`, `"watch"`, `"cross"`, `"hand2"`); `cursorfont.h`의 표준 X 커서 이름도 `XC_` 접두사 없이 사용할 수 있습니다(따라서 `XC_hand2`는 `"hand2"`가 됩니다). 플랫폼별 이름을 포함한 전체 이름 목록은 *[cursors(3tk)](https://manpages.debian.org/cursors(3tk))* 매뉴얼 페이지에 있습니다. 여러분 자신의 비트맵과 마스크 파일을 지정할 수도 있습니다. 윈도우에서는 `"@C:/cursors/bart.ani"`처럼 앞에 `@`를 붙인 경로를 제공하여 커서 파일(`.cur`이나 `.ani`)을 직접 사용할 수 있습니다.

**distance**
  화면 거리는 픽셀이나 절대 거리로 지정할 수 있습니다. 픽셀은 숫자로 절대 거리는 문자열로 지정되며, 끝에 붙는 문자는 단위를 나타냅니다: `c`는 센티미터, `i`는 인치, `m`은 밀리미터, `p`는 프린터의 포인트입니다. 예를 들어, 3.5 인치는 `"3.5i"`로 표현됩니다.

**font**
  Tk는 `{courier 10 bold}`와 같은 글꼴 설명을 사용합니다; `tkinter`에서는 `(family, size, *styles)` 튜플(또는 동등한 문자열 `"Courier 10 bold"`)로 전달하는 것이 가장 자연스럽습니다. 양수인 글꼴 크기는 포인트 단위로 측정되고, 음수인 크기는 픽셀 단위로 측정됩니다. `"TkDefaultFont"`와 같은 이름 있는 글꼴의 이름, [`tkinter.font.Font`](tkinter.font.md#tkinter.font.Font "tkinter.font.Font") 인스턴스, 또는 X11에서는 XLFD 글꼴 이름도 사용할 수 있습니다.

**justify**
  유효한 값은 다음 문자열입니다: `"left"`, `"center"`, `"right"`.

**orient**
  유효한 값은 `"horizontal"`과 `"vertical"`입니다.

**padding**
  모든 면에 적용되는 유효한 거리(위를 참조하세요)이거나, 왼쪽, 위, 오른쪽, 아래의 패딩을 지정하는 최대 네 개의 거리로 이루어진 시퀀스입니다. 네 개보다 적게 지정하면, 아래쪽 패딩은 위쪽 값, 오른쪽은 왼쪽 값, 위쪽은 왼쪽 값을 기본값으로 사용합니다. 테마 위젯에서만 지원됩니다.

**region**
  [`Canvas`](#tkinter.Canvas "tkinter.Canvas")의 *scrollregion* 옵션에 사용됩니다. 공백으로 구분된 네 개의 요소로 이루어지고 각 요소가 유효한 거리(위를 참조하세요)인 문자열이거나, 그러한 네 개의 요소로 이루어진 시퀀스입니다. 예를 들어 `"2 3 4 5"`, `\ (2, 3, 4, 5)`, `"3i 2i 4.5i 2i"`, `"3c 2c 4c 10.43c"`는 모두 유효한 영역입니다.

**relief**
  위젯의 테두리 스타일을 결정합니다. 유효한 값은 다음과 같습니다: `"raised"`, `"sunken"`, `"flat"`, `"groove"`, `"ridge"`, `"solid"`.

**scrollcommand**
  이것은 거의 항상 어떤 스크롤 막대 위젯의 `set()` 메서드이지만, 단일 인자를 취하는 어떤 위젯 메서드도 가능합니다.

**state**
  유효한 값은 `"normal"`, `"disabled"`이며, 위젯에 따라 `"active"`, `"hidden"`([`Canvas`](#tkinter.Canvas "tkinter.Canvas") 항목의 경우) 또는 `"readonly"`([`Entry`](#tkinter.Entry "tkinter.Entry"), [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox"), 테마 위젯의 경우)도 가능합니다. 테마 위젯에는 이 외에도 더 일반적인 상태 집합이 있으며, [`ttk.Widget.state`](tkinter.ttk.md#tkinter.ttk.Widget.state "tkinter.ttk.Widget.state")로 조작합니다.

**wrap**
  [`Text`](#tkinter.Text "tkinter.Text") 위젯과 그 태그에서는 `"none"`, `"char"`, `"word"` 중 하나여야 합니다; 태그의 경우 빈 문자열은 위젯의 값을 사용함을 의미합니다.

### 바인딩과 이벤트

위젯 명령의 bind 메서드를 사용하면 특정 이벤트를 감시하고 해당 이벤트 유형이 발생할 때 콜백 함수가 트리거 되도록 할 수 있습니다. bind 메서드의 형식은 다음과 같습니다:

```python
def bind(self, sequence, func, add=''):
```

여기에서:

**sequence**
  는 대상 이벤트의 종류를 나타내는 문자열입니다. 물리적 이벤트는 `<modifier-modifier-type-detail>` 형식을 사용합니다(예를 들어 `"<Enter>"`나 `"<Control-Button-1>"`); 응용 프로그램이 정의한 가상 이벤트는 `"<<Paste>>"`처럼 이중 꺾쇠괄호를 사용합니다. (자세한 내용은 *[bind(3tk)](https://manpages.debian.org/bind(3tk))* 매뉴얼 페이지를 참조하세요.)

**func**
  는 하나의 인자를 취하는 파이썬 함수로, 이벤트가 발생할 때 호출됩니다. 이벤트 인스턴스가 인자로 전달됩니다. (이런 식으로 설치되는 함수를 흔히 *콜백(callbacks)*이라고 합니다.)

**add**
  는 선택적이고, `''`나 `'+'`입니다. 빈 문자열을 전달하면 이 바인딩이 이 이벤트와 연관된 다른 바인딩을 대체 함을 나타냅니다. `'+'`를 전달하면 이 함수가 이 이벤트 유형에 바인딩 된 함수 목록에 추가됩니다.

예를 들면:

```python
def turn_red(self, event):
    event.widget["activeforeground"] = "red"

self.button.bind("<Enter>", self.turn_red)
```

이벤트의 widget 필드가 `turn_red()` 콜백에서 어떻게 액세스 되는지 주목하십시오. 이 필드는 X 이벤트를 포착한 위젯을 포함합니다. 다음 표에는 사용자가 액세스할 수 있는 다른 이벤트 필드와 Tk에서 이들을 표시하는 방법이 나열되어 있습니다. Tk 매뉴얼 페이지를 참조할 때 유용할 수 있습니다.

| Tk | Tkinter 이벤트 필드 | Tk | Tkinter 이벤트 필드 |
| --- | --- | --- | --- |
| %f | focus | %A | char |
| %h | height | %E | send_event |
| %k | keycode | %K | keysym |
| %s | state | %N | keysym_num |
| %t | time | %T | type |
| %w | width | %W | widget |
| %x | x | %X | x_root |
| %y | y | %Y | y_root |
| %# | serial | %b | num |
| %d | detail | %D | delta |

위의 `add` 매개변수는 여러분이 직접 만든 바인딩에만 영향을 줍니다. 모든 위젯은 표준 동작을 구현하는 *클래스 바인딩*도 상속합니다. 예를 들어 [`Text`](#tkinter.Text "tkinter.Text") 위젯은 `Control`-`t`를 두 문자의 자리를 바꾸는 동작에 연결합니다. 이들은 위젯의 Tk 매뉴얼 페이지(*[text(3tk)](https://manpages.debian.org/text(3tk))*나 *[entry(3tk)](https://manpages.debian.org/entry(3tk))*와 같은)의 바인딩 절에 설명되어 있습니다.

클래스 바인딩은 여러분의 바인딩과 별도로 처리되므로, 이벤트를 직접 바인딩해도 기본 동작이 대체되지 않습니다; 둘 다 실행됩니다. 원하지 않는 기본 바인딩을 억제하려면, 위젯에 이벤트를 바인딩하고 콜백에서 문자열 `"break"`를 반환하세요.

### index 매개변수

많은 위젯에는 “index” 매개 변수가 전달되어야 합니다. 이들은 Text 위젯의 특정 위치, Entry 위젯의 특정 문자 또는 Menu 위젯의 특정 메뉴 항목을 가리키는 데 사용됩니다.

**Entry 위젯 인덱스 (인덱스, 뷰 인덱스 등)**
  Entry 위젯에는 표시되는 텍스트의 문자 위치를 가리키는 메서드와 옵션이 있습니다. 인덱스가 필요할 때는 언제든지 다음을 전달할 수 있습니다:

  - 텍스트의 시작부터 센 문자의 숫자 위치를 가리키는, 0부터 시작하는 정수;
  - 선택 영역의 앵커 지점을 가리키는 문자열 `"anchor"`. 이 지점은 위젯의 선택 메서드로 설정합니다;
  - 마지막 문자 바로 다음 위치를 가리키는 문자열 `"end"`;
  - 삽입 커서 바로 다음 문자를 가리키는 문자열 `"insert"`;
  - 선택 영역의 첫 번째 문자와 마지막 문자 바로 다음 위치를 가리키는 문자열 `"sel.first"`와 `"sel.last"`(선택 영역이 없을 때 이들을 사용하면 에러입니다);
  - `"@6"`처럼 `@` 뒤에 정수가 오는 문자열. 정수는 엔트리 좌표계의 x 픽셀 좌표로 해석되며, 그 지점에 걸쳐 있는 문자를 선택합니다.

**Text 위젯 인덱스**
  Text 위젯의 인덱스 표기법은 매우 풍부하며 Tk 매뉴얼 페이지에 자세히 설명되어 있습니다.

**메뉴 인덱스 (menu.invoke(), menu.entryconfig() 등)**
  메뉴에 대한 일부 옵션 및 메서드는 특정 메뉴 항목을 조작합니다. 옵션이나 매개 변수에 메뉴 인덱스가 필요한 때는 언제든지 다음과 같이 전달할 수 있습니다:

  - 위에서부터 세고, 0에서 시작하는, 위젯에서 항목의 숫자 위치를 나타내는 정수.
  - 현재 커서 아래에 있는 메뉴 위치를 나타내는, 문자열 `"active"`.
  - 마지막 메뉴 항목을 나타내는, 문자열 `"last"`.
  - `"@6"`처럼 `@` 뒤에 정수가 오는 문자열. 정수는 메뉴 좌표계의 y 픽셀 좌표로 해석됩니다;
  - 아무런 메뉴 항목을 가리키지 않는, 문자열 `"none"`은 menu.activate()와 함께 사용되어 모든 항목을 비활성화합니다, 마지막으로,
  - 메뉴 맨 위에서 아래로 스캔할 때, 메뉴 항목의 레이블과 패턴 일치하는 텍스트 문자열. 이 인덱스 유형은 다른 모든 항목 다음에 고려되므로, `last`, `active` 또는 `none` 레이블이 붙은 메뉴 항목과의 일치가 대신 위의 리터럴로 해석될 수 있음을 의미합니다.

### 이미지

서로 다른 형식의 이미지를 [`tkinter.Image`](#tkinter.Image "tkinter.Image")의 해당 서브 클래스를 통해 만들 수 있습니다:

- XBM 형식의 이미지를 위한 [`BitmapImage`](#tkinter.BitmapImage "tkinter.BitmapImage").
- PGM, PPM, GIF 및 PNG 형식의 이미지를 위한 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage"). 후자는 Tk 8.6부터 지원됩니다.

두 가지 유형의 이미지는 `file` 또는 `data` 옵션을 통해 만들어집니다 (다른 옵션도 사용할 수 있습니다).

버전 3.13에서 변경: 한 이미지의 영역을 다른 이미지로 복사하며 필요하면 픽셀 확대 및/또는 서브샘플링을 함께 수행하는 `PhotoImage` 메서드 `copy_replace()`가 추가되었습니다. `PhotoImage` 메서드 `copy()`, `zoom()`, `subsample()`에 *from_coords* 매개변수가 추가되었습니다. `PhotoImage` 메서드 `copy()`에 *zoom*과 *subsample* 매개변수가 추가되었습니다.

그런 다음 이미지 객체는 어떤 위젯(예를 들어, 레이블, 버튼, 메뉴)에서든 `image` 옵션이 지원되는 곳이라면 사용할 수 있습니다. 이러한 경우 Tk는 이미지에 대한 참조를 유지하지 않습니다. 이미지 객체에 대한 마지막 파이썬 참조가 삭제되면, 이미지 데이터도 함께 삭제되고, Tk는 이미지가 사용된 곳마다 빈 상자를 표시합니다.

더 보기

[Pillow](https://python-pillow.org/) 패키지는 BMP, JPEG, TIFF 및 WebP와 같은 형식을 위한 지원을 추가합니다.

## 레퍼런스

이 절은 `tkinter` 모듈의 클래스, 메서드, 함수, 상수를 설명합니다. 이들 대부분은 Tcl/Tk 명령을 감쌉니다; 위젯 옵션의 전체 목록과 더 자세한 내용은 공식 Tcl/Tk 매뉴얼 페이지를 참조하세요.

**exception tkinter.TclError**
  예를 들어 위젯에 알 수 없는 옵션이나 잘못된 값이 제공되었을 때와 같이, Tcl 인터프리터에 대한 호출이 실패할 때 발생하는 예외.

### 베이스 클래스와 믹스인 클래스

**class tkinter.Misc**
  `Misc` 클래스는 [`Tk`](#tkinter.Tk "tkinter.Tk")가 상속하고, [`BaseWidget`](#tkinter.BaseWidget "tkinter.BaseWidget")을 통해 모든 위젯이 상속하는 믹스인입니다. 모든 Tk 객체에 공통인 많은 메서드를 제공합니다: 창 정보 조회, 이벤트 바인딩과 이벤트 루프 관리, 키보드 포커스와 포인터 그랩 제어, 선택 영역, 클립보드, 옵션 데이터베이스에 대한 접근, 그리고 여러 가지 유틸리티와 인트로스펙션 서비스가 있습니다. 상속되기 때문에, 이 메서드들은 모든 위젯과 `Tk` 응용 프로그램 객체에서 사용할 수 있으며, 위젯마다 반복하지 않고 여기에서 한 번만 설명합니다.

  **cget(*key*)**
    이 위젯에서 *key*라는 이름의 구성 옵션의 현재 값을 문자열로 반환합니다. 표현식 `widget[key]`는 동등하며 대신 사용할 수 있습니다.

  **configure(*cnf=None*, *kw*)**
    위젯의 구성 옵션을 조회하거나 수정합니다. 인자가 없으면, 사용할 수 있는 모든 옵션 이름을 그 옵션을 설명하는 튜플(이름, X 리소스 이름, X 리소스 클래스, 기본값, 현재 값)에 매핑하는 딕셔너리를 반환합니다. 단일 옵션 이름이 문자열로 제공되면, 그 옵션에 대한 튜플만 반환합니다. 하나 이상의 키워드 인자가 제공되거나 딕셔너리가 *cnf*로 전달되면, 이름이 지정된 각 옵션을 해당 값으로 설정합니다; 표현식 `widget[key] = value`는 같은 방식으로 단일 옵션을 설정합니다.

    [`config()`](#tkinter.Misc.config "tkinter.Misc.config")는 `configure()`의 별칭입니다.

  **keys()**
    이 위젯의 모든 구성 옵션 이름의 리스트를 반환합니다.

  **getboolean(*s*)**
    문자열 *s*를 Tcl 불리언으로 해석하고 해당하는 [`bool`](../builtins/functions.md#bool "bool")을 반환합니다. Tcl은 `'1'`, `'0'`, `'yes'`, `'no'`, `'true'`, `'false'`, `'on'`, `'off'`와 같은 값을 받아들입니다. *s*가 유효한 불리언이 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  **getdouble(*s*)**
    문자열 *s*를 Tcl 부동 소수점 숫자로 해석하고 [`float`](../builtins/functions.md#float "float")로 반환합니다. *s*가 유효한 숫자가 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

    버전 3.5에 추가.

  **getint(*s*)**
    문자열 *s*를 Tcl 정수로 해석하고 [`int`](../builtins/functions.md#int "int")로 반환합니다. *s*가 유효한 정수가 아니면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  **getvar(*name*)**
    *name*이라는 이름의 Tcl 전역 변수의 값을 반환합니다.

  **setvar(*name*, *value*)**
    *name*이라는 이름의 Tcl 전역 변수를 *value*로 설정합니다.

    `getvar()`와 `setvar()` 메서드는 Tcl 변수에 직접 접근할 수 있게 합니다. 대부분의 코드에서는 대신 [`StringVar`](#tkinter.StringVar "tkinter.StringVar")나 [`IntVar`](#tkinter.IntVar "tkinter.IntVar")와 같은 [`Variable`](#tkinter.Variable "tkinter.Variable") 서브 클래스를 사용하게 됩니다. 이들은 Tcl 변수를 감싸고 그 값을 파이썬 형과 상호 변환합니다.

  **register(*func*, *subst=None*, *needcleanup=1*)**
    파이썬 콜러블 *func*를 Tcl 명령으로 등록하고 새 명령의 이름을 문자열로 반환합니다. Tcl이 그 명령을 호출할 때마다 *func*가 호출됩니다; *subst*가 제공되면, 먼저 명령의 인자에 적용됩니다. 이것은 *command*와 같은 Tk 옵션에 전달된 파이썬 콜백을 명령 이름으로 바꾸기 위해 내부적으로 사용되는 메커니즘입니다. *needcleanup*이 거짓이 아닌 한, 위젯이 파괴될 때 명령이 자동으로 삭제됩니다.

    버전 3.13에서 변경: *func*에 전달되는 인자가 더는 문자열로 변환되지 않습니다.

  **deletecommand(*name*)**
    이전에 [`register()`](#tkinter.Misc.register "tkinter.Misc.register")가 반환한 것과 같은, *name*이라는 이름의 Tcl 명령을 삭제합니다.

  **nametowidget(*name*)**
    Tk 경로명 *name*에 해당하는 위젯 인스턴스를 반환합니다.

  **send(*interp*, *cmd*, args*)**
    *interp*라는 이름으로 등록된 Tcl 인터프리터에 Tcl 명령 *cmd*를 주어진 *args*와 함께 보내고, 그 결과를 반환합니다. 모든 플랫폼에서 사용할 수 있는 것은 아닙니다.

  **destroy()**
    이 위젯과 모든 자손 위젯을 파괴하고, 이들과 연관된 Tcl 명령을 삭제합니다.

  **tkraise(*aboveThis=None*)**
    이 위젯이 형제 위젯들 위에 그려지도록 쌓임 순서에서 올립니다. *aboveThis*가 제공되면, 대신 위젯을 쌓임 순서에서 그 바로 위로 옮깁니다.

    [`lift()`](#tkinter.Misc.lift "tkinter.Misc.lift")는 `tkraise()`의 별칭입니다.

  **lower(*belowThis=None*)**
    이 위젯이 형제 위젯들 아래에 그려지도록 쌓임 순서에서 내립니다. *belowThis*가 제공되면, 대신 위젯을 쌓임 순서에서 그 바로 아래로 옮깁니다.

    [`tkraise()`](#tkinter.Misc.tkraise "tkinter.Misc.tkraise")/[`lift()`](#tkinter.Misc.lift "tkinter.Misc.lift")와 [`lower()`](#tkinter.Misc.lower "tkinter.Misc.lower")는 [`Canvas`](#tkinter.Canvas "tkinter.Canvas") 위젯에서 재정의되며, 거기서는 대신 캔버스 항목의 쌓임 순서를 바꿉니다.

  **image_names()**
    현재 Tcl 인터프리터에 존재하는 모든 이미지의 이름을 반환합니다.

    이 메서드는 [`Text`](#tkinter.Text "tkinter.Text") 위젯에서 재정의되며, 거기서 `image_names()`는 대신 위젯에 포함된 이미지의 이름을 반환합니다.

  **image_types()**
    `'photo'`와 `'bitmap'`과 같은, 사용 가능한 이미지 유형을 반환합니다.

  **grid_anchor(*anchor=None*)**
    컨테이너가 격자보다 크고 0이 아닌 가중치를 가진 행이나 열이 없을 때, 이 컨테이너 안에서 격자가 배치되는 위치를 제어하는 앵커를 설정합니다. *anchor*는 `'nw'`(기본값)나 `'center'`와 같은 일반적인 앵커 문자열 중 하나입니다. 인자 없이 호출하면 이 메서드는 아무런 효과가 없습니다.

    [`anchor()`](#tkinter.Misc.anchor "tkinter.Misc.anchor")는 `grid_anchor()`의 별칭입니다.

    버전 3.3에 추가.

  **grid_bbox(*column=None*, *row=None*, *col2=None*, *row2=None*)**
    이 컨테이너에 배치된 격자의 영역에 대한 경계 상자를 픽셀 단위의 4-튜플 `(xoffset, yoffset, width, height)`로 반환합니다. 인자가 없으면 전체 격자의 경계 상자가 반환됩니다. *column*과 *row*가 제공되면, 상자는 행 0, 열 0의 셀부터 그 셀까지 걸쳐 있습니다; *col2*와 *row2*도 제공되면, 셀 (*column*, *row*)부터 셀 (*col2*, *row2*)까지 걸쳐 있습니다.

    [`bbox()`](#tkinter.Misc.bbox "tkinter.Misc.bbox")는 `grid_bbox()`의 별칭입니다. 단, 자체 `bbox()` 메서드를 제공하는 [`Canvas`](#tkinter.Canvas "tkinter.Canvas"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox"), [`Text`](#tkinter.Text "tkinter.Text"), [`ttk.Entry`](tkinter.ttk.md#tkinter.ttk.Entry "tkinter.ttk.Entry"), [`ttk.Treeview`](tkinter.ttk.md#tkinter.ttk.Treeview "tkinter.ttk.Treeview")는 예외입니다.

  **grid_columnconfigure(*index*, *cnf={}*, *kw*)**
    이 컨테이너가 관리하는 격자의 열(또는 열들) *index*의 속성을 조회하거나 설정합니다. *index*는 열 번호일 수 있습니다; 옵션을 설정할 때는 열 번호의 리스트, 모든 열에 영향을 주는 문자열 `'all'`, 또는 차지하고 있는 열들이 영향을 받는 자식 위젯일 수도 있습니다. 지원되는 옵션은 다음과 같습니다:

    ***minsize***
      픽셀 단위의 열의 최소 크기.

    ***weight***
      여분의 공간 중 얼마만큼이 열에 할당되는지를 설정하는 정수. 가중치 `0`은 열을 요청된 크기로 유지하며, 가중치가 2인 열은 가중치가 1인 열보다 두 배 빠르게 커집니다.

    ***uniform***
      균일 그룹의 이름. 비어 있지 않은 그룹 이름을 공유하는 열들은 가중치에 엄격하게 비례하는 크기로 유지됩니다.

    ***pad***
      열의 크기를 계산할 때 열에서 가장 큰 위젯에 추가되는, 픽셀 단위의 여분의 공간.

    단일 옵션 이름을 사용하면, 그 옵션의 값을 반환합니다; 옵션이 없으면, 모든 옵션의 딕셔너리를 반환합니다.

    [`columnconfigure()`](#tkinter.Misc.columnconfigure "tkinter.Misc.columnconfigure")는 `grid_columnconfigure()`의 별칭입니다.

  **grid_rowconfigure(*index*, *cnf={}*, *kw*)**
    이 컨테이너가 관리하는 격자의 행(또는 행들) *index*의 속성을 조회하거나 설정합니다. *index*는 [`grid_columnconfigure()`](#tkinter.Misc.grid_columnconfigure "tkinter.Misc.grid_columnconfigure")에서와 같이 해석되며, 지원되는 옵션(*minsize*, *weight*, *uniform*, *pad*)도 같지만 열 대신 행에 적용됩니다.

    [`rowconfigure()`](#tkinter.Misc.rowconfigure "tkinter.Misc.rowconfigure")는 `grid_rowconfigure()`의 별칭입니다.

  **grid_location(*x*, *y*)**
    이 컨테이너를 기준으로 한 픽셀 단위의 위치 (*x*, *y*)에 있는 픽셀을 포함하는 격자 셀의 `(column, row)`를 반환합니다. 격자의 위쪽이나 왼쪽에 있는 위치에 대해서는, 해당 좌표로 `-1`이 반환됩니다.

  **grid_propagate()**

  **grid_propagate(*flag*)**
    이 컨테이너가 grid 지오메트리 관리자로 자식들을 관리할 때 지오메트리 전파를 활성화하거나 비활성화합니다. *flag*가 참이면, 컨테이너는 자식들이 요청한 크기에 맞게 자신의 크기를 조정합니다; 거짓이면, 크기는 여러분이 제어합니다. 인자 없이 호출하면, 현재 설정을 불리언으로 반환합니다.

  **grid_size()**
    이 컨테이너가 관리하는 격자의 크기를 `(columns, rows)` 튜플로 반환합니다.

    [`size()`](#tkinter.Misc.size "tkinter.Misc.size")는 `grid_size()`의 별칭입니다. 단, 자체 `size()` 메서드를 제공하는 [`Listbox`](#tkinter.Listbox "tkinter.Listbox") 위젯은 예외입니다.

  **grid_slaves(*row=None*, *column=None*)**
    이 컨테이너의 격자에서 관리되는 자식 위젯의 리스트를 가장 최근에 관리된 것부터 반환합니다. *row*나 *column*이 제공되면, 그 행이나 열에 있는 자식들만 반환됩니다.

  **grid_content(*row=None*, *column=None*)**
    [`grid_slaves()`](#tkinter.Misc.grid_slaves "tkinter.Misc.grid_slaves")와 같습니다: 이 컨테이너의 격자에서 관리되는 자식 위젯을 반환하며, 선택적으로 주어진 *row*나 *column*으로 제한합니다.

    버전 3.15에 추가.

  **pack_propagate()**

  **pack_propagate(*flag*)**
    이 컨테이너가 pack 지오메트리 관리자로 자식들을 관리할 때 지오메트리 전파를 활성화하거나 비활성화합니다. *flag*가 참이면, 컨테이너는 자식들이 요청한 크기에 맞게 자신의 크기를 조정합니다; 거짓이면, 크기는 여러분이 제어합니다. 인자 없이 호출하면, 현재 설정을 불리언으로 반환합니다.

    [`propagate()`](#tkinter.Misc.propagate "tkinter.Misc.propagate")는 `pack_propagate()`의 별칭입니다.

  **pack_slaves()**
    이 컨테이너가 pack 지오메트리 관리자로 관리하는 자식 위젯의 리스트를 팩 순서대로 반환합니다.

    [`slaves()`](#tkinter.Misc.slaves "tkinter.Misc.slaves")는 `pack_slaves()`의 별칭입니다.

  **pack_content()**
    [`pack_slaves()`](#tkinter.Misc.pack_slaves "tkinter.Misc.pack_slaves")와 같습니다: 이 컨테이너가 pack 지오메트리 관리자로 관리하는 자식 위젯을 팩 순서대로 반환합니다.

    [`content()`](#tkinter.Misc.content "tkinter.Misc.content")는 `pack_content()`의 별칭입니다.

    버전 3.15에 추가.

  **place_slaves()**
    이 컨테이너가 place 지오메트리 관리자로 관리하는 자식 위젯의 리스트를 반환합니다.

  **place_content()**
    [`place_slaves()`](#tkinter.Misc.place_slaves "tkinter.Misc.place_slaves")와 같습니다: 이 컨테이너가 place 지오메트리 관리자로 관리하는 자식 위젯을 반환합니다.

    버전 3.15에 추가.

  `bind`와 `unbind` 접두사가 붙은 메서드는 이벤트 패턴을 콜백과 연관시키고 그 연관을 제거합니다.

  **bind(*sequence=None*, *func=None*, *add=None*)**
    이 위젯에서 이벤트 패턴 *sequence*를 콜러블 *func*에 바인딩합니다.

    *sequence*는 `'<Button-1>'`(마우스 클릭)이나 `'<KeyPress-a>'`와 같은 이벤트 패턴이며, 짧은 시간 안에 차례로 발생해야 하는 여러 개의 그러한 패턴을 이어 붙인 것일 수도 있습니다. 이벤트가 발생하면, 이벤트를 설명하는 [`Event`](#tkinter.Event "tkinter.Event") 인스턴스를 유일한 인자로 하여 *func*가 호출됩니다; *func*가 문자열 `'break'`를 반환하면, 그 이벤트에 대한 더 이상의 바인딩은 호출되지 않습니다.

    *add*가 참이면, *func*가 *sequence*에 이미 바인딩된 함수들에 추가됩니다; 그렇지 않으면 그 함수들을 대체합니다. 바인딩은 이 위젯에만 적용됩니다.

    `bind()`는 문자열 식별자(*funcid*)를 반환하며, 나중에 이를 [`unbind()`](#tkinter.Misc.unbind "tkinter.Misc.unbind")에 전달하면 연관된 Tcl 명령을 누수시키지 않고 바인딩을 제거할 수 있습니다.

    *func*가 생략되면, 현재 *sequence*와 연관된 바인딩을 반환합니다; *sequence*도 생략되면, 이 위젯에 바인딩이 존재하는 모든 시퀀스의 리스트를 반환합니다.

  **bind_class(*className*, *sequence=None*, *func=None*, *add=None*)**
    [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")와 비슷하지만, *func*를 단일 위젯이 아니라 바인딩 태그 *className*에 바인딩하여, 그 태그를 가진 모든 위젯에 바인딩이 적용되게 합니다. *className*은 보통 `'Button'`과 같은 위젯 클래스의 이름이며, 이 경우 바인딩은 그 클래스의 모든 위젯에 영향을 줍니다. 위젯의 바인딩 태그 집합은 [`bindtags()`](#tkinter.Misc.bindtags "tkinter.Misc.bindtags")로 검사하고 변경할 수 있습니다.

    나머지 인자와 반환 값은 [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")와 같습니다.

  **bind_all(*sequence=None*, *func=None*, *add=None*)**
    [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")와 비슷하지만, *func*를 특수 바인딩 태그 `'all'`에 바인딩하여, 응용 프로그램의 모든 위젯에 바인딩이 적용되게 합니다.

    나머지 인자와 반환 값은 [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")와 같습니다.

  **unbind(*sequence*, *funcid=None*)**
    이 위젯에서 이벤트 패턴 *sequence*에 대한 바인딩을 제거합니다.

    *funcid*가 제공되면, 그것으로 식별되는 함수(이전 [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind") 호출에서 반환된 값)만 제거되고, 연관된 Tcl 명령이 삭제됩니다. 그렇지 않으면 *sequence*에 대한 모든 바인딩이 파괴되어, 바인딩되지 않은 상태가 됩니다.

    버전 3.13에서 변경: *funcid*가 제공되면, 그 콜백만 바인딩이 해제됩니다; *sequence*에 바인딩된 다른 콜백은 유지됩니다.

  **unbind_class(*className*, *sequence*)**
    바인딩 태그 *className*에서 이벤트 패턴 *sequence*에 대한 모든 바인딩을 제거합니다. [`bind_class()`](#tkinter.Misc.bind_class "tkinter.Misc.bind_class")를 참조하세요.

  **unbind_all(*sequence*)**
    특수 바인딩 태그 `'all'`에서 이벤트 패턴 *sequence*에 대한 모든 바인딩을 제거합니다. [`bind_all()`](#tkinter.Misc.bind_all "tkinter.Misc.bind_all")을 참조하세요.

  **bindtags(*tagList=None*)**
    *tagList*가 생략되면, 이 위젯과 연관된 바인딩 태그의 튜플을 반환합니다. 위젯에서 이벤트가 발생하면, 위젯의 각 바인딩 태그에 순서대로 적용되고, 각 태그에 대해 일치하는 가장 구체적인 바인딩이 실행됩니다. 기본적으로 위젯은 네 개의 바인딩 태그를 가집니다: 자신의 경로명, 위젯 클래스, 가장 가까운 최상위 조상의 경로명, 그리고 `'all'`이며, 순서도 이와 같습니다.

    *tagList*가 제공되면, 문자열의 시퀀스여야 합니다; 위젯의 바인딩 태그는 그 요소들로 설정되며, 이것이 바인딩이 평가되는 순서를 결정합니다.

  `event_` 접두사가 붙은 메서드는 가상 이벤트를 정의하고 프로그래밍 방식으로 이벤트를 생성합니다.

  **event_add(*virtual*, sequences*)**
    이름이 `'<<Paste>>'` 형식인 가상 이벤트 *virtual*을 *sequences*로 주어진 각 물리적 이벤트 패턴과 연관시켜, 그중 어느 것이든 발생할 때마다 가상 이벤트가 촉발되게 합니다. *virtual*이 이미 정의되어 있으면, 새 시퀀스들이 기존 시퀀스에 추가됩니다.

  **event_delete(*virtual*, sequences*)**
    가상 이벤트 *virtual*과 연관된 것들에서 *sequences*의 각각을 제거합니다. 현재 *virtual*과 연관되지 않은 시퀀스는 무시됩니다. *sequences*가 제공되지 않으면, 모든 물리적 이벤트 시퀀스가 제거되어, *virtual*이 더는 촉발되지 않습니다.

  **event_generate(*sequence*, *kw*)**
    이 위젯에서 이벤트 *sequence*를 생성하고, 창 시스템에서 온 것과 똑같이 처리되도록 합니다. *sequence*는 여러 개를 이어 붙인 것이 아니라 `'<Button-1>'`이나 `'<<Paste>>'`와 같은 단일 이벤트 패턴이어야 합니다. 키워드 인자는 이벤트의 추가 필드를 지정합니다. 예를 들면 포인터 위치를 위한 *x*와 *y*, 또는 이벤트가 처리되는 시점을 제어하는 *when*이 있습니다; 전체 목록은 Tk `event` 매뉴얼 페이지를 참조하세요.

  **event_info(*virtual=None*)**
    *virtual*이 생략되면, 현재 정의된 모든 가상 이벤트의 튜플을 반환합니다. *virtual*이 제공되면, 현재 그것과 연관된 물리적 이벤트 시퀀스의 튜플을 반환하거나, 정의되어 있지 않으면 빈 튜플을 반환합니다.

  `after` 접두사가 붙은 메서드는 일정 시간이 지난 후에, 또는 응용 프로그램이 유휴 상태일 때 실행될 콜백을 예약합니다.

  **after(*ms*, *func=None*, args*, *kw*)**
    *ms* 밀리초 후에 콜러블 *func*가 *args*와 *kw*를 각각 위치 인자와 키워드 인자로 전달받아 호출되도록 예약합니다. [`after_cancel()`](#tkinter.Misc.after_cancel "tkinter.Misc.after_cancel")에 전달하여 호출을 취소할 수 있는 식별자를 반환합니다.

    *func*가 생략되면, 대신 *ms* 밀리초 동안 잠들며, 그동안 이벤트를 처리하지 않고, `None`을 반환합니다.

    버전 3.10에서 변경: 이제 *func*는 함수뿐만 아니라 임의의 콜러블 객체일 수 있습니다.

    버전 3.14에서 변경: 이제 키워드 인자가 *func*에 전달됩니다.

  **after_cancel(*id*)**
    이전에 [`after()`](#tkinter.Misc.after "tkinter.Misc.after")나 [`after_idle()`](#tkinter.Misc.after_idle "tkinter.Misc.after_idle")로 예약된 콜백을 취소합니다. *id*는 이 메서드 중 하나가 반환한 식별자여야 합니다; 그러한 식별자가 아닌 값을 전달하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. 콜백이 이미 실행되었거나 취소되었으면, 아무런 효과가 없습니다.

    버전 3.7에서 변경: 이제 *id*로 `None`(또는 임의의 거짓 값)을 전달하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  **after_idle(*func*, args*, *kw*)**
    Tk 메인 루프가 다음에 유휴 상태가 될 때, 즉 처리할 다른 이벤트가 없을 때, *args*와 *kw*를 전달하여 콜러블 *func*가 호출되도록 예약합니다. [`after_cancel()`](#tkinter.Misc.after_cancel "tkinter.Misc.after_cancel")에 전달하여 호출을 취소할 수 있는 식별자를 반환합니다.

    버전 3.14에서 변경: 이제 키워드 인자가 *func*에 전달됩니다.

  **after_info(*id=None*)**
    *id*가 생략되면, 현재 이 인터프리터에 대해 [`after()`](#tkinter.Misc.after "tkinter.Misc.after")와 [`after_idle()`](#tkinter.Misc.after_idle "tkinter.Misc.after_idle")로 예약된 모든 콜백의 식별자의 튜플을 반환합니다.

    *id*가 제공되면, 아직 실행되거나 취소되지 않은 콜백을 식별해야 하며, 반환 값은 튜플 `(script, type)`입니다. 여기서 *script*는 호출될 함수를 가리키고 *type*은 `'idle'`이나 `'timer'`입니다. *id*가 존재하지 않으면 [`TclError`](#tkinter.TclError "tkinter.TclError")가 발생합니다.

    버전 3.13에 추가.

  **mainloop(*n=0*)**
    모든 창이 파괴될 때까지 이벤트를 처리하는 Tk 이벤트 루프에 진입합니다. 일반적으로 응용 프로그램을 실행하기 위해 루트 창에서 한 번 호출합니다.

  **quit()**
    Tcl 인터프리터를 종료하여, [`mainloop()`](#tkinter.mainloop "tkinter.mainloop")가 반환되게 합니다.

  **update()**
    유휴 콜백을 포함하여 보류 중인 모든 이벤트가 처리될 때까지 이벤트 루프에 진입합니다. 이는 화면을 최신 상태로 만들고 이미 큐에 있는 이벤트를 처리한 다음 반환합니다.

  **update_idletasks()**
    보류 중인 모든 유휴 콜백이 호출될 때까지 이벤트 루프에 진입합니다. 이는 예를 들어 지오메트리가 변경된 후에 창의 표시를 갱신하지만, 사용자가 일으킨 이벤트는 처리하지 않습니다.

  **wait_variable(*name*)**
    Tcl 변수 *name*이 수정될 때까지 기다리며, 그동안 응용 프로그램이 응답성을 유지하도록 이벤트를 계속 처리합니다. *name*은 보통 [`IntVar`](#tkinter.IntVar "tkinter.IntVar")나 [`StringVar`](#tkinter.StringVar "tkinter.StringVar")와 같은 [`Variable`](#tkinter.Variable "tkinter.Variable") 인스턴스입니다.

    [`waitvar()`](#tkinter.Misc.waitvar "tkinter.Misc.waitvar")는 `wait_variable()`의 별칭입니다.

  **wait_window(*window=None*)**
    *window*가 파괴될 때까지 기다리며, 그동안 이벤트를 계속 처리합니다. *window*가 생략되면, 이 위젯이 사용됩니다. 일반적으로 사용자가 대화 상자와의 상호 작용을 마칠 때까지 기다리는 데 사용됩니다.

  **wait_visibility(*window=None*)**
    예를 들어 화면에 처음 나타날 때처럼, *window*의 가시성 상태가 바뀔 때까지 기다리며, 그동안 이벤트를 계속 처리합니다. *window*가 생략되면, 이 위젯이 사용됩니다. 일반적으로 새로 만든 창에 대해 작업하기 전에 그 창이 보이게 될 때까지 기다리는 데 사용됩니다.

  `focus_` 접두사가 붙은 메서드는 키보드 포커스를 관리합니다.

  **focus()**
    이 위젯의 디스플레이에 대한 키보드 입력 포커스를 이 위젯으로 향하게 합니다. 현재 응용 프로그램이 이 위젯의 디스플레이에서 입력 포커스를 가지고 있지 않으면, 위젯은 그 최상위 창의 포커스 창으로 기억되고, 다음에 창 관리자가 최상위 창에 포커스를 줄 때 포커스가 이 위젯으로 전달됩니다. [`focus()`](#tkinter.Misc.focus "tkinter.Misc.focus")는 `focus_set()`의 별칭입니다. 단, 자체 `focus()` 메서드를 제공하는 [`Canvas`](#tkinter.Canvas "tkinter.Canvas")와 [`ttk.Treeview`](tkinter.ttk.md#tkinter.ttk.Treeview "tkinter.ttk.Treeview") 위젯은 예외입니다.

  **focus_force()**
    현재 응용 프로그램이 위젯의 디스플레이에 대한 입력 포커스를 가지고 있지 않더라도 키보드 입력 포커스를 이 위젯으로 향하게 합니다. 이 메서드는 사용하더라도 아껴서 사용해야 합니다; 일반적으로 응용 프로그램은 포커스를 직접 차지하기보다 창 관리자가 포커스를 주기를 기다려야 합니다.

  **focus_get()**
    현재 응용 프로그램에서 키보드 포커스를 가진 위젯을 반환하거나, 응용 프로그램의 어떤 위젯도 포커스를 가지고 있지 않으면 `None`을 반환합니다. 여러 디스플레이에서 올바르게 작동하려면 [`focus_displayof()`](#tkinter.Misc.focus_displayof "tkinter.Misc.focus_displayof")를 사용하세요.

  **focus_displayof()**
    이 위젯이 위치한 디스플레이에서 현재 키보드 포커스를 가진 위젯을 반환하거나, 응용 프로그램의 어떤 위젯도 그 디스플레이에서 포커스를 가지고 있지 않으면 `None`을 반환합니다.

  **focus_lastfor()**
    이 위젯과 같은 최상위 창에 있는 모든 위젯 중에서 가장 최근에 키보드 포커스를 가졌던 위젯을 반환합니다; 이것은 다음에 창 관리자가 최상위 창에 포커스를 줄 때 포커스를 받을 위젯입니다. 그 최상위 창의 어떤 위젯도 포커스를 가진 적이 없거나, 가장 최근의 포커스 위젯이 삭제되었으면, 최상위 창 자체가 반환됩니다.

  **tk_focusFollowsMouse()**
    마우스 포인터가 위젯에 들어갈 때마다 그 위젯으로 포커스가 설정되는 암시적 포커스 모델을 사용하도록 Tk를 재구성합니다. 일단 활성화되면 쉽게 비활성화할 수 없습니다.

  **tk_focusNext()**
    키보드 순회 순서에서 이 위젯 다음의 위젯을 반환하거나, 없으면 `None`을 반환합니다. 순회 순서는 먼저 다음 자식으로, 그런 다음 재귀적으로 그 자식의 자식들로, 그런 다음 쌓임 순서에서 더 위에 있는 다음 형제로 갑니다. `takefocus` 옵션이 `0`으로 설정된 위젯은 건너뜁니다. 이 메서드는 `Tab` 키의 기본 바인딩에서 사용됩니다.

  **tk_focusPrev()**
    키보드 순회 순서에서 이 위젯 이전의 위젯을 반환하거나, 없으면 `None`을 반환합니다. 순서가 정의되는 방식은 [`tk_focusNext()`](#tkinter.Misc.tk_focusNext "tkinter.Misc.tk_focusNext")를 참조하세요. 이 메서드는 `Shift`-`Tab` 키의 기본 바인딩에서 사용됩니다.

  `grab_` 접두사가 붙은 메서드는 모든 입력 이벤트를 단일 위젯으로 향하게 하는 입력 그랩을 설정하고 조회합니다.

  **grab_set()**
    이 위젯에 지역 그랩을 설정합니다. 그랩은 포인터 이벤트를 이 위젯과 그 자손들로 제한합니다: 포인터가 위젯의 서브 트리 밖에 있는 동안, 버튼 누름과 놓음 및 포인터 움직임은 그랩 위젯에 보고되고, 서브 트리 밖의 창들은 그랩이 해제될 때까지 반응하지 않게 됩니다. 지역 그랩은 그랩하는 응용 프로그램에만 영향을 줍니다. 이 응용 프로그램이 위젯의 디스플레이에 이전에 설정한 그랩은 자동으로 해제됩니다. 그랩을 설정하는 것은 대화 상자를 모달로 만드는 일반적인 방법입니다: 그랩이 유효한 동안 사용자는 응용 프로그램의 다른 창과 상호 작용할 수 없습니다.

  **grab_set_global()**
    이 위젯에 전역 그랩을 설정합니다. 전역 그랩은 [`grab_set()`](#tkinter.Misc.grab_set "tkinter.Misc.grab_set")이 설정하는 지역 그랩과 비슷하지만, 화면의 다른 모든 응용 프로그램을 차단하여 이 위젯의 서브 트리만 포인터 이벤트에 반응하게 하고, 키보드도 그랩합니다. 주의해서 사용하세요: 그랩이 해제될 때까지 다른 응용 프로그램이 이벤트를 받지 못하므로, 전역 그랩으로 디스플레이를 사용할 수 없게 만들기 쉽습니다.

  **grab_release()**
    이 위젯에 그랩이 있으면 해제합니다; 그렇지 않으면 아무것도 하지 않습니다.

  **grab_current()**
    이 위젯의 디스플레이에 대해 현재 이 응용 프로그램에서 그랩을 보유한 위젯을 반환하거나, 그러한 위젯이 없으면 `None`을 반환합니다.

  **grab_status()**
    현재 이 위젯에 그랩이 설정되어 있지 않으면 `None`, 지역 그랩이 설정되어 있으면 `"local"`, 전역 그랩이 설정되어 있으면 `"global"`을 반환합니다.

  `selection_` 접두사가 붙은 메서드는 X 선택 영역을 가져오고 관리합니다.

  **selection_clear(*kw*)**
    X 선택 영역을 지워, 어떤 창도 더는 소유하지 않게 합니다. 지울 선택 영역은 키워드 인자 *selection*으로 지정하며, `'PRIMARY'`나 `'CLIPBOARD'`와 같은 아톰 이름입니다; 기본값은 `PRIMARY`입니다. *displayof* 키워드 인자는 작업할 디스플레이를 결정하는 위젯을 지정하며, 기본값은 이 위젯입니다.

    이 메서드는 [`Entry`](#tkinter.Entry "tkinter.Entry"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox") 위젯에서 재정의되며, 거기서 `selection_clear()`는 대신 위젯 자체의 선택 영역을 지웁니다.

  **selection_get(*kw*)**
    현재 X 선택 영역의 내용을 반환합니다. 키워드 인자 *selection*은 선택 영역의 이름이며 기본값은 `PRIMARY`입니다. 키워드 인자 *type*은 데이터가 반환될 형식(원하는 변환 대상)을 지정하며, `'STRING'`이나 `'FILE_NAME'`과 같은 아톰 이름입니다; 기본값은 `STRING`이지만, X11에서는 예외적으로 `UTF8_STRING`을 먼저 시도하고 `STRING`을 대체 수단으로 사용합니다. *displayof* 키워드 인자는 선택 영역을 가져올 디스플레이를 결정하는 위젯을 지정하며, 기본값은 이 위젯입니다.

  **selection_handle(*command*, *kw*)**
    다른 응용 프로그램이 요청할 때 이 위젯이 소유한 X 선택 영역을 제공하는 처리기로 *command*를 등록합니다. 선택 영역을 가져올 때, *command*는 시작 문자 오프셋과 반환할 최대 문자 수라는 두 인자로 호출되며, 그 오프셋에서 시작하는 선택 영역의 문자를 최대 그 수만큼 반환해야 합니다; 매우 긴 선택 영역의 경우 오프셋을 늘려가며 반복해서 호출됩니다. 키워드 인자 *selection*은 선택 영역의 이름이고(기본값 `PRIMARY`), 키워드 인자 *type*은 처리기가 제공하는 선택 영역의 형식입니다(`'STRING'`이나 `'FILE_NAME'`과 같은 것, 기본값 `STRING`).

  **selection_own(*kw*)**
    이 위젯을 그 디스플레이에서 X 선택 영역의 소유자로 만듭니다. 이전 소유자가 있으면, 선택 영역을 잃었다는 알림을 받습니다. 키워드 인자 *selection*은 선택 영역의 이름이며 기본값은 `PRIMARY`입니다.

  **selection_own_get(*kw*)**
    이 위젯을 포함하는 디스플레이에서 X 선택 영역을 소유한 이 응용 프로그램의 위젯을 반환하거나, 이 응용 프로그램의 어떤 위젯도 선택 영역을 소유하고 있지 않으면 `None`을 반환합니다. 키워드 인자 *selection*은 선택 영역의 이름이며 기본값은 `PRIMARY`입니다. *displayof* 키워드 인자는 조회할 디스플레이를 결정하는 위젯을 지정하며, 기본값은 이 위젯입니다.

  `clipboard_` 접두사가 붙은 메서드는 클립보드를 관리합니다.

  **clipboard_append(*string*, *kw*)**
    *string*을 Tk 클립보드에 덧붙이고 이 위젯의 디스플레이에서 클립보드의 소유권을 주장합니다. 덧붙이기 전에 [`clipboard_clear()`](#tkinter.Misc.clipboard_clear "tkinter.Misc.clipboard_clear")로 클립보드를 비워야 합니다; 클립보드가 원자적으로 갱신되도록, 이벤트 루프로 돌아가기 전에 모든 덧붙이기를 완료해야 합니다. 키워드 인자 *type*은 데이터의 형식을 지정하며, `'STRING'`이나 `'FILE_NAME'`과 같은 아톰 이름입니다(기본값 `STRING`). 키워드 인자 *format*은 데이터를 전송하는 데 사용되는 표현을 지정합니다(기본값 `STRING`). *displayof* 키워드 인자는 대상 디스플레이를 결정하는 위젯을 지정하며, 기본값은 이 위젯입니다. 내용은 [`clipboard_get()`](#tkinter.Misc.clipboard_get "tkinter.Misc.clipboard_get")이나 [`selection_get()`](#tkinter.Misc.selection_get "tkinter.Misc.selection_get")으로 가져올 수 있습니다.

  **clipboard_clear(*kw*)**
    이 위젯의 디스플레이에서 클립보드의 소유권을 주장하고 이전 내용을 모두 제거합니다. *displayof* 키워드 인자는 대상 디스플레이를 결정하는 위젯을 지정하며, 기본값은 이 위젯입니다.

  **clipboard_get(*kw*)**
    이 위젯의 디스플레이에 있는 클립보드에서 데이터를 가져옵니다. 키워드 인자 *type*은 데이터가 반환될 형식을 지정하며, `'STRING'`이나 `'FILE_NAME'`과 같은 아톰 이름입니다; 기본값은 `STRING`이지만, X11에서는 예외적으로 `UTF8_STRING`을 먼저 시도하고 `STRING`을 대체 수단으로 사용합니다. *displayof* 키워드 인자는 디스플레이를 결정하는 위젯을 지정하며, 기본값은 응용 프로그램의 루트 창입니다. 이것은 `selection_get(selection='CLIPBOARD')`와 동등합니다.

  `option_` 접두사가 붙은 메서드는 Tk 옵션 데이터베이스를 조회하고 수정합니다.

  **option_add(*pattern*, *value*, *priority=None*)**
    *value*를 *pattern*과 연관시키는 옵션을 Tk 옵션 데이터베이스에 추가합니다. *pattern*은 일반적인 X 형식으로, 별표나 점으로 구분된 이름 및/또는 클래스로 구성됩니다. *priority*는 0에서 100 사이의 정수이거나, 기호 이름 `'widgetDefault'`(20), `'startupFile'`(40), `'userDefault'`(60), `'interactive'`(80) 중 하나입니다; 기본값은 `interactive`입니다.

  **option_clear()**
    Tk 옵션 데이터베이스를 비웁니다. 다음에 데이터베이스에 옵션이 추가되거나 제거될 때 `RESOURCE_MANAGER` 속성이나 `.Xdefaults` 파일의 기본 옵션이 자동으로 다시 로드됩니다.

  **option_get(*name*, *className*)**
    Tk 옵션 데이터베이스에서 이 위젯과 *name* 및 *className*으로 일치하는 옵션의 값을 반환하거나, 일치하는 항목이 없으면 빈 문자열을 반환합니다. 여러 항목이 일치하면, 우선순위가 가장 높은 것이 반환되고, 우선순위가 같은 항목 중에서는 가장 최근에 추가된 것이 반환됩니다.

  **option_readfile(*fileName*, *priority=None*)**
    *fileName*이라는 이름의 파일을 읽어, 지정하는 모든 옵션을 Tk 옵션 데이터베이스에 추가합니다. 이 파일은 `.Xdefaults`와 같은 X 리소스 데이터베이스의 표준 형식이어야 합니다. *priority*는 [`option_add()`](#tkinter.Misc.option_add "tkinter.Misc.option_add")에서와 같이 해석되며 기본값은 `interactive`입니다.

  **bell(*displayof=0*)**
    디스플레이의 현재 벨 관련 설정을 사용하여 이 위젯의 디스플레이에서 벨을 울리고, 화면의 화면 보호기를 재설정합니다. *displayof*가 위젯으로 제공되면, 대신 그 위젯의 디스플레이에서 벨이 울립니다.

  **tk_setPalette(*background*, */*)**

  **tk_setPalette(args*, *kw*)**
    모든 Tk 위젯 요소에 새로운 색 구성표를 설정합니다. 기존 위젯이 갱신되고, 앞으로 만들어질 위젯이 새 색상을 사용하도록 옵션 데이터베이스가 변경됩니다. 단일 색상 인자는 일반 배경색으로 간주되며, 이로부터 완전한 팔레트가 계산됩니다. 또는, 옵션 데이터베이스의 개별 옵션을 지정하는 키워드 *name*/*value* 쌍으로 인자를 제공할 수 있습니다. 인식되는 옵션 이름은 `activeBackground`, `activeForeground`, `background`, `disabledForeground`, `foreground`, `highlightBackground`, `highlightColor`, `insertBackground`, `selectColor`, `selectBackground`, `selectForeground`, `troughColor`입니다; 지정되지 않은 것에 대해서는 합리적인 기본값이 계산됩니다.

  **tk_bisque()**
    응용 프로그램의 색상을 Tk 3.6 및 이전 버전에서 사용된 연한 갈색(bisque) 색 구성표로 복원합니다. 이전 버전과의 호환성을 위해 제공됩니다.

  **tk_strictMotif(*boolean=None*)**
    Tk의 모양과 느낌이 Motif를 엄격하게 따라야 하는지를 조회하거나 설정합니다. 참인 *boolean* 값은 엄격한 Motif 준수를 활성화합니다(예를 들어, 마우스가 슬라이더 위를 지나갈 때 색상이 바뀌지 않습니다). 결과 설정을 반환합니다.

  `busy_` 접두사가 붙은 메서드는 창의 바쁨 상태를 관리합니다. 바쁨 상태의 창은 바쁨 커서를 표시하고 사용자 입력을 무시합니다.

  **tk_busy_hold(*kw*)**
    이 위젯이 바쁜 것으로 보이게 합니다. 투명한 창이 위젯 앞에 배치되어, 위젯과 위젯 계층 구조의 모든 자손이 포인터 이벤트로부터 차단되고 바쁨 커서를 표시합니다. 일반적으로 응용 프로그램이 처리를 시작하기 전에 이 차단 작업이 유효해지도록, 바로 뒤이어 [`update()`](#tkinter.Misc.update "tkinter.Misc.update")를 호출해야 합니다.

    지원되는 유일한 구성 옵션은 위젯이 바쁜 동안 표시할 커서인 *cursor*입니다; `configure()`가 받아들이는 모든 값을 가질 수 있습니다.

    [`busy_hold()`](#tkinter.Misc.busy_hold "tkinter.Misc.busy_hold"), [`busy()`](#tkinter.Misc.busy "tkinter.Misc.busy"), [`tk_busy()`](#tkinter.Misc.tk_busy "tkinter.Misc.tk_busy")는 `tk_busy_hold()`의 별칭입니다.

    버전 3.13에 추가.

  **tk_busy_configure(*cnf=None*, *kw*)**
    바쁨 창의 구성 옵션을 조회하거나 수정합니다. 위젯은 이전에 [`tk_busy_hold()`](#tkinter.Misc.tk_busy_hold "tkinter.Misc.tk_busy_hold")로 바쁨 상태가 되어 있어야 합니다. 인자가 없으면, 사용 가능한 모든 옵션을 설명하는 딕셔너리를 반환합니다; *cnf*가 옵션의 이름이면, 그 옵션 하나를 설명하는 튜플을 반환합니다. 그렇지 않으면 주어진 옵션을 주어진 값으로 설정합니다. 옵션은 `tk_busy_hold()`가 받아들이는 모든 값을 가질 수 있습니다.

    옵션 데이터베이스는 위젯 이름이나 클래스를 통해 참조됩니다. 예를 들어, `frame`이라는 이름의 [`Frame`](#tkinter.Frame "tkinter.Frame") 위젯을 바쁨 상태로 만들려면, 다음 호출 중 하나로 바쁨 커서를 지정할 수 있습니다:

    ```python
    w.option_add('*frame.busyCursor', 'gumby')
    w.option_add('*Frame.BusyCursor', 'gumby')
    ```

    [`busy_configure()`](#tkinter.Misc.busy_configure "tkinter.Misc.busy_configure"), [`busy_config()`](#tkinter.Misc.busy_config "tkinter.Misc.busy_config"), [`tk_busy_config()`](#tkinter.Misc.tk_busy_config "tkinter.Misc.tk_busy_config")는 `tk_busy_configure()`의 별칭입니다.

    버전 3.13에 추가.

  **tk_busy_cget(*option*)**
    바쁨 구성 *option*의 현재 값을 반환합니다. 위젯은 이전에 [`tk_busy_hold()`](#tkinter.Misc.tk_busy_hold "tkinter.Misc.tk_busy_hold")로 바쁨 상태가 되어 있어야 하며, *option*은 그 메서드가 받아들이는 모든 값을 가질 수 있습니다.

    [`busy_cget()`](#tkinter.Misc.busy_cget "tkinter.Misc.busy_cget")은 `tk_busy_cget()`의 별칭입니다.

    버전 3.13에 추가.

  **tk_busy_forget()**
    이 위젯이 더는 바쁘지 않게 하여, 바쁨 상태가 될 때 할당된 자원(투명한 창을 포함합니다)을 해제합니다. 위젯은 다시 사용자 이벤트를 받게 됩니다. 이 자원들은 위젯이 파괴될 때도 해제됩니다.

    [`busy_forget()`](#tkinter.Misc.busy_forget "tkinter.Misc.busy_forget")은 `tk_busy_forget()`의 별칭입니다.

    버전 3.13에 추가.

  **tk_busy_status()**
    위젯이 현재 바쁘면 `True`, 그렇지 않으면 `False`를 반환합니다.

    [`busy_status()`](#tkinter.Misc.busy_status "tkinter.Misc.busy_status")는 `tk_busy_status()`의 별칭입니다.

    버전 3.13에 추가.

  **tk_busy_current(*pattern=None*)**
    현재 바쁜 위젯의 리스트를 반환합니다. *pattern*이 제공되면, 경로명이 패턴과 일치하는 바쁜 위젯만 반환됩니다.

    [`busy_current()`](#tkinter.Misc.busy_current "tkinter.Misc.busy_current")는 `tk_busy_current()`의 별칭입니다.

    버전 3.13에 추가.

  `winfo_` 접두사가 붙은 메서드는 Tk가 관리하는 창에 대한 정보를 가져옵니다.

  **winfo_atom(*name*, *displayof=0*)**
    이름이 *name*인 아톰의 정수 식별자를 반환하며, 존재하지 않으면 새 아톰을 만듭니다. *displayof*가 제공되면, 그 창의 디스플레이에서 아톰을 조회합니다; 그렇지 않으면 응용 프로그램의 주 창의 디스플레이에서 조회합니다.

  **winfo_atomname(*id*, *displayof=0*)**
    정수 식별자가 *id*인 아톰의 텍스트 이름을 반환합니다. 이것은 [`winfo_atom()`](#tkinter.Misc.winfo_atom "tkinter.Misc.winfo_atom")의 역입니다. *displayof*가 제공되면, 그 창의 디스플레이에서 식별자를 조회합니다; 그렇지 않으면 응용 프로그램의 주 창의 디스플레이에서 조회합니다.

  **winfo_cells()**
    위젯의 컬러맵에 있는 셀의 수를 반환합니다.

  **winfo_children()**
    위젯의 자식인 위젯들을 담은 리스트를 쌓임 순서의 가장 아래부터 가장 위까지 순서대로 반환합니다. 최상위 창은 논리적 부모의 자식으로 반환됩니다.

  **winfo_class()**
    위젯의 클래스 이름을 반환합니다.

  **winfo_colormapfull()**
    위젯의 컬러맵이 가득 찬 것으로 알려져 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

  **winfo_containing(*rootX*, *rootY*, *displayof=0*)**
    *rootX*와 *rootY*로 주어진 점을 포함하는 위젯을 반환하거나, 이 응용 프로그램의 어떤 창도 그 점을 포함하지 않으면 `None`을 반환합니다. 좌표는 루트 창의 좌표계에서 화면 단위로 표시합니다. *displayof*가 제공되면, 좌표는 그 창을 포함하는 화면을 기준으로 합니다; 그렇지 않으면 응용 프로그램의 주 창이 있는 화면을 기준으로 합니다.

  **winfo_depth()**
    위젯의 깊이, 즉 픽셀당 비트 수를 반환합니다.

  **winfo_exists()**
    위젯이 존재하면 참, 그렇지 않으면 거짓을 반환합니다.

  **winfo_fpixels(*number*)**
    화면 거리 *number*(예를 들어, `"2.0c"`나 `"1i"`)에 해당하는 위젯의 픽셀 수를 나타내는 부동 소수점 값을 반환합니다. 결과에 소수 부분이 있을 수 있습니다; 반올림된 정숫값을 얻으려면 [`winfo_pixels()`](#tkinter.Misc.winfo_pixels "tkinter.Misc.winfo_pixels")를 사용하세요.

  **winfo_geometry()**
    위젯의 지오메트리를 `widthxheight+x+y` 형식으로 반환합니다. 모든 치수는 픽셀 단위입니다. 위치는 부모 위젯을 기준으로 합니다; 화면상의 위치는 [`winfo_rootx()`](#tkinter.Misc.winfo_rootx "tkinter.Misc.winfo_rootx")와 [`winfo_rooty()`](#tkinter.Misc.winfo_rooty "tkinter.Misc.winfo_rooty")를 사용하세요. 오프셋은 음수일 수 있습니다; [`geometry()`](#tkinter.Wm.geometry "tkinter.Wm.geometry")를 참조하세요.

  **winfo_height()**
    위젯의 높이를 픽셀 단위로 반환합니다. 창이 처음 만들어질 때 높이는 1픽셀입니다; 결국 지오메트리 관리자에 의해 변경됩니다. [`winfo_reqheight()`](#tkinter.Misc.winfo_reqheight "tkinter.Misc.winfo_reqheight")도 참조하세요.

  **winfo_id()**
    위젯의 저수준 플랫폼별 식별자를 반환합니다. 유닉스에서는 X 창 식별자이고, 윈도우에서는 창 핸들입니다.

  **winfo_interps(*displayof=0*)**
    특정 디스플레이에 대해 현재 등록된 모든 Tcl 인터프리터의 이름의 튜플을 반환합니다. *displayof*가 제공되면, 반환 값은 그 창의 디스플레이를 가리킵니다; 그렇지 않으면 응용 프로그램의 주 창의 디스플레이를 가리킵니다.

  **winfo_ismapped()**
    위젯이 현재 매핑되어 있으면 참, 그렇지 않으면 거짓을 반환합니다.

  **winfo_manager()**
    현재 위젯을 담당하는 지오메트리 관리자의 이름을 반환하거나, 어떤 지오메트리 관리자도 관리하고 있지 않으면 빈 문자열을 반환합니다.

  **winfo_name()**
    전체 경로명이 아니라, 부모 안에서의 위젯의 이름을 반환합니다.

  **winfo_parent()**
    위젯의 부모의 경로명을 반환하거나, 위젯이 응용 프로그램의 주 창이면 빈 문자열을 반환합니다.

  **winfo_pathname(*id*, *displayof=0*)**
    식별자가 *id*인 창의 경로명을 반환합니다. *displayof*가 제공되면, 그 창의 디스플레이에서 식별자를 조회합니다; 그렇지 않으면 응용 프로그램의 주 창의 디스플레이에서 조회합니다.

  **winfo_pixels(*number*)**
    화면 거리 *number*(예를 들어, `"2.0c"`나 `"1i"`)에 해당하는 위젯의 픽셀 수를 반환합니다. 결과는 가장 가까운 정수로 반올림됩니다; 소수 부분이 있는 결과를 얻으려면 [`winfo_fpixels()`](#tkinter.Misc.winfo_fpixels "tkinter.Misc.winfo_fpixels")를 사용하세요.

  **winfo_pointerx()**
    화면의 루트 창(또는 가상 루트가 사용 중이면 가상 루트)을 기준으로 한 포인터의 *x* 좌표를 픽셀 단위로 반환합니다. 포인터가 위젯과 같은 화면에 있지 않으면 `-1`을 반환합니다.

  **winfo_pointerxy()**
    화면의 루트 창(또는 가상 루트가 사용 중이면 가상 루트)을 기준으로 한 포인터의 좌표를 픽셀 단위의 `(x, y)` 튜플로 반환합니다. 포인터가 위젯과 같은 화면에 있지 않으면 두 좌표 모두 `-1`입니다.

  **winfo_pointery()**
    화면의 루트 창(또는 가상 루트가 사용 중이면 가상 루트)을 기준으로 한 포인터의 *y* 좌표를 픽셀 단위로 반환합니다. 포인터가 위젯과 같은 화면에 있지 않으면 `-1`을 반환합니다.

  **winfo_reqheight()**
    위젯이 요청한 높이를 픽셀 단위로 반환합니다. 이것은 위젯의 지오메트리 관리자가 지오메트리를 계산하는 데 사용하는 값입니다.

  **winfo_reqwidth()**
    위젯이 요청한 너비를 픽셀 단위로 반환합니다. 이것은 위젯의 지오메트리 관리자가 지오메트리를 계산하는 데 사용하는 값입니다.

  **winfo_rgb(*color*)**
    위젯에서 *color*에 해당하는 빨강, 초록, 파랑의 강도를 0에서 65535 범위로 나타낸 `(r, g, b)` 튜플을 반환합니다. *color*는 색상 옵션에 허용되는 어떤 형식으로든 지정할 수 있습니다.

  **winfo_rootx()**
    화면의 루트 창에서 위젯 테두리(또는 테두리가 없으면 위젯 자체)의 왼쪽 위 모서리의 *x* 좌표를 반환합니다.

  **winfo_rooty()**
    화면의 루트 창에서 위젯 테두리(또는 테두리가 없으면 위젯 자체)의 왼쪽 위 모서리의 *y* 좌표를 반환합니다.

  **winfo_screen()**
    위젯과 연관된 화면의 이름을 `displayName.screenIndex` 형식으로 반환합니다.

  **winfo_screencells()**
    위젯 화면의 기본 컬러맵에 있는 셀의 수를 반환합니다.

  **winfo_screendepth()**
    위젯 화면의 루트 창의 깊이, 즉 픽셀당 비트 수를 반환합니다.

  **winfo_screenheight()**
    위젯 화면의 높이를 픽셀 단위로 반환합니다.

  **winfo_screenmmheight()**
    위젯 화면의 높이를 밀리미터 단위로 반환합니다.

  **winfo_screenmmwidth()**
    위젯 화면의 너비를 밀리미터 단위로 반환합니다.

  **winfo_screenvisual()**
    위젯 화면의 기본 비주얼 클래스를 반환합니다. `"directcolor"`, `"grayscale"`, `"pseudocolor"`, `"staticcolor"`, `"staticgray"`, `"truecolor"` 중 하나입니다.

  **winfo_screenwidth()**
    위젯 화면의 너비를 픽셀 단위로 반환합니다.

  **winfo_server()**
    위젯의 디스플레이에 대한 서버 정보를 담은 문자열을 반환합니다. 이 문자열의 정확한 형식은 플랫폼마다 다를 수 있습니다.

  **winfo_toplevel()**
    위젯을 포함하는 계층 구조의 꼭대기 창을 반환합니다. 표준 Tk에서 이것은 항상 [`Toplevel`](#tkinter.Toplevel "tkinter.Toplevel") 위젯입니다.

  **winfo_viewable()**
    위젯과 가장 가까운 최상위 창까지의 모든 조상이 매핑되어 있으면 참, 그렇지 않으면 거짓을 반환합니다.

  **winfo_visual()**
    위젯의 비주얼 클래스를 반환합니다. `"directcolor"`, `"grayscale"`, `"pseudocolor"`, `"staticcolor"`, `"staticgray"`, `"truecolor"` 중 하나입니다.

  **winfo_visualid()**
    위젯의 비주얼에 대한 X 식별자를 반환합니다.

  **winfo_visualsavailable(*includeids=False*)**
    위젯 화면에서 사용할 수 있는 비주얼을 설명하는 리스트를 반환합니다. 각 항목은 비주얼 클래스([`winfo_visual()`](#tkinter.Misc.winfo_visual "tkinter.Misc.winfo_visual")을 참조하세요)와 그 뒤에 오는 정수 깊이로 구성됩니다. *includeids*가 참이면, 비주얼의 X 식별자도 포함됩니다.

  **winfo_vrootheight()**
    위젯과 연관된 가상 루트 창이 있으면 그 높이를 반환합니다; 그렇지 않으면 위젯 화면의 높이를 반환합니다.

  **winfo_vrootwidth()**
    위젯과 연관된 가상 루트 창이 있으면 그 너비를 반환합니다; 그렇지 않으면 위젯 화면의 너비를 반환합니다.

  **winfo_vrootx()**
    위젯과 연관된 가상 루트 창의 *x* 오프셋을 그 화면의 루트 창을 기준으로 반환합니다. 이 값은 일반적으로 0이나 음수이며, 가상 루트 창이 없으면 `0`입니다.

  **winfo_vrooty()**
    위젯과 연관된 가상 루트 창의 *y* 오프셋을 그 화면의 루트 창을 기준으로 반환합니다. 이 값은 일반적으로 0이나 음수이며, 가상 루트 창이 없으면 `0`입니다.

  **winfo_width()**
    위젯의 너비를 픽셀 단위로 반환합니다. 창이 처음 만들어질 때 너비는 1픽셀입니다; 결국 지오메트리 관리자에 의해 변경됩니다. [`winfo_reqwidth()`](#tkinter.Misc.winfo_reqwidth "tkinter.Misc.winfo_reqwidth")도 참조하세요.

  **winfo_x()**
    위젯의 부모에서 위젯 테두리(또는 테두리가 없으면 위젯 자체)의 왼쪽 위 모서리의 *x* 좌표를 반환합니다.

  **winfo_y()**
    위젯의 부모에서 위젯 테두리(또는 테두리가 없으면 위젯 자체)의 왼쪽 위 모서리의 *y* 좌표를 반환합니다.

  **info_patchlevel()**
    Tcl/Tk 패치 수준을 [`sys.version_info`](sys.md#sys.version_info "sys.version_info")와 같은 다섯 개의 필드 *major*, *minor*, *micro*, *releaselevel*, *serial*을 가진 네임드 튜플로 반환합니다. *releaselevel*은 `'alpha'`, `'beta'`, `'final'` 중 하나입니다. 문자열로 변환하면 일반적인 Tcl/Tk 표기법의 버전이 됩니다. 예를 들어 최종 릴리스는 `'9.0.3'`, 사전 릴리스는 `'9.1b2'`와 같습니다.

    버전 3.11에 추가.

**class tkinter.Wm**
  `Wm` 믹스인은 창 관리자에 대한 접근을 제공하여, 응용 프로그램이 최상위 창의 제목, 지오메트리, 아이콘과 같은 것들, 크기가 조정되는 방식, 그리고 창 관리자 프로토콜에 응답하는 방식을 제어할 수 있게 합니다. [`Tk`](#tkinter.Tk "tkinter.Tk")와 [`Toplevel`](#tkinter.Toplevel "tkinter.Toplevel")에 믹스인되므로, 그 메서드는 모든 최상위 창에서 사용할 수 있습니다. 각 메서드에는 두 가지 동등한 철자가 있습니다: 짧은 이름과 `wm_` 접두사가 붙은 이름(예를 들어, [`title()`](#tkinter.Wm.title "tkinter.Wm.title")과 [`wm_title()`](#tkinter.Wm.wm_title "tkinter.Wm.wm_title")). [창 관리자](#tkinter-window-manager)도 참조하세요.

  **aspect(*minNumer=None*, *minDenom=None*, *maxNumer=None*, *maxDenom=None*)**
    창의 가로세로비(높이에 대한 너비의 비율)를 제한합니다. 네 인자가 모두 제공되면, 창 관리자는 비율을 `minNumer/minDenom`과 `maxNumer/maxDenom` 사이로 유지합니다; 빈 문자열을 전달하면 기존 제한이 제거됩니다. 인자가 없으면, 현재 값 네 개의 튜플을 반환하거나, 적용 중인 가로세로비 제한이 없으면 `None`을 반환합니다. [`wm_aspect()`](#tkinter.Wm.wm_aspect "tkinter.Wm.wm_aspect")는 `aspect()`의 별칭입니다.

  **attributes(args*, *return_python_dict=False*, *kwargs*)**
    창의 플랫폼별 속성을 조회하거나 설정합니다. 인자가 없으면, 플랫폼별 플래그와 그 값을 반환합니다; 딕셔너리로 얻으려면 *return_python_dict*를 참으로 전달하세요. `'alpha'`와 같은 단일 옵션 이름은 그 옵션의 값을 반환하며, 옵션은 키워드 인자(`alpha=0.5`)를 사용하여 설정합니다.

    사용 가능한 속성은 플랫폼에 따라 다릅니다. 모든 플랫폼은 다음을 지원합니다:

    ***alpha***
      `0.0`(완전히 투명)에서 `1.0`(불투명)까지의 창의 불투명도. 투명도가 지원되지 않는 곳에서는 값이 `1.0`으로 유지됩니다.

    ***appearance***
      윈도우와 macOS에서 창이 다크 모드로 렌더링되는지 여부: `'auto'`, `'light'` 또는 `'dark'`(X11에서는 효과가 없습니다).

    ***fullscreen***
      창이 전체 화면을 차지하고 테두리가 없는지 여부.

    ***topmost***
      창이 다른 모든 창 위에 표시되는지 여부.

    윈도우는 추가로 다음을 지원합니다:

    ***disabled***
      창이 비활성화된 상태인지 여부.

    ***toolwindow***
      창이 도구 창 스타일을 사용하는지 여부.

    ***transparentcolor***
      완전히 투명하게 만들 색상, 또는 없으면 빈 문자열.

    macOS는 추가로 다음을 지원합니다:

    ***class***
      하부 Aqua 창이 `nswindow`인지 `nspanel`인지 여부; 창이 만들어지기 전에만 설정할 수 있습니다.

    ***modified***
      창의 닫기 버튼과 프록시 아이콘이 보여주는 수정 상태.

    ***notify***
      응용 프로그램의 독 아이콘이 주의를 끌기 위해 튀어 오르는지 여부.

    ***stylemask***
      `titled`나 `resizable`과 같은 비트 이름의 리스트로 제공되는, 하부 Aqua 창의 스타일 마스크.

    ***tabbingid***
      창이 속한 탭 그룹의 식별자.

    ***tabbingmode***
      창을 탭으로 열 수 있는지 여부: `'auto'`, `'preferred'` 또는 `'disallowed'`.

    ***titlepath***
      창의 프록시 아이콘이 나타내는 파일의 경로.

    ***transparent***
      내용 영역이 투명하고 창 그림자가 꺼져 있는지 여부.

    X11은 추가로 다음을 지원합니다:

    ***type***
      창 관리자가 창을 해석하는 데 사용해야 하는 `'dialog'`나 `'splash'`와 같은 창 유형, 또는 선호 순서대로 나열한 유형의 리스트.

    ***zoomed***
      창이 최대화되어 있는지 여부.

    참고

    Tk 8.6은 *type* 속성을 추가했고, Tk 9.0은 *appearance*, *class*, *stylemask*, *tabbingid*, *tabbingmode* 속성을 추가했습니다.

    X11에서는 변경 사항이 비동기적으로 적용되므로, 조회된 값이 아직 가장 최근의 요청을 반영하지 않을 수 있습니다. [`wm_attributes()`](#tkinter.Wm.wm_attributes "tkinter.Wm.wm_attributes")는 `attributes()`의 별칭입니다.

    버전 3.13에서 변경: 이제 앞의 `-` 없이 이름으로 단일 속성을 조회할 수 있고, 키워드 인자를 사용하여 속성을 설정할 수 있습니다. *return_python_dict* 매개변수가 추가되었습니다.

    버전 3.13부터 폐지됨: `w.attributes('-alpha', 0.5)`처럼 (앞에 `-`가 붙은) 옵션 이름과 그 값을 두 개의 위치 인자로 전달하여 속성을 설정하는 것은 폐지되었습니다; 대신 키워드 인자를 사용하세요.

  **client(*name=None*)**
    응용 프로그램이 실행 중인 호스트의 이름이어야 하는 *name*을 창 관리자나 세션 관리자가 사용할 수 있도록 창의 `WM_CLIENT_MACHINE` 속성에 저장합니다. 빈 문자열은 속성을 삭제합니다. 인자가 없으면, 마지막으로 설정된 이름을 반환하거나 빈 문자열을 반환합니다. [`wm_client()`](#tkinter.Wm.wm_client "tkinter.Wm.wm_client")는 `client()`의 별칭입니다.

  **colormapwindows(wlist*)**
    자체 컬러맵을 가진 창에 대해 창 관리자에게 알려주는 `WM_COLORMAP_WINDOWS` 속성을 조작합니다. *wlist*가 제공되면, 그 창들로 속성을 덮어씁니다(그 순서는 컬러맵을 설치하는 우선순위입니다). 인자가 없으면, 현재 속성에 지정된 창의 리스트를 반환합니다. [`wm_colormapwindows()`](#tkinter.Wm.wm_colormapwindows "tkinter.Wm.wm_colormapwindows")는 `colormapwindows()`의 별칭입니다.

  **command(*value=None*)**
    창 관리자나 세션 관리자가 사용할 수 있도록 *value*를 창의 `WM_COMMAND` 속성에 저장합니다; 응용 프로그램을 호출하는 데 사용된 명령의 단어들을 담은 리스트여야 합니다. 빈 문자열은 속성을 삭제합니다. 인자가 없으면, 마지막으로 설정된 값을 반환하거나 빈 문자열을 반환합니다. [`wm_command()`](#tkinter.Wm.wm_command "tkinter.Wm.wm_command")는 `command()`의 별칭입니다.

  **deiconify()**
    창을 매핑하여 (아이콘화되지 않은) 일반 형태로 표시합니다. 창이 매핑된 적이 없으면, 처음 매핑될 때 아이콘화되지 않은 상태로 나타나도록 보장합니다. 윈도우에서는 창이 앞으로 올라오고 포커스도 받습니다. [`wm_deiconify()`](#tkinter.Wm.wm_deiconify "tkinter.Wm.wm_deiconify")는 `deiconify()`의 별칭입니다.

  **focusmodel(*model=None*)**
    창의 포커스 모델을 설정하거나 조회합니다. *model*은 `'active'`(포커스가 다른 응용 프로그램에 있더라도, 창이 자신이나 자손을 위해 입력 포커스를 직접 차지합니다)이거나 `'passive'`(창은 창 관리자가 포커스를 주는 것에 의존합니다)입니다. 인자가 없으면, 현재 모델을 반환합니다. 기본값은 `'passive'`이며, 이는 `focus()` 명령이 가정하는 것입니다. [`wm_focusmodel()`](#tkinter.Wm.wm_focusmodel "tkinter.Wm.wm_focusmodel")은 `focusmodel()`의 별칭입니다.

  **forget(*window*)**
    *window*를 화면에서 매핑 해제하여 더는 창 관리자가 관리하지 않게 합니다. 그러면 [`Toplevel`](#tkinter.Toplevel "tkinter.Toplevel")은 [`Frame`](#tkinter.Frame "tkinter.Frame")처럼 취급되지만, `-menu` 구성은 기억되어 위젯이 다시 관리되면 메뉴가 다시 나타납니다. [`wm_forget()`](#tkinter.Wm.wm_forget "tkinter.Wm.wm_forget")은 `forget()`의 별칭입니다.

    [`Pack.forget()`](#tkinter.Pack.forget "tkinter.Pack.forget")과 혼동하지 마세요.

    버전 3.3에 추가.

  **frame()**
    창 관리자가 창을 장식 프레임으로 옮겨 부모를 바꾸었으면, 창을 포함하는 가장 바깥쪽 장식 프레임의 플랫폼별 창 식별자를 반환합니다; 그렇지 않으면 창 자체의 식별자를 반환합니다. [`wm_frame()`](#tkinter.Wm.wm_frame "tkinter.Wm.wm_frame")은 `frame()`의 별칭입니다.

  **geometry(*newGeometry=None*)**
    창의 지오메트리를 설정하거나 조회합니다. *newGeometry*는 `=widthxheight+x+y` 형식이며, 여기서 `=`, `widthxheight`, `+x+y` 위치 중 어느 것이든 생략할 수 있습니다. *width*와 *height*는 픽셀(또는 격자 창의 경우 격자 단위) 단위입니다; `+`가 앞에 오는 위치는 화면의 왼쪽이나 위쪽 가장자리에서 측정되고, `-`가 앞에 오는 위치는 오른쪽이나 아래쪽 가장자리에서 측정됩니다. 창의 가장자리가 해당하는 화면 가장자리를 벗어난 곳에 위치하면, `'200x100+-9+-8'`처럼 오프셋이 음수일 수 있습니다. 빈 문자열은 사용자가 지정한 지오메트리를 취소하고 창이 자연스러운 크기로 돌아가게 합니다. 인자가 없으면, 현재 지오메트리를 `'200x200+10+10'` 형식의 문자열로 반환합니다. [`wm_geometry()`](#tkinter.Wm.wm_geometry "tkinter.Wm.wm_geometry")는 `geometry()`의 별칭입니다.

  **grid(*baseWidth=None*, *baseHeight=None*, *widthInc=None*, *heightInc=None*)**
    창을 격자 창으로 관리하고 격자 단위와 픽셀 사이의 관계를 정의합니다. *baseWidth*와 *baseHeight*는 창이 내부적으로 요청한 크기에 대한 격자 단위의 수이고, *widthInc*와 *heightInc*는 가로 및 세로 격자 단위의 픽셀 크기입니다. 빈 문자열은 격자 관리를 끕니다. 인자가 없으면, 현재 값 네 개의 튜플을 반환하거나, 창이 격자 창이 아니면 `None`을 반환합니다. [`wm_grid()`](#tkinter.Wm.wm_grid "tkinter.Wm.wm_grid")는 `grid()`의 별칭입니다.

    grid 지오메트리 관리자 [`Grid.grid()`](#tkinter.Grid.grid "tkinter.Grid.grid")와 혼동하지 마세요.

  **group(*pathName=None*)**
    관련된 창들로 이루어진 그룹의 리더를 설정하거나 조회합니다. *pathName*은 그룹 리더의 경로명입니다; 예를 들어 창 관리자는 리더가 아이콘화될 때 그룹의 모든 창을 매핑 해제할 수 있습니다. 빈 문자열은 창을 모든 그룹에서 제거합니다. 인자가 없으면, 현재 그룹 리더의 경로명을 반환하거나 빈 문자열을 반환합니다. [`wm_group()`](#tkinter.Wm.wm_group "tkinter.Wm.wm_group")은 `group()`의 별칭입니다.

  **iconbitmap(*bitmap=None*, *default=None*)**
    창 관리자가 창의 아이콘에 사용하는 비트맵을 설정하거나 조회합니다. *bitmap*은 Tk가 받아들이는 표준 형식 중 하나로 비트맵을 지정합니다; 빈 문자열은 현재 아이콘 비트맵을 취소합니다. 인자가 없으면, 현재 아이콘 비트맵의 이름을 반환하거나 빈 문자열을 반환합니다. 윈도우에서 *default* 인자는 자체 아이콘이 없는 모든 최상위 창에 적용되는 아이콘(예를 들어 `.ico` 파일)을 지정합니다. [`wm_iconbitmap()`](#tkinter.Wm.wm_iconbitmap "tkinter.Wm.wm_iconbitmap")은 `iconbitmap()`의 별칭입니다.

  **iconify()**
    창을 아이콘화합니다. 창이 아직 처음 매핑되지 않았으면, 나중에 매핑될 때 아이콘화된 상태로 나타나도록 합니다. [`wm_iconify()`](#tkinter.Wm.wm_iconify "tkinter.Wm.wm_iconify")는 `iconify()`의 별칭입니다.

  **iconmask(*bitmap=None*)**
    아이콘의 마스크로 사용되는 비트맵을 설정하거나 조회합니다([`iconbitmap()`](#tkinter.Wm.iconbitmap "tkinter.Wm.iconbitmap")을 참조하세요). 마스크가 0인 곳에는 아이콘이 표시되지 않습니다; 1인 곳에는 아이콘 비트맵의 해당 비트가 표시됩니다. 빈 문자열은 현재 마스크를 취소합니다. 인자가 없으면, 현재 아이콘 마스크의 이름을 반환하거나 빈 문자열을 반환합니다. [`wm_iconmask()`](#tkinter.Wm.wm_iconmask "tkinter.Wm.wm_iconmask")는 `iconmask()`의 별칭입니다.

  **iconname(*newName=None*)**
    창 관리자가 창의 아이콘 안에 표시하는 이름을 설정하거나 조회합니다. 인자가 없으면, 현재 아이콘 이름을 반환하거나, 설정된 것이 없으면 빈 문자열을 반환합니다(이 경우 창 관리자는 일반적으로 창의 제목을 표시합니다). [`wm_iconname()`](#tkinter.Wm.wm_iconname "tkinter.Wm.wm_iconname")은 `iconname()`의 별칭입니다.

  **iconphoto(*default=False*, images*)**
    *images*로 제공된 하나 이상의 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage") 객체로 창의 제목 표시줄 아이콘을 설정합니다. 창 관리자가 적절한 것을 선택할 수 있도록 크기가 서로 다른 여러 이미지(예를 들어 16x16과 32x32)를 제공할 수 있습니다. 이미지 데이터는 호출 시점의 스냅숏으로 취해집니다; 나중에 이미지를 변경해도 반영되지 않습니다. *default*가 참이면, 앞으로 만들어지는 모든 최상위 창에도 아이콘이 적용됩니다. macOS에서는 첫 번째 이미지만 사용됩니다. [`wm_iconphoto()`](#tkinter.Wm.wm_iconphoto "tkinter.Wm.wm_iconphoto")는 `iconphoto()`의 별칭입니다.

    버전 3.3에 추가.

  **iconposition(*x=None*, *y=None*)**
    창의 아이콘을 어디에 배치해야 하는지에 대한 창 관리자용 힌트를 설정하거나 조회합니다. 빈 문자열은 기존 힌트를 취소합니다. 인자가 없으면, 현재 값 두 개의 튜플을 반환하거나, 적용 중인 힌트가 없으면 `None`을 반환합니다. [`wm_iconposition()`](#tkinter.Wm.wm_iconposition "tkinter.Wm.wm_iconposition")은 `iconposition()`의 별칭입니다.

  **iconwindow(*pathName=None*)**
    창의 아이콘으로 사용되는 창을 설정하거나 조회합니다. 창이 아이콘화되면, *pathName*이 매핑되어 아이콘 역할을 하고, 아이콘화가 해제되면 다시 매핑 해제됩니다. 빈 문자열은 연관을 취소합니다. 인자가 없으면, 현재 아이콘 창의 경로명을 반환하거나 빈 문자열을 반환합니다. 모든 창 관리자가 아이콘 창을 지원하는 것은 아니며, X11이 아닌 플랫폼에서는 이 개념이 의미가 없습니다. [`wm_iconwindow()`](#tkinter.Wm.wm_iconwindow "tkinter.Wm.wm_iconwindow")는 `iconwindow()`의 별칭입니다.

  **manage(*widget*)**
    *widget*을 창 관리자가 제목 표시줄 등으로 장식하는 독립적인 최상위 창으로 만듭니다. [`Frame`](#tkinter.Frame "tkinter.Frame"), [`LabelFrame`](#tkinter.LabelFrame "tkinter.LabelFrame"), [`Toplevel`](#tkinter.Toplevel "tkinter.Toplevel") 위젯만 사용할 수 있습니다([`tkinter.ttk`](tkinter.ttk.md#module-tkinter.ttk "tkinter.ttk: Tk themed widget set") 버전은 허용되지 **않습니다**); 다른 위젯 유형을 전달하면 에러가 발생합니다. [`wm_manage()`](#tkinter.Wm.wm_manage "tkinter.Wm.wm_manage")는 `manage()`의 별칭입니다.

    버전 3.3에 추가.

  **maxsize(*width=None*, *height=None*)**
    창의 최대 허용 치수를 픽셀(또는 격자 창의 경우 격자 단위) 단위로 설정하거나 조회합니다. 창 관리자는 창이 *width*와 *height*보다 커지지 않도록 제한합니다. 인자가 없으면, 현재 최대 너비와 높이의 튜플을 반환합니다. 최대 크기의 기본값은 화면의 크기입니다. [`wm_maxsize()`](#tkinter.Wm.wm_maxsize "tkinter.Wm.wm_maxsize")는 `maxsize()`의 별칭입니다.

  **minsize(*width=None*, *height=None*)**
    창의 최소 허용 치수를 픽셀(또는 격자 창의 경우 격자 단위) 단위로 설정하거나 조회합니다. 창 관리자는 창이 *width*와 *height*보다 작아지지 않도록 제한합니다. 인자가 없으면, 현재 최소 너비와 높이의 튜플을 반환합니다. 최소 크기의 기본값은 각 방향으로 1픽셀입니다. [`wm_minsize()`](#tkinter.Wm.wm_minsize "tkinter.Wm.wm_minsize")는 `minsize()`의 별칭입니다.

  **overrideredirect(*boolean=None*)**
    창의 override-redirect 플래그를 설정하거나 조회합니다. 이 플래그가 설정되면, 창 관리자는 창을 무시합니다: 창은 장식 프레임으로 부모가 바뀌지 않으며, 사용자는 일반적인 창 관리자 컨트롤로 창을 조작할 수 없습니다. 인자가 없으면, 플래그가 설정되어 있는지를 나타내는 불리언을 반환하거나, 설정된 적이 없으면 `None`을 반환합니다. 이 플래그는 창이 처음 매핑되거나 철회 상태에서 다시 매핑될 때만 확실하게 적용됩니다. [`wm_overrideredirect()`](#tkinter.Wm.wm_overrideredirect "tkinter.Wm.wm_overrideredirect")는 `overrideredirect()`의 별칭입니다.

  **positionfrom(*who=None*)**
    창의 현재 위치의 출처를 설정하거나 조회합니다. *who*는 `'program'`이나 `'user'`이며, 위치를 프로그램이 요청했는지 사용자가 요청했는지를 나타냅니다; 빈 문자열은 현재 출처를 취소합니다. 인자가 없으면, 현재 출처를 반환하거나, 설정된 것이 없으면 빈 문자열을 반환합니다. Tk는 명시적으로 `'program'`으로 설정되지 않은 한, [`geometry()`](#tkinter.Wm.geometry "tkinter.Wm.geometry")가 호출될 때 자동으로 출처를 `'user'`로 설정합니다. [`wm_positionfrom()`](#tkinter.Wm.wm_positionfrom "tkinter.Wm.wm_positionfrom")은 `positionfrom()`의 별칭입니다.

  **protocol(*name=None*, *func=None*)**
    *func*를 창 관리자 프로토콜 *name*의 처리기로 등록합니다. *name*은 `'WM_DELETE_WINDOW'`, `'WM_SAVE_YOURSELF'`, `'WM_TAKE_FOCUS'`와 같은 아톰입니다; 그러면 창 관리자가 그 프로토콜의 메시지를 보낼 때마다 *func*가 호출됩니다. Tk는 창을 파괴하는 기본 `WM_DELETE_WINDOW` 처리기를 설치하며, 이 메서드로 이를 대체할 수 있습니다. *func*가 빈 문자열이면, 처리기가 제거됩니다. *name*만 있으면, 등록된 처리기 명령의 이름을 반환하거나, 설정된 것이 없으면 빈 문자열을 반환합니다(기본 `WM_DELETE_WINDOW` 처리기는 보고되지 않습니다); 인자가 없으면, 현재 처리기가 있는 프로토콜의 튜플을 반환합니다. [`wm_protocol()`](#tkinter.Wm.wm_protocol "tkinter.Wm.wm_protocol")은 `protocol()`의 별칭입니다.

  **resizable(*width=None*, *height=None*)**
    사용자가 대화식으로 창의 크기를 조정할 수 있는지를 제어합니다. *width*와 *height*는 창의 너비와 높이를 변경할 수 있는지를 결정하는 불리언 값입니다. 인자가 없으면, 각 방향으로 현재 크기를 조정할 수 있는지를 나타내는 두 개의 `0`/`1` 값의 튜플을 반환합니다. 기본적으로 창은 양방향으로 크기를 조정할 수 있습니다. [`wm_resizable()`](#tkinter.Wm.wm_resizable "tkinter.Wm.wm_resizable")은 `resizable()`의 별칭입니다.

  **sizefrom(*who=None*)**
    창의 현재 크기의 출처를 설정하거나 조회합니다. *who*는 `'program'`이나 `'user'`이며, 크기를 프로그램이 요청했는지 사용자가 요청했는지를 나타냅니다; 빈 문자열은 현재 출처를 취소합니다. 인자가 없으면, 현재 출처를 반환하거나, 설정된 것이 없으면 빈 문자열을 반환합니다. [`wm_sizefrom()`](#tkinter.Wm.wm_sizefrom "tkinter.Wm.wm_sizefrom")은 `sizefrom()`의 별칭입니다.

  **state(*newstate=None*)**
    창의 상태를 설정하거나 조회합니다. 인자가 없으면, 현재 상태를 반환합니다: `'normal'`, `'iconic'`, `'withdrawn'`, `'icon'` 또는 윈도우와 macOS에서만 사용되는 `'zoomed'` 중 하나입니다. `'iconic'`은 아이콘화된 창을 가리키고, `'icon'`은 다른 창의 아이콘 역할을 하는 창을 가리킵니다([`iconwindow()`](#tkinter.Wm.iconwindow "tkinter.Wm.iconwindow")를 참조하세요); `'icon'` 상태는 설정할 수 없습니다. [`wm_state()`](#tkinter.Wm.wm_state "tkinter.Wm.wm_state")는 `state()`의 별칭입니다.

    [`ttk.Widget.state`](tkinter.ttk.md#tkinter.ttk.Widget.state "tkinter.ttk.Widget.state")와 혼동하지 마세요.

  **title(*string=None*)**
    창 관리자가 창의 제목 표시줄에 표시해야 하는 창의 제목을 설정하거나 조회합니다. 인자가 없으면, 현재 제목을 반환합니다. 제목의 기본값은 창의 이름입니다. [`wm_title()`](#tkinter.Wm.wm_title "tkinter.Wm.wm_title")은 `title()`의 별칭입니다.

  **transient(*master=None*)**
    창을 다른 최상위 창의 경로명인 *master*를 대신하여 작동하는 (풀다운 메뉴나 대화 상자와 같은) 임시(transient) 창으로 표시합니다. 빈 문자열은 임시 상태를 해제합니다. 인자가 없으면, 현재 마스터의 경로명을 반환하거나 빈 문자열을 반환합니다. 임시 창은 마스터의 상태 변화를 그대로 따르며, 창 관리자가 다르게 장식할 수 있습니다; 창을 자기 자신의 임시 창으로 만들면 에러입니다. [`wm_transient()`](#tkinter.Wm.wm_transient "tkinter.Wm.wm_transient")는 `transient()`의 별칭입니다.

  **withdraw()**
    창을 화면에서 철회하여, 매핑을 해제하고 창 관리자가 창에 대해 잊게 합니다. 창이 매핑된 적이 없으면, 대신 철회된 상태로 매핑됩니다. 일부 창 관리자가 창 속성의 변경을 알아차리게 하려면, 창을 철회한 다음 (예를 들어 [`deiconify()`](#tkinter.Wm.deiconify "tkinter.Wm.deiconify")로) 다시 매핑해야 하는 경우가 있습니다. [`wm_withdraw()`](#tkinter.Wm.wm_withdraw "tkinter.Wm.wm_withdraw")는 `withdraw()`의 별칭입니다.

**class tkinter.Pack**
  위젯을 컨테이너의 면에 붙여 채워 넣는 방식으로 배열하는 지오메트리 관리자. `Pack` 믹스인은 ([`Widget`](#tkinter.Widget "tkinter.Widget")을 통해) 모든 위젯이 상속하며, *pack* 지오메트리 관리자로 위젯을 관리하는 메서드를 제공합니다. [지오메트리 관리](#tkinter-geometry-management)도 참조하세요.

  참고

  [`Pack`](#tkinter.Pack "tkinter.Pack"), [`Place`](#tkinter.Place "tkinter.Place"), [`Grid`](#tkinter.Grid "tkinter.Grid")는 모두 짧은 메서드 이름 `forget()`, `info()`, `slaves()`, `content()`, `propagate()`를 정의합니다. 위젯에서 이 짧은 이름들은, 실제로 위젯을 관리하는 관리자가 무엇이든 *pack* 관리자의 버전으로 해석됩니다. 메서드 결정 순서에서 `Pack`과 [`Misc`](#tkinter.Misc "tkinter.Misc")가 `Place`와 `Grid`보다 앞서기 때문입니다; 그리고 `configure()`/`config()`는 위젯의 지오메트리가 아니라 옵션을 구성합니다. 특정 지오메트리 관리자에 대해 작업하려면 명시적인 `pack_*`, `grid_*`, `place_*` 메서드(그리고 지오메트리 구성에는 `pack`, `grid`, `place`)를 사용하세요.

  **pack_configure(*cnf={}*, *kw*)**

  **pack(*cnf={}*, *kw*)**
    이미 팩 된 형제들을 기준으로 위치를 정하여 위젯을 컨테이너 안에 팩합니다. 지원되는 옵션은 다음과 같습니다:

    ***side***
      위젯을 컨테이너의 어느 면에 붙여 팩할지: `'top'`(기본값), `'bottom'`, `'left'` 또는 `'right'`.

    ***fill***
      할당된 구획을 채우도록 위젯을 늘릴지: `'none'`(기본값), `'x'`, `'y'` 또는 `'both'`.

    ***expand***
      위젯이 컨테이너의 여분 공간을 모두 차지하도록 확장해야 하는지 여부(불리언, 기본값은 거짓).

    ***anchor***
      구획이 위젯보다 클 때 구획 안에서 위젯을 배치할 위치: `'n'`이나 `'sw'`와 같은 앵커(기본값 `'center'`).

    ***ipadx*, *ipady***
      위젯의 왼쪽과 오른쪽(*ipadx*) 또는 위와 아래(*ipady*)에 추가되는 내부 패딩으로, 화면 거리입니다(기본값 `0`).

    ***padx*, *pady***
      위젯의 왼쪽과 오른쪽(*padx*) 또는 위와 아래(*pady*)에 남겨두는 외부 패딩으로, 화면 거리이거나 양쪽에 대한 두 거리의 쌍입니다(기본값 `0`).

    ***after***
      같은 컨테이너를 사용하여, 팩 순서에서 주어진 위젯 다음에 위젯을 팩합니다.

    ***before***
      같은 컨테이너를 사용하여, 팩 순서에서 주어진 위젯 앞에 위젯을 팩합니다.

    ***in_***
      위젯을 팩할 컨테이너; 기본값은 부모 위젯입니다.

    [`pack()`](#tkinter.Pack.pack "tkinter.Pack.pack"), [`configure()`](#tkinter.Pack.configure "tkinter.Pack.configure"), [`config()`](#tkinter.Pack.config "tkinter.Pack.config")는 `pack_configure()`의 별칭입니다.

  **pack_forget()**
    위젯을 매핑 해제하고 팩 순서에서 제거하며, 팩 옵션을 잊습니다. 나중에 [`pack_configure()`](#tkinter.Pack.pack_configure "tkinter.Pack.pack_configure")로 다시 팩할 수 있습니다. [`forget()`](#tkinter.Pack.forget "tkinter.Pack.forget")은 `pack_forget()`의 별칭입니다. 단, 자체 `forget()` 메서드를 제공하는 [`PanedWindow`](#tkinter.PanedWindow "tkinter.PanedWindow"), [`ttk.Notebook`](tkinter.ttk.md#tkinter.ttk.Notebook "tkinter.ttk.Notebook"), [`ttk.PanedWindow`](tkinter.ttk.md#tkinter.ttk.PanedWindow "tkinter.ttk.PanedWindow")는 예외입니다.

    [`Wm.forget()`](#tkinter.Wm.forget "tkinter.Wm.forget")과 혼동하지 마세요.

  **pack_info()**
    위젯의 현재 팩 옵션의 딕셔너리를 반환합니다. [`info()`](#tkinter.Pack.info "tkinter.Pack.info")는 `pack_info()`의 별칭입니다.

  **pack_propagate()**

  **pack_propagate(*flag*)**
    이 위젯을 컨테이너로 취급하는 [`Misc.pack_propagate()`](#tkinter.Misc.pack_propagate "tkinter.Misc.pack_propagate")와 같습니다: 지오메트리 전파를 활성화하거나 비활성화합니다. [`propagate()`](#tkinter.Pack.propagate "tkinter.Pack.propagate")는 `pack_propagate()`의 별칭입니다.

  **pack_slaves()**
    [`Misc.pack_slaves()`](#tkinter.Misc.pack_slaves "tkinter.Misc.pack_slaves")와 같습니다: 이 위젯에 팩 된 위젯의 리스트를 반환합니다. [`slaves()`](#tkinter.Pack.slaves "tkinter.Pack.slaves")는 `pack_slaves()`의 별칭입니다.

  **pack_content()**
    [`Misc.pack_content()`](#tkinter.Misc.pack_content "tkinter.Misc.pack_content")와 같습니다. [`content()`](#tkinter.Pack.content "tkinter.Pack.content")는 `pack_content()`의 별칭입니다.

    버전 3.15에 추가.

**class tkinter.Place**
  컨테이너 안에서 위젯을 명시적인 위치와 크기로 배치하는 지오메트리 관리자. `Place` 믹스인은 ([`Widget`](#tkinter.Widget "tkinter.Widget")을 통해) 모든 위젯이 상속합니다. [지오메트리 관리](#tkinter-geometry-management)도 참조하세요.

  **place_configure(*cnf={}*, *kw*)**

  **place(*cnf={}*, *kw*)**
    위젯을 컨테이너 안의 절대적 또는 상대적 위치에 배치합니다. 지원되는 옵션은 다음과 같습니다:

    ***x*, *y***
      위젯의 앵커 지점의 절대 가로 및 세로 위치로, 화면 거리입니다(기본값 `0`).

    ***relx*, *rely***
      컨테이너의 너비와 높이에 대한 비율로 나타낸 위젯의 앵커 지점의 가로 및 세로 위치. `0.0`은 왼쪽이나 위쪽 가장자리이고 `1.0`은 오른쪽이나 아래쪽 가장자리입니다. 절대 옵션과 상대 옵션이 모두 제공되면, 그 값들이 합산됩니다.

    ***anchor***
      위젯의 어느 지점이 주어진 위치에 놓이는지: `'n'`이나 `'se'`와 같은 앵커(기본값 `'nw'`).

    ***width*, *height***
      위젯의 절대 너비와 높이로, 화면 거리입니다. 기본적으로 위젯이 요청한 크기가 사용됩니다.

    ***relwidth*, *relheight***
      컨테이너의 너비와 높이에 대한 비율로 나타낸 위젯의 너비와 높이. 절대 옵션과 상대 옵션이 모두 제공되면, 그 값들이 합산됩니다.

    ***bordermode***
      컨테이너의 테두리가 배치에 영향을 주는 방식: `'inside'`(기본값)는 테두리 안쪽 영역을 측정하고, `'outside'`는 테두리를 포함한 영역을 측정하며, `'ignore'`는 공식 X 영역을 사용합니다.

    ***in_***
      위젯이 배치되는 기준이 되는 컨테이너; 위젯의 부모이거나 부모의 자손이어야 하며, 기본값은 부모입니다.

    [`place()`](#tkinter.Place.place "tkinter.Place.place"), [`configure()`](#tkinter.Place.configure "tkinter.Place.configure"), [`config()`](#tkinter.Place.config "tkinter.Place.config")는 `place_configure()`의 별칭입니다.

  **place_forget()**
    위젯을 매핑 해제하고 배치에서 제거하며, place 옵션을 잊습니다.

  **place_info()**
    위젯의 현재 place 옵션의 딕셔너리를 반환합니다.

  **place_slaves()**
    [`Misc.place_slaves()`](#tkinter.Misc.place_slaves "tkinter.Misc.place_slaves")와 같습니다: 이 위젯에 place로 배치된 위젯의 리스트를 반환합니다.

  **place_content()**
    [`Misc.place_content()`](#tkinter.Misc.place_content "tkinter.Misc.place_content")와 같습니다.

    버전 3.15에 추가.

**class tkinter.Grid**
  컨테이너 안에서 위젯을 행과 열의 2차원 격자로 배열하는 지오메트리 관리자. `Grid` 믹스인은 ([`Widget`](#tkinter.Widget "tkinter.Widget")을 통해) 모든 위젯이 상속합니다. [지오메트리 관리](#tkinter-geometry-management)도 참조하세요.

  **grid_configure(*cnf={}*, *kw*)**

  **grid(*cnf={}*, *kw*)**
    위젯을 컨테이너 격자의 셀에 배치합니다.

    [`Wm.grid()`](#tkinter.Wm.grid "tkinter.Wm.grid")와 혼동하지 마세요.

    지원되는 옵션은 다음과 같습니다:

    ***row*, *column***
      위젯을 배치할 셀의 행과 열로, `0`부터 셉니다. *column*의 기본값은 같은 `grid_configure()` 호출에서 이전에 배치된 위젯 다음의 열(또는 `0`)이고, *row*의 기본값은 다음 빈 행입니다.

    ***rowspan*, *columnspan***
      위젯이 걸쳐야 하는 행과 열의 수(기본값 `1`).

    ***sticky***
      셀이 위젯보다 클 때 위젯을 배치하거나 늘리는 방법: `'n'`, `'s'`, `'e'`, `'w'` 문자를 0개 이상 포함하는 문자열로, 위젯이 달라붙는 셀의 면을 지정합니다. `'n'`과 `'s'`(또는 `'e'`와 `'w'`)를 모두 지정하면 셀의 높이(또는 너비)를 채우도록 위젯이 늘어납니다. 기본값은 `''`이며, 위젯을 요청된 크기로 중앙에 배치합니다.

    ***ipadx*, *ipady***
      위젯의 왼쪽과 오른쪽(*ipadx*) 또는 위와 아래(*ipady*)에 추가되는 내부 패딩으로, 화면 거리입니다(기본값 `0`).

    ***padx*, *pady***
      위젯의 왼쪽과 오른쪽(*padx*) 또는 위와 아래(*pady*)에 남겨두는 외부 패딩으로, 화면 거리이거나 양쪽에 대한 두 거리의 쌍입니다(기본값 `0`).

    ***in_***
      위젯을 배치할 격자가 있는 컨테이너; 기본값은 부모 위젯입니다.

    [`grid()`](#tkinter.Grid.grid "tkinter.Grid.grid"), [`configure()`](#tkinter.Grid.configure "tkinter.Grid.configure"), [`config()`](#tkinter.Grid.config "tkinter.Grid.config")는 `grid_configure()`의 별칭입니다.

  **grid_forget()**
    위젯을 매핑 해제하고 격자에서 제거하며, grid 옵션을 잊습니다.

  **grid_remove()**
    위젯을 매핑 해제하고 격자에서 제거하지만, 다시 grid로 배치되면 같은 셀로 복원되도록 grid 옵션을 기억합니다.

  **grid_info()**
    위젯의 현재 grid 옵션의 딕셔너리를 반환합니다.

  **grid_bbox(*column=None*, *row=None*, *col2=None*, *row2=None*)**
    [`Misc.grid_bbox()`](#tkinter.Misc.grid_bbox "tkinter.Misc.grid_bbox")와 같습니다. [`bbox()`](#tkinter.Grid.bbox "tkinter.Grid.bbox")는 `grid_bbox()`의 별칭입니다. 단, 자체 `bbox()` 메서드를 제공하는 [`Canvas`](#tkinter.Canvas "tkinter.Canvas"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox"), [`Text`](#tkinter.Text "tkinter.Text"), [`ttk.Entry`](tkinter.ttk.md#tkinter.ttk.Entry "tkinter.ttk.Entry"), [`ttk.Treeview`](tkinter.ttk.md#tkinter.ttk.Treeview "tkinter.ttk.Treeview")는 예외입니다.

  **grid_columnconfigure(*index*, *cnf={}*, *kw*)**
    [`Misc.grid_columnconfigure()`](#tkinter.Misc.grid_columnconfigure "tkinter.Misc.grid_columnconfigure")와 같습니다: 격자 열의 옵션(*weight*, *minsize*, *pad*, *uniform*과 같은)을 조회하거나 설정합니다. [`columnconfigure()`](#tkinter.Grid.columnconfigure "tkinter.Grid.columnconfigure")는 `grid_columnconfigure()`의 별칭입니다.

  **grid_rowconfigure(*index*, *cnf={}*, *kw*)**
    [`Misc.grid_rowconfigure()`](#tkinter.Misc.grid_rowconfigure "tkinter.Misc.grid_rowconfigure")와 같습니다: 격자 행의 옵션을 조회하거나 설정합니다. [`rowconfigure()`](#tkinter.Grid.rowconfigure "tkinter.Grid.rowconfigure")는 `grid_rowconfigure()`의 별칭입니다.

  **grid_location(*x*, *y*)**
    [`Misc.grid_location()`](#tkinter.Misc.grid_location "tkinter.Misc.grid_location")과 같습니다: *x*, *y*에 있는 픽셀을 덮는 셀의 `(column, row)`를 반환합니다. [`location()`](#tkinter.Grid.location "tkinter.Grid.location")은 `grid_location()`의 별칭입니다.

  **grid_size()**
    [`Misc.grid_size()`](#tkinter.Misc.grid_size "tkinter.Misc.grid_size")와 같습니다: 격자의 크기를 나타내는 `(columns, rows)` 튜플을 반환합니다. [`size()`](#tkinter.Grid.size "tkinter.Grid.size")는 `grid_size()`의 별칭입니다. 단, 자체 `size()` 메서드를 제공하는 [`Listbox`](#tkinter.Listbox "tkinter.Listbox") 위젯은 예외입니다.

  **grid_propagate()**

  **grid_propagate(*flag*)**
    [`Misc.grid_propagate()`](#tkinter.Misc.grid_propagate "tkinter.Misc.grid_propagate")와 같습니다.

  **grid_slaves(*row=None*, *column=None*)**
    [`Misc.grid_slaves()`](#tkinter.Misc.grid_slaves "tkinter.Misc.grid_slaves")와 같습니다: 격자에서 관리되는 위젯을 반환하며, 선택적으로 *row* 및/또는 *column*으로 제한합니다.

  **grid_content(*row=None*, *column=None*)**
    [`Misc.grid_content()`](#tkinter.Misc.grid_content "tkinter.Misc.grid_content")와 같습니다.

    버전 3.15에 추가.

**class tkinter.XView**
  [`Entry`](#tkinter.Entry "tkinter.Entry"), [`Canvas`](#tkinter.Canvas "tkinter.Canvas"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Text`](#tkinter.Text "tkinter.Text"), [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox")와 같은 위젯이 공유하는 가로 스크롤 인터페이스를 제공하는 믹스인. 위젯의 [`xview()`](#tkinter.XView.xview "tkinter.XView.xview") 메서드는 가로 [`Scrollbar`](#tkinter.Scrollbar "tkinter.Scrollbar")의 *command*로 등록됩니다.

  **xview(args*)**
    뷰의 가로 위치를 조회하거나 변경합니다. 인자가 없으면, 문서에서 현재 보이는 부분을 나타내는 0과 1 사이의 두 비율로 이루어진 튜플 `(first, last)`를 반환합니다. 그렇지 않으면 인자는 Tk `xview` 위젯 명령에 전달되며, 보통 스크롤 막대가 생성합니다; [`xview_moveto()`](#tkinter.XView.xview_moveto "tkinter.XView.xview_moveto")와 [`xview_scroll()`](#tkinter.XView.xview_scroll "tkinter.XView.xview_scroll")이 더 편리한 인터페이스를 제공합니다.

  **xview_moveto(*fraction*)**
    문서 전체 너비의 *fraction*만큼이 왼쪽 화면 밖에 있도록 뷰를 조정합니다. *fraction*은 0과 1 사이의 숫자입니다.

  **xview_scroll(*number*, *what*)**
    뷰를 *number* 단위만큼 왼쪽이나 오른쪽으로 이동합니다. *what*은 `'units'`나 `'pages'`입니다; 음수 *number*는 왼쪽으로 스크롤하고 양수는 오른쪽으로 스크롤합니다. [`Text`](#tkinter.Text "tkinter.Text") 위젯은 `'pixels'`도 받아들이며, 이때 *number*는 `'1i'`와 같은 화면 거리일 수 있습니다.

**class tkinter.YView**
  [`Canvas`](#tkinter.Canvas "tkinter.Canvas"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Text`](#tkinter.Text "tkinter.Text")와 같은 위젯이 공유하는 세로 스크롤 인터페이스를 제공하는 믹스인. 위젯의 [`yview()`](#tkinter.YView.yview "tkinter.YView.yview") 메서드는 세로 [`Scrollbar`](#tkinter.Scrollbar "tkinter.Scrollbar")의 *command*로 등록됩니다.

  **yview(args*)**
    뷰의 세로 위치를 조회하거나 변경합니다. 인자가 없으면, 문서에서 현재 보이는 부분을 나타내는 0과 1 사이의 두 비율로 이루어진 튜플 `(first, last)`를 반환합니다. 그렇지 않으면 인자는 Tk `yview` 위젯 명령에 전달되며, 보통 스크롤 막대가 생성합니다; [`yview_moveto()`](#tkinter.YView.yview_moveto "tkinter.YView.yview_moveto")와 [`yview_scroll()`](#tkinter.YView.yview_scroll "tkinter.YView.yview_scroll")이 더 편리한 인터페이스를 제공합니다.

  **yview_moveto(*fraction*)**
    문서 전체 높이의 *fraction*만큼이 위쪽 화면 밖에 있도록 뷰를 조정합니다. *fraction*은 0과 1 사이의 숫자입니다.

  **yview_scroll(*number*, *what*)**
    뷰를 *number* 단위만큼 위나 아래로 이동합니다. *what*은 `'units'`나 `'pages'`입니다; 음수 *number*는 위로 스크롤하고 양수는 아래로 스크롤합니다. [`Text`](#tkinter.Text "tkinter.Text") 위젯은 `'pixels'`도 받아들이며, 이때 *number*는 `'1i'`와 같은 화면 거리일 수 있습니다.

**class tkinter.BaseWidget(*master*, *widgetName*, *cnf={}*, *kw={}*, *extra=()*)**
  모든 위젯의 내부 베이스 클래스. [`Misc`](#tkinter.Misc "tkinter.Misc")를 상속하고 하부 Tk 위젯을 만드는 장치를 추가합니다; 응용 프로그램 코드는 일반적으로 `BaseWidget`의 인스턴스를 직접 만들기보다 [`Widget`](#tkinter.Widget "tkinter.Widget")이나 구상 위젯 클래스를 사용합니다.

  **destroy()**
    이 위젯과 모든 자식을 파괴하여, 해당하는 Tk 위젯을 제거하고 연관된 Tcl 명령을 삭제합니다.

**class tkinter.Widget(*master*, *widgetName*, *cnf={}*, *kw={}*, *extra=()*)**
  표준 위젯의 내부 베이스 클래스. [`BaseWidget`](#tkinter.BaseWidget "tkinter.BaseWidget")을 지오메트리 관리자 믹스인 [`Pack`](#tkinter.Pack "tkinter.Pack"), [`Place`](#tkinter.Place "tkinter.Place"), [`Grid`](#tkinter.Grid "tkinter.Grid")와 결합하여, 모든 위젯을 세 가지 지오메트리 관리자 중 어느 것으로도 관리할 수 있게 합니다. 구상 위젯 클래스([`Button`](#tkinter.Button "tkinter.Button"), [`Label`](#tkinter.Label "tkinter.Label") 등)는 `Widget`에서 파생됩니다.

### 최상위 위젯

**class tkinter.Tk(*screenName=None*, *baseName=None*, *className='Tk'*, *useTk=True*, *sync=False*, *use=None*)**
  최상위 Tk 위젯을 만들고 이 위젯에 대한 Tcl 인터프리터를 초기화합니다. 이 위젯은 일반적으로 응용 프로그램의 주 창입니다. 인스턴스마다 고유한 Tcl 인터프리터가 연결됩니다. [`Misc`](#tkinter.Misc "tkinter.Misc")와 [`Wm`](#tkinter.Wm "tkinter.Wm")을 상속합니다.

  Tk 서브 시스템을 초기화하지 않고 Tcl 인터프리터를 만들려면, 대신 [`Tcl()`](#tkinter.Tcl "tkinter.Tcl") 팩토리 함수를 사용하세요.

  [`Tk`](#tkinter.Tk "tkinter.Tk") 클래스는 일반적으로 모든 기본값을 사용하여 인스턴스를 만듭니다. 그러나 현재 다음 키워드 인자가 인식됩니다:

  ***screenName***
    (문자열로) 제공되면, `DISPLAY` 환경 변수를 설정합니다. (X11 전용)

  ***baseName***
    프로파일 파일의 이름. 기본적으로, *baseName*은 프로그램 이름(`sys.argv[0]`)에서 파생됩니다.

  ***className***
    위젯 클래스의 이름. 프로파일 파일로 사용되며 Tcl을 호출하는 이름(*interp*의 *argv0*)으로도 사용됩니다.

  ***useTk***
    `True`이면 Tk 서브 시스템을 초기화합니다. [`tkinter.Tcl()`](#tkinter.Tcl "tkinter.Tcl") 함수는 이것을 `False`로 설정합니다.

  ***sync***
    `True`이면 모든 X 서버 명령을 동기적으로 실행하여, 에러가 즉시 보고되도록 합니다. 디버깅에 사용할 수 있습니다. (X11 전용)

  ***use***
    응용 프로그램을 독립적인 최상위 창으로 만드는 대신, 응용 프로그램을 내장할 창의 *id*를 지정합니다. *id*는 최상위 위젯의 -use 옵션 값과 같은 방식으로 지정해야 합니다(즉, [`winfo_id()`](#tkinter.Misc.winfo_id "tkinter.Misc.winfo_id")가 반환하는 것과 같은 형식입니다).

    일부 플랫폼에서는 *id*가 -container 옵션이 활성화된 Tk 프레임이나 최상위 창을 가리키는 경우에만 올바르게 작동함에 유의하세요.

  [`Tk`](#tkinter.Tk "tkinter.Tk")는 `.className.tcl`과 `.baseName.tcl`이라는 이름의 프로파일 파일을 읽어 Tcl 인터프리터에서 해석하고, `.className.py`와 `.baseName.py`의 내용에 대해 [`exec()`](../builtins/functions.md#exec "exec")를 호출합니다. 프로파일 파일의 경로는 `HOME` 환경 변수이거나, 정의되어 있지 않으면 [`os.curdir`](os.md#os.curdir "os.curdir")입니다.

  참고

  윈도우에서 Tcl 인터프리터를 만들면([`Tk`](#tkinter.Tk "tkinter.Tk")의 인스턴스를 만들거나 [`Tcl()`](#tkinter.Tcl "tkinter.Tcl")을 호출하여), 프로세스의 `HOME` 환경 변수가 아직 설정되어 있지 않은 경우 `%HOMEDRIVE%%HOMEPATH%`(또는 `USERPROFILE`, 또는 `c:\`)로 설정됩니다. 이것은 Tcl이 하는 일이며, `HOME`을 읽는 다른 코드에 영향을 줄 수 있습니다.

  **tk**
    [`Tk`](#tkinter.Tk "tkinter.Tk")의 인스턴스를 만들어 생성된 Tk 응용 프로그램 객체. Tcl 인터프리터에 대한 접근을 제공합니다. `Tk`의 같은 인스턴스에 연결된 각 위젯은 [`tk`](#tkinter.Tk.tk "tkinter.Tk.tk") 어트리뷰트의 값이 같습니다.

  **master**
    이 위젯을 포함하는 위젯 객체. [`Tk`](#tkinter.Tk "tkinter.Tk")의 경우, 주 창이기 때문에 `master`는 [`None`](../builtins/constants.md#None "None")입니다. *master*와 *parent*라는 용어는 비슷하며 때로는 인자 이름으로 서로 바꿔서 사용됩니다; 그러나 [`winfo_parent()`](#tkinter.Misc.winfo_parent "tkinter.Misc.winfo_parent")를 호출하면 위젯 이름의 문자열이 반환되지만 `master`는 객체를 반환합니다. *parent*/*child*는 트리와 같은 관계를 반영하고 *master*(또는 *container*)/*content*는 컨테이너 구조를 반영합니다.

  **children**
    자식 위젯 이름을 키로 하고 자식 인스턴스 객체를 값으로 하는 [`dict`](../builtins/stdtypes.md#dict "dict")로 표현한 이 위젯의 직계 자손들.

  **destroy()**
    이 위젯과 모든 자손 위젯을 파괴하고, 주 창의 경우 하부 Tcl 인터프리터에 대한 연결을 종료합니다.

  **loadtk()**
    Tk 서브 시스템의 로드와 초기화를 마칩니다. 이는 인터프리터가 Tk 없이 만들어진 경우(예를 들어 [`Tcl()`](#tkinter.Tcl "tkinter.Tcl")을 통해)에만 필요합니다; *useTk*가 참이면 자동으로 호출됩니다.

  **readprofile(*baseName*, *className*)**
    사용자의 프로파일 파일 `.className.tcl`과 `.baseName.tcl`을 읽어 Tcl 인터프리터에서 실행하고, 해당하는 `.className.py`와 `.baseName.py` 파일을 실행합니다. 초기화 중에 호출됩니다; 위의 생성자 설명을 참조하세요.

  **report_callback_exception(*exc*, *val*, *tb*)**
    콜백 예외를 보고합니다. 예외가 Tkinter 콜백 밖으로 전파될 때 호출됩니다; *exc*, *val*, *tb*는 [`sys.exc_info()`](sys.md#sys.exc_info "sys.exc_info")가 반환하는 것과 같은 예외 형, 값, 트레이스백입니다. 기본 구현은 트레이스백을 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")로 인쇄합니다. 예를 들어 트레이스백을 대화 상자에 표시하는 것처럼, 에러 처리를 사용자 정의하기 위해 재정의할 수 있습니다.

**class tkinter.Toplevel(*master=None*, *cnf={}*, *kw*)**
  `Toplevel` 위젯은 최상위 창으로, X 부모가 논리적 부모가 아니라 화면의 루트 창이라는 점을 제외하면 [`Frame`](#tkinter.Frame "tkinter.Frame")과 비슷합니다. 주된 목적은 대화 상자와 다른 위젯 모음의 컨테이너 역할을 하는 것입니다; 눈에 보이는 기능은 배경과 선택적인 3차원 테두리뿐입니다. 주목할 만한 옵션으로는 [`Menu`](#tkinter.Menu "tkinter.Menu")를 창의 메뉴 막대로 설치하는 *menu*가 있습니다. [`BaseWidget`](#tkinter.BaseWidget "tkinter.BaseWidget")과 [`Wm`](#tkinter.Wm "tkinter.Wm")을 상속하므로, 최상위 창은 창 관리자가 관리합니다. 옵션의 전체 목록은 Tk `toplevel` 매뉴얼 페이지를 참조하세요.

### 위젯 클래스

**class tkinter.Button(*master=None*, *cnf={}*, *kw*)**
  `Button` 위젯은 텍스트 문자열, 비트맵 또는 이미지를 표시하고, 사용자가 누르면(버튼 위에서 마우스 버튼 1을 클릭하거나, 버튼에 포커스가 있을 때 스페이스 키를 눌러) 명령을 호출합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 표준 위젯 옵션 외에도, 버튼은 *command*(버튼을 누를 때 호출되는 콜백), *textvariable*, *state*, *default*와 같이 Tk `button` 매뉴얼 페이지에 설명된 옵션을 받아들입니다.

  **invoke()**
    버튼과 연관된 명령이 있으면 호출하고 그 결과를 반환하며, 버튼과 연관된 명령이 없으면 빈 문자열을 반환합니다. 버튼의 상태가 `disabled`이면 무시됩니다.

  **flash()**
    활성 색상과 일반 색상을 번갈아 가며 여러 번 다시 표시하여 버튼을 깜박이게 합니다. 깜박임이 끝나면 버튼은 메서드가 호출되었을 때와 같은 일반 또는 활성 상태로 남습니다. 버튼의 상태가 `disabled`이면 무시됩니다.

**class tkinter.Canvas(*master=None*, *cnf={}*, *kw*)**
  `Canvas` 위젯은 구조화된 그래픽을 구현합니다. 호, 선, 타원, 다각형, 직사각형, 텍스트, 비트맵, 이미지, 포함된 창과 같은 *항목*을 원하는 수만큼 표시하며, 이들을 그리고, 옮기고, 색을 바꾸고, 이벤트에 바인딩할 수 있습니다. [`Widget`](#tkinter.Widget "tkinter.Widget"), [`XView`](#tkinter.XView "tkinter.XView"), [`YView`](#tkinter.YView "tkinter.YView")를 상속하므로, [`xview()`](#tkinter.XView.xview "tkinter.XView.xview")와 [`yview()`](#tkinter.YView.yview "tkinter.YView.yview")를 사용하여 뷰를 가로와 세로로 스크롤할 수 있습니다. 위젯 옵션과 항목 옵션의 전체 목록은 Tk `canvas` 매뉴얼 페이지를 참조하세요.

  각 항목에는 만들어질 때 할당되는 고유한 정수 *id*와 0개 이상의 문자열 *태그*가 있습니다. 태그는 정수 형태가 아닌 임의의 문자열입니다; 같은 태그를 여러 항목이 공유할 수 있어서, 태그는 항목을 그룹화하는 데 편리합니다. 특수 태그 `'all'`은 캔버스의 모든 항목과 일치하고, `'current'`는 마우스 포인터 아래의 가장 위에 있는 항목과 일치합니다. 대부분의 메서드는 *tagOrId* 인자를 받는데, 단일 항목을 지정하는 정수 id이거나, 0개 이상의 항목을 지정하는 태그일 수 있습니다; Tk `canvas` 매뉴얼 페이지에 설명된 대로, 태그는 연산자 `&&`, `||`, `^`, `!`와 괄호로 결합한 태그들의 논리 표현식일 수도 있습니다. 단일 항목에 작용하는 메서드에 여러 항목과 일치하는 *tagOrId*가 제공되면, 일반적으로 디스플레이 리스트에서 일치하는 가장 아래의 항목을 사용합니다.

  항목들은 그리는 순서를 결정하는 *디스플레이 리스트*에 보관됩니다: 리스트에서 뒤에 있는 항목이 앞에 있는 항목 위에 그려집니다. 새로 만든 항목은 리스트의 맨 위에 놓입니다; 순서는 [`tag_raise()`](#tkinter.Canvas.tag_raise "tkinter.Canvas.tag_raise")와 [`tag_lower()`](#tkinter.Canvas.tag_lower "tkinter.Canvas.tag_lower")로 변경할 수 있습니다.

  **create_arc(args*, *kw*)**

  **create_bitmap(args*, *kw*)**

  **create_image(args*, *kw*)**

  **create_line(args*, *kw*)**

  **create_oval(args*, *kw*)**

  **create_polygon(args*, *kw*)**

  **create_rectangle(args*, *kw*)**

  **create_text(args*, *kw*)**

  **create_window(args*, *kw*)**
    해당하는 유형의 새 항목을 만들고 그 정수 id를 반환합니다. 각 메서드는 `create_TYPE(coord..., **options)`와 같이 호출됩니다: 앞쪽의 위치 인자는 항목을 정의하는 좌표를 제공하고(개별 숫자로, 숫자들의 단일 시퀀스로, 또는 좌표 쌍으로), 키워드 인자는 항목별 옵션을 설정합니다. 좌표와 화면 거리는 (픽셀로 해석되는) 숫자나 단위 접미사(밀리미터, 센티미터, 인치, 프린터 포인트를 나타내는 `'m'`, `'c'`, `'i'`, `'p'`)가 붙은 문자열로 제공할 수 있지만, 항상 픽셀 단위로 저장되고 반환됩니다.

    항목 유형은 다음과 같습니다: `arc`(타원의 일부인 호 모양 영역으로, 둘러싸는 직사각형의 대각선으로 마주 보는 두 모서리 `x1, y1, x2, y2`로 정의됩니다); `bitmap`(점 `x, y`에 배치되는 두 가지 색상의 비트맵); `image`(점 `x, y`에 배치되는 Tk 이미지); `line`(점 `x1, y1, ..., xn, yn`을 지나는 선이나 곡선); `oval`(직사각형 `x1, y1, x2, y2`에 내접하는 원이나 타원); `polygon`(점 `x1, y1, ..., xn, yn`을 지나는 닫힌 다각형); `rectangle`(모서리가 `x1, y1, x2, y2`인 직사각형); `text`(점 `x, y`에 배치되는 텍스트 문자열); 그리고 `window`(*window* 옵션으로 지정하여 캔버스의 점 `x, y`에 포함되는 자식 위젯).

    대부분의 항목 유형은 공통된 *표준 항목 옵션* 집합과 각 유형에 고유한 몇 가지 옵션을 받아들입니다. 옵션 이름은 앞의 하이픈 없이 키워드 인자로 전달합니다.

    표준 항목 옵션은 다음과 같습니다:

    ***fill***
      항목의 내부를 채우거나 *line* 항목 또는 *text* 항목의 문자를 그리는 데 사용되는 색상. 빈 문자열(*line*과 *text*를 제외한 모든 유형의 기본값)은 항목을 채우지 않은 채로 둡니다.

    ***outline***
      항목의 외곽선을 그리는 데 사용되는 색상. 빈 문자열은 외곽선을 그리지 않습니다.

    ***width***
      외곽선의 너비로, 기본값은 `1.0`입니다. *outline*이 비어 있으면 효과가 없습니다.

    ***dash***
      외곽선의 대시 패턴으로, 픽셀 단위의 선분 길이의 시퀀스나 `'.'`, `','`, `'-'`, `'_'`, 스페이스 문자로 이루어진 문자열로 제공합니다. 빈 패턴(기본값)은 실선 외곽선을 그립니다.

    ***dashoffset***
      *dash* 패턴 안으로 들어가는 픽셀 단위의 시작 오프셋. *dash* 패턴이 없으면 무시됩니다.

    ***stipple***
      항목을 채울 때 점묘(stipple) 패턴으로 사용되는 비트맵. X11에서만 제대로 지원됩니다.

    ***outlinestipple***
      외곽선을 그릴 때 점묘(stipple) 패턴으로 사용되는 비트맵. *outline*이 비어 있으면 효과가 없습니다.

    ***offset*, *outlineoffset***
      채우기와 외곽선 점묘 패턴의 오프셋으로, `'x,y'` 또는 `'n'`, `'se'`, `'center'`와 같은 면으로 제공합니다. 점묘 오프셋은 X11에서만 지원됩니다.

    ***state***
      이 항목에 대해 캔버스 상태를 재정의합니다; `'normal'`, `'disabled'`, `'hidden'` 중 하나입니다.

    ***tags***
      항목과 연관시킬 단일 태그나 태그의 시퀀스로, 기존 태그를 대체합니다.

    이 옵션들 중 다수에는 *active…*와 *disabled…* 변형(*activefill*, *disabledfill*, *activewidth*, *disableddash*, *activeoutline*, *disabledstipple*과 같은)이 있으며, 항목이 (마우스 포인터 아래에 있는) 활성 항목이거나 비활성화된 상태일 때 기본 옵션을 재정의합니다.

    다음 항목 유형은 추가 옵션을 지원합니다.

    `arc` 항목의 경우:

    ***start***
      호의 각도 범위의 시작으로, 3시 방향에서 시계 반대 방향으로 측정한 도 단위입니다.

    ***extent***
      각도 범위의 크기로, *start*에서 시계 반대 방향으로 잰 도 단위입니다.

    ***style***
      호를 그리는 방법: `'pieslice'`(기본값), `'chord'` 또는 `'arc'`.

    `line` 항목의 경우:

    ***arrow***
      화살촉을 그릴 위치: `'none'`(기본값), `'first'`, `'last'` 또는 `'both'`.

    ***arrowshape***
      화살촉의 모양을 설명하는 세 개의 거리의 시퀀스.

    ***capstyle***
      선의 끝을 그리는 방법: `'butt'`(기본값), `'projecting'` 또는 `'round'`.

    ***joinstyle***
      선의 꼭짓점을 그리는 방법: `'round'`(기본값), `'bevel'` 또는 `'miter'`.

    ***smooth***
      평활화 방법: 평활화하지 않으려면 거짓 값(기본값), 선을 곡선으로 그리려면 `'true'`/`'bezier'` 또는 `'raw'`.

    ***splinesteps***
      *smooth*가 활성화되었을 때 각 스플라인을 근사하는 선분의 수.

    `polygon` 항목의 경우:

    ***joinstyle*, *smooth*, *splinesteps***
      `line` 항목에서와 같지만, 다각형의 외곽선에 적용됩니다.

    `text` 항목의 경우:

    ***text***
      표시할 문자열; 줄 바꿈 문자는 새 줄을 시작합니다.

    ***font***
      텍스트에 사용되는 글꼴.

    ***justify***
      줄을 정렬하는 방법: `'left'`(기본값), `'right'` 또는 `'center'`.

    ***anchor***
      텍스트가 지점을 기준으로 배치되는 방식으로, 기본값은 `'center'`입니다.

    ***width***
      최대 줄 길이; 0이 아니면, 줄이 공백에서 줄 바꿈 됩니다.

    ***angle***
      텍스트를 배치 지점을 중심으로 시계 반대 방향으로 몇 도 회전할지로, `0.0`에서 `360.0`까지입니다(기본값 `0.0`).

    ***underline***
      밑줄을 그을 문자의 인덱스, 또는 없으면 `-1`.

    `bitmap` 항목의 경우:

    ***bitmap***
      표시할 비트맵.

    ***anchor***
      비트맵이 지점을 기준으로 배치되는 방식.

    ***background*, *foreground***
      비트맵의 `0`과 `1` 픽셀에 사용되는 색상; 빈 *background*는 `0` 픽셀을 투명하게 만듭니다. 둘 다 *active…*와 *disabled…* 변형이 있으며, *bitmap*에는 *activebitmap*과 *disabledbitmap* 변형이 있습니다.

    `image` 항목의 경우:

    ***image***
      표시할 Tk 이미지로, 이전에 이미지 프로토콜로 만든 것입니다.

    ***anchor***
      이미지가 지점을 기준으로 배치되는 방식.

    두 옵션 모두 활성 상태와 비활성화된 상태에서 사용되는 *active…*와 *disabled…* 변형(*activeimage*, *disabledimage*)이 있습니다.

    `window` 항목의 경우:

    ***window***
      포함할 위젯; 캔버스나 그 조상 중 하나의 자식이어야 하며, 최상위 창일 수 없습니다.

    ***anchor***
      창이 지점을 기준으로 배치되는 방식.

    ***width*, *height***
      창에 할당할 크기; 0(기본값)이면, 창은 요청한 크기를 갖게 됩니다.

    `oval`과 `rectangle` 항목에는 유형별 옵션이 없습니다; 표준 항목 옵션만 사용합니다.

    참고

    Tk 8.6은 `text` 항목에 *angle* 옵션을 추가했습니다.

  **coords(*tagOrId*)**

  **coords(*tagOrId*, *coordList*, */*)**

  **coords(*tagOrId*, */*, coordList*)**
    항목의 좌표를 조회하거나 수정합니다. *tagOrId*만 있으면, *tagOrId*로 주어진 항목(여러 항목과 일치하면 첫 번째로 일치하는 항목)의 부동 소수점 좌표의 리스트를 반환합니다. 새 좌표가 제공되면, 그 항목의 좌표를 새 좌표로 대체합니다; `create_*` 메서드와 마찬가지로, 좌표는 개별 숫자로, 단일 시퀀스로, 또는 좌표 쌍으로 제공할 수 있습니다. 반환되는 좌표는 지정할 때 사용한 단위와 관계없이 항상 픽셀 단위입니다; 직사각형, 타원, 호의 경우 왼쪽, 위, 오른쪽, 아래의 순서입니다.

    버전 3.12에서 변경: 이제 인자가 평탄화됩니다: `create_*` 메서드와 마찬가지로, 좌표를 개별 인자로, 단일 시퀀스로, 또는 쌍으로 묶어서 제공할 수 있습니다.

  **move(*tagOrId*, *xAmount*, *yAmount*, */*)**
    *tagOrId*로 주어진 각 항목의 모든 x 좌표에 *xAmount*를, 모든 y 좌표에 *yAmount*를 더하여 캔버스 좌표 공간에서 항목을 옮깁니다.

  **moveto(*tagOrId*, *x=''*, *y=''*)**
    일치하는 가장 아래 항목의 첫 번째 좌표 쌍(경계 상자의 왼쪽 위 모서리)이 위치 (*x*, *y*)에 오도록 *tagOrId*로 주어진 항목들을 옮깁니다. *x*나 *y*는 빈 문자열일 수 있으며, 이 경우 해당 좌표는 바뀌지 않습니다. 일치하는 모든 항목은 서로에 대한 상대적인 위치를 유지합니다.

    버전 3.8에 추가.

  **scale(*tagOrId*, *xOrigin*, *yOrigin*, *xScale*, *yScale*, */*)**
    *tagOrId*로 주어진 모든 항목의 좌표를 캔버스 좌표 공간에서 다시 스케일링합니다. 각 x 좌표는 *xOrigin*으로부터의 거리가 *xScale* 배로 바뀌도록 조정되고, 각 y 좌표는 *yOrigin*으로부터의 거리가 *yScale* 배로 바뀌도록 조정됩니다(배율이 `1.0`이면 좌표가 바뀌지 않습니다).

  **delete(tagOrIds*)**
    *tagOrIds* 인자로 주어진 각 항목을 삭제합니다.

  **dchars(*tagOrId*, *first*, */*)**

  **dchars(*tagOrId*, *first*, *last*, */*)**
    *tagOrId*로 주어진 각 항목에서 *first*부터 *last*까지(*last* 포함) 범위의 문자(text 항목의 경우)나 좌표(line과 polygon 항목의 경우)를 삭제합니다; *last*의 기본값은 *first*입니다. 인덱싱을 지원하지 않는 항목은 이 연산을 무시합니다.

  **insert(*tagOrId*, *beforeThis*, *string*, */*)**
    *tagOrId*로 주어진 각 항목에서 인덱스가 *beforeThis*인 문자나 좌표 바로 앞에 *string*을 삽입합니다. line과 polygon 항목의 경우 *string*은 유효한 좌표 시퀀스여야 합니다.

  **itemcget(*tagOrId*, *option*)**
    *tagOrId*로 주어진 항목(여러 항목과 일치하면 일치하는 가장 아래 항목)의 구성 옵션 *option*의 현재 값을 반환합니다. [`cget()`](#tkinter.Misc.cget "tkinter.Misc.cget")과 비슷하지만 개별 항목에 적용됩니다.

  **itemconfigure(*tagOrId*, *cnf=None*, *kw*)**
    *tagOrId*로 주어진 항목들의 구성 옵션을 조회하거나 수정합니다. 캔버스 전체가 아니라 개별 항목에 적용된다는 점을 제외하면 [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 같습니다. 옵션이 없으면, 첫 번째로 일치하는 항목의 현재 옵션을 설명하는 딕셔너리를 반환합니다; 그렇지 않으면 일치하는 모든 항목에 주어진 옵션을 설정합니다. 유효한 옵션은 해당하는 `create_*` 메서드가 받아들이는 것들입니다. [`itemconfig()`](#tkinter.Canvas.itemconfig "tkinter.Canvas.itemconfig")는 `itemconfigure()`의 별칭입니다.

  **type(*tagOrId*)**
    *tagOrId*로 주어진 항목(여러 항목과 일치하면 첫 번째로 일치하는 항목)의 유형을 `'rectangle'`이나 `'text'`와 같이 반환하거나, *tagOrId*가 어떤 항목과도 일치하지 않으면 `None`을 반환합니다.

  **gettags(*tagOrId*, */*)**
    *tagOrId*로 주어진 항목(여러 항목과 일치하면 디스플레이 리스트 순서로 첫 번째로 일치하는 항목)과 연관된 태그의 튜플을 반환합니다. 일치하는 항목이 없거나 항목에 태그가 없으면 빈 튜플을 반환합니다.

  **dtag(*tagOrId*, */*)**

  **dtag(*tagOrId*, *tagToDelete*, */*)**
    *tagOrId*로 주어진 각 항목에서 태그 *tagToDelete*(기본값은 *tagOrId*)를 제거합니다. 그 태그가 없는 항목은 영향을 받지 않습니다.

  **addtag(*newtag*, *searchSpec*, */*, args*)**
    검색 명세 *searchSpec*(과 추가 *args*)으로 선택된 각 항목에 태그 *newtag*를 추가합니다. *searchSpec*은 `'above'`, `'all'`, `'below'`, `'closest'`, `'enclosed'`, `'overlapping'`, `'withtag'` 중 하나입니다; 아래의 `addtag_*` 메서드는 이 형식들 각각을 제공하는 편리한 래퍼입니다.

  **addtag_above(*newtag*, *tagOrId*)**
    디스플레이 리스트에서 *tagOrId* 바로 위(뒤)에 있는 항목에 태그 *newtag*를 추가합니다.

  **addtag_all(*newtag*)**
    캔버스의 모든 항목에 태그 *newtag*를 추가합니다.

  **addtag_below(*newtag*, *tagOrId*)**
    디스플레이 리스트에서 *tagOrId* 바로 아래(앞)에 있는 항목에 태그 *newtag*를 추가합니다.

  **addtag_closest(*newtag*, *x*, *y*, *halo=None*, *start=None*)**
    점 (*x*, *y*)에 가장 가까운 항목에 태그 *newtag*를 추가합니다. *halo*가 제공되면, 그 점에서 그 거리 이내에 있는 모든 항목은 점과 겹치는 것으로 취급됩니다. *start*(태그나 id)가 제공되면, 디스플레이 리스트에서 *start*보다 아래에 있는 가장 가까운 항목 중 가장 위의 것을 선택하며, 이를 사용하여 가장 가까운 항목들을 차례로 모두 살펴볼 수 있습니다.

  **addtag_enclosed(*newtag*, *x1*, *y1*, *x2*, *y2*)**
    직사각형 (*x1*, *y1*, *x2*, *y2*) 안에 완전히 둘러싸인 모든 항목에 태그 *newtag*를 추가합니다. 여기서 *x1* <= *x2*이고 *y1* <= *y2*입니다.

  **addtag_overlapping(*newtag*, *x1*, *y1*, *x2*, *y2*)**
    직사각형 (*x1*, *y1*, *x2*, *y2*)와 겹치거나 그 안에 둘러싸인 모든 항목에 태그 *newtag*를 추가합니다. 여기서 *x1* <= *x2*이고 *y1* <= *y2*입니다.

  **addtag_withtag(*newtag*, *tagOrId*)**
    *tagOrId*로 주어진 모든 항목에 태그 *newtag*를 추가합니다.

  **find(*searchSpec*, */*, args*)**
    검색 명세 *searchSpec*(과 추가 *args*)으로 선택된 모든 항목의 id의 튜플을 쌓임 순서대로, 가장 아래 항목부터 반환합니다. 검색 명세는 [`addtag()`](#tkinter.Canvas.addtag "tkinter.Canvas.addtag")가 받아들이는 모든 형식을 가질 수 있습니다. 아래의 `find_*` 메서드는 이를 감싸는 더 편리한 래퍼입니다.

  **find_above(*tagOrId*)**
    디스플레이 리스트에서 *tagOrId* 바로 위에 있는 항목의 id를 담은 튜플을 반환합니다.

  **find_all()**
    캔버스의 모든 항목의 id의 튜플을 쌓임 순서대로 반환합니다.

  **find_below(*tagOrId*)**
    디스플레이 리스트에서 *tagOrId* 바로 아래에 있는 항목의 id를 담은 튜플을 반환합니다.

  **find_closest(*x*, *y*, *halo=None*, *start=None*)**
    점 (*x*, *y*)에 가장 가까운 항목의 id를 담은 튜플을 반환합니다. *halo*와 *start*는 [`addtag_closest()`](#tkinter.Canvas.addtag_closest "tkinter.Canvas.addtag_closest")에서와 같이 해석됩니다.

  **find_enclosed(*x1*, *y1*, *x2*, *y2*)**
    직사각형 (*x1*, *y1*, *x2*, *y2*) 안에 완전히 둘러싸인 모든 항목의 id의 튜플을 반환합니다.

  **find_overlapping(*x1*, *y1*, *x2*, *y2*)**
    직사각형 (*x1*, *y1*, *x2*, *y2*)와 겹치거나 그 안에 둘러싸인 모든 항목의 id의 튜플을 반환합니다.

  **find_withtag(*tagOrId*)**
    *tagOrId*로 주어진 모든 항목의 id의 튜플을 반환합니다.

  **tag_raise(*tagOrId*, *aboveThis=None*, */*)**
    *tagOrId*로 주어진 모든 항목을 디스플레이 리스트에서 *aboveThis*로 주어진 항목 바로 위의 새 위치로 옮기거나, *aboveThis*가 생략되면 디스플레이 리스트의 맨 위로 옮깁니다. 여러 항목을 옮길 때는 상대적인 순서가 유지됩니다. 포함된 window 항목에는 효과가 없으며, 이들의 쌓임 순서는 대신 [`Misc.tkraise()`](#tkinter.Misc.tkraise "tkinter.Misc.tkraise")와 [`Misc.lower()`](#tkinter.Misc.lower "tkinter.Misc.lower")로 제어합니다. [`lift()`](#tkinter.Canvas.lift "tkinter.Canvas.lift")와 [`tkraise()`](#tkinter.Canvas.tkraise "tkinter.Canvas.tkraise")는 `tag_raise()`의 별칭입니다.

  **tag_lower(*tagOrId*, *belowThis=None*, */*)**
    *tagOrId*로 주어진 모든 항목을 디스플레이 리스트에서 *belowThis*로 주어진 항목 바로 아래의 새 위치로 옮기거나, *belowThis*가 생략되면 디스플레이 리스트의 맨 아래로 옮깁니다. 여러 항목을 옮길 때는 상대적인 순서가 유지됩니다. 포함된 window 항목에는 효과가 없습니다. [`lower()`](#tkinter.Canvas.lower "tkinter.Canvas.lower")는 `tag_lower()`의 별칭입니다.

    참고

    [`Canvas`](#tkinter.Canvas "tkinter.Canvas")에서 [`tkraise()`](#tkinter.Canvas.tkraise "tkinter.Canvas.tkraise")/[`lift()`](#tkinter.Canvas.lift "tkinter.Canvas.lift")와 [`lower()`](#tkinter.Canvas.lower "tkinter.Canvas.lower")는 캔버스 항목의 쌓임 순서를 바꾸며, 위젯 자체의 쌓임 순서를 바꾸는 상속된 [`Misc.tkraise()`](#tkinter.Misc.tkraise "tkinter.Misc.tkraise")/[`Misc.lift()`](#tkinter.Misc.lift "tkinter.Misc.lift")와 [`Misc.lower()`](#tkinter.Misc.lower "tkinter.Misc.lower") 메서드를 가립니다. 따라서 상속된 메서드는 사용할 수 없습니다.

  **tag_bind(*tagOrId*, *sequence=None*, *func=None*, *add=None*)**
    *tagOrId*로 주어진 모든 항목에 대해 콜백 *func*를 이벤트 *sequence*에 바인딩하여, 항목 중 하나에서 그 이벤트가 발생할 때마다 *func*가 호출되게 합니다. [`Widget.bind`](#tkinter.Misc.bind "tkinter.Misc.bind")와 비슷하지만 위젯 전체가 아니라 캔버스 항목에 작용합니다; 마우스, 키보드, 가상 이벤트만 바인딩할 수 있습니다. 마우스 이벤트는 현재 항목으로, 키보드 이벤트는 포커스 항목으로 향합니다([`focus()`](#tkinter.Canvas.focus "tkinter.Canvas.focus")를 참조하세요). *add*가 참이면 새 바인딩은 같은 시퀀스에 대한 기존 바인딩을 대체하지 않고 그에 추가됩니다. 바인딩된 함수의 식별자를 반환하며, 이를 [`tag_unbind()`](#tkinter.Canvas.tag_unbind "tkinter.Canvas.tag_unbind")에 전달할 수 있습니다.

  **tag_unbind(*tagOrId*, *sequence*, *funcid=None*)**
    *tagOrId*로 주어진 모든 항목에서 이벤트 *sequence*에 대한 바인딩을 제거합니다. *funcid*가 제공되면, ([`tag_bind()`](#tkinter.Canvas.tag_bind "tkinter.Canvas.tag_bind")가 반환한) 그 콜백만 바인딩이 해제되고 등록이 취소됩니다.

    버전 3.13에서 변경: *funcid*가 제공되면, 그 콜백만 바인딩이 해제됩니다.

  **bbox(*tagOrId*, */*, tagOrIds*)**
    *tagOrId*와 추가 *tagOrIds*로 주어진 모든 항목을 둘러싸는 대략적인 경계 상자를 픽셀 단위로 나타내는 4-튜플 `(x1, y1, x2, y2)`를 반환합니다. 결과는 실제 경계 상자를 몇 픽셀만큼 과대평가할 수 있습니다. 일치하는 항목이 없거나 일치하는 항목에 표시할 것이 없으면 `None`을 반환합니다.

    이 메서드는 상속된 `Misc.bbox()`를 가립니다; 격자 경계 상자에는 [`grid_bbox()`](#tkinter.Misc.grid_bbox "tkinter.Misc.grid_bbox")를 사용하세요.

  **canvasx(*screenx*, *gridspacing=None*)**
    창의 x 좌표 *screenx*가 주어지면, 그 위치에 표시되는 캔버스 x 좌표를 반환합니다. *gridspacing*이 제공되면, 결과는 *gridspacing* 단위의 가장 가까운 배수로 반올림됩니다.

  **canvasy(*screeny*, *gridspacing=None*)**
    창의 y 좌표 *screeny*가 주어지면, 그 위치에 표시되는 캔버스 y 좌표를 반환합니다. *gridspacing*이 제공되면, 결과는 *gridspacing* 단위의 가장 가까운 배수로 반올림됩니다.

  **focus()**

  **focus(*tagOrId*, */*)**
    *tagOrId*가 있으면, 캔버스의 키보드 포커스를 *tagOrId*로 주어진 항목 중 삽입 커서를 지원하는 첫 번째 항목으로 설정합니다; 그러한 항목이 없으면 포커스는 바뀌지 않습니다. *tagOrId*가 빈 문자열이면, 어떤 항목도 포커스를 갖지 않도록 포커스를 재설정합니다. 인자가 없으면, 현재 포커스를 가진 항목의 id를 반환하거나, 없으면 빈 문자열을 반환합니다. 항목은 자신이 포커스 항목이고 캔버스가 입력 포커스를 가지고 있을 때만 삽입 커서를 표시합니다.

    이 메서드는 상속된 `Misc.focus()`를 가립니다; 위젯 자체에 포커스를 주려면 [`focus_set()`](#tkinter.Misc.focus_set "tkinter.Misc.focus_set")을 사용하세요.

  **icursor(*tagOrId*, *index*, */*)**
    *tagOrId*로 주어진 항목들의 삽입 커서를 *index*로 주어진 문자 바로 앞으로 설정합니다. 삽입 커서를 지원하지 않는 항목은 영향을 받지 않습니다. 커서는 항목이 포커스를 가지고 있을 때만 표시되지만, 위치는 언제든지 설정할 수 있습니다.

  **index(*tagOrId*, *index*, */*)**
    *tagOrId* 안에서 *index*에 해당하는 숫자 인덱스를 정수로 반환합니다. *index*는 위치에 대한 텍스트 설명입니다(text 항목의 경우 문자에 대한 인덱스, line과 polygon 항목의 경우 좌표에 대한 인덱스). *tagOrId*가 여러 항목과 일치하면, 인덱싱을 지원하는 첫 번째 항목이 사용됩니다.

  **select_adjust(*tagOrId*, *index*)**
    *tagOrId*에서 *index*에 가장 가까운 선택 영역의 끝을 *index*에 오도록 조정하고, 다른 쪽 끝을 이후의 [`select_to()`](#tkinter.Canvas.select_to "tkinter.Canvas.select_to") 호출을 위한 앵커 지점으로 만듭니다. 선택 영역이 현재 *tagOrId*에 없으면, `select_to()`처럼 동작합니다.

  **select_clear()**
    선택 영역이 이 캔버스에 있으면 지웁니다; 그렇지 않으면 아무것도 하지 않습니다.

  **select_from(*tagOrId*, *index*)**
    선택 앵커 지점을 *tagOrId*로 주어진 항목에서 *index*로 주어진 문자 바로 앞으로 설정합니다. 선택 영역 자체는 변경하지 않습니다; 이후의 [`select_to()`](#tkinter.Canvas.select_to "tkinter.Canvas.select_to") 호출을 위한 고정된 끝을 설정합니다.

  **select_item()**
    선택 영역을 가진 항목의 id를 반환하거나, 선택 영역이 이 캔버스에 없으면 `None`을 반환합니다. [`find()`](#tkinter.Canvas.find "tkinter.Canvas.find")나 `find_*` 메서드와 달리, id를 정수가 아니라 문자열로 반환합니다.

  **select_to(*tagOrId*, *index*)**
    선택 영역을 *tagOrId*에서 선택 앵커 지점과 *index* 사이의 문자(*index* 포함)로 설정합니다. 앵커 지점은 가장 최근의 [`select_adjust()`](#tkinter.Canvas.select_adjust "tkinter.Canvas.select_adjust")나 [`select_from()`](#tkinter.Canvas.select_from "tkinter.Canvas.select_from") 호출로 설정된 것입니다.

  **scan_mark(*x*, *y*)**
    이후의 [`scan_dragto()`](#tkinter.Canvas.scan_dragto "tkinter.Canvas.scan_dragto") 호출에 사용하기 위해 *x*, *y*와 현재 뷰를 기록합니다. 일반적으로 위젯에서의 마우스 버튼 누름에 바인딩됩니다.

  **scan_dragto(*x*, *y*, *gain=10*)**
    *x*, *y*와 마지막 [`scan_mark()`](#tkinter.Canvas.scan_mark "tkinter.Canvas.scan_mark") 호출에 전달된 좌표의 차이에 *gain*을 곱한 만큼 캔버스를 스크롤합니다. 일반적으로 위젯에서의 마우스 움직임 이벤트에 바인딩되어, 창을 통해 캔버스를 고속으로 드래그하는 효과를 냅니다.

  **postscript(*cnf={}*, *kw*)**
    캔버스 일부나 전체의 PostScript(Encapsulated PostScript, 버전 3.0) 표현을 생성합니다. *file*이나 *channel* 옵션이 제공되면, PostScript를 거기에 쓰고 빈 문자열을 반환합니다; 그렇지 않으면 문자열로 반환합니다. 기본적으로 현재 창에 보이는 영역만 생성되므로, 보통은 먼저 [`update()`](#tkinter.Misc.update "tkinter.Misc.update")를 호출하거나 *width*와 *height* 옵션을 사용해야 합니다. 지원되는 옵션에는 *colormap*, *colormode*, *file*, *fontmap*, *height*, *pageanchor*, *pageheight*, *pagewidth*, *pagex*, *pagey*, *rotate*, *width*, *x*, *y*가 있습니다.

**class tkinter.Checkbutton(*master=None*, *cnf={}*, *kw*)**
  `Checkbutton` 위젯은 텍스트 문자열, 비트맵 또는 이미지를 사각형 표시기와 함께 표시하고, 누르면 불리언 선택을 토글합니다. 단순한 버튼의 모든 동작을 가지며, 추가로 선택될 수 있습니다: 선택되면 표시기는 체크 표시와 함께 그려지고 연관된 변수는 `onvalue`로 설정되며, 선택이 해제되면 표시기는 비어 있는 상태로 그려지고 변수는 `offvalue`로 설정됩니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 표준 위젯 옵션 외에도, 체크 버튼은 *variable*, *onvalue*, *offvalue*, *command*와 같이 Tk `checkbutton` 매뉴얼 페이지에 설명된 옵션을 받아들입니다.

  **invoke()**
    사용자가 마우스로 체크 버튼을 눌렀을 때 일어날 일을 그대로 수행합니다: 버튼의 선택 상태를 토글하고 연관된 명령이 있으면 호출합니다. 명령의 결과를 반환하거나, 체크 버튼과 연관된 명령이 없으면 빈 문자열을 반환합니다. 체크 버튼의 상태가 `disabled`이면 무시됩니다.

  **select()**
    체크 버튼을 선택하고 연관된 변수를 `onvalue`로 설정합니다.

  **deselect()**
    체크 버튼을 선택 해제하고 연관된 변수를 `offvalue`로 설정합니다.

  **toggle()**
    버튼의 선택 상태를 토글하여, 버튼을 다시 표시하고 연관된 변수를 새 상태를 반영하도록 수정합니다.

  **flash()**
    활성 색상과 일반 색상을 번갈아 가며 여러 번 다시 표시하여 체크 버튼을 깜박이게 합니다. 깜박임이 끝나면 체크 버튼은 메서드가 호출되었을 때와 같은 일반 또는 활성 상태로 남습니다. 체크 버튼의 상태가 `disabled`이면 무시됩니다.

**class tkinter.Entry(*master=None*, *cnf={}*, *kw*)**
  `Entry` 위젯은 한 줄의 텍스트를 표시하고 사용자가 편집할 수 있게 합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")과 [`XView`](#tkinter.XView "tkinter.XView")를 상속합니다; 엔트리는 창에 맞지 않을 만큼 긴 문자열을 담을 수 있으므로, [`xview()`](#tkinter.XView.xview "tkinter.XView.xview")를 통한 가로 스크롤을 지원합니다.

  표준 위젯 옵션 외에도, 엔트리는 Tk `entry` 매뉴얼 페이지에 설명된 옵션을 받아들입니다. 주목할 만한 옵션으로는 *textvariable*(엔트리의 내용과 동기화되는 변수의 이름), *show*(설정되면 각 문자가 실제 값이 아니라 주어진 문자로 표시되며, 비밀번호 입력에 유용합니다), *validate*와 *validatecommand*(함께 사용하면 콜백이 편집을 허용하거나 거부할 수 있습니다), *state*(`'normal'`, `'disabled'`, `'readonly'` 중 하나)가 있습니다.

  아래의 많은 메서드는 엔트리의 문자열에서 문자를 선택하는 *index* 인자를 받습니다. Tk `entry` 매뉴얼 페이지에 설명된 대로, *index*는 (0부터 세는) 숫자, `'insert'`(삽입 커서 바로 다음 문자), `'end'`(마지막 문자 바로 다음), `'anchor'`(선택 앵커 지점), `'sel.first'`와 `'sel.last'`(선택 영역의 양 끝), 또는 `@x`(창에서 픽셀 x 좌표 *x*를 덮는 문자)일 수 있습니다. 범위를 벗어난 인덱스는 가장 가까운 유효한 값으로 맞춰집니다.

  **delete(*first*, *last=None*)**
    인덱스 *first*부터 인덱스 *last* 직전까지의 문자를 삭제합니다. *last*가 생략되면, *first*에 있는 문자 하나만 삭제됩니다.

  **get()**
    엔트리의 현재 문자열을 반환합니다.

  **insert(*index*, *string*)**
    *index*로 주어진 문자 바로 앞에 *string*을 삽입합니다.

  **icursor(*index*)**
    삽입 커서가 *index*로 주어진 문자 바로 앞에 표시되도록 합니다.

  **index(*index*)**
    *index*에 해당하는 숫자 인덱스를 반환합니다.

  **selection_adjust(*index*)**
    *index*로 주어진 문자에 가장 가까운 선택 영역의 끝을 찾아, 그 끝을 *index*에 오도록 조정합니다(*index*를 포함하지만 넘어가지는 않습니다); 다른 쪽 끝은 이후의 [`selection_to()`](#tkinter.Entry.selection_to "tkinter.Entry.selection_to") 호출을 위한 앵커 지점이 됩니다. 엔트리에 선택 영역이 없으면, *index*와 가장 최근의 앵커 지점 사이에 양 끝을 포함하는 새 선택 영역이 만들어집니다. [`select_adjust()`](#tkinter.Entry.select_adjust "tkinter.Entry.select_adjust")는 `selection_adjust()`의 별칭입니다.

  **selection_clear()**
    선택 영역이 현재 이 위젯에 있으면 지웁니다. 선택 영역이 이 위젯에 없으면 메서드는 효과가 없습니다. [`select_clear()`](#tkinter.Entry.select_clear "tkinter.Entry.select_clear")는 `selection_clear()`의 별칭입니다.

    참고

    이 메서드는 X 선택 영역을 지우는 상속된 [`Misc.selection_clear()`](#tkinter.Misc.selection_clear "tkinter.Misc.selection_clear")를 가립니다; 그 메서드는 [`Entry`](#tkinter.Entry "tkinter.Entry")에서 사용할 수 없습니다.

  **selection_from(*index*)**
    선택 영역을 변경하지 않고, 선택 앵커 지점을 *index*로 주어진 문자 바로 앞으로 설정합니다. [`select_from()`](#tkinter.Entry.select_from "tkinter.Entry.select_from")은 `selection_from()`의 별칭입니다.

  **selection_present()**
    엔트리에 선택된 문자가 있으면 `True`, 그렇지 않으면 `False`를 반환합니다. [`select_present()`](#tkinter.Entry.select_present "tkinter.Entry.select_present")는 `selection_present()`의 별칭입니다.

  **selection_range(*start*, *end*)**
    *start*로 인덱싱된 문자부터 *end* 바로 앞의 문자까지 포함하도록 선택 영역을 설정합니다. *end*가 *start*와 같은 문자나 그보다 앞의 문자를 가리키면, 선택 영역이 지워집니다. [`select_range()`](#tkinter.Entry.select_range "tkinter.Entry.select_range")는 `selection_range()`의 별칭입니다.

  **selection_to(*index*)**
    앵커 지점과 *index* 사이로 선택 영역을 설정합니다: *index*가 앵커 지점보다 앞이면, 선택 영역은 *index*부터 앵커 직전까지입니다; *index*가 그보다 뒤이면, 앵커부터 *index* 직전까지입니다; 둘이 일치하면 아무 일도 일어나지 않습니다. 앵커 지점은 가장 최근의 [`selection_from()`](#tkinter.Entry.selection_from "tkinter.Entry.selection_from")이나 [`selection_adjust()`](#tkinter.Entry.selection_adjust "tkinter.Entry.selection_adjust") 호출로 설정된 것입니다. 엔트리에 선택 영역이 없으면, 가장 최근의 앵커 지점을 사용하여 새 선택 영역이 만들어집니다. [`select_to()`](#tkinter.Entry.select_to "tkinter.Entry.select_to")는 `selection_to()`의 별칭입니다.

  **scan_mark(*x*)**
    이후의 [`scan_dragto()`](#tkinter.Entry.scan_dragto "tkinter.Entry.scan_dragto") 호출에 사용하기 위해 *x*와 엔트리 창의 현재 뷰를 기록합니다. 일반적으로 위젯에서의 마우스 버튼 누름과 연관됩니다.

  **scan_dragto(*x*)**
    *x*와 마지막 [`scan_mark()`](#tkinter.Entry.scan_mark "tkinter.Entry.scan_mark") 호출에 제공된 *x*의 차이를 계산하고, 그 차이의 10배만큼 뷰를 왼쪽이나 오른쪽으로 조정합니다. 일반적으로 마우스 움직임 이벤트와 연관되어, 창을 통해 엔트리를 고속으로 드래그하는 효과를 냅니다.

**class tkinter.Frame(*master=None*, *cnf={}*, *kw*)**
  `Frame` 위젯은 단순한 컨테이너입니다. 주된 목적은 복잡한 창 배치를 위한 간격 조절용 요소나 컨테이너 역할을 하는 것입니다; 기능은 배경과, 프레임이 튀어나오거나 들어가 보이게 하는 선택적인 3차원 테두리뿐입니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 옵션의 전체 목록은 Tk `frame` 매뉴얼 페이지를 참조하세요.

**class tkinter.Label(*master=None*, *cnf={}*, *kw*)**
  `Label` 위젯은 상호 작용하지 않는 텍스트 문자열, 비트맵 또는 이미지를 표시합니다. 표시되는 텍스트는 *text* 옵션으로 설정하거나 *textvariable*을 통해 변수에 연결하며, *image* 옵션을 사용하여 이미지를 표시할 수 있습니다. 텍스트는 모두 하나의 글꼴이어야 하지만 여러 줄을 차지할 수 있고, *underline* 옵션으로 문자 하나에 밑줄을 그을 수 있습니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 옵션의 전체 목록은 Tk `label` 매뉴얼 페이지를 참조하세요.

**class tkinter.LabelFrame(*master=None*, *cnf={}*, *kw*)**
  `LabelFrame` 위젯은 [`Frame`](#tkinter.Frame "tkinter.Frame")의 기능에 더해 레이블을 표시하는 기능을 가진 컨테이너입니다. 레이블 텍스트는 *text* 옵션으로 설정하고 *labelanchor*로 위치를 지정하며, *labelwidget* 옵션으로 임의의 위젯을 제공하여 레이블로 사용할 수도 있습니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 옵션의 전체 목록은 Tk `labelframe` 매뉴얼 페이지를 참조하세요.

**class tkinter.Listbox(*master=None*, *cnf={}*, *kw*)**
  `Listbox` 위젯은 한 줄짜리 텍스트 항목의 목록을 한 줄에 하나씩 표시하며, 사용자는 그중 하나 이상을 선택할 수 있습니다. 선택이 동작하는 방식은 *selectmode* 옵션으로 결정되며, 이 옵션은 `browse`(기본값; 최대 한 개의 항목이며, 마우스로 드래그할 수 있습니다), `single`(최대 한 개의 항목), `multiple`(개수 제한이 없는 항목이며, 개별적으로 토글됩니다), `extended`(불연속 범위를 포함하여 개수 제한이 없는 항목이며, 클릭과 드래그로 선택됩니다) 중 하나입니다. [`Widget`](#tkinter.Widget "tkinter.Widget"), [`XView`](#tkinter.XView "tkinter.XView"), [`YView`](#tkinter.YView "tkinter.YView")를 상속하므로, [`xview()`](#tkinter.XView.xview "tkinter.XView.xview")와 [`yview()`](#tkinter.YView.yview "tkinter.YView.yview")를 사용하여 뷰를 가로와 세로로 스크롤할 수 있습니다. 옵션의 전체 목록은 Tk `listbox` 매뉴얼 페이지를 참조하세요.

  많은 메서드는 특정 항목을 식별하는 *index* 인자를 받습니다. Tk `listbox` 매뉴얼 페이지에 설명된 대로, *index*는 (맨 위에서 0부터 세는) 숫자 인덱스, `'active'`([`activate()`](#tkinter.Listbox.activate "tkinter.Listbox.activate")로 설정하는, 위치 커서가 있는 항목), `'anchor'`([`selection_anchor()`](#tkinter.Listbox.selection_anchor "tkinter.Listbox.selection_anchor")로 설정하는 선택 앵커), `'end'`(마지막 항목, 또는 [`index()`](#tkinter.Listbox.index "tkinter.Listbox.index")와 [`insert()`](#tkinter.Listbox.insert "tkinter.Listbox.insert")의 경우 그 바로 다음 위치), 또는 `@x,y`(리스트 박스 창에서 픽셀 좌표 *x*, *y*를 덮는 항목)일 수 있습니다. *first*와 *last*라는 이름의 인자는 같은 형식의 인덱스입니다.

  **insert(*index*, elements*)**
    *index*로 주어진 항목 바로 앞에 주어진 *elements*를 새 항목으로 삽입합니다. *index*가 `'end'`이면, 새 항목은 목록의 끝에 추가됩니다.

  **delete(*first*, *last=None*)**
    *first*부터 *last*까지(*last* 포함) 범위의 항목을 삭제합니다. *last*가 생략되면, 기본값은 *first*이므로 하나의 항목이 삭제됩니다.

  **get(*first*, *last=None*)**
    *last*가 생략되면, *first*로 주어진 항목의 내용을 반환하거나, *first*가 존재하지 않는 항목을 가리키면 빈 문자열을 반환합니다. *last*가 제공되면, *first*부터 *last*까지(*last* 포함) 범위의 모든 항목의 튜플을 반환합니다.

  **size()**
    리스트 박스에 있는 항목의 총수를 반환합니다.

    이 메서드는 상속된 `Misc.size()`를 가립니다; 격자 크기에는 [`grid_size()`](#tkinter.Misc.grid_size "tkinter.Misc.grid_size")를 사용하세요.

  **index(*index*)**
    *index*에 해당하는 정수 인덱스 값을 반환하거나, *index*가 범위를 벗어나면 `None`을 반환합니다. *index*가 `'end'`이면, 결과는 (마지막 항목의 인덱스가 아니라) 리스트 박스에 있는 항목의 수입니다.

  **bbox(*index*)**
    *index*로 주어진 항목의 텍스트의 경계 상자를 위젯을 기준으로 한 픽셀 단위로 설명하는 튜플 `(x, y, width, height)`를 반환합니다. 그 항목의 어떤 부분도 화면에 보이지 않거나, *index*가 존재하지 않는 항목을 가리키면 `None`을 반환합니다; 항목이 부분적으로만 보이면, 결과는 여전히 보이지 않는 부분을 포함한 항목의 전체 영역을 나타냅니다.

    이 메서드는 상속된 `Misc.bbox()`를 가립니다; 격자 경계 상자에는 [`grid_bbox()`](#tkinter.Misc.grid_bbox "tkinter.Misc.grid_bbox")를 사용하세요.

  **nearest(*y*)**
    리스트 박스 창 안의 y 좌표가 주어지면, 보이는 항목 중 그 y 좌표에 가장 가까운 항목의 인덱스를 반환합니다.

  **see(*index*)**
    *index*로 주어진 항목이 보이도록 뷰를 조정합니다. 항목이 이미 보이면 메서드는 효과가 없습니다; 항목이 창의 가장자리 근처에 있으면 리스트 박스는 그 가장자리에서 항목이 보이게 될 만큼만 스크롤하고, 그렇지 않으면 항목이 가운데 오도록 스크롤합니다.

  **activate(*index*)**
    활성 항목을 *index*로 주어진 것으로 설정합니다. *index*가 항목의 범위를 벗어나면, 대신 가장 가까운 항목이 활성화됩니다. 활성 항목은 위젯이 입력 포커스를 가지고 있을 때 *activestyle* 옵션으로 지정된 대로 그려지며, 그 인덱스는 `'active'` 인덱스로 가져올 수 있습니다.

  **curselection()**
    현재 선택된 모든 항목의 숫자 인덱스를 담은 튜플을 반환하거나, 선택된 항목이 없으면 빈 튜플을 반환합니다.

  **selection_anchor(*index*)**
    선택 앵커를 *index*로 주어진 항목으로 설정합니다. *index*가 존재하지 않는 항목을 가리키면, 가장 가까운 항목이 사용됩니다. 선택 앵커는 마우스로 선택 영역을 드래그하는 동안 고정되는 선택 영역의 끝이며, 이후에 `'anchor'` 인덱스로 참조할 수 있습니다. [`select_anchor()`](#tkinter.Listbox.select_anchor "tkinter.Listbox.select_anchor")는 `selection_anchor()`의 별칭입니다.

  **selection_clear(*first*, *last=None*)**
    *first*부터 *last*까지(*last* 포함) 범위의 항목 중 선택된 것을 모두 선택 해제합니다. 이 범위 밖에 있는 항목의 선택 상태는 바뀌지 않습니다. [`select_clear()`](#tkinter.Listbox.select_clear "tkinter.Listbox.select_clear")는 `selection_clear()`의 별칭입니다.

    참고

    이 메서드는 X 선택 영역을 지우는 상속된 [`Misc.selection_clear()`](#tkinter.Misc.selection_clear "tkinter.Misc.selection_clear")를 가립니다; 그 메서드는 [`Listbox`](#tkinter.Listbox "tkinter.Listbox")에서 사용할 수 없습니다.

  **selection_includes(*index*)**
    *index*로 주어진 항목이 현재 선택되어 있으면 `True`, 그렇지 않으면 `False`를 반환합니다. [`select_includes()`](#tkinter.Listbox.select_includes "tkinter.Listbox.select_includes")는 `selection_includes()`의 별칭입니다.

  **selection_set(*first*, *last=None*)**
    *first*부터 *last*까지(*last* 포함) 범위의 모든 항목을, 그 범위 밖에 있는 항목의 선택 상태에 영향을 주지 않고 선택합니다. [`select_set()`](#tkinter.Listbox.select_set "tkinter.Listbox.select_set")은 `selection_set()`의 별칭입니다.

  **itemcget(*index*, *option*)**
    *index*로 주어진 항목의 구성 옵션 *option*의 현재 값을 반환합니다.

  **itemconfigure(*index*, *cnf=None*, *kw*)**
    *index*로 주어진 항목의 구성 옵션을 조회하거나 수정합니다. 리스트 박스 전체가 아니라 개별 항목에 적용된다는 점을 제외하면 [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 같습니다. 옵션이 없으면, 항목의 현재 옵션을 설명하는 딕셔너리를 반환합니다; 그렇지 않으면 주어진 옵션을 설정합니다. 지원되는 항목 옵션은 *background*, *foreground*, *selectbackground*, *selectforeground*입니다. [`itemconfig()`](#tkinter.Listbox.itemconfig "tkinter.Listbox.itemconfig")는 `itemconfigure()`의 별칭입니다.

  **scan_mark(*x*, *y*)**
    이후의 [`scan_dragto()`](#tkinter.Listbox.scan_dragto "tkinter.Listbox.scan_dragto") 호출에 사용하기 위해 *x*, *y*와 현재 뷰를 기록합니다. 일반적으로 위젯에서의 마우스 버튼 누름에 바인딩됩니다.

  **scan_dragto(*x*, *y*)**
    *x*, *y*와 마지막 [`scan_mark()`](#tkinter.Listbox.scan_mark "tkinter.Listbox.scan_mark") 호출에 전달된 좌표의 차이의 10배만큼 리스트 박스를 스크롤합니다. 일반적으로 위젯에서의 마우스 움직임 이벤트에 바인딩되어, 창을 통해 목록을 고속으로 드래그하는 효과를 냅니다.

**class tkinter.Menu(*master=None*, *cnf={}*, *kw*)**
  `Menu` 위젯은 항목들의 열을 표시하며, 각 항목은 명령, 체크 버튼, 라디오 버튼, 캐스케이드(연관된 하위 메뉴를 펼칩니다) 또는 구분선일 수 있습니다. 메뉴는 최상위 창의 메뉴 막대로, 캐스케이드 항목이나 메뉴 버튼에서 펼쳐지는 풀다운 메뉴로, 그리고 팝업 메뉴로 사용됩니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다.

  많은 항목 메서드는 작업할 항목을 선택하는 *index* 인자를 받습니다. Tk `menu` 매뉴얼 페이지에 설명된 대로, *index*는 (맨 위에서 0부터 세는) 숫자 인덱스, `'active'`(현재 활성 항목), `'end'`나 `'last'`(맨 아래 항목), `'none'`(항목 없음, Tcl에서는 `{}`로 씁니다), `@y`(메뉴 창에서 픽셀 y 좌표 *y*를 덮는 항목), 또는 위에서 아래로 항목의 레이블과 일치시키는 패턴일 수 있습니다.

  **add(*itemType*, *cnf={}*, *kw*)**
    메뉴의 맨 아래에 새 항목을 추가합니다. *itemType*은 `'command'`, `'cascade'`, `'checkbutton'`, `'radiobutton'`, `'separator'` 중 하나이며 새 항목의 유형을 결정합니다; 나머지 옵션은 항목을 구성합니다. 편의 메서드 `add_command()`, `add_cascade()`, `add_checkbutton()`, `add_radiobutton()`, `add_separator()`는 해당하는 *itemType*으로 이 메서드를 호출합니다.

    항목은 다음 옵션으로 구성되지만, 모든 옵션이 모든 항목 유형에 적용되는 것은 아닙니다(구분선은 어떤 옵션도 받아들이지 않습니다):

    ***label***
      항목에 표시할 텍스트.

    ***command***
      항목이 호출될 때 호출할 함수(명령, 체크 버튼, 라디오 버튼 항목).

    ***accelerator***
      단축키를 알리기 위해 항목의 오른쪽에 표시되는 문자열; 그 자체로 바인딩을 만들지는 않습니다.

    ***underline***
      키보드 순회를 위해 레이블에서 밑줄을 그을 문자의 인덱스.

    ***state***
      `'normal'`, `'active'`, `'disabled'` 중 하나.

    ***image***
      텍스트 레이블 대신, 또는 텍스트 레이블과 함께 표시할 이미지.

    ***compound***
      텍스트를 기준으로 이미지를 표시할 위치: `'none'`(기본값), `'text'`, `'image'`, `'top'`, `'bottom'`, `'left'` 또는 `'right'`.

    ***bitmap***
      텍스트 레이블 대신 표시할 비트맵.

    ***font***
      텍스트에 사용할 글꼴.

    ***background*, *foreground***
      일반 상태에서 항목의 배경색과 전경색(macOS에서는 무시됩니다).

    ***activebackground*, *activeforeground***
      항목이 활성일 때 사용되는 배경색과 전경색(macOS에서는 무시됩니다).

    ***columnbreak***
      참이면, 항목은 이전 항목 아래에 놓이지 않고 새 열을 시작합니다.

    ***hidemargin***
      참이면, 항목 주위의 표준 여백이 생략되며, 이는 메뉴를 팔레트로 사용할 때 유용합니다.

    ***menu***
      캐스케이드 항목이 펼치는 하위 메뉴; 이 메뉴의 자식이어야 합니다.

    ***variable***
      체크 버튼이나 라디오 버튼 항목과 연관된 변수.

    ***onvalue*, *offvalue***
      체크 버튼 항목이 선택되거나 해제될 때 *variable*에 저장되는 값.

    ***value***
      라디오 버튼 항목이 선택될 때 *variable*에 저장되는 값.

    ***indicatoron***
      체크 버튼이나 라디오 버튼 항목의 표시기를 표시할지 여부.

    ***selectcolor***
      체크 버튼이나 라디오 버튼 항목이 선택되었을 때의 표시기 색상.

    ***selectimage***
      체크 버튼이나 라디오 버튼 항목이 선택되고 *image*도 제공되었을 때 표시되는 이미지.

  **add_cascade(*cnf={}*, *kw*)**
    메뉴의 맨 아래에 새 캐스케이드 항목을 추가합니다. 캐스케이드 항목에는 *menu* 옵션으로 주어지는 연관된 하위 메뉴가 있으며, 이 하위 메뉴는 이 메뉴의 자식이어야 합니다; 항목을 펼치면 그 옆에 하위 메뉴가 펼쳐집니다.

  **add_checkbutton(*cnf={}*, *kw*)**
    메뉴의 맨 아래에 새 체크 버튼 항목을 추가합니다. 체크 버튼 항목이 호출되면 *onvalue*와 *offvalue* 사이를 토글하여 그 결과를 연관된 *variable*에 저장하고, 선택되었는지를 보여주는 표시기를 표시합니다.

  **add_command(*cnf={}*, *kw*)**
    메뉴의 맨 아래에 새 명령 항목을 추가합니다. 명령 항목은 버튼과 매우 비슷하게 동작합니다: 호출되면, *command* 옵션으로 주어진 콜백이 호출됩니다.

  **add_radiobutton(*cnf={}*, *kw*)**
    메뉴의 맨 아래에 새 라디오 버튼 항목을 추가합니다. 같은 *variable*을 공유하는 라디오 버튼 항목들은 한 번에 하나만 선택할 수 있는 그룹을 형성합니다; 항목을 선택하면 그 *value*가 변수에 저장됩니다.

  **add_separator(*cnf={}*, *kw*)**
    메뉴의 맨 아래에 구분선을 추가합니다. 구분선은 가로로 나누는 선으로 표시되며 활성화하거나 호출할 수 없습니다.

  **insert(*index*, *itemType*, *cnf={}*, *kw*)**
    새 항목이 메뉴의 끝에 추가되지 않고 *index*로 주어진 항목 바로 앞에 삽입된다는 점을 제외하면 [`add()`](#tkinter.Menu.add "tkinter.Menu.add")와 같습니다. *itemType*은 `'command'`, `'cascade'`, `'checkbutton'`, `'radiobutton'`, `'separator'` 중 하나입니다. 편의 메서드 `insert_command()`, `insert_cascade()`, `insert_checkbutton()`, `insert_radiobutton()`, `insert_separator()`는 해당하는 *itemType*으로 이 메서드를 호출합니다.

  **insert_cascade(*index*, *cnf={}*, *kw*)**
    *index*로 주어진 항목 앞에 새 캐스케이드 항목을 삽입합니다([`add_cascade()`](#tkinter.Menu.add_cascade "tkinter.Menu.add_cascade")를 참조하세요).

  **insert_checkbutton(*index*, *cnf={}*, *kw*)**
    *index*로 주어진 항목 앞에 새 체크 버튼 항목을 삽입합니다([`add_checkbutton()`](#tkinter.Menu.add_checkbutton "tkinter.Menu.add_checkbutton")을 참조하세요).

  **insert_command(*index*, *cnf={}*, *kw*)**
    *index*로 주어진 항목 앞에 새 명령 항목을 삽입합니다([`add_command()`](#tkinter.Menu.add_command "tkinter.Menu.add_command")를 참조하세요).

  **insert_radiobutton(*index*, *cnf={}*, *kw*)**
    *index*로 주어진 항목 앞에 새 라디오 버튼 항목을 삽입합니다([`add_radiobutton()`](#tkinter.Menu.add_radiobutton "tkinter.Menu.add_radiobutton")을 참조하세요).

  **insert_separator(*index*, *cnf={}*, *kw*)**
    *index*로 주어진 항목 앞에 구분선을 삽입합니다([`add_separator()`](#tkinter.Menu.add_separator "tkinter.Menu.add_separator")를 참조하세요).

  **delete(*index1*, *index2=None*)**
    *index1*과 *index2* 사이의(양 끝 포함) 모든 메뉴 항목을 삭제합니다. *index2*가 생략되면, 기본값은 *index1*이므로 하나의 항목이 삭제됩니다. 떼어내기(tear-off) 항목을 삭제하려는 시도는 무시됩니다; 대신 *tearoff* 옵션을 변경하여 제거하세요.

  **entrycget(*index*, *option*)**
    *index*로 주어진 항목의 구성 옵션 *option*의 현재 값을 반환합니다.

  **entryconfigure(*index*, *cnf=None*, *kw*)**
    *index*로 주어진 항목의 구성 옵션을 조회하거나 수정합니다. 메뉴 전체가 아니라 개별 항목에 적용된다는 점을 제외하면 [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 같습니다. 옵션이 없으면, 항목의 현재 옵션을 설명하는 딕셔너리를 반환합니다; 그렇지 않으면 주어진 옵션을 설정합니다. 지원되는 옵션은 그 항목의 유형에 대해 [`add()`](#tkinter.Menu.add "tkinter.Menu.add")가 받아들이는 것들입니다. [`entryconfig()`](#tkinter.Menu.entryconfig "tkinter.Menu.entryconfig")는 `entryconfigure()`의 별칭입니다.

  **index(*index*)**
    *index*에 해당하는 숫자 인덱스를 반환하거나, *index*가 어떤 항목도 선택하지 않으면 `None`을 반환합니다.

  **type(*index*)**
    *index*로 주어진 항목의 유형을 반환합니다: `'command'`, `'cascade'`, `'checkbutton'`, `'radiobutton'`, `'separator'` 또는 (떼어내기 항목의 경우) `'tearoff'` 중 하나입니다.

  **activate(*index*)**
    *index*로 주어진 항목을 활성 항목으로 만들어 활성 색상으로 다시 표시하고, 이전에 활성이었던 항목을 비활성으로 만듭니다. *index*가 어떤 항목도 선택하지 않거나, 선택된 항목이 비활성화된 상태이면, 메뉴에는 활성 항목이 없게 됩니다.

  **invoke(*index*)**
    *index*로 주어진 항목을 클릭한 것처럼 그 동작을 호출합니다. 항목이 비활성화된 상태이면 아무 일도 일어나지 않습니다. 항목에 연관된 *command*가 있으면, 그 명령의 결과가 반환됩니다; 그렇지 않으면 결과는 빈 문자열입니다.

  **post(*x*, *y*)**
    화면의 루트 창 좌표 *x*와 *y*에 메뉴를 표시하며, 필요하면 메뉴 전체가 보이도록 좌표를 조정합니다. *postcommand* 옵션이 지정되어 있으면, 메뉴를 펼치기 전에 평가됩니다.

  **tk_popup(*x*, *y*, *entry=''*)**
    루트 창 좌표 *x*와 *y*에 메뉴를 팝업으로 펼칩니다. *entry*가 제공되면, 이 항목이 포인터 아래에 표시되도록 메뉴가 배치됩니다.

  **unpost()**
    메뉴를 매핑 해제하여 더는 표시되지 않게 하고, 펼쳐진 하위 수준의 캐스케이드 하위 메뉴도 접습니다. 메뉴를 접는 것을 스스로 관리하는 윈도우와 macOS에서는 효과가 없습니다.

  **xposition(*index*)**
    *index*로 주어진 항목의 가장 왼쪽 픽셀의 x 좌표를 메뉴 창 안에서의 좌표로 반환합니다.

    버전 3.3에 추가.

  **yposition(*index*)**
    *index*로 주어진 항목의 가장 위쪽 픽셀의 y 좌표를 메뉴 창 안에서의 좌표로 반환합니다.

**class tkinter.Menubutton(*master=None*, *cnf={}*, *kw*)**
  `Menubutton` 위젯은 텍스트 문자열, 비트맵 또는 이미지를 표시하고, 사용자가 누르면 *menu* 옵션으로 주어진 연관된 [`Menu`](#tkinter.Menu "tkinter.Menu")를 펼칩니다. [`Label`](#tkinter.Label "tkinter.Label")처럼 *text*, *textvariable*, *image*를 표시할 수 있으며, *direction* 옵션은 버튼을 기준으로 메뉴가 나타나는 위치를 제어합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 옵션의 전체 목록은 Tk `menubutton` 매뉴얼 페이지를 참조하세요.

**class tkinter.Message(*master=None*, *cnf={}*, *kw*)**
  `Message` 위젯은 *text* 옵션으로 주어지거나 *textvariable*을 통해 변수에 연결된, 상호 작용하지 않는 텍스트 문자열을 표시합니다. [`Label`](#tkinter.Label "tkinter.Label")과 달리, 주어진 가로세로비를 만들기 위해 단어 경계에서 줄 바꿈 위치를 선택하여 문자열을 여러 줄로 나누며, 텍스트를 왼쪽, 가운데 또는 오른쪽으로 정렬할 수 있습니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 옵션의 전체 목록은 Tk `message` 매뉴얼 페이지를 참조하세요.

**class tkinter.OptionMenu(*master*, *variable*, *value*, values*, *kwargs*)**
  상호 배타적인 선택지들의 팝업 메뉴를 표시하는 [`Menubutton`](#tkinter.Menubutton "tkinter.Menubutton")의 도우미 서브 클래스. *variable*은 선택과 동기화되는 [`Variable`](#tkinter.Variable "tkinter.Variable")이고, *value*는 초기 선택이며, *values*는 나머지 메뉴 항목들입니다. 키워드 인자 *command*에는 선택된 값으로 호출되는 콜백을 제공할 수 있고, 키워드 인자 *name*은 Tk 위젯 이름을 설정합니다.

  **destroy()**
    위젯을 파괴하며, 연관된 팝업 메뉴도 정리합니다.

  버전 3.14에서 변경: *name* 키워드 인자에 대한 지원이 추가되었습니다.

**class tkinter.PanedWindow(*master=None*, *cnf={}*, *kw*)**
  `PanedWindow`는 원하는 수의 자식 *팬(pane)*을 (*orient*가 `'horizontal'`이면) 행으로 또는 (*orient*가 `'vertical'`이면) 열로 배열하는 지오메트리 관리자 위젯입니다. 각 팬에는 하나의 위젯이 들어가며, 인접한 팬의 각 쌍은 사용자가 마우스로 드래그하여 양쪽 위젯의 크기를 조정할 수 있는 이동 가능한 *새시(sash)*로 분리됩니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다.

  *orient* 옵션은 배치 방향을 선택하고, *sashwidth*는 각 새시의 너비를, *sashrelief*는 그 릴리프를 설정합니다. *showhandle*이 참이면 사용자가 잡고 드래그할 수 있는 작은 핸들이 각 새시에 그려집니다. 옵션의 전체 목록은 Tk `panedwindow` 매뉴얼 페이지를 참조하세요.

  **add(*child*, *kw*)**
    *child*를 새 팬으로 panedwindow에 추가하며, 기존 팬 뒤에 놓습니다. 키워드 인자는 *child*에 대한 팬별 관리 옵션을 지정합니다; [`paneconfigure()`](#tkinter.PanedWindow.paneconfigure "tkinter.PanedWindow.paneconfigure")가 받아들이는 모든 옵션일 수 있습니다.

  **remove(*child*)**
    *child*를 포함하는 팬을 panedwindow에서 제거합니다. *child*에 대한 모든 지오메트리 관리 옵션은 잊힙니다. [`forget()`](#tkinter.PanedWindow.forget "tkinter.PanedWindow.forget")은 `remove()`의 별칭입니다. 이는 상속된 지오메트리 관리자 `forget()`을 가립니다; 위젯 자체를 그 관리자에서 제거하려면 [`pack_forget()`](#tkinter.Pack.pack_forget "tkinter.Pack.pack_forget"), [`grid_forget()`](#tkinter.Grid.grid_forget "tkinter.Grid.grid_forget"), [`place_forget()`](#tkinter.Place.place_forget "tkinter.Place.place_forget")을 사용하세요.

  **panes()**
    panedwindow가 관리하는 위젯의 튜플을 팬마다 하나씩 순서대로 반환합니다.

  **panecget(*child*, *option*)**
    *child*를 포함하는 팬의 관리 옵션 *option*의 현재 값을 반환합니다. *option*은 [`paneconfigure()`](#tkinter.PanedWindow.paneconfigure "tkinter.PanedWindow.paneconfigure")가 허용하는 모든 값일 수 있습니다.

  **paneconfigure(*tagOrId*, *cnf=None*, *kw*)**
    위젯 *tagOrId*를 포함하는 팬의 관리 옵션을 조회하거나 수정합니다. 옵션이 없으면, 팬에 사용할 수 있는 모든 옵션을 설명하는 딕셔너리를 반환합니다; 단일 옵션 이름이 문자열로 제공되면, 그 옵션 하나에 대한 설명을 반환합니다; 그렇지 않으면 주어진 옵션을 설정합니다. 지원되는 옵션에는 *after*와 *before*(다른 관리되는 창의 뒤나 앞에 팬을 삽입합니다), *height*와 *width*(테두리를 포함한 창의 바깥쪽 치수), *minsize*(팬이 나뉘는 방향의 최소 크기), *padx*와 *pady*(창의 각 면에 남겨둘 여분의 공간), *sticky*(`n`, `s`, `e`, `w` 문자로 이루어진 문자열을 사용하여, 창보다 큰 팬 안에서 창을 배치하거나 늘립니다), *hide*(팬 목록에 유지하면서 팬을 숨깁니다), *stretch*(여분의 공간이 팬에 할당되는 방식: `'always'`, `'first'`, `'last'`, `'middle'`, `'never'` 중 하나)가 있습니다. [`paneconfig()`](#tkinter.PanedWindow.paneconfig "tkinter.PanedWindow.paneconfig")는 `paneconfigure()`의 별칭입니다.

  **identify(*x*, *y*)**
    창 좌표 *x*와 *y*로 주어진 점 아래에 있는 panedwindow 구성 요소를 식별합니다. 점이 새시나 새시 핸들 위에 있으면, 결과는 새시나 핸들의 인덱스와, 새시 위인지 핸들 위인지를 나타내는 단어를 담은 두 요소 튜플입니다. 예를 들면 `(0, 'sash')`나 `\ (2, 'handle')`과 같습니다. 점이 panedwindow의 다른 부분 위에 있으면, 결과는 빈 문자열입니다.

  **sash(args*)**
    panedwindow에서 새시의 위치를 조회하거나 변경합니다. 이것은 Tk `sash` 하위 명령을 감싸는 얇은 래퍼입니다; 일반적으로 대신 편의 메서드 [`sash_coord()`](#tkinter.PanedWindow.sash_coord "tkinter.PanedWindow.sash_coord"), [`sash_mark()`](#tkinter.PanedWindow.sash_mark "tkinter.PanedWindow.sash_mark"), [`sash_place()`](#tkinter.PanedWindow.sash_place "tkinter.PanedWindow.sash_place")를 사용해야 합니다.

  **sash_coord(*index*)**
    *index*로 주어진 새시의 현재 x와 y 좌표 쌍을 반환합니다. *index*는 0과 panedwindow의 팬 수보다 하나 작은 값 사이의 정수여야 합니다. 반환되는 좌표는 새시를 포함하는 영역의 왼쪽 위 모서리의 좌표입니다.

  **sash_mark(*index*)**
    이후에 새시를 옮기는 새시 드래그 연산과 함께 사용하기 위해, *index*로 주어진 새시에 대한 현재 마우스 위치를 기록합니다.

  **sash_place(*index*, *x*, *y*)**
    *index*로 주어진 새시를 좌표 *x*와 *y*에 놓습니다.

  **proxy(args*)**
    불투명하지 않은 크기 조정으로 새시를 드래그하는 동안 표시되는 “유령” 새시인 새시 프록시의 위치를 조회하거나 변경합니다. 이것은 Tk `proxy` 하위 명령을 감싸는 얇은 래퍼입니다; 일반적으로 대신 편의 메서드 [`proxy_coord()`](#tkinter.PanedWindow.proxy_coord "tkinter.PanedWindow.proxy_coord"), [`proxy_forget()`](#tkinter.PanedWindow.proxy_forget "tkinter.PanedWindow.proxy_forget"), [`proxy_place()`](#tkinter.PanedWindow.proxy_place "tkinter.PanedWindow.proxy_place")를 사용해야 합니다.

  **proxy_coord()**
    가장 최근 프록시 위치의 x와 y 좌표를 담은 튜플을 반환합니다.

  **proxy_forget()**
    화면에서 프록시를 제거합니다.

  **proxy_place(*x*, *y*)**
    프록시를 좌표 *x*와 *y*에 놓습니다.

**class tkinter.Radiobutton(*master=None*, *cnf={}*, *kw*)**
  `Radiobutton` 위젯은 텍스트 문자열, 비트맵 또는 이미지를 다이아몬드나 원형 표시기와 함께 표시하고, 여러 선택지 중 하나를 선택합니다. 단순한 버튼의 모든 동작을 가지며, 추가로 선택될 수 있습니다: 일반적으로 여러 라디오 버튼이 하나의 *variable*을 공유하며, 하나를 선택하면 그 변수가 라디오 버튼의 *value*로 설정됩니다; 각 라디오 버튼은 변수를 감시하기도 하여 변수가 변경되면 자동으로 자신을 선택하거나 선택 해제합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다. 표준 위젯 옵션 외에도, 라디오 버튼은 *variable*, *value*, *command*와 같이 Tk `radiobutton` 매뉴얼 페이지에 설명된 옵션을 받아들입니다.

  **invoke()**
    사용자가 마우스로 라디오 버튼을 눌렀을 때 일어날 일을 그대로 수행합니다: 버튼을 선택하고 연관된 명령이 있으면 호출합니다. 명령의 결과를 반환하거나, 라디오 버튼과 연관된 명령이 없으면 빈 문자열을 반환합니다. 라디오 버튼의 상태가 `disabled`이면 무시됩니다.

  **select()**
    라디오 버튼을 선택하고 연관된 변수를 이 위젯에 해당하는 값으로 설정합니다.

  **deselect()**
    라디오 버튼을 선택 해제하고 연관된 변수를 빈 문자열로 설정합니다. 이 라디오 버튼이 현재 선택되어 있지 않으면, 효과가 없습니다.

  **flash()**
    활성 색상과 일반 색상을 번갈아 가며 여러 번 다시 표시하여 라디오 버튼을 깜박이게 합니다. 깜박임이 끝나면 라디오 버튼은 메서드가 호출되었을 때와 같은 일반 또는 활성 상태로 남습니다. 라디오 버튼의 상태가 `disabled`이면 무시됩니다.

**class tkinter.Scale(*master=None*, *cnf={}*, *kw*)**
  `Scale` 위젯은 사용자가 홈(trough)을 따라 슬라이더를 움직여 숫자 값을 선택할 수 있게 합니다. 세로나 가로 방향으로 놓을 수 있으며, 선택적으로 레이블과 현재 값을 표시할 수 있습니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다.

  표준 위젯 옵션 외에도, 스케일은 *from_*, *to*, *resolution*, *orient*, *tickinterval*, *variable*, *command*와 같이 Tk `scale` 매뉴얼 페이지에 설명된 옵션을 받아들입니다. `tkinter`의 다른 곳에서와 마찬가지로, Tk 옵션 이름 앞의 `-`는 빠집니다; [`from`](../reference/simple_stmts.md#from)은 파이썬 키워드이므로 *from*은 `from_`으로 씁니다.

  *resolution*이 정수가 아닌 경우, [숫자 값과 로케일](#tkinter-numeric-locale)을 참조하세요.

  **get()**
    스케일의 현재 값을 반환합니다. 스케일의 *resolution*이 정수를 산출하면 결과는 정수이고, 그렇지 않으면 float입니다.

  **set(*value*)**
    스케일을 *value*로 설정하고, 그에 맞게 슬라이더를 움직입니다. 스케일이 비활성화되어 있으면 효과가 없습니다.

  **coords(*value=None*)**
    *value*에 해당하는 홈의 중심선 위의 점에 대한, 위젯을 기준으로 한 픽셀 좌표를 나타내는 튜플 `(x, y)`를 반환합니다. *value*가 생략되면, 스케일의 현재 값이 사용됩니다.

  **identify(*x*, *y*)**
    픽셀 좌표 *x*, *y*에 있는 스케일의 부분을 설명하는 문자열을 반환합니다: `'slider'`, `'trough1'`(슬라이더의 위쪽이나 왼쪽에 있는 홈 부분), `'trough2'`(슬라이더의 아래쪽이나 오른쪽), 또는 점이 이 요소 중 어느 것 위에도 있지 않으면 빈 문자열입니다.

**class tkinter.Scrollbar(*master=None*, *cnf={}*, *kw*)**
  `Scrollbar` 위젯은 슬라이더와 두 개의 화살표를 표시하여, 사용자가 [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Text`](#tkinter.Text "tkinter.Text"), [`Canvas`](#tkinter.Canvas "tkinter.Canvas"), [`Entry`](#tkinter.Entry "tkinter.Entry")와 같은 연관된 위젯을 스크롤할 수 있게 합니다. 스크롤되는 위젯의 *xscrollcommand*나 *yscrollcommand* 옵션을 스크롤 막대의 [`set()`](../builtins/stdtypes.md#set "set") 메서드로 설정하고, 스크롤 막대의 *command* 옵션을 스크롤되는 위젯의 [`xview()`](#tkinter.XView.xview "tkinter.XView.xview")나 [`yview()`](#tkinter.YView.yview "tkinter.YView.yview") 메서드로 설정하여 둘을 연결합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")을 상속합니다.

  **get()**
    현재 스크롤 막대 설정을, 마지막으로 [`set()`](../builtins/stdtypes.md#set "set")에 전달된 대로, 문서에서 현재 보이는 부분을 설명하는 0과 1 사이의 두 비율로 이루어진 튜플 `(first, last)`로 반환합니다.

  **set(*first*, *last*)**
    스크롤 막대를 설정합니다. *first*와 *last*는 연관된 문서에서 보이는 부분의 시작과 끝 위치를 나타내는 0과 1 사이의 비율입니다. 이 메서드는 일반적으로 스크롤되는 위젯의 *xscrollcommand*나 *yscrollcommand*로 등록되며 그 위젯이 호출합니다.

  **activate(*index=None*)**
    요소 *index*(`'arrow1'`, `'slider'`, `'arrow2'` 중 하나)를 활성으로 표시하여, *activebackground*와 *activerelief* 옵션에 따라 표시합니다. *index*가 생략되면, 현재 활성 요소의 이름을 반환하거나, 활성 요소가 없으면 `None`을 반환합니다.

    버전 3.5에서 변경: 이제 *index* 인자는 선택적입니다.

  **delta(*deltax*, *deltay*)**
    슬라이더를 (가로 스크롤 막대의 경우) 가로로 *deltax* 픽셀 또는 (세로 스크롤 막대의 경우) 세로로 *deltay* 픽셀만큼 움직이는 것에 해당하는 스크롤 막대 설정의 변화량을 비율로 나타내는 float를 반환합니다.

  **fraction(*x*, *y*)**
    픽셀 좌표 *x*, *y*에 있는 점이 홈의 어디에 위치하는지를 나타내는 0과 1 사이의 float를 반환합니다: 0은 홈의 맨 위나 왼쪽에 해당하고 1은 맨 아래나 오른쪽에 해당합니다.

  **identify(*x*, *y*)**
    픽셀 좌표 *x*, *y* 아래에 있는 요소의 이름(`'arrow1'`과 같은)을 반환하거나, 점이 스크롤 막대의 어떤 요소에도 있지 않으면 빈 문자열을 반환합니다.

**class tkinter.Spinbox(*master=None*, *cnf={}*, *kw*)**
  `Spinbox` 위젯은 위/아래 화살표 버튼 한 쌍이 있는 [`Entry`](#tkinter.Entry "tkinter.Entry")와 비슷한 위젯으로, 사용자가 값을 직접 편집하는 것 외에도 값의 범위를 단계적으로 이동할 수 있게 합니다. 값의 집합은 *from_*, *to*, *increment* 옵션으로 주어지는 숫자 범위이거나, *values* 옵션으로 주어지는 명시적인 문자열 목록일 수 있습니다(후자가 범위보다 우선합니다). 화살표가 호출될 때마다 *command* 콜백이 있으면 호출됩니다; 불리언 *wrap* 옵션은 범위의 한쪽 끝을 지나면 다른 쪽 끝으로 순환하는지를 제어합니다; *format* 옵션은 숫자 값의 형식을 지정합니다; 그리고 *validate* 옵션은 입력된 텍스트의 유효성 검사를 활성화합니다. [`Widget`](#tkinter.Widget "tkinter.Widget")과 [`XView`](#tkinter.XView "tkinter.XView")를 상속합니다.

  *increment*가 정수가 아닌 경우, [숫자 값과 로케일](#tkinter-numeric-locale)을 참조하세요.

  많은 메서드는 스핀 박스의 문자열에서 문자를 식별하는 *index* 인자를 받습니다. Tk `spinbox` 매뉴얼 페이지에 설명된 대로, *index*는 (0부터 세는) 숫자 인덱스, `'anchor'`(선택 앵커 지점), `'end'`(마지막 문자 바로 다음), `'insert'`(삽입 커서 바로 다음 문자), `'sel.first'`나 `'sel.last'`(선택 영역의 양 끝), 또는 `@x`(창에서 픽셀 x 좌표 *x*를 덮는 문자)일 수 있습니다.

  **get()**
    스핀 박스의 문자열을 반환합니다.

  **insert(*index*, *s*)**
    *index*로 주어진 문자 바로 앞에 문자열 *s*의 문자들을 삽입합니다.

  **delete(*first*, *last=None*)**
    스핀 박스에서 하나 이상의 문자를 삭제합니다. *first*는 삭제할 첫 번째 문자의 인덱스이고, *last*는 삭제할 마지막 문자 바로 다음 문자의 인덱스입니다. *last*가 생략되면, *first*에 있는 문자 하나가 삭제됩니다.

  **icursor(*index*)**
    삽입 커서가 *index*로 주어진 문자 바로 앞에 표시되도록 합니다.

  **index(*index*)**
    *index*에 해당하는 숫자 인덱스를 문자열로 반환합니다.

  **bbox(*index*)**
    *index*로 주어진 문자의 경계 상자를 설명하는 네 정수의 튜플 `(x, y, width, height)`를 반환합니다. *x*와 *y*는 위젯을 기준으로 한 문자의 왼쪽 위 모서리의 픽셀 좌표이고, *width*와 *height*는 픽셀 단위의 크기입니다. 경계 상자는 창에서 보이는 영역 밖의 영역을 가리킬 수 있습니다.

    이 메서드는 상속된 `Misc.bbox()`를 가립니다; 격자 경계 상자에는 [`grid_bbox()`](#tkinter.Misc.grid_bbox "tkinter.Misc.grid_bbox")를 사용하세요.

  **identify(*x*, *y*)**
    픽셀 좌표 *x*, *y*에 있는 창 요소의 이름을 반환합니다: `'buttondown'`, `'buttonup'`, `'entry'`, `'none'` 중 하나입니다.

  **invoke(*element*)**
    *element*로 주어진 스핀 버튼(`'buttonup'`이나 `'buttondown'`)을 호출하여, 그와 연관된 동작을 일으킵니다.

  **scan(args*)**
    뷰의 빠른 드래그를 구현하는 데 사용되는 Tk `scan` 위젯 하위 명령을 감싸는 얇은 래퍼: `scan('mark', x)`는 *x*와 현재 뷰를 기록하고, `scan('dragto', x)`는 그 표시를 기준으로 뷰를 조정합니다. [`scan_mark()`](#tkinter.Spinbox.scan_mark "tkinter.Spinbox.scan_mark")와 [`scan_dragto()`](#tkinter.Spinbox.scan_dragto "tkinter.Spinbox.scan_dragto") 메서드가 두 형식을 감쌉니다.

  **scan_mark(*x*)**
    이후의 [`scan_dragto()`](#tkinter.Spinbox.scan_dragto "tkinter.Spinbox.scan_dragto") 호출에 사용하기 위해 *x*와 스핀 박스 창의 현재 뷰를 기록합니다. 일반적으로 위젯에서의 마우스 버튼 누름과 연관됩니다.

  **scan_dragto(*x*)**
    *x*와 마지막 [`scan_mark()`](#tkinter.Spinbox.scan_mark "tkinter.Spinbox.scan_mark") 호출에 전달된 *x*의 차이의 10배만큼 뷰를 조정합니다. 일반적으로 마우스 움직임 이벤트와 연관되어, 창을 통해 스핀 박스를 고속으로 드래그하는 효과를 냅니다.

  **selection(args*)**
    스핀 박스 안의 선택 영역을 조정하는 데 사용되는 Tk `selection` 위젯 하위 명령을 감싸는 얇은 래퍼. 첫 번째 인자에 따라 `selection('adjust', index)`, `selection('clear')`, `selection('element', ?elem?)`, `selection('from', index)`, `selection('present')`, `selection('range', start, end)`, `selection('to', index)`와 같은 여러 형식이 있습니다. [`selection_adjust()`](#tkinter.Spinbox.selection_adjust "tkinter.Spinbox.selection_adjust"), [`selection_clear()`](#tkinter.Spinbox.selection_clear "tkinter.Spinbox.selection_clear"), [`selection_element()`](#tkinter.Spinbox.selection_element "tkinter.Spinbox.selection_element"), [`selection_from()`](#tkinter.Spinbox.selection_from "tkinter.Spinbox.selection_from"), [`selection_present()`](#tkinter.Spinbox.selection_present "tkinter.Spinbox.selection_present"), [`selection_range()`](#tkinter.Spinbox.selection_range "tkinter.Spinbox.selection_range"), [`selection_to()`](#tkinter.Spinbox.selection_to "tkinter.Spinbox.selection_to") 메서드가 이 형식들을 감쌉니다.

  **selection_adjust(*index*)**
    *index*로 주어진 문자에 가장 가까운 선택 영역의 끝을 찾아, 선택 영역의 그 끝을 *index*에 오도록 조정합니다(*index*를 포함하지만 넘어가지는 않습니다). 다른 쪽 끝은 이후의 [`selection_to()`](#tkinter.Spinbox.selection_to "tkinter.Spinbox.selection_to") 호출을 위한 앵커 지점이 됩니다. 선택 영역이 현재 스핀 박스에 없으면, *index*와 가장 최근의 앵커 지점 사이의 문자를 양 끝을 포함하여 담는 새 선택 영역이 만들어집니다.

  **selection_clear()**
    선택 영역이 현재 이 위젯에 있으면 지웁니다. 선택 영역이 이 위젯에 없으면, 메서드는 효과가 없습니다.

    참고

    이 메서드는 X 선택 영역을 지우는 상속된 [`Misc.selection_clear()`](#tkinter.Misc.selection_clear "tkinter.Misc.selection_clear")를 가립니다; 그 메서드는 [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox")에서 사용할 수 없습니다.

  **selection_element(*element=None*)**
    현재 선택된 요소를 설정하거나 가져옵니다. *element*(`'buttonup'`, `'buttondown'`, `'none'` 중 하나)가 제공되면, 그 스핀 버튼이 선택되고 눌린 상태로 표시됩니다; 그렇지 않으면 현재 선택된 요소의 이름이 반환됩니다.

  **selection_from(*index*)**
    선택 영역 자체를 변경하지 않고, 선택 앵커 지점을 *index*로 주어진 문자 바로 앞으로 설정합니다.

    버전 3.8에 추가.

  **selection_present()**
    스핀 박스에 선택된 문자가 있으면 `True`, 그렇지 않으면 `False`를 반환합니다.

    버전 3.8에 추가.

  **selection_range(*start*, *end*)**
    *start*로 인덱싱된 문자부터 *end* 바로 앞의 문자까지 포함하도록 선택 영역을 설정합니다. *end*가 *start*와 같은 문자나 그보다 앞의 문자를 가리키면, 선택 영역이 지워집니다.

    버전 3.8에 추가.

  **selection_to(*index*)**
    *index*와 앵커 지점 사이로 선택 영역을 설정합니다. *index*가 앵커 지점보다 앞이면, 선택 영역은 *index*부터 앵커 지점 직전까지입니다; 뒤이면, 선택 영역은 앵커 지점부터 *index* 직전까지입니다; 같으면, 아무 일도 일어나지 않습니다. 앵커 지점은 가장 최근의 [`selection_from()`](#tkinter.Spinbox.selection_from "tkinter.Spinbox.selection_from")이나 [`selection_adjust()`](#tkinter.Spinbox.selection_adjust "tkinter.Spinbox.selection_adjust") 호출로 설정된 것입니다. 선택 영역이 이 위젯에 없으면, 가장 최근의 앵커 지점을 사용하여 새 선택 영역이 만들어집니다.

    버전 3.8에 추가.

**class tkinter.Text(*master=None*, *cnf={}*, *kw*)**
  `Text` 위젯은 여러 줄의 텍스트를 표시하고 편집합니다. 텍스트의 일부에 **태그**로 스타일을 지정할 수 있고, 특정 위치에 떠다니는 **마크**로 주석을 달 수 있으며, 임의의 이미지와 다른 위젯을 텍스트에 포함할 수 있습니다. 이 위젯은 무제한 실행 취소/다시 실행 메커니즘도 제공하며, 같은 하부 데이터를 공유하는 피어 위젯을 지원합니다. [`Widget`](#tkinter.Widget "tkinter.Widget"), [`XView`](#tkinter.XView "tkinter.XView"), [`YView`](#tkinter.YView "tkinter.YView")를 상속하므로, [`xview()`](#tkinter.XView.xview "tkinter.XView.xview")와 [`yview()`](#tkinter.YView.yview "tkinter.YView.yview")를 사용하여 뷰를 가로와 세로로 스크롤할 수 있습니다. 옵션의 전체 목록은 Tk `text` 매뉴얼 페이지를 참조하세요.

  대부분의 메서드는 텍스트 안의 위치를 식별하는 하나 이상의 *index* 인자를 받습니다. Tk `text` 매뉴얼 페이지에 설명된 대로, 인덱스는 기준과 선택적으로 그 뒤에 오는 하나 이상의 수정자로 구성된 문자열입니다. 기준은 `'line.char'`(줄 *line*, 문자 *char*, 여기서 줄은 1부터, 줄 안의 문자는 0부터 셉니다; `'line.end'`는 줄을 끝내는 줄 바꿈을 가리킵니다), `'end'`(마지막 줄 바꿈 바로 다음 위치), 마크의 이름, `'tag.first'`나 `'tag.last'`(*tag*로 태그가 지정된 첫 번째 문자, 또는 그러한 마지막 문자 바로 다음 위치), 포함된 이미지나 창의 이름, 또는 `@x,y`(위젯에서 픽셀 좌표 *x*, *y*를 덮는 문자)일 수 있습니다. `'+5 chars'`, `'-3 lines'`, `'linestart'`, `'lineend'`, `'wordstart'`, `'wordend'`와 같은 수정자는 기준에 대해 상대적으로 인덱스를 조정합니다; 여러 수정자를 결합할 수 있으며 왼쪽에서 오른쪽으로 적용됩니다. 예를 들면 `'insert wordstart - 1 c'`와 같습니다.

  **insert(*index*, *chars*, args*)**
    *index*에 있는 문자 바로 앞에(*index*가 `'end'`이면, 마지막 줄 바꿈 바로 앞에) 문자열 *chars*를 삽입합니다. 기본적으로 새 텍스트는 삽입 지점의 양쪽에 모두 있는 태그를 상속합니다. *args*가 제공되면, 번갈아 나오는 *tagList*, *chars* 값으로 구성됩니다: 앞에 있는 *chars*는 주변 태그를 무시하고 정확히 나열된 태그만 받습니다(태그 목록은 단일 태그 이름이거나 이름의 시퀀스일 수 있습니다).

  **delete(*index1*, *index2=None*)**
    *index1*부터 *index2* 직전까지의 문자 범위를 삭제합니다. *index2*가 생략되면, *index1*에 있는 문자 하나가 삭제됩니다. 위젯은 항상 줄 바꿈을 마지막 문자로 유지하므로, 이를 제거하게 될 삭제는 그에 맞게 조정됩니다.

  **replace(*index1*, *index2*, *chars*, args*)**
    *index1*부터 *index2* 직전까지의 문자 범위를 *chars*로 대체합니다. 이것은 [`delete()`](#tkinter.Text.delete "tkinter.Text.delete")에 이어 *index1*에서 [`insert()`](#tkinter.Text.insert "tkinter.Text.insert")를 하는 것과 동등합니다; *args*는 `insert()`에서와 같이 해석됩니다.

    버전 3.3에 추가.

  **get(*index1*, *index2=None*)**
    *index1*부터 *index2* 직전까지의 텍스트를 문자열로 반환합니다. *index2*가 생략되면, *index1*에 있는 문자 하나를 반환합니다. 포함된 이미지와 창은 결과에서 생략됩니다.

  **index(*index*)**
    *index*에 해당하는 위치를 표준 `'line.char'` 형식으로 반환합니다.

  **compare(*index1*, *op*, *index2*)**
    관계 연산자 *op*를 사용하여 *index1*과 *index2*의 위치를 비교하고 불리언 결과를 반환합니다. *op*는 `'<'`, `'<='`, `'=='`, `'>='`, `'>'`, `'!='` 중 하나여야 합니다.

  **count(*index1*, *index2*, options*, *return_ints=False*)**
    *index1*과 *index2* 사이에서 요청된 종류의 항목 수를 셉니다; *index1*이 *index2*보다 뒤에 있으면 개수는 음수입니다. *options*의 각각은 셀 항목의 종류를 지정합니다: `'chars'`, `'displaychars'`, `'displayindices'`, `'displaylines'`, `'indices'`, `'lines'`, `'xpixels'`, `'ypixels'`(옵션이 제공되지 않을 때 사용되는 기본값은 `'indices'`입니다). 유사 옵션 `'update'`는 뒤따르는 옵션이 평가되기 전에 오래된 배치 정보를 강제로 다시 계산하게 합니다. *return_ints*가 참이고 단일 계수 옵션이 제공되면, 일반 정수를 반환합니다; 그렇지 않으면 계수 옵션마다 하나의 정수를 담은 튜플을 반환합니다(결과가 비어 있으면 `None`을 반환합니다).

    버전 3.3에 추가.

    버전 3.13에서 변경: *return_ints* 매개변수가 추가되었습니다.

  **see(*index*)**
    *index*로 주어진 문자가 보이도록 뷰를 조정합니다. 이미 보이면 메서드는 효과가 없습니다; 뷰에서 조금만 벗어나 있으면 위젯은 가장 가까운 가장자리로 가져올 만큼만 스크롤하고, 그렇지 않으면 *index*가 창의 가운데 오도록 스크롤합니다.

  **bbox(*index*)**
    *index*에 있는 문자의 보이는 부분의 경계 상자를 픽셀 단위로 나타내는 튜플 `(x, y, width, height)`를 반환하거나, 그 문자가 화면에 보이지 않으면 `None`을 반환합니다.

    이 메서드는 상속된 `Misc.bbox()`를 가립니다; 격자 경계 상자에는 [`grid_bbox()`](#tkinter.Misc.grid_bbox "tkinter.Misc.grid_bbox")를 사용하세요.

  **dlineinfo(*index*)**
    *index*를 포함하는 표시 줄을 설명하는 튜플 `(x, y, width, height, baseline)`을 반환합니다: 처음 네 값은 줄의 경계 상자를 픽셀 단위로 나타내고, *baseline*은 영역의 맨 위에서 아래로 측정한 기준선의 오프셋을 나타냅니다. 그 표시 줄이 화면에 보이지 않으면 `None`을 반환합니다.

  **mark_set(*markName*, *index*)**
    *markName*이라는 이름의 마크를 *index*에 있는 문자 바로 앞 위치로 설정하며, 마크가 아직 존재하지 않으면 만듭니다. 이런 방식으로 만든 마크는 기본적으로 오른쪽 그래비티를 가집니다.

  **mark_unset(markNames*)**
    *markNames*에 지정된 각 마크를 제거합니다. 특수 마크 `insert`와 `current`는 제거할 수 없습니다.

  **mark_names()**
    현재 위젯에 설정된 모든 마크의 이름의 튜플을 반환합니다.

  **mark_gravity(*markName*, *direction=None*)**
    *direction*이 생략되면, 마크 *markName*의 그래비티를 `'left'`나 `'right'`로 반환합니다. 그렇지 않으면 그래비티를 *direction*으로 설정합니다. 그래비티는 마크의 위치에 삽입된 텍스트가 마크의 어느 쪽에 나타나는지를 결정합니다: 오른쪽 그래비티(기본값)를 가진 마크는 그러한 텍스트의 오른쪽에 머무릅니다.

  **mark_next(*index*)**
    *index* 또는 그 뒤에 있는 첫 번째 마크의 이름을 반환하거나, 없으면 `None`을 반환합니다. *index*가 마크의 이름이면, 검색은 그 마크 바로 다음에서 시작합니다.

  **mark_previous(*index*)**
    *index* 또는 그 앞에 있는 마지막 마크의 이름을 반환하거나, 없으면 `None`을 반환합니다. *index*가 마크의 이름이면, 검색은 그 마크 바로 앞에서 시작합니다.

  **tag_add(*tagName*, *index1*, args*)**
    *index1*부터 *args*의 다음 인덱스 직전까지의 문자 범위에 태그 *tagName*을 추가합니다. *args*에 인덱스 쌍이 더 이어질 수 있으며, 추가 범위에 태그를 지정합니다; 끝에 단일 인덱스가 오면 그 인덱스에 있는 문자에만 태그를 지정합니다.

  **tag_remove(*tagName*, *index1*, *index2=None*)**
    *index1*부터 *index2* 직전까지의 문자(또는 *index2*가 생략되면 *index1*에 있는 문자 하나)에서 태그 *tagName*을 제거합니다. 태그를 가진 문자가 없더라도 태그 자체는 계속 존재합니다.

  **tag_delete(tagNames*)**
    *tagNames*에 지정된 각 태그를 삭제하여, 모든 문자에서 제거하고 그 옵션과 바인딩을 버립니다.

  **tag_configure(*tagName*, *cnf=None*, *kw*)**
    태그 *tagName*의 구성 옵션을 조회하거나 수정합니다. 위젯 전체가 아니라 태그에 적용된다는 점을 제외하면 [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 같습니다: 옵션이 없으면 현재 옵션을 설명하는 딕셔너리를 반환하고, 그렇지 않으면 주어진 옵션을 설정합니다. 이런 방식으로 태그를 정의하면 기존의 어떤 태그보다도 높은 우선순위가 부여됩니다.

    지원되는 태그 옵션은 모두 태그가 지정된 텍스트의 외관을 제어하며, 다음과 같습니다:

    ***font***
      텍스트에 사용할 글꼴.

    ***foreground***
      텍스트에 사용할 색상.

    ***background***
      텍스트 뒤의 영역에 사용할 색상.

    ***fgstipple*, *bgstipple***
      전경(텍스트)과 배경에 점묘를 적용하는 데 사용되는 비트맵; X11에서만 제대로 지원됩니다.

    ***borderwidth***
      *relief*에 따라 텍스트 주위에 그려지는 테두리의 너비(기본값 `0`).

    ***relief***
      텍스트 테두리의 3차원 외관: `'flat'`(기본값), `'raised'`, `'sunken'`, `'ridge'`, `'groove'` 또는 `'solid'`.

    ***offset***
      위 첨자와 아래 첨자를 위해, 텍스트를 기준선 위로 올리는(또는 음수이면 아래로 내리는) 정도.

    ***underline***
      텍스트에 밑줄을 그을지 여부(불리언).

    ***underlinefg***
      밑줄의 색상; 기본값은 텍스트 색상입니다.

    ***overstrike***
      텍스트의 가운데를 가로지르는 선을 그을지 여부.

    ***overstrikefg***
      취소선의 색상; 기본값은 텍스트 색상입니다.

    ***elide***
      텍스트가 생략되는지(숨겨지는지) 여부.

    ***justify***
      표시 줄의 첫 번째 문자를 정렬하는 방법: `'left'`(기본값), `'right'` 또는 `'center'`.

    ***wrap***
      너무 긴 줄을 줄 바꿈 하는 방법: `'char'`, `'word'` 또는 `'none'`.

    ***lmargin1*, *lmargin2***
      논리적 줄의 첫 번째 표시 줄과 나머지 표시 줄의 들여쓰기로, 픽셀 단위입니다.

    ***lmargincolor***
      왼쪽 여백 영역의 색상.

    ***rmargin***
      픽셀 단위의 오른쪽 여백.

    ***rmargincolor***
      오른쪽 여백 영역의 색상.

    ***spacing1*, *spacing2*, *spacing3***
      논리적 줄의 첫 번째 표시 줄 위, 표시 줄들 사이, 마지막 표시 줄 아래에 두는 픽셀 단위의 여분의 공간.

    ***tabs***
      위젯의 *tabs* 옵션과 같은 형식의 탭 정지 위치 집합.

    ***tabstyle***
      탭 정지 위치를 해석하는 방법: `'tabular'` 또는 `'wordprocessor'`.

    ***selectbackground*, *selectforeground***
      텍스트가 선택된 동안 사용되는 배경색과 전경색.

    참고

    Tk 8.6은 *lmargincolor*, *overstrikefg*, *rmargincolor*, *selectbackground*, *selectforeground*, *underlinefg* 옵션을 추가했습니다.

    [`tag_config()`](#tkinter.Text.tag_config "tkinter.Text.tag_config")는 `tag_configure()`의 별칭입니다.

  **tag_cget(*tagName*, *option*)**
    태그 *tagName*의 구성 옵션 *option*의 현재 값을 반환합니다.

  **tag_names(*index=None*)**
    *index*가 생략되면, 위젯에 정의된 모든 태그의 이름의 튜플을 반환합니다; 그렇지 않으면 *index*에 있는 문자에 적용된 태그의 이름만 반환합니다. 이름은 우선순위가 가장 낮은 것부터 가장 높은 것 순서입니다.

  **tag_ranges(*tagName*)**
    *tagName*으로 태그가 지정된 텍스트의 모든 범위를 설명하는 인덱스의 튜플을 반환합니다. 결과에는 시작 인덱스와 끝 인덱스가 번갈아 나오므로, 요소 `2*i`와 `2*i+1`이 *i*번째 범위의 경계가 됩니다.

  **tag_nextrange(*tagName*, *index1*, *index2=None*)**
    *index1*부터 (제공되면 *index2*까지) 앞으로 검색하여 *tagName*으로 태그가 지정된 첫 번째 문자 범위를 찾고, 그 시작 인덱스와 끝 인덱스의 두 요소 튜플을 반환하거나, 그러한 범위가 없으면 빈 튜플을 반환합니다.

  **tag_prevrange(*tagName*, *index1*, *index2=None*)**
    *index1*부터 (제공되면 *index2*까지) 뒤로 검색하여 *tagName*으로 태그가 지정된 가장 가까운 이전 문자 범위를 찾고, 그 시작 인덱스와 끝 인덱스의 두 요소 튜플을 반환하거나, 그러한 범위가 없으면 빈 튜플을 반환합니다.

  **tag_raise(*tagName*, *aboveThis=None*)**
    태그 *tagName*의 우선순위를 *aboveThis*의 우선순위 바로 위로 높이거나, *aboveThis*가 생략되면 모든 태그 중 가장 높은 우선순위로 높입니다. 겹치는 태그의 표시 옵션이 충돌하면, 우선순위가 더 높은 태그가 이깁니다.

  **tag_lower(*tagName*, *belowThis=None*)**
    태그 *tagName*의 우선순위를 *belowThis*의 우선순위 바로 아래로 낮추거나, *belowThis*가 생략되면 모든 태그 중 가장 낮은 우선순위로 낮춥니다.

  **tag_bind(*tagName*, *sequence*, *func*, *add=None*)**
    *tagName*으로 태그가 지정된 문자에서의 이벤트 *sequence*를 콜백 *func*에 바인딩하여, 그러한 문자 위에서 그 이벤트가 발생할 때 *func*가 호출되게 합니다. *add*가 참이면 바인딩은 *sequence*에 대한 기존 바인딩과 함께 추가되고, 그렇지 않으면 기존 바인딩을 대체합니다. [`bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")처럼 작동하며 새 바인딩의 식별자를 반환합니다.

  **tag_unbind(*tagName*, *sequence*, *funcid=None*)**
    *tagName*으로 태그가 지정된 문자에서의 이벤트 *sequence*에 대한 바인딩을 제거합니다. *funcid*가 제공되면, ([`tag_bind()`](#tkinter.Text.tag_bind "tkinter.Text.tag_bind")가 반환한) 그 바인딩만 제거되고 콜백의 등록이 취소됩니다.

    버전 3.13에서 변경: *funcid*가 제공되면, 그 콜백만 바인딩이 해제됩니다.

  **image_create(*index*, *cnf={}*, *kw*)**
    *index*에 이미지를 포함하고 이 이미지 인스턴스에 할당된 이름을 반환합니다. 이 이름은 이후 인덱스로 사용하거나 다른 `image_*` 메서드에 전달할 수 있습니다. *cnf*와 *kw*로 제공되는 옵션에는 *image*(표시할 Tk 이미지), *name*(인스턴스의 기본 이름), *align*, *padx*, *pady*가 있습니다.

  **image_cget(*index*, *option*)**
    *index*에 포함된 이미지의 구성 옵션 *option*의 현재 값을 반환합니다.

  **image_configure(*index*, *cnf=None*, *kw*)**
    [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 비슷하지만 해당 이미지에 적용하여, *index*에 포함된 이미지의 구성 옵션을 조회하거나 수정합니다.

  **image_names()**
    위젯에 포함된 모든 이미지의 이름의 튜플을 반환합니다.

    참고

    이 메서드는 Tcl 인터프리터에 있는 모든 이미지의 이름을 반환하는 상속된 [`Misc.image_names()`](#tkinter.Misc.image_names "tkinter.Misc.image_names")를 가립니다; 그 메서드는 [`Text`](#tkinter.Text "tkinter.Text")에서 사용할 수 없습니다.

  **window_create(*index*, *cnf={}*, *kw*)**
    *index*에 창(임의의 위젯)을 포함합니다. *cnf*와 *kw*로 제공되는 옵션에는 *window*(포함할 위젯), *create*(필요할 때 위젯을 만드는 콜백), *align*, 불리언 *stretch*(위젯을 줄의 높이에 맞게 세로로 늘릴지 여부), *padx*, *pady*가 있습니다. 포함되는 위젯은 텍스트 위젯의 부모의 자손이어야 합니다.

  **window_cget(*index*, *option*)**
    *index*에 포함된 창의 구성 옵션 *option*의 현재 값을 반환합니다.

  **window_configure(*index*, *cnf=None*, *kw*)**
    [`configure()`](#tkinter.Misc.configure "tkinter.Misc.configure")와 비슷하지만 해당 창에 적용하여, *index*에 포함된 창의 구성 옵션을 조회하거나 수정합니다.

    [`window_config()`](#tkinter.Text.window_config "tkinter.Text.window_config")는 `window_configure()`의 별칭입니다.

  **window_names()**
    위젯에 포함된 모든 창의 이름의 튜플을 반환합니다.

  **edit(args*)**
    실행 취소/다시 실행 메커니즘과 수정됨 플래그를 제어하는 Tk `edit` 위젯 명령을 감싸는 저수준 래퍼; *args*는 `edit` 하위 명령과 그 인자입니다. 아래의 `edit_*()` 메서드는 이를 감싸는 얇은 래퍼이며 보통 더 편리합니다.

  **edit_modified(*arg=None*)**
    *arg*가 생략되면, 수정됨 플래그의 현재 상태를 참이나 거짓으로 반환합니다; 이 플래그는 텍스트가 삽입되거나 삭제될 때마다 자동으로 설정됩니다. 그렇지 않으면 플래그를 불리언 *arg*로 설정합니다.

  **edit_undo()**
    가장 최근의 편집 동작, 즉 이전 구분자 이후에 실행 취소 스택에 기록된 모든 삽입과 삭제를 실행 취소하고, 다시 실행 스택으로 옮깁니다. 실행 취소 스택이 비어 있으면 [`TclError`](#tkinter.TclError "tkinter.TclError")를 발생시킵니다. *undo* 옵션이 참이 아니면 효과가 없습니다. Tk 9.0부터, 변경된 텍스트 범위의 경계를 나타내는 인덱스의 튜플을 반환합니다.

  **edit_redo()**
    가장 최근에 실행 취소된 편집 동작을, 그 이후에 다른 편집이 이루어지지 않은 경우, 다시 적용하고 실행 취소 스택으로 되돌려 놓습니다. 다시 실행 스택이 비어 있으면 [`TclError`](#tkinter.TclError "tkinter.TclError")를 발생시킵니다. *undo* 옵션이 참이 아니면 효과가 없습니다. Tk 9.0부터, 변경된 텍스트 범위의 경계를 나타내는 인덱스의 튜플을 반환합니다.

  **edit_reset()**
    실행 취소 스택과 다시 실행 스택을 비웁니다.

  **edit_separator()**
    실행 취소 스택에 구분자를 푸시하여, 실행 취소와 다시 실행을 위한 편집 동작 사이의 경계를 표시합니다. *undo* 옵션이 참이 아니면 효과가 없습니다. *autoseparators* 옵션이 참이면 구분자가 자동으로 삽입됩니다.

  **search(*pattern*, *index*, *stopindex=None*, *forwards=None*, *backwards=None*, *exact=None*, *regexp=None*, *nocase=None*, *count=None*, *elide=None*, *, *nolinestop=None*, *strictlimits=None*)**
    *index*에서 시작하여 *pattern*을 검색하고, 첫 번째 일치의 첫 번째 문자의 인덱스를 반환하거나, 일치하는 것이 없으면 빈 문자열을 반환합니다. *stopindex*가 제공되면 거기에서 검색을 멈춥니다; 그렇지 않으면 다시 시작 위치에 도달할 때까지 텍스트의 끝을 돌아 순환합니다. 다음 불리언 키워드 플래그가 검색을 제어합니다: *forwards*나 *backwards*는 방향을 선택합니다(앞 방향이 기본값입니다); *exact*(기본값)나 *regexp*는 리터럴 일치나 정규식 일치를 선택합니다; *nocase*는 대소 문자를 구분하지 않고 일치시킵니다; *elide*는 숨겨진 텍스트도 검색하게 합니다; *nolinestop*(regexp 전용)은 `.`과 `[^`가 줄 바꿈과 일치하게 합니다; *strictlimits*는 전체 일치가 *index*와 *stopindex* 안에 있을 것을 요구합니다. *count*가 [`Variable`](#tkinter.Variable "tkinter.Variable")이면, 일치에 포함된 인덱스 위치의 수가 거기에 저장됩니다.

    버전 3.15에서 변경: *nolinestop*과 *strictlimits* 매개변수가 추가되었습니다.

  **search_all(*pattern*, *index*, *stopindex=None*, *, *forwards=None*, *backwards=None*, *exact=None*, *regexp=None*, *nocase=None*, *count=None*, *elide=None*, *nolinestop=None*, *overlap=None*, *strictlimits=None*)**
    [`search()`](#tkinter.Text.search "tkinter.Text.search")와 비슷하지만, 검색 범위에서 모든 일치를 찾아 모든 일치의 시작 인덱스의 튜플(없으면 빈 튜플)을 반환합니다. 기본적으로 겹치는 일치는 보고되지 않습니다; 참인 *overlap*을 전달하면 다른 일치에 완전히 포함되지 않은 모든 일치를 반환합니다. *count*가 [`Variable`](#tkinter.Variable "tkinter.Variable")이면, 일치마다 하나의 요소를 가진 리스트를 받습니다.

    버전 3.15에 추가.

  **scan_mark(*x*, *y*)**
    이후의 [`scan_dragto()`](#tkinter.Text.scan_dragto "tkinter.Text.scan_dragto") 호출에 사용하기 위해 *x*, *y*와 현재 뷰를 기록합니다. 일반적으로 위젯에서의 마우스 버튼 누름에 바인딩됩니다.

  **scan_dragto(*x*, *y*)**
    *x*, *y*와 마지막 [`scan_mark()`](#tkinter.Text.scan_mark "tkinter.Text.scan_mark") 호출에 전달된 좌표의 차이의 10배만큼 위젯을 스크롤합니다. 일반적으로 마우스 움직임 이벤트에 바인딩되어, 창을 통해 텍스트를 고속으로 드래그하는 효과를 냅니다.

  **debug(*boolean=None*)**
    *boolean*이 생략되면, B-트리 자료 구조의 내부 일관성 검사가 활성화되어 있는지를 반환합니다. 그렇지 않으면 검사를 활성화하거나 비활성화합니다. 이 설정은 모든 텍스트 위젯이 공유하며, 많은 양의 텍스트를 담은 위젯을 눈에 띄게 느리게 할 수 있습니다.

  **dump(*index1*, *index2=None*, *command=None*, *kw*)**
    텍스트와 마크, 태그, 이미지, 창에 대한 정보를 포함하여, *index1*부터 *index2* 직전까지(또는 *index2*가 생략되면 *index1*에 있는 세그먼트만) 위젯의 내용을 반환합니다. 결과는 `(key, value, index)` 트리플의 리스트이며, 여기서 *key*는 `'text'`, `'mark'`, `'tagon'`, `'tagoff'`, `'image'`, `'window'` 중 하나입니다. 기본적으로 모든 종류가 보고됩니다; 키워드 인자 *all*, *text*, *mark*, *tag*, *image*, *window* 중 어느 것이든 참으로 전달하면 덤프가 선택된 종류로 제한됩니다. *command*가 제공되면, 트리플마다 한 번씩 세 값을 인자로 하여 호출되고 아무것도 반환되지 않습니다.

  **peer_create(*newPathName*, *cnf={}*, *kw*)**
    이 위젯의 하부 데이터(텍스트, 마크, 태그, 이미지, 실행 취소 스택)를 공유하는, 경로명이 *newPathName*인 피어 텍스트 위젯을 만듭니다. 어느 피어를 통해 변경하더라도 모든 피어에 반영됩니다. 기본적으로 피어는 이 위젯과 같은 줄들을 다룹니다; *startline*과 *endline*을 포함한 표준 텍스트 옵션을 제공하여 이를 재정의할 수 있습니다.

    버전 3.3에 추가.

  **peer_names()**
    이 위젯의 피어들의 경로명의 튜플을 반환하며, 위젯 자신은 포함하지 않습니다.

    버전 3.3에 추가.

  **yview_pickplace(what*)**
    *what*으로 주어진 위치가 보이도록 뷰를 조정합니다. 이것은 [`see()`](#tkinter.Text.see "tkinter.Text.see")와 동등한 구식 메서드이며, 대신 그 메서드를 사용해야 합니다.

### 변수 클래스

**class tkinter.Variable(*master=None*, *value=None*, *name=None*)**
  Tk 변수 래퍼의 베이스 클래스. Tk 변수는 Tcl 인터프리터에 저장된 값으로, 위젯의 *variable*이나 *textvariable* 옵션을 통해 위젯에 연결할 수 있으며([위젯 변수 결합하기](#coupling-widget-variables)를 참조하세요), 변경 사항은 양방향으로 전파됩니다: 변수를 갱신하면 그에 바인딩된 모든 위젯이 갱신되고, 사용자가 그러한 위젯을 편집하면 변수가 갱신됩니다.

  *master*는 변수를 소유하는 Tcl 인터프리터가 있는 위젯입니다; 생략되면, 기본 루트 창이 사용됩니다. *value*는 초깃값입니다; 생략되면, 형별 기본값이 사용됩니다. *name*은 Tcl 인터프리터에서의 변수 이름입니다; 생략되면, `'PY_VARnum'` 형식의 고유한 이름이 생성됩니다. *name*이 기존 변수와 일치하고 *value*가 생략되면, 기존 값이 유지됩니다.

  대부분의 경우 `Variable`을 직접 사용하기보다 아래의 형별 서브 클래스인 [`StringVar`](#tkinter.StringVar "tkinter.StringVar"), [`IntVar`](#tkinter.IntVar "tkinter.IntVar"), [`DoubleVar`](#tkinter.DoubleVar "tkinter.DoubleVar"), [`BooleanVar`](#tkinter.BooleanVar "tkinter.BooleanVar") 중 하나를 사용해야 합니다.

  참고

  `Variable`이 가비지 수거되면, 그 Tcl 변수가 해제(unset)됩니다. 위젯이 변수에 연결되어 있는 동안에는 변수에 대한 참조를 유지하세요. 예를 들면 지역 변수가 아니라 어트리뷰트로 저장하면 됩니다. 그렇지 않으면 Tk가 위젯이 계속 작동하도록 Tcl 변수를 다시 만들지만, 그 변수는 다시는 해제되지 않으므로, 버려진 래퍼마다 Tcl 변수가 하나씩 누수됩니다.

  버전 3.10에서 변경: 이제 두 변수는 이름이 같고, 같은 클래스이며, 같은 Tcl 인터프리터에 속할 때만 같다고(`==`) 비교됩니다.

  **get()**
    변수의 현재 값을 반환합니다. 베이스 클래스의 경우 값은 문자열로 반환됩니다; 형별 서브 클래스는 값을 적절한 파이썬 형으로 변환합니다.

  **set(*value*)**
    변수를 *value*로 설정합니다. [`initialize()`](#tkinter.Variable.initialize "tkinter.Variable.initialize")는 `set()`의 별칭입니다.

    버전 3.3에 추가: *initialize*라는 철자.

  **trace_add(*mode*, *callback*)**
    *mode*에 따라 변수에 접근할 때 호출될 *callback*을 등록합니다. *mode*는 문자열 `'array'`, `'read'`, `'write'`, `'unset'` 중 하나이거나, 그러한 문자열의 리스트나 튜플입니다.

    촉발되면, *callback*은 세 개의 인자로 호출됩니다: Tcl 변수의 이름, 인덱스(또는 변수가 배열의 요소가 아니면 빈 문자열), 그리고 호출을 촉발한 *mode*입니다.

    등록된 콜백의 내부 이름을 반환하며, 이를 [`trace_remove()`](#tkinter.Variable.trace_remove "tkinter.Variable.trace_remove")에 전달할 수 있습니다.

    버전 3.6에 추가.

  **trace_remove(*mode*, *cbname*)**
    변수에서 추적 콜백을 제거합니다. *mode*는 [`trace_add()`](#tkinter.Variable.trace_add "tkinter.Variable.trace_add")에 전달된 *mode*와 일치해야 하며, *cbname*은 `trace_add()`가 반환한 콜백 이름입니다.

    버전 3.6에 추가.

  **trace_info()**
    현재 변수에 설정된 모든 추적을 설명하는 `(modes, cbname)` 쌍의 리스트를 반환합니다. 여기서 *modes*는 모드 문자열의 튜플이고 *cbname*은 내부 콜백 이름입니다.

    버전 3.6에 추가.

  **trace_variable(*mode*, *callback*)**
    *mode*에 따라 변수에 접근할 때 호출될 *callback*을 등록합니다. *mode*는 읽기, 쓰기, 해제를 나타내는 문자열 `'r'`, `'w'`, `'u'` 중 하나입니다. 등록된 콜백의 내부 이름을 반환합니다. [`trace()`](trace.md#module-trace "trace: Trace or track Python statement execution.")는 `trace_variable()`의 별칭입니다.

    버전 3.6부터 폐지됨: 대신 [`trace_add()`](#tkinter.Variable.trace_add "tkinter.Variable.trace_add")를 사용하세요. 이 메서드는 Tcl 9.0에서 제거된 Tcl 기능을 감쌉니다.

  **trace_vdelete(*mode*, *cbname*)**
    [`trace_variable()`](#tkinter.Variable.trace_variable "tkinter.Variable.trace_variable")로 *mode*에 대해 등록된, *cbname*이라는 이름의 추적 콜백을 제거합니다.

    버전 3.6부터 폐지됨: 대신 [`trace_remove()`](#tkinter.Variable.trace_remove "tkinter.Variable.trace_remove")를 사용하세요. 이 메서드는 Tcl 9.0에서 제거된 Tcl 기능을 감쌉니다.

  **trace_vinfo()**
    [`trace_variable()`](#tkinter.Variable.trace_variable "tkinter.Variable.trace_variable")로 변수에 설정된 모든 추적에 대한 `(mode, cbname)` 쌍의 리스트를 반환합니다.

    버전 3.6부터 폐지됨: 대신 [`trace_info()`](#tkinter.Variable.trace_info "tkinter.Variable.trace_info")를 사용하세요. 이 메서드는 Tcl 9.0에서 제거된 Tcl 기능을 감쌉니다.

**class tkinter.StringVar(*master=None*, *value=None*, *name=None*)**
  문자열을 담는 [`Variable`](#tkinter.Variable "tkinter.Variable") 서브 클래스. 기본값은 `''`입니다.

  **get()**
    변수의 값을 [`str`](../builtins/stdtypes.md#str "str")로 반환합니다.

**class tkinter.IntVar(*master=None*, *value=None*, *name=None*)**
  정수를 담는 [`Variable`](#tkinter.Variable "tkinter.Variable") 서브 클래스. 기본값은 `0`입니다.

  **get()**
    변수의 값을 [`int`](../builtins/functions.md#int "int")로 반환합니다.

**class tkinter.DoubleVar(*master=None*, *value=None*, *name=None*)**
  float를 담는 [`Variable`](#tkinter.Variable "tkinter.Variable") 서브 클래스. 기본값은 `0.0`입니다.

  **get()**
    변수의 값을 [`float`](../builtins/functions.md#float "float")로 반환합니다.

  참고

  부동 소수점 값은 항상 마침표(`.`)를 소수점 구분자로 하여 구문 분석되지만, [`Spinbox`](#tkinter.Spinbox "tkinter.Spinbox"), [`Scale`](#tkinter.Scale "tkinter.Scale"), [`ttk.Spinbox`](tkinter.ttk.md#tkinter.ttk.Spinbox "tkinter.ttk.Spinbox")는 `LC_NUMERIC` 로케일에 따라 값의 형식을 지정합니다. 쉼표를 사용하는 로케일에서 이들은 [`get()`](#tkinter.DoubleVar.get "tkinter.DoubleVar.get")이 읽을 수 없는 값을 만들며, [`TclError`](#tkinter.TclError "tkinter.TclError")가 발생합니다. 이를 피하려면 `LC_NUMERIC`을 마침표를 사용하는 로케일(`'C'`와 같은)로 설정하세요.

**class tkinter.BooleanVar(*master=None*, *value=None*, *name=None*)**
  불리언을 담는 [`Variable`](#tkinter.Variable "tkinter.Variable") 서브 클래스. 기본값은 `False`입니다.

  **get()**
    변수의 값을 [`bool`](../builtins/functions.md#bool "bool")로 반환합니다. 값을 불리언으로 해석할 수 없으면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  **set(*value*)**
    변수를 불리언으로 변환한 *value*로 설정합니다. [`initialize()`](#tkinter.BooleanVar.initialize "tkinter.BooleanVar.initialize")는 `set()`의 별칭입니다.

    버전 3.3에 추가: *initialize*라는 철자.

### 이미지 클래스

**class tkinter.Image(*imgtype*, *name=None*, *cnf={}*, *master=None*, *kw*)**
  Tk 이미지의 베이스 클래스. *imgtype*은 Tk 이미지 유형으로, `'photo'`나 `'bitmap'`입니다. 이미지는 위젯이 *image* 옵션을 통해 표시할 수 있는 이름 있는 객체입니다; `Image` 객체에 대한 모든 참조를 삭제하면 하부 Tk 이미지가 삭제됩니다. 보통은 `Image`를 직접 만들기보다 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")나 [`BitmapImage`](#tkinter.BitmapImage "tkinter.BitmapImage")를 만듭니다.

  이미지의 구성 옵션은 *cnf*와 *kw*로 제공되며, 나중에 매핑 프로토콜(`image[key]`를 사용하여)이나 [`configure()`](#tkinter.Image.configure "tkinter.Image.configure") 메서드로 조회하고 변경할 수 있습니다.

  **configure(*kw*)**
    이미지의 구성 옵션을 하나 이상 수정합니다. 유효한 옵션은 이미지 유형에 따라 다릅니다; [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")와 [`BitmapImage`](#tkinter.BitmapImage "tkinter.BitmapImage")를 참조하세요. [`config()`](#tkinter.Image.config "tkinter.Image.config")는 `configure()`의 별칭입니다.

  **height()**
    이미지의 높이를 픽셀 단위로 반환합니다.

  **width()**
    이미지의 너비를 픽셀 단위로 반환합니다.

  **type()**
    이미지의 유형, 즉 이미지를 만들 때 사용한 *imgtype*의 값을 반환합니다(예를 들어 `'photo'`나 `'bitmap'`).

**class tkinter.PhotoImage(*name=None*, *cnf={}*, *master=None*, *kw*)**
  풀 컬러 이미지(Tk `photo` 이미지 유형)로, 내부적으로 픽셀마다 다양한 정도의 투명도와 함께 저장됩니다. GIF, PPM/PGM, (Tk 8.6 이상에서) PNG 파일을 읽고 쓸 수 있고, (Tk 9.0 이상에서) SVG 파일을 읽을 수 있으며, 위젯에 그릴 수 있습니다. [`Image`](#tkinter.Image "tkinter.Image")를 상속합니다.

  구성 옵션에는 *data*(문자열로 된 이미지 내용), *file*(내용을 읽을 파일의 이름), *format*(파일 형식 처리기의 이름), *width*와 *height*(이미지를 조각조각 만들어 갈 때 사용되는 이미지의 크기), *gamma*, *palette*가 있습니다.

  **blank()**
    이미지를 비웁니다; 즉, 전체 이미지에 데이터가 없도록 설정하여 투명하게 표시되고, 이미지가 표시되는 창의 배경이 비쳐 보이게 합니다.

  **cget(*option*)**
    구성 옵션 *option*의 현재 값을 반환합니다.

  **copy(*, *from_coords=None*, *zoom=None*, *subsample=None*)**
    이 이미지의 사본을 담은 새 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")를 반환합니다.

    *from_coords*는 복사할 원본 이미지의 직사각형 하위 영역을 지정합니다. 1개에서 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1, x2, y2)`여야 합니다. `\ (x1, y1)`과 `\ (x2, y2)`는 직사각형의 대각선으로 마주 보는 모서리를 지정합니다. *x2*와 *y2*가 지정되지 않으면, 기본값은 원본 이미지의 오른쪽 아래 모서리입니다. 복사되는 픽셀은 직사각형의 왼쪽과 위쪽 가장자리를 포함하지만 아래쪽이나 오른쪽 가장자리는 포함하지 않습니다. *from_coords*가 제공되지 않으면, 원본 이미지 전체가 복사됩니다.

    *zoom*이나 *subsample*이 지정되면, [`zoom()`](#tkinter.PhotoImage.zoom "tkinter.PhotoImage.zoom")이나 [`subsample()`](#tkinter.PhotoImage.subsample "tkinter.PhotoImage.subsample") 메서드에서와 같이 이미지가 변환됩니다. 값은 단일 정수이거나 정수의 쌍이어야 합니다.

    버전 3.13에서 변경: *from_coords*, *zoom*, *subsample* 매개변수가 추가되었습니다.

  **copy_replace(*sourceImage*, *, *from_coords=None*, *to=None*, *shrink=False*, *zoom=None*, *subsample=None*, *compositingrule=None*)**
    *sourceImage*([`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")여야 합니다)의 영역을 이 이미지로 복사하며, 필요하면 픽셀 확대 및/또는 서브샘플링을 함께 수행합니다. 옵션이 지정되지 않으면, *sourceImage* 전체가 좌표 `(0, 0)`에서 시작하여 이 이미지로 복사됩니다.

    *from_coords*는 [`copy()`](copy.md#module-copy "copy: Shallow and deep copy operations.") 메서드에서와 같이, 복사할 원본 이미지의 직사각형 하위 영역을 지정합니다.

    *to*는 영향을 받을 대상 이미지의 직사각형 하위 영역을 지정합니다. 1개에서 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1, x2, y2)`여야 합니다. *x2*와 *y2*가 지정되지 않으면, 기본값은 `\ (x1, y1)`에 (지정된 경우 서브샘플링과 확대 후의) 원본 영역의 크기를 더한 것입니다. *x2*와 *y2*가 지정되면, 필요한 경우 원본 영역이 타일 방식으로 반복되어 대상 영역을 채웁니다.

    *shrink*가 참이면, 필요한 경우 복사 대상 영역이 이미지의 오른쪽 아래 모서리에 오도록 대상 이미지의 크기가 줄어듭니다.

    *zoom*이나 *subsample*이 지정되면, [`zoom()`](#tkinter.PhotoImage.zoom "tkinter.PhotoImage.zoom")이나 [`subsample()`](#tkinter.PhotoImage.subsample "tkinter.PhotoImage.subsample") 메서드에서와 같이 이미지가 변환됩니다. 값은 단일 정수이거나 정수의 쌍이어야 합니다.

    *compositingrule*은 원본 이미지의 투명한 픽셀이 대상 이미지와 결합되는 방식을 지정합니다. `'overlay'`(기본값)를 사용하면, 원본 이미지가 투명 필름에 인쇄되어 대상 위에 놓인 것처럼, 대상 이미지의 이전 내용이 계속 보입니다. `'set'`을 사용하면, 대상 이미지의 이전 내용은 버려지고 원본 이미지가 그대로 사용됩니다.

    버전 3.13에 추가.

  **data(*format=None*, *, *from_coords=None*, *background=None*, *grayscale=False*)**
    이미지 데이터를 반환합니다.

    *format*은 사용할 이미지 파일 형식 처리기의 이름을 지정합니다. 제공되지 않으면, 데이터는 공백으로 구분된 `#RRGGBB` 형식의 색상들(픽셀/열마다 한 요소)을 담은 문자열의 튜플(행마다 한 요소)로 반환됩니다.

    *from_coords*는 반환할 이미지의 직사각형 영역을 지정합니다. 1개에서 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1, x2, y2)`여야 합니다. *x1*과 *y1*만 지정되면, 영역은 `\ (x1, y1)`에서 이미지의 오른쪽 아래 모서리까지입니다. 네 좌표가 모두 제공되면, 영역의 대각선으로 마주 보는 모서리를 지정하며, `\ (x1, y1)`은 포함하고 `\ (x2, y2)`는 제외합니다. *from_coords*가 제공되지 않으면, 이미지 전체가 반환됩니다.

    *background*가 지정되면, 데이터에는 투명도 정보가 포함되지 않습니다; 모든 투명한 픽셀에서 색상이 지정된 색상으로 대체됩니다.

    *grayscale*이 참이면, 데이터에는 색상 정보가 포함되지 않습니다; 모든 픽셀 데이터가 회색조로 변환됩니다.

    버전 3.13에 추가.

  **get(*x*, *y*)**
    좌표 (*x*, *y*)에 있는 픽셀의 색상을 각각 빨강, 초록, 파랑 성분을 나타내는 0과 255 사이의 세 정수의 튜플 `(r, g, b)`로 반환합니다.

  **put(*data*, *to=None*)**
    이미지의 픽셀을 *data*로 주어진 색상으로 설정합니다. *data*는 문자열이거나 픽셀 색상의 가로 행들로 이루어진 중첩된 시퀀스여야 합니다(예를 들어 `"{red green} {blue yellow}"`).

    *to*는 데이터가 복사될 이미지 영역의 좌표를 지정합니다. 영역의 왼쪽 위 모서리와 선택적으로 오른쪽 아래 모서리를 나타내는, 2개나 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1)` 또는 `\ (x1, y1, x2, y2)`여야 합니다. 기본 위치는 `\ (0, 0)`입니다.

  **read(*filename*, *format=None*, *, *from_coords=None*, *to=None*, *shrink=False*)**
    *filename*이라는 이름의 파일에서 이미지 데이터를 이미지로 읽어 들입니다.

    *format*은 파일에 있는 이미지 데이터의 형식을 지정합니다.

    *from_coords*는 대상 이미지로 복사할 이미지 파일 데이터의 직사각형 하위 영역을 지정합니다. 1개에서 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1, x2, y2)`여야 합니다. *x1*과 *y1*만 지정되면, 영역은 `\ (x1, y1)`에서 파일에 있는 이미지의 오른쪽 아래 모서리까지입니다. 네 좌표가 모두 제공되면, 영역의 대각선으로 마주 보는 모서리를 지정합니다. *from_coords*가 제공되지 않으면, 파일에 있는 이미지 전체를 읽습니다.

    *to*는 데이터를 읽어 들일 이미지 영역의 왼쪽 위 모서리의 좌표를 지정합니다. 기본값은 `(0, 0)`입니다.

    *shrink*가 참이면, 필요한 경우 파일 데이터를 읽어 들이는 영역이 이미지의 오른쪽 아래 모서리에 오도록 이미지의 크기가 줄어듭니다.

    버전 3.13에 추가.

  **subsample(*x*, *y=''*, *, *from_coords=None*)**
    이 이미지를 기반으로 하지만 X 방향으로는 매 *x*번째 픽셀만, Y 방향으로는 매 *y*번째 픽셀만 사용하는 새 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")를 반환합니다. *y*가 제공되지 않으면, 기본값은 *x*와 같은 값입니다.

    *from_coords*는 [`copy()`](copy.md#module-copy "copy: Shallow and deep copy operations.") 메서드에서와 같이, 복사할 원본 이미지의 직사각형 하위 영역을 지정합니다.

    버전 3.13에서 변경: *from_coords* 매개변수가 추가되었습니다.

  **transparency_get(*x*, *y*)**
    좌표 (*x*, *y*)에 있는 픽셀이 완전히 투명하면 `True`, 그렇지 않으면 `False`를 반환합니다.

    버전 3.8에 추가.

  **transparency_set(*x*, *y*, *boolean*)**
    좌표 (*x*, *y*)에 있는 픽셀을 *boolean*이 참이면 완전히 투명하게, 그렇지 않으면 완전히 불투명하게 만듭니다.

    버전 3.8에 추가.

  **write(*filename*, *format=None*, *from_coords=None*, *, *background=None*, *grayscale=False*)**
    이미지의 이미지 데이터를 *filename*이라는 이름의 파일에 씁니다.

    *format*은 사용할 이미지 파일 형식 처리기의 이름을 지정합니다. 제공되지 않으면, 파일 확장자로부터 형식을 추측합니다.

    *from_coords*는 파일에 쓸 이미지의 직사각형 영역을 지정합니다. 1개에서 4개의 정수로 이루어진 튜플이나 리스트 `(x1, y1, x2, y2)`여야 합니다. *x1*과 *y1*만 지정되면, 영역은 `\ (x1, y1)`에서 이미지의 오른쪽 아래 모서리까지입니다. 네 좌표가 모두 제공되면, 영역의 대각선으로 마주 보는 모서리를 지정합니다. *from_coords*가 제공되지 않으면, 이미지 전체를 씁니다.

    *background*가 지정되면, 데이터에는 투명도 정보가 포함되지 않습니다; 모든 투명한 픽셀에서 색상이 지정된 색상으로 대체됩니다.

    *grayscale*이 참이면, 데이터에는 색상 정보가 포함되지 않습니다; 모든 픽셀 데이터가 회색조로 변환됩니다.

    버전 3.13에서 변경: *background*와 *grayscale* 매개변수가 추가되었습니다.

  **zoom(*x*, *y=''*, *, *from_coords=None*)**
    이 이미지를 X 방향으로 *x*배, Y 방향으로 *y*배 확대한 새 [`PhotoImage`](#tkinter.PhotoImage "tkinter.PhotoImage")를 반환합니다. *y*가 제공되지 않으면, 기본값은 *x*와 같은 값입니다.

    *from_coords*는 [`copy()`](copy.md#module-copy "copy: Shallow and deep copy operations.") 메서드에서와 같이, 복사할 원본 이미지의 직사각형 하위 영역을 지정합니다.

    버전 3.13에서 변경: *from_coords* 매개변수가 추가되었습니다.

**class tkinter.BitmapImage(*name=None*, *cnf={}*, *master=None*, *kw*)**
  X11 비트맵으로 만든 두 가지 색상의 이미지(Tk `bitmap` 이미지 유형). 각 픽셀은 전경색이나 배경색을 표시하거나, 아무것도 표시하지 않습니다(투명 효과를 냅니다). [`Image`](#tkinter.Image "tkinter.Image")를 상속합니다.

  구성 옵션은 *data*나 *file*(원본 비트맵으로, X11 비트맵 형식의 문자열이나 그 형식의 파일 이름으로 제공합니다), *maskdata*나 *maskfile*(같은 형식의 마스크 비트맵), 그리고 *foreground*와 *background*(두 가지 색상)입니다. 마스크가 0인 픽셀에는 이미지가 아무것도 표시하지 않습니다; 다른 픽셀에는 원본이 1인 곳에 전경색을, 원본이 0인 곳에 배경색을 표시합니다. *background*가 빈 문자열로 설정되면, 배경 픽셀은 투명합니다.

  `BitmapImage`에는 [`Image`](#tkinter.Image "tkinter.Image")에서 상속된 것 외에 자체 메서드가 없습니다.

### 기타 클래스

**class tkinter.Event**
  [`Misc.bind()`](#tkinter.Misc.bind "tkinter.Misc.bind")로 바인딩된 콜백에 전달되는 이벤트의 어트리뷰트를 담는 컨테이너. `Event` 인스턴스에는 다음 어트리뷰트가 있으며, 각각은 하부 Tk 이벤트의 필드에 해당합니다; 이벤트 유형에 따라, 일부 어트리뷰트는 의미가 없음을 나타내기 위해 문자열 `'??'`로 설정될 수 있습니다. [바인딩과 이벤트](#bindings-and-events)를 참조하세요.

  **serial**
    이벤트의 일련번호.

  **num**
    눌리거나 놓인 마우스 버튼(버튼 이벤트의 경우).

  **focus**
    창이 포커스를 가지고 있는지 여부(`Enter`와 `Leave` 이벤트의 경우).

  **height**

  **width**
    창의 새 높이와 너비(`Configure`와 `Expose` 이벤트의 경우).

  **keycode**
    눌리거나 놓인 키의 키 코드.

  **state**
    숫자(대부분의 이벤트의 경우)나 문자열(`Visibility` 이벤트의 경우)로 표현된 이벤트의 상태.

  **time**
    밀리초 단위의 이벤트 타임스탬프.

  **x**

  **y**
    위젯을 기준으로 한 포인터 위치로, 픽셀 단위입니다.

  **x_root**

  **y_root**
    화면의 왼쪽 위 모서리를 기준으로 한 포인터 위치로, 픽셀 단위입니다.

  **char**
    입력된 문자로, 문자열입니다(키 이벤트의 경우).

  **send_event**
    다른 응용 프로그램이 이벤트를 보냈으면 `True`.

  **keysym**
    눌리거나 놓인 키의 기호 이름.

  **keysym_num**
    [`keysym`](#tkinter.Event.keysym "tkinter.Event.keysym")의 숫자 값.

  **type**
    이벤트의 [`EventType`](#tkinter.EventType "tkinter.EventType").

  **widget**
    이벤트가 발생한 위젯.

  **delta**
    마우스 휠이 회전한 양(`MouseWheel` 이벤트의 경우).

  **user_data**
    [`Misc.event_generate()`](#tkinter.Misc.event_generate "tkinter.Misc.event_generate")의 *data* 옵션에 전달된, 가상 이벤트의 데이터 문자열. 가상 이벤트가 아니면 `'??'`입니다.

    버전 3.15에 추가.

  **detail**
    `Enter`, `Leave`, `FocusIn`, `FocusOut`, `ConfigureRequest` 이벤트의 고정된 세부 정보 문자열(Tcl/Tk 설명서를 참조하세요). 다른 이벤트의 경우 `'??'`입니다.

    버전 3.15에 추가.

**class tkinter.EventType(values*)**
  Tk 이벤트 유형을 열거하는 [`enum.StrEnum`](enum.md#enum.StrEnum "enum.StrEnum")으로, [`Event.type`](#tkinter.Event.type "tkinter.Event.type")의 값으로 사용됩니다. 멤버에는 `KeyPress`, `KeyRelease`, `ButtonPress`, `ButtonRelease`, `Motion`, `Enter`, `Leave`, `FocusIn`, `FocusOut`, `Configure`, `Map`, `Unmap`, `Expose`, `Destroy`, `MouseWheel` 등이 있습니다.

  버전 3.6에 추가.

**class tkinter.CallWrapper(*func*, *subst*, *widget*)**
  Tcl에서 호출할 수 있도록 파이썬 콜백을 감싸는 내부 도우미. *func*는 파이썬 함수이고, *subst*는 Tcl 인자를 전처리하는 선택적 함수이며, *widget*은 에러 보고에 사용되는 위젯입니다. 인스턴스는 [`Misc.register()`](#tkinter.Misc.register "tkinter.Misc.register")가 자동으로 만듭니다; 이 클래스는 일반적으로 직접 사용하지 않습니다.

### 모듈 수준 함수

**tkinter.Tcl(*screenName=None*, *baseName=None*, *className='Tk'*, *useTk=False*)**
  [`Tcl()`](#tkinter.Tcl "tkinter.Tcl") 함수는 Tk 서브 시스템을 초기화하지 않는다는 점을 제외하면 [`Tk`](#tkinter.Tk "tkinter.Tk") 클래스가 만드는 것과 매우 비슷한 객체를 만드는 팩토리 함수입니다. 이것은 불필요한 최상위 창을 만들고 싶지 않거나, 만들 수 없는(X 서버가 없는 유닉스/리눅스 시스템과 같은) 환경에서 Tcl 인터프리터를 구동할 때 가장 유용합니다. `Tcl()` 객체가 만든 객체는 [`loadtk()`](#tkinter.Tk.loadtk "tkinter.Tk.loadtk") 메서드를 호출하여 최상위 창을 만들 수 있습니다(그리고 Tk 서브 시스템을 초기화할 수 있습니다).

**tkinter.NoDefaultRoot()**
  암시적인 기본 루트 창의 생성을 금지합니다. 이후로 `tkinter`는 공유되는 기본 루트를 더는 자동으로 만들지 않으며, 명시적인 *master* 없이 위젯을 만드는 것과 같이 기본 루트에 의존하는 연산은 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")를 발생시킵니다. 규모가 큰 응용 프로그램에서는 루트 창을 명시적으로 만들기 위해 이 함수를 일찍 호출하세요.

**tkinter.mainloop(*n=0*)**
  모든 창이 파괴될 때까지 기본 루트 창에서 Tk 메인 이벤트 루프를 실행합니다. 기본 루트에서 [`Misc.mainloop()`](#tkinter.Misc.mainloop "tkinter.Misc.mainloop")를 호출하는 것과 동등합니다.

**tkinter.getboolean(*s*)**
  Tcl 불리언 문자열 *s*(`'1'`, `'true'`, `'yes'`, `'on'` 등이나 그에 대응하는 거짓 값 중 하나)를 파이썬 [`bool`](../builtins/functions.md#bool "bool")로 변환합니다. 잘못된 값이면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

**tkinter.getdouble(*s*)**
  *s*를 부동 소수점 숫자로 변환합니다. 이것은 내장 [`float`](../builtins/functions.md#float "float")입니다.

**tkinter.getint(*s*)**
  *s*를 정수로 변환합니다. 이것은 내장 [`int`](../builtins/functions.md#int "int")입니다.

**tkinter.image_names()**
  기본 루트의 인터프리터에 존재하는 모든 이미지의 이름을 반환합니다.

**tkinter.image_types()**
  기본 루트의 인터프리터에서 사용 가능한 이미지 유형(`'photo'`와 `'bitmap'`과 같은)을 반환합니다.

### 파일 처리기

Tk는 파일 기술자에서 I/O가 가능할 때 Tk 메인 루프에서 호출할 콜백 함수를 등록하고 등록 취소할 수 있도록 합니다. 파일 기술자당 하나의 처리기 만 등록 될 수 있습니다. 예제 코드:

```python
import tkinter
widget = tkinter.Tk()
mask = tkinter.READABLE | tkinter.WRITABLE
widget.tk.createfilehandler(file, mask, callback)
...
widget.tk.deletefilehandler(file)
```

윈도우에서는 이 기능을 사용할 수 없습니다.

얼마나 많은 바이트를 읽을 수 있는지 모르므로, [`BufferedIOBase`](io.md#io.BufferedIOBase "io.BufferedIOBase")나 [`TextIOBase`](io.md#io.TextIOBase "io.TextIOBase") [`read()`](io.md#io.BufferedIOBase.read "io.BufferedIOBase.read")나 [`readline()`](io.md#io.IOBase.readline "io.IOBase.readline") 메서드를 사용하고 싶지 않을것입니다, 이것들은 미리 정의 된 바이트 수를 읽으려고하기 때문입니다. 소켓의 경우, [`recv()`](socket.md#socket.socket.recv "socket.socket.recv") 또는 [`recvfrom()`](socket.md#socket.socket.recvfrom "socket.socket.recvfrom") 메서드가 제대로 작동합니다; 다른 파일의 경우, 날(raw) 읽기나 `os.read(file.fileno(), maxbytecount)`를 사용하십시오.

**Widget.tk.createfilehandler(*file*, *mask*, *func*)**
  파일 처리기 콜백 함수 *func*를 등록합니다. *file* 인자는 [`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드가 있는 객체이거나(가령 파일이나 소켓 객체), 정수 파일 기술자일 수 있습니다. *mask* 인자는 아래의 세 가지 상수들을 OR로 조합한 것입니다. 콜백은 다음과 같이 호출됩니다:

  ```python
  callback(file, mask)
  ```

**Widget.tk.deletefilehandler(*file*)**
  파일 처리기를 등록 취소합니다.

**tkinter.READABLE**

**tkinter.WRITABLE**

**tkinter.EXCEPTION**
  *mask* 인자에 사용되는 상수입니다.

### 상수

다음 기호 상수는 `tkinter`와 `tkinter.constants` 이름 공간 모두에서 사용할 수 있습니다.

**tkinter.TRUE**

**tkinter.YES**

**tkinter.ON**
  참인 값으로, 모두 정수 `1`과 같습니다.

**tkinter.FALSE**

**tkinter.NO**

**tkinter.OFF**
  거짓인 값으로, 모두 정수 `0`과 같습니다.

**tkinter.N**

**tkinter.S**

**tkinter.E**

**tkinter.W**

**tkinter.NE**

**tkinter.NW**

**tkinter.SE**

**tkinter.SW**

**tkinter.NS**

**tkinter.EW**

**tkinter.NSEW**

**tkinter.CENTER**
  나침반 방향(`'n'`, `'s'`, `'e'`, `'w'`와 대각선 및 가장자리)과 `CENTER`(`'center'`)로, *anchor*와 *sticky* 옵션의 값으로 사용되고 [`Misc.grid_anchor()`](#tkinter.Misc.grid_anchor "tkinter.Misc.grid_anchor")와 같은 메서드에서도 사용됩니다.

**tkinter.LEFT**

**tkinter.RIGHT**

**tkinter.TOP**

**tkinter.BOTTOM**
  패커의 *side* 옵션을 위한 면([`Pack.pack_configure()`](#tkinter.Pack.pack_configure "tkinter.Pack.pack_configure")를 참조하세요).

**tkinter.X**

**tkinter.Y**

**tkinter.BOTH**

**tkinter.NONE**
  패커의 *fill* 옵션 값: `'x'`, `'y'`, `'both'` 또는 `'none'`.

**tkinter.RAISED**

**tkinter.SUNKEN**

**tkinter.FLAT**

**tkinter.RIDGE**

**tkinter.GROOVE**

**tkinter.SOLID**
  위젯의 3차원 테두리를 제어하는 *relief* 옵션의 값.

**tkinter.HORIZONTAL**

**tkinter.VERTICAL**
  [`Scale`](#tkinter.Scale "tkinter.Scale"), [`Scrollbar`](#tkinter.Scrollbar "tkinter.Scrollbar"), [`PanedWindow`](#tkinter.PanedWindow "tkinter.PanedWindow")와 같은 위젯의 *orient* 옵션 값.

**tkinter.CHAR**

**tkinter.WORD**
  문자나 단어 경계에서의 줄 바꿈을 선택하는 [`Text`](#tkinter.Text "tkinter.Text") 위젯의 *wrap* 옵션 값.

**tkinter.BASELINE**
  텍스트 정렬 값 `'baseline'`.

**tkinter.INSIDE**

**tkinter.OUTSIDE**
  플레이서(placer)의 *bordermode* 옵션 값([`Place.place_configure()`](#tkinter.Place.place_configure "tkinter.Place.place_configure")를 참조하세요).

**tkinter.INSERT**

**tkinter.CURRENT**

**tkinter.END**

**tkinter.ANCHOR**

**tkinter.SEL**

**tkinter.SEL_FIRST**

**tkinter.SEL_LAST**
  [`Text`](#tkinter.Text "tkinter.Text"), [`Entry`](#tkinter.Entry "tkinter.Entry"), [`Listbox`](#tkinter.Listbox "tkinter.Listbox"), [`Canvas`](#tkinter.Canvas "tkinter.Canvas") 위젯이 사용하는 기호 인덱스로, `'insert'`(삽입 커서), `'current'`, `'end'`, `'anchor'`, 선택 영역의 경계(`'sel.first'`와 `'sel.last'`) 등이 있습니다.

**tkinter.ALL**
  [`Canvas`](#tkinter.Canvas "tkinter.Canvas")의 모든 항목이나 [`Text`](#tkinter.Text "tkinter.Text")의 모든 문자와 일치하는 특수 태그 `'all'`(예를 들어 `canvas.delete(ALL)`).

**tkinter.NORMAL**

**tkinter.DISABLED**

**tkinter.ACTIVE**

**tkinter.HIDDEN**
  여러 위젯과 항목의 *state* 옵션 값.

**tkinter.CASCADE**

**tkinter.CHECKBUTTON**

**tkinter.COMMAND**

**tkinter.RADIOBUTTON**

**tkinter.SEPARATOR**
  [`Menu.add()`](#tkinter.Menu.add "tkinter.Menu.add")와 [`Menu.insert()`](#tkinter.Menu.insert "tkinter.Menu.insert")의 *itemType* 인자로 사용되는 메뉴 항목 유형.

**tkinter.SINGLE**

**tkinter.BROWSE**

**tkinter.MULTIPLE**

**tkinter.EXTENDED**
  [`Listbox`](#tkinter.Listbox "tkinter.Listbox") 위젯의 *selectmode* 옵션 값.

**tkinter.PIESLICE**

**tkinter.CHORD**

**tkinter.ARC**
  [`Canvas`](#tkinter.Canvas "tkinter.Canvas") arc 항목의 *style* 옵션 값.

**tkinter.BUTT**

**tkinter.PROJECTING**

**tkinter.ROUND**

**tkinter.BEVEL**

**tkinter.MITER**
  [`Canvas`](#tkinter.Canvas "tkinter.Canvas") line 항목의 *capstyle*(`'butt'`, `'projecting'`, `'round'`)과 *joinstyle*(`'round'`, `'bevel'`, `'miter'`) 옵션 값.

**tkinter.FIRST**

**tkinter.LAST**
  어느 쪽 끝에 화살촉이 있는지를 나타내는 [`Canvas`](#tkinter.Canvas "tkinter.Canvas") line 항목의 *arrow* 옵션 값.

**tkinter.MOVETO**

**tkinter.SCROLL**
  [`Scrollbar`](#tkinter.Scrollbar "tkinter.Scrollbar")가 스크롤되는 위젯의 [`XView.xview()`](#tkinter.XView.xview "tkinter.XView.xview")나 [`YView.yview()`](#tkinter.YView.yview "tkinter.YView.yview") 메서드에 전달하는 첫 번째 인자.

**tkinter.UNITS**

**tkinter.PAGES**
  [`XView.xview_scroll()`](#tkinter.XView.xview_scroll "tkinter.XView.xview_scroll")과 [`YView.yview_scroll()`](#tkinter.YView.yview_scroll "tkinter.YView.yview_scroll")의 *what* 인자 값.

**tkinter.UNDERLINE**

**tkinter.NUMERIC**

**tkinter.DOTBOX**
  기타 옵션 값: `'underline'`, `'numeric'`, `'dotbox'`.
