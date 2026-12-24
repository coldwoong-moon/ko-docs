<!-- 원문: https://docs.python.org/3.15/library/tkinter.font.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter.font` — Tkinter 글꼴 래퍼

**소스 코드:** [Lib/tkinter/font.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/font.py)

---

`tkinter.font` 모듈은 명명된 글꼴을 만들고 사용하기 위한 [`Font`](#tkinter.font.Font "tkinter.font.Font") 클래스를 제공합니다.

구별되는 글꼴 무게와 기울기는 다음과 같습니다:

**tkinter.font.NORMAL**

**tkinter.font.BOLD**

**tkinter.font.ITALIC**

**tkinter.font.ROMAN**

**class tkinter.font.Font(*root=None*, *font=None*, *name=None*, *exists=False*, *options*)**
  [`Font`](#tkinter.font.Font "tkinter.font.Font") 클래스는 명명된 글꼴을 나타냅니다. *Font* 인스턴스에는 고유한 이름이 지정되며 패밀리, 크기 및 스타일 구성으로 지정할 수 있습니다. 명명된 글꼴은 나타날 때마다 어트리뷰트로 글꼴을 지정하지 않고, 글꼴을 단일 객체로 만들고 식별하는 Tk의 방법입니다.

  버전 3.10에서 변경: 이제 두 글꼴은 둘 다 같은 Tcl 인터프리터에 속하는 같은 이름의 [`Font`](#tkinter.font.Font "tkinter.font.Font") 인스턴스일 때만 같다고(`==`) 비교됩니다.

  인자:

  > *font* - 글꼴 지정자 튜플 (패밀리, 크기, 옵션)
  >
  > *name* - 고유한 글꼴 이름
  >
  > *exists* - 참이면 self가 기존의 명명된 글꼴을 가리킵니다

  추가 키워드 옵션 (*font*가 지정되면 무시됩니다):

  > *family* - 글꼴 패밀리, 예를 들어, Courier, Times
  >
  > *size* - 글꼴 크기
  >
  > *size*가 양수이면 포인트 단위의 크기로 해석됩니다.
  >
  > *size*가 음수이면 절댓값을
  >
  > 픽셀 단위의 크기로 처리합니다.
  >
  > *weight* - 글꼴 강조 (NORMAL, BOLD)
  >
  > *slant* - ROMAN, ITALIC
  >
  > *underline* - 글꼴 밑줄 (0 - 없음, 1 - 밑줄)
  >
  > *overstrike* - 글꼴 취소선 (0 - 없음, 1 - 취소선)

  **actual(*option=None*, *displayof=None*)**
    글꼴의 실제 어트리뷰트를 반환합니다. 이는 플랫폼의 한계로 인해 요청한 것과 다를 수 있습니다. *option*이 없으면, 모든 어트리뷰트의 딕셔너리를 반환합니다. *option*이 주어지면, 그 단일 어트리뷰트의 값을 반환합니다. 어트리뷰트는 *displayof* 위젯의 디스플레이에서 결정되며, 지정되지 않으면 메인 응용 프로그램 창에서 결정됩니다.

  **cget(*option*)**
    글꼴의 어트리뷰트를 가져옵니다.

  **configure(*options*)**
    글꼴의 어트리뷰트를 하나 이상 수정합니다. 인자가 없으면, 현재 어트리뷰트의 딕셔너리를 반환합니다.

    [`config()`](#tkinter.font.Font.config "tkinter.font.Font.config")는 `configure()`의 별칭입니다.

  **copy()**
    현재 글꼴과 구별되는 사본을 반환합니다: 어트리뷰트는 같지만 이름이 다른 새로운 명명된 글꼴이며, 원본과 독립적으로 다시 구성할 수 있습니다. 현재 글꼴이 글꼴 설명을 감싸고 있으면, 사본은 대신 결정된 어트리뷰트를 가진 명명된 글꼴입니다.

  **measure(*text*, *displayof=None*)**
    텍스트가 현재 글꼴로 포맷될 때 지정된 디스플레이에서 차지할 공간의 양을 정수 픽셀 수로 반환합니다. 디스플레이가 지정되지 않으면 메인 응용 프로그램 창으로 가정합니다.

  **metrics(options*, *kw*)**
    글꼴별 데이터를 반환합니다. 옵션이 없으면, 각 메트릭 이름을 정숫값으로 매핑하는 딕셔너리를 반환합니다. 옵션 이름이 하나 주어지면, 그 메트릭의 값을 정수로 반환합니다. 옵션은 다음과 같습니다:

    *ascent* - 기준선과 글꼴의 문자가 차지할 수 있는 가장 높은 지점 사이의 거리

    *descent* - 기준선과 글꼴의 문자가 차지할 수 있는 가장 낮은 지점 사이의 거리

    *linespace* - 줄 사이에 세로 겹침이 없도록 보장하기 위해 글꼴의 두 문자 사이에 필요한 최소 세로 간격.

    *fixed* - 글꼴이 고정 너비이면 1, 그렇지 않으면 0

**tkinter.font.families(*root=None*, *displayof=None*)**
  사용 가능한 글꼴 패밀리 이름의 튜플을 반환합니다.

**tkinter.font.names(*root=None*)**
  정의된 모든 글꼴 이름의 튜플을 반환합니다.

**tkinter.font.nametofont(*name*, *root=None*)**
  기존의 명명된 글꼴 *name*에 대한 [`Font`](#tkinter.font.Font "tkinter.font.Font") 표현을 반환합니다. *root*는 글꼴을 소유한 Tcl 인터프리터의 위젯입니다. 생략하면, 기본 루트 창이 사용됩니다.

  버전 3.10에서 변경: *root* 매개변수가 추가되었습니다.
