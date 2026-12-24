<!-- 원문: https://docs.python.org/3.15/library/dialog.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# Tkinter 대화 상자

## `tkinter.simpledialog` — 표준 Tkinter 입력 대화 상자

**소스 코드:** [Lib/tkinter/simpledialog.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/simpledialog.py)

---

`tkinter.simpledialog` 모듈은 사용자로부터 값을 얻기 위한 간단한 모달 대화 상자를 만드는 편의 클래스와 함수를 포함합니다.

**tkinter.simpledialog.askfloat(*title*, *prompt*, *, *initialvalue=None*, *minvalue=None*, *maxvalue=None*, *parent=None*)**

**tkinter.simpledialog.askinteger(*title*, *prompt*, *, *initialvalue=None*, *minvalue=None*, *maxvalue=None*, *parent=None*)**

**tkinter.simpledialog.askstring(*title*, *prompt*, *, *initialvalue=None*, *show=None*, *parent=None*)**
  사용자에게 원하는 형의 값을 입력하도록 요청하고 그 값을 반환하거나, 대화 상자가 취소되면 `None`을 반환합니다.

  *title*은 대화 상자 제목이고 *prompt*는 입력란 위에 표시되는 메시지입니다. *initialvalue*는 처음에 입력란에 배치되는 값입니다. *parent*는 그 위에 대화 상자가 표시되는 창입니다. [`askinteger()`](#tkinter.simpledialog.askinteger "tkinter.simpledialog.askinteger")와 [`askfloat()`](#tkinter.simpledialog.askfloat "tkinter.simpledialog.askfloat")는 허용되는 값의 범위를 제한하는 *minvalue*와 *maxvalue*도 받아들입니다. [`askstring()`](#tkinter.simpledialog.askstring "tkinter.simpledialog.askstring")은 입력된 텍스트를 가리는 데 사용되는 문자인 *show*도 받아들입니다. 예를 들어 비밀번호를 숨기려면 `'*'`를 사용합니다.

**class tkinter.simpledialog.Dialog(*parent*, *title=None*)**
  사용자 정의 대화 상자의 베이스 클래스. 인스턴스화하면 대화 상자를 모달로 표시하고 사용자가 닫으면 반환됩니다; 그러면 입력된 값을 `result` 어트리뷰트에서 사용할 수 있습니다.

  **result**
    [`apply()`](#tkinter.simpledialog.Dialog.apply "tkinter.simpledialog.Dialog.apply")가 생성한 값, 또는 대화 상자가 취소되었으면 `None`.

  **body(*master*)**
    대화 상자의 인터페이스를 구성하고 초기 포커스가 필요한 위젯을 반환하도록 재정의하십시오.

  **buttonbox()**
    기본 동작은 OK 와 Cancel 버튼을 추가합니다. 사용자 정의 버튼 레이아웃이 필요하면 재정의하십시오.

  **validate()**
    사용자가 입력한 데이터의 유효성을 검사합니다. 유효하면 참을 반환하며, 이 경우 대화 상자는 [`apply()`](#tkinter.simpledialog.Dialog.apply "tkinter.simpledialog.Dialog.apply")로 진행합니다; 대화 상자를 열린 상태로 유지하려면 거짓을 반환합니다. 기본 구현은 항상 참을 반환합니다; 입력을 확인하려면 재정의하세요.

  **apply()**
    사용자가 입력한 데이터를 처리합니다. 예를 들어 `result` 어트리뷰트에 저장합니다. [`validate()`](#tkinter.simpledialog.Dialog.validate "tkinter.simpledialog.Dialog.validate")가 성공한 후 대화 상자가 파괴되기 직전에 호출됩니다. 기본 구현은 아무것도 하지 않습니다; 결과에 따라 동작하거나 결과를 저장하려면 재정의하세요.

  **destroy()**
    초기 포커스가 있던 위젯에 대한 참조를 지우고 대화 상자 창을 파괴합니다.

**class tkinter.simpledialog.SimpleDialog(*master*, *text=''*, *buttons=[]*, *default=None*, *cancel=None*, *title=None*, *class_=None*)**
  레이블이 *buttons*로 주어지는 푸시 버튼 행 위에 메시지 *text*를 표시하고, 사용자가 누른 버튼의 인덱스를 반환하는 간단한 모달 대화 상자. *default*는 Return 키로 활성화되는 버튼의 인덱스, *cancel*은 창 관리자를 통해 창이 닫힐 때 반환되는 인덱스, *title*은 창 제목, *class_*는 창의 Tk 클래스 이름입니다.

  **go()**
    대화 상자를 표시하고, 사용자가 버튼을 누르거나 창을 닫을 때까지 기다린 다음, 선택한 버튼의 인덱스를 반환합니다.

## `tkinter.filedialog` — 파일 선택 대화 상자

**소스 코드:** [Lib/tkinter/filedialog.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/filedialog.py)

---

`tkinter.filedialog` 모듈은 파일/디렉터리 선택 창을 만들기 위한 클래스와 팩토리 함수를 제공합니다.

### 네이티브 불러오기/저장 대화 상자

다음 클래스와 함수는 네이티브 모양과 느낌을 동작을 사용자 정의하는 구성 옵션과 결합하는 파일 대화 상자 창을 제공합니다. 다음 키워드 인자는 아래 나열된 클래스와 함수에 적용할 수 있습니다:

> *parent* - 대화 상자를 그 위에 놓을 창
>
> *title* - 창의 제목
>
> *initialdir* - 대화 상자가 시작되는 디렉터리
>
> *initialfile* - 대화 상자를 열 때 선택된 파일
>
> *filetypes* - (label, pattern) 튜플의 시퀀스, ‘*’ 와일드카드가 허용됩니다
>
> *defaultextension* - 파일에 추가할 기본 확장자 (저장 대화 상자)
>
> *multiple* - 참일 때, 여러 항목을 선택할 수 있습니다

**정적 팩토리 함수**

아래 함수들은 호출되면 네이티브 룩 앤드 필의 모달 대화 상자를 만들고, 사용자의 선택을 기다린 다음, 선택을 반환합니다. 정확한 반환 값은 함수에 따라 다릅니다 (아래를 참조하세요); 대화 상자가 취소되면 빈 문자열, 빈 튜플 또는 `None`입니다. 이 빈 값의 정확한 형은 플랫폼과 Tk 버전에 따라 다를 수 있으므로, 결과를 특정 값과 비교하지 말고 참인지를 검사하세요.

**tkinter.filedialog.askopenfile(*mode='r'*, *options*)**

**tkinter.filedialog.askopenfiles(*mode='r'*, *options*)**
  [`Open`](#tkinter.filedialog.Open "tkinter.filedialog.Open") 대화 상자를 만듭니다. [`askopenfile()`](#tkinter.filedialog.askopenfile "tkinter.filedialog.askopenfile")은 열린 파일 객체를 반환하거나, 대화 상자가 취소되면 `None`을 반환합니다. [`askopenfiles()`](#tkinter.filedialog.askopenfiles "tkinter.filedialog.askopenfiles")는 열린 파일 객체의 리스트를 반환하거나, 취소되면 빈 튜플을 반환합니다. 파일은 모드 *mode*(기본값은 읽기 전용 `'r'`)로 열립니다.

**tkinter.filedialog.asksaveasfile(*mode='w'*, *options*)**
  [`SaveAs`](#tkinter.filedialog.SaveAs "tkinter.filedialog.SaveAs") 대화 상자를 만들고 열린 파일 객체를 반환하거나, 대화 상자가 취소되면 `None`을 반환합니다. 파일은 모드 *mode*(기본값은 `'w'`)로 열립니다.

**tkinter.filedialog.askopenfilename(*options*)**

**tkinter.filedialog.askopenfilenames(*options*)**
  [`Open`](#tkinter.filedialog.Open "tkinter.filedialog.Open") 대화 상자를 만듭니다. [`askopenfilename()`](#tkinter.filedialog.askopenfilename "tkinter.filedialog.askopenfilename")은 선택한 파일 이름을 문자열로 반환하거나, 대화 상자가 취소되면 빈 문자열을 반환합니다. [`askopenfilenames()`](#tkinter.filedialog.askopenfilenames "tkinter.filedialog.askopenfilenames")는 선택한 파일 이름의 튜플을 반환하거나, 취소되면 빈 튜플을 반환합니다.

**tkinter.filedialog.asksaveasfilename(*options*)**
  [`SaveAs`](#tkinter.filedialog.SaveAs "tkinter.filedialog.SaveAs") 대화 상자를 만들고 선택한 파일 이름을 문자열로 반환하거나, 대화 상자가 취소되면 빈 문자열을 반환합니다.

**tkinter.filedialog.askdirectory(*options*)**
  사용자에게 디렉터리를 선택하도록 요청하고, 그 경로를 문자열로 반환하거나, 대화 상자가 취소되면 빈 문자열을 반환합니다. 추가 키워드 옵션: *mustexist* - 참이면 사용자는 기존 디렉터리만 선택할 수 있습니다 (기본값은 거짓).

**class tkinter.filedialog.Open(*master=None*, *options*)**

**class tkinter.filedialog.SaveAs(*master=None*, *options*)**

**class tkinter.filedialog.Directory(*master=None*, *options*)**
  위의 세 클래스는 파일을 불러오고 저장하기 위한, 그리고 디렉터리를 선택하기 위한 네이티브 대화 상자 창을 제공합니다.

**편의 클래스**

아래 클래스는 파일/디렉터리 창을 처음부터 만드는 데 사용됩니다. 이것들은 플랫폼의 네이티브 모양과 느낌을 모방하지 않습니다.

참고

*FileDialog* 클래스는 사용자 정의 이벤트 처리와 동작을 위해 서브 클래싱 되어야 합니다.

**class tkinter.filedialog.FileDialog(*master*, *title=None*)**
  기본 파일 선택 대화 상자를 만듭니다.

  **cancel_command(*event=None*)**
    대화 창의 종료를 트리거 합니다.

  **dirs_double_event(*event*)**
    디렉터리에 대한 더블 클릭 이벤트를 위한 이벤트 처리기.

  **dirs_select_event(*event*)**
    디렉터리에 대한 클릭 이벤트를 위한 이벤트 처리기.

  **files_double_event(*event*)**
    파일에 대한 더블 클릭 이벤트를 위한 이벤트 처리기.

  **files_select_event(*event*)**
    파일에 대한 단일 클릭 이벤트를 위한 이벤트 처리기.

  **filter_command(*event=None*)**
    디렉터리로 파일을 필터링합니다.

  **get_filter()**
    현재 사용 중인 파일 필터를 가져옵니다.

  **get_selection()**
    현재 선택된 항목을 가져옵니다.

  **go(*dir_or_file=os.curdir*, *pattern='*'*, *default=''*, *key=None*)**
    대화 상자를 렌더링하고 이벤트 루프를 시작합니다.

  **ok_event(*event*)**
    현재 선택을 반환하면서 대화 상자를 종료합니다.

  **ok_command()**
    사용자가 현재 선택을 확인할 때 호출됩니다. 기본 구현은 선택을 받아들이고 대화 상자를 닫습니다; [`LoadFileDialog`](#tkinter.filedialog.LoadFileDialog "tkinter.filedialog.LoadFileDialog")와 [`SaveFileDialog`](#tkinter.filedialog.SaveFileDialog "tkinter.filedialog.SaveFileDialog")는 먼저 선택을 확인하도록 이를 재정의합니다.

  **quit(*how=None*)**
    파일명을 (있다면) 반환하면서 대화 상자를 종료합니다.

  **set_filter(*dir*, *pat*)**
    파일 필터를 설정합니다.

  **set_selection(*file*)**
    현재 파일 선택을 *file*로 갱신합니다.

**class tkinter.filedialog.LoadFileDialog(*master*, *title=None*)**
  기존 파일을 선택하기 위한 대화 상자 창을 만드는 FileDialog의 서브 클래스.

  **ok_command()**
    파일이 제공되고 선택이 이미 존재하는 파일을 가리키는지 테스트합니다.

**class tkinter.filedialog.SaveFileDialog(*master*, *title=None*)**
  대상 파일을 선택하기 위한 대화 상자 창을 만드는 FileDialog의 서브 클래스.

  **ok_command()**
    선택이 디렉터리가 아닌 유효한 파일을 가리키는지 테스트합니다. 이미 존재하는 파일을 선택했으면 확인이 필요합니다.

## `tkinter.commondialog` — 대화 상자 창 템플릿

**소스 코드:** [Lib/tkinter/commondialog.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/commondialog.py)

---

`tkinter.commondialog` 모듈은 다른 지원 모듈에 정의된 대화 상자의 베이스 클래스인 [`Dialog`](#tkinter.commondialog.Dialog "tkinter.commondialog.Dialog") 클래스를 제공합니다.

**class tkinter.commondialog.Dialog(*master=None*, *options*)**
  **show(*options*)**
    대화창을 렌더링합니다.

## `tkinter.dialog` — 고전적인 Tk 대화 상자

**소스 코드:** [Lib/tkinter/dialog.py](https://github.com/python/cpython/tree/3.15/Lib/tkinter/dialog.py)

---

`tkinter.dialog` 모듈은 고전적인(테마가 적용되지 않은) Tk 위젯을 기반으로 하는 간단한 모달 대화 상자를 제공합니다.

**tkinter.dialog.DIALOG_ICON**
  [`Dialog`](#tkinter.dialog.Dialog "tkinter.dialog.Dialog")의 *bitmap*으로 사용하기에 적합한 비트맵의 이름(`'questhead'`).

**class tkinter.dialog.Dialog(*master=None*, *cnf={}*, *kw*)**
  고전적인(테마가 적용되지 않은) Tk 위젯으로 만든 모달 대화 상자를 표시하고, 사용자가 버튼 중 하나를 누를 때까지 기다립니다. *cnf*를 통해 또는 키워드 인자로 주어지는 옵션은 모두 필수입니다: *title*(창 제목), *text*(메시지), *bitmap*([`DIALOG_ICON`](#tkinter.dialog.DIALOG_ICON "tkinter.dialog.DIALOG_ICON") 같은 비트맵 아이콘의 이름), *default*(기본 버튼의 인덱스) 및 *strings*(버튼 레이블의 시퀀스). 생성 후 `num` 어트리뷰트는 사용자가 누른 버튼의 인덱스를 담고 있습니다.

  **destroy()**
    아무것도 하지 않습니다. 대화 상자 창은 생성자가 반환되기 전에 자동으로 파괴되므로, 이 메서드가 할 일은 남아 있지 않습니다.

더 보기

모듈 [`tkinter.messagebox`](tkinter.messagebox.md#module-tkinter.messagebox "tkinter.messagebox: Various types of alert dialogs"), [파일을 읽고 쓰기](../tutorial/inputoutput.md#tut-files)
