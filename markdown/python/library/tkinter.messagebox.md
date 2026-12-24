<!-- 원문: https://docs.python.org/3.15/library/tkinter.messagebox.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tkinter.messagebox` — Tkinter 메시지 프롬프트

**소스 코드:** [Lib/tkinter/messagebox.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/messagebox.py)

---

`tkinter.messagebox` 모듈은 템플릿 베이스 클래스와 함께, 흔히 사용되는 구성을 위한 다양한 편의 메서드를 제공합니다. 메시지 상자는 모달입니다: 각각 사용자가 응답할 때까지 블록한 다음, 함수에 따라 달라지는 값을 반환합니다. `show*` 함수와 [`Message.show()`](#tkinter.messagebox.Message.show "tkinter.messagebox.Message.show")는 사용자가 누른 버튼의 기호 이름을 문자열로 반환합니다([`OK`](#tkinter.messagebox.OK "tkinter.messagebox.OK")나 [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES")와 같은). 일반적인 메시지 상자 스타일과 배치에는 다음과 같은 것이 있지만, 이에 국한되지는 않습니다:

![../../../../python/_images/tk_msg.png.webp](../../../python/_images/tk_msg.png.webp)

**class tkinter.messagebox.Message(*master=None*, *options*)**
  응용 프로그램이 지정한 메시지, 아이콘, 버튼 집합이 있는 메시지 창을 만듭니다. 메시지 창의 각 버튼은 고유한 기호 이름으로 식별됩니다(*type* 옵션을 참조하세요).

  다음 옵션이 지원됩니다:

  > ***command***
  >   사용자가 대화 상자를 닫을 때 호출할 함수를 지정합니다. 사용자가 대화 상자를 닫기 위해 클릭한 버튼의 이름이 인자로 전달됩니다. macOS에서만 사용할 수 있습니다.
  >
  > ***default***
  >   이 메시지 창의 기본 버튼의 [기호 이름](#messagebox-buttons)을 지정합니다([`OK`](#tkinter.messagebox.OK "tkinter.messagebox.OK"), [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL") 등). 이 옵션이 지정되지 않으면, 대화 상자의 첫 번째 버튼이 기본값이 됩니다.
  >
  > ***detail***
  >   *message* 옵션으로 주어진 주 메시지에 대한 보조 메시지를 지정합니다. 메시지 세부 정보는 주 메시지 아래에 표시되며, OS가 지원하는 경우 주 메시지보다 덜 강조된 글꼴로 표시됩니다.
  >
  > ***icon***
  >   표시할 [아이콘](#messagebox-icons)을 지정합니다. 이 옵션이 지정되지 않으면, [`INFO`](#tkinter.messagebox.INFO "tkinter.messagebox.INFO") 아이콘이 표시됩니다.
  >
  > ***message***
  >   이 메시지 상자에 표시할 메시지를 지정합니다. 기본값은 빈 문자열입니다.
  >
  > ***parent***
  >   지정된 창을 메시지 상자의 논리적 부모로 만듭니다. 메시지 상자는 부모 창 위에 표시됩니다.
  >
  > ***title***
  >   메시지 상자의 제목으로 표시할 문자열을 지정합니다. 플랫폼 지침이 이런 종류의 대화 상자에 제목을 사용하는 것을 금지하는 macOS에서는 이 옵션이 무시됩니다.
  >
  > ***type***
  >   [미리 정의된 버튼 집합](#messagebox-types)이 표시되도록 합니다.

  참고

  Tk 8.6은 *command* 옵션을 추가했습니다.

  **show(*options*)**
    메시지 창을 표시하고 사용자가 버튼 중 하나를 선택할 때까지 기다립니다. 그런 다음 선택된 버튼의 기호 이름을 반환합니다. 키워드 인자는 생성자에서 지정한 옵션을 재정의할 수 있습니다.

**정보 메시지 상자**

**tkinter.messagebox.showinfo(*title=None*, *message=None*, *options*)**
  지정된 제목과 메시지가 포함된 정보 메시지 상자를 만들고 표시합니다.

**경고 메시지 상자**

**tkinter.messagebox.showwarning(*title=None*, *message=None*, *options*)**
  지정된 제목과 메시지로 경고 메시지 상자를 만들고 표시합니다.

**tkinter.messagebox.showerror(*title=None*, *message=None*, *options*)**
  지정된 제목과 메시지로 에러 메시지 상자를 만들고 표시합니다.

**질문 메시지 상자**

**tkinter.messagebox.askquestion(*title=None*, *message=None*, *, *type=YESNO*, *options*)**
  질문합니다. 기본적으로 [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES")와 [`NO`](#tkinter.messagebox.NO "tkinter.messagebox.NO") 버튼을 표시합니다. 선택된 버튼의 기호 이름을 반환합니다.

**tkinter.messagebox.askokcancel(*title=None*, *message=None*, *options*)**
  작업을 진행할지 묻습니다. [`OK`](#tkinter.messagebox.OK "tkinter.messagebox.OK")와 [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL") 버튼을 표시합니다. 응답이 확인이면 `True`, 그렇지 않으면 `False`를 반환합니다.

**tkinter.messagebox.askretrycancel(*title=None*, *message=None*, *options*)**
  작업을 다시 시도할지 묻습니다. [`RETRY`](#tkinter.messagebox.RETRY "tkinter.messagebox.RETRY")와 [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL") 버튼을 표시합니다. 응답이 다시 시도이면 `True`, 그렇지 않으면 `False`를 반환합니다.

**tkinter.messagebox.askyesno(*title=None*, *message=None*, *options*)**
  질문합니다. [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES")와 [`NO`](#tkinter.messagebox.NO "tkinter.messagebox.NO") 버튼을 표시합니다. 응답이 예이면 `True`, 그렇지 않으면 `False`를 반환합니다.

**tkinter.messagebox.askyesnocancel(*title=None*, *message=None*, *options*)**
  질문합니다. [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES"), [`NO`](#tkinter.messagebox.NO "tkinter.messagebox.NO"), [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL") 버튼을 표시합니다. 응답이 예이면 `True`, 취소되면 `None`, 그렇지 않으면 `False`를 반환합니다.

버튼의 기호 이름:

**tkinter.messagebox.ABORT = 'abort'**

**tkinter.messagebox.RETRY = 'retry'**

**tkinter.messagebox.IGNORE = 'ignore'**

**tkinter.messagebox.OK = 'ok'**

**tkinter.messagebox.CANCEL = 'cancel'**

**tkinter.messagebox.YES = 'yes'**

**tkinter.messagebox.NO = 'no'**

미리 정의된 버튼 집합:

**tkinter.messagebox.ABORTRETRYIGNORE = 'abortretryignore'**
  기호 이름이 [`ABORT`](#tkinter.messagebox.ABORT "tkinter.messagebox.ABORT"), [`RETRY`](#tkinter.messagebox.RETRY "tkinter.messagebox.RETRY"), [`IGNORE`](#tkinter.messagebox.IGNORE "tkinter.messagebox.IGNORE")인 세 개의 버튼을 표시합니다.

**tkinter.messagebox.OK = 'ok'**
  기호 이름이 [`OK`](#tkinter.messagebox.OK "tkinter.messagebox.OK")인 버튼 하나를 표시합니다.

**tkinter.messagebox.OKCANCEL = 'okcancel'**
  기호 이름이 [`OK`](#tkinter.messagebox.OK "tkinter.messagebox.OK")와 [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL")인 두 개의 버튼을 표시합니다.

**tkinter.messagebox.RETRYCANCEL = 'retrycancel'**
  기호 이름이 [`RETRY`](#tkinter.messagebox.RETRY "tkinter.messagebox.RETRY")와 [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL")인 두 개의 버튼을 표시합니다.

**tkinter.messagebox.YESNO = 'yesno'**
  기호 이름이 [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES")와 [`NO`](#tkinter.messagebox.NO "tkinter.messagebox.NO")인 두 개의 버튼을 표시합니다.

**tkinter.messagebox.YESNOCANCEL = 'yesnocancel'**
  기호 이름이 [`YES`](#tkinter.messagebox.YES "tkinter.messagebox.YES"), [`NO`](#tkinter.messagebox.NO "tkinter.messagebox.NO"), [`CANCEL`](#tkinter.messagebox.CANCEL "tkinter.messagebox.CANCEL")인 세 개의 버튼을 표시합니다.

아이콘 이미지:

**tkinter.messagebox.ERROR = 'error'**

**tkinter.messagebox.INFO = 'info'**

**tkinter.messagebox.QUESTION = 'question'**

**tkinter.messagebox.WARNING = 'warning'**
