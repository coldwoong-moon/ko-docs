<!-- 원문: https://docs.python.org/3.15/howto/gdb_helpers.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# GDB로 C API 확장과 CPython 내부 디버깅하기

이 문서는 파이썬 GDB 확장인 `python-gdb.py`를 GDB 디버거와 함께 사용하여 CPython 확장과 CPython 인터프리터 자체를 디버깅하는 방법을 설명합니다.

충돌이나 교착 상태와 같은 저수준 문제를 디버깅할 때는, GDB와 같은 저수준 디버거가 문제를 진단하고 수정하는 데 유용합니다. 기본적으로, GDB(또는 그 프런트 엔드)는 CPython 인터프리터에 특정한 고수준 정보를 지원하지 않습니다.

`python-gdb.py` 확장은 GDB에 CPython 인터프리터 정보를 추가합니다. 이 확장은 현재 실행 중인 파이썬 함수의 스택을 검사하는 데 도움이 됩니다. [PyObject](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject")* 포인터로 표현되는 파이썬 객체가 주어지면, 이 확장은 객체의 형과 값을 보여줍니다.

CPython 확장을 작업하거나 C로 작성된 CPython 부분을 손보는 개발자는 이 문서를 사용하여 GDB와 함께 `python-gdb.py` 확장을 사용하는 방법을 배울 수 있습니다.

참고

이 문서는 GDB와 CPython C API의 기본에 익숙하다고 가정합니다. [devguide](https://devguide.python.org)와 [파이썬 위키](https://wiki.python.org/moin/DebuggingWithGdb)의 지침을 통합한 것입니다.

## 전제 조건

다음이 필요합니다:

- GDB 7 이상. (이전 버전의 GDB에 대해서는, 파이썬 3.11 이하의 소스에 있는 `Misc/gdbinit`을 참조하세요.)
- 파이썬과 디버깅하려는 모든 확장에 대한 GDB 호환 디버깅 정보.
- `python-gdb.py` 확장.

이 확장은 파이썬과 함께 빌드되지만, 별도로 배포되거나 전혀 배포되지 않을 수도 있습니다. 아래에 몇 가지 일반적인 시스템을 위한 팁을 예로 포함했습니다. 지침이 여러분의 시스템과 일치하더라도 오래된 것일 수 있음에 유의하세요.

### 소스에서 빌드한 파이썬으로 설정하기

소스에서 CPython을 빌드하면, 디버깅 정보를 사용할 수 있어야 하며, 빌드는 저장소의 루트 디렉터리에 `python-gdb.py` 파일을 추가해야 합니다.

지원을 활성화하려면, `python-gdb.py`가 있는 디렉터리를 GDB의 “auto-load-safe-path”에 추가해야 합니다. 이렇게 하지 않았다면, 최신 버전의 GDB는 이를 수행하는 방법에 대한 지침과 함께 경고를 출력합니다.

참고

사용 중인 GDB 버전에 대한 지침이 보이지 않으면, 구성 파일(`~/.gdbinit`이나 `~/.config/gdb/gdbinit`)에 다음을 넣으세요:

```text
add-auto-load-safe-path /path/to/cpython
```

`:`로 구분하여 여러 경로를 추가할 수도 있습니다.

### 리눅스 배포판의 파이썬을 위한 설정

대부분의 리눅스 시스템은 `python-debuginfo`, `python-dbg` 또는 이와 비슷한 이름의 패키지로 시스템 파이썬의 디버그 정보를 제공합니다. 예를 들면:

- Fedora:

  > ```shell
  > sudo dnf install gdb
  > sudo dnf debuginfo-install python3
  > ```
- Ubuntu:

  > ```shell
  > sudo apt install gdb python3-dbg
  > ```

여러 최신 리눅스 시스템에서, GDB는 *debuginfod*를 사용하여 디버깅 기호를 자동으로 내려받을 수 있습니다. 그러나, 이렇게 해도 `python-gdb.py` 확장은 설치되지 않습니다. 일반적으로 디버그 정보 패키지를 별도로 설치해야 합니다.

## 디버그 빌드와 개발 모드 사용하기

더 쉬운 디버깅을 위해, 다음을 고려할 수 있습니다:

- 파이썬의 [디버그 빌드](../using/configure.md#debug-build)를 사용합니다. (소스에서 빌드할 때는, `configure --with-pydebug`를 사용하세요. 리눅스 배포판에서는, 가능하다면 `python-debug`나 `python-dbg`와 같은 패키지를 설치하고 실행하세요.)
- 실행 시간 [개발 모드](../library/devmode.md#devmode)(`-X dev`)를 사용합니다.

둘 다 추가 어서션을 활성화하고 일부 최적화를 비활성화합니다. 때로는 이로 인해 찾으려는 버그가 숨겨지기도 하지만, 대부분의 경우 과정을 더 쉽게 만듭니다.

## `python-gdb` 확장 사용하기

확장이 로드되면, 파이썬 값을 위한 예쁜 인쇄기(pretty printer)와 추가 명령이라는 두 가지 주요 기능을 제공합니다.

### 예쁜 인쇄기(pretty-printer)

이 확장이 활성화되었을 때 GDB 백트레이스는 다음과 같은 모습입니다 (잘려 있습니다):

```text
#0  0x000000000041a6b1 in PyObject_Malloc (nbytes=Cannot access memory at address 0x7fffff7fefe8
) at Objects/obmalloc.c:748
#1  0x000000000041b7c0 in _PyObject_DebugMallocApi (id=111 'o', nbytes=24) at Objects/obmalloc.c:1445
#2  0x000000000041b717 in _PyObject_DebugMalloc (nbytes=24) at Objects/obmalloc.c:1412
#3  0x000000000044060a in _PyUnicode_New (length=11) at Objects/unicodeobject.c:346
#4  0x00000000004466aa in PyUnicodeUCS2_DecodeUTF8Stateful (s=0x5c2b8d "__lltrace__", size=11, errors=0x0, consumed=
    0x0) at Objects/unicodeobject.c:2531
#5  0x0000000000446647 in PyUnicodeUCS2_DecodeUTF8 (s=0x5c2b8d "__lltrace__", size=11, errors=0x0)
    at Objects/unicodeobject.c:2495
#6  0x0000000000440d1b in PyUnicodeUCS2_FromStringAndSize (u=0x5c2b8d "__lltrace__", size=11)
    at Objects/unicodeobject.c:551
#7  0x0000000000440d94 in PyUnicodeUCS2_FromString (u=0x5c2b8d "__lltrace__") at Objects/unicodeobject.c:569
#8  0x0000000000584abd in PyDict_GetItemString (v=
    {'Yuck': <type at remote 0xad4730>, '__builtins__': <module at remote 0x7ffff7fd5ee8>, '__file__': 'Lib/test/crashers/nasty_eq_vs_dict.py', '__package__': None, 'y': <Yuck(i=0) at remote 0xaacd80>, 'dict': {0: 0, 1: 1, 2: 2, 3: 3}, '__name__': '__main__', 'z': <Yuck(i=0) at remote 0xaace60>, '__doc__': None}, key=
    0x5c2b8d "__lltrace__") at Objects/dictobject.c:2171
```

`PyDict_GetItemString`에 대한 딕셔너리 인자가 불투명한 `PyObject *` 포인터가 아니라 그것의 `repr()`로 표시되는 것에 주목하세요.

이 확장은 `PyObject *` 형의 값에 대한 사용자 정의 인쇄 루틴을 제공하는 방식으로 작동합니다. 객체의 저수준 세부 사항에 액세스해야 하면, 값을 적절한 형의 포인터로 캐스트 하세요. 예를 들면:

```text
(gdb) p globals
$1 = {'__builtins__': <module at remote 0x7ffff7fb1868>, '__name__':
'__main__', 'ctypes': <module at remote 0x7ffff7f14360>, '__doc__': None,
'__package__': None}

(gdb) p *(PyDictObject*)globals
$2 = {ob_refcnt = 3, ob_type = 0x3dbdf85820, ma_fill = 5, ma_used = 5,
ma_mask = 7, ma_table = 0x63d0f8, ma_lookup = 0x3dbdc7ea70
<lookdict_string>, ma_smalltable = {{me_hash = 7065186196740147912,
me_key = '__builtins__', me_value = <module at remote 0x7ffff7fb1868>},
{me_hash = -368181376027291943, me_key = '__name__',
me_value ='__main__'}, {me_hash = 0, me_key = 0x0, me_value = 0x0},
{me_hash = 0, me_key = 0x0, me_value = 0x0},
{me_hash = -9177857982131165996, me_key = 'ctypes',
me_value = <module at remote 0x7ffff7f14360>},
{me_hash = -8518757509529533123, me_key = '__doc__', me_value = None},
{me_hash = 0, me_key = 0x0, me_value = 0x0}, {
  me_hash = 6614918939584953775, me_key = '__package__', me_value = None}}}
```

예쁜 인쇄기는 실제로 `repr()`을 호출하지 않음에 유의하세요. 기본적인 형의 경우, 그 결과와 가깝게 일치시키려고 합니다.

혼란스러울 수 있는 부분은 일부 형에 대한 사용자 정의 인쇄기가 표준형에 대한 GDB의 내장 인쇄기와 매우 비슷해 보인다는 것입니다. 예를 들어, 파이썬 `int`([PyLongObject](https://docs.python.org/3.15/c-api/long.html#c.PyLongObject "PyLongObject")*)에 대한 예쁜 인쇄기는 일반적인 기계 수준 정수의 표현과 구별할 수 없는 표현을 제공합니다:

```text
(gdb) p some_machine_integer
$3 = 42

(gdb) p some_python_integer
$4 = 42
```

내부 구조는 [PyLongObject](https://docs.python.org/3.15/c-api/long.html#c.PyLongObject "PyLongObject")*로 캐스트 하여 드러낼 수 있습니다:

```text
(gdb) p *(PyLongObject*)some_python_integer
$5 = {ob_base = {ob_base = {ob_refcnt = 8, ob_type = 0x3dad39f5e0}, ob_size = 1},
ob_digit = {42}}
```

`str` 형에서도 비슷한 혼란이 생길 수 있는데, 출력이 `char *`에 대한 gdb의 내장 인쇄기와 매우 비슷해 보입니다:

```text
(gdb) p ptr_to_python_str
$6 = '__builtins__'
```

`str` 인스턴스에 대한 예쁜 인쇄기는 (문자열에 대한 파이썬의 `repr`과 마찬가지로) 기본적으로 작은따옴표를 사용하지만, `char *` 값에 대한 표준 인쇄기는 큰따옴표를 사용하고 16진수 주소를 포함합니다:

```text
(gdb) p ptr_to_char_star
$7 = 0x6d72c0 "hello world"
```

다시, 구현 세부 사항은 [PyUnicodeObject](https://docs.python.org/3.15/c-api/unicode.html#c.PyUnicodeObject "PyUnicodeObject")*로 캐스트 하여 드러낼 수 있습니다:

```text
(gdb) p *(PyUnicodeObject*)$6
$8 = {ob_base = {ob_refcnt = 33, ob_type = 0x3dad3a95a0}, length = 12,
str = 0x7ffff2128500, hash = 7065186196740147912, state = 1, defenc = 0x0}
```

### `py-list`

> 이 확장은 선택한 스레드의 현재 프레임에 대한 파이썬 소스 코드(있다면)를 나열하는 `py-list` 명령을 추가합니다. 현재 줄은 “>”로 표시됩니다:
>
> ```text
> (gdb) py-list
>  901        if options.profile:
>  902            options.profile = False
>  903            profile_me()
>  904            return
>  905
> >906        u = UI()
>  907        if not u.quit:
>  908            try:
>  909                gtk.main()
>  910            except KeyboardInterrupt:
>  911                # properly quit on a keyboard interrupt...
> ```
>
> `py-list START`를 사용하면 파이썬 소스 내의 다른 줄 번호에서 나열하고, `py-list START,END`를 사용하면 파이썬 소스 내의 특정 줄 범위를 나열합니다.

### `py-up`과 `py-down`

> `py-up`과 `py-down` 명령은 GDB의 일반적인 `up`과 `down` 명령과 유사하지만, C 프레임이 아니라 CPython 프레임 수준에서 이동하려고 합니다.
>
> CPython이 컴파일된 최적화 수준에 따라, GDB가 관련 프레임 정보를 항상 읽을 수 있는 것은 아닙니다. 내부적으로, 이 명령들은 기본 프레임 평가 함수(즉, CPython 내의 핵심 바이트 코드 인터프리터 루프)를 실행하는 C 프레임을 찾고 관련 `PyFrameObject *`의 값을 조회합니다.
>
> 스레드 내의 (C 수준에서의) 프레임 번호를 출력합니다.
>
> 예를 들면:
>
> ```text
> (gdb) py-up
> #37 Frame 0x9420b04, for file /usr/lib/python2.6/site-packages/
> gnome_sudoku/main.py, line 906, in start_game ()
>     u = UI()
> (gdb) py-up
> #40 Frame 0x948e82c, for file /usr/lib/python2.6/site-packages/
> gnome_sudoku/gnome_sudoku.py, line 22, in start_game(main=<module at remote 0xb771b7f4>)
>     main.start_game()
> (gdb) py-up
> Unable to find an older python frame
> ```
>
> 따라서 우리는 파이썬 스택의 최상단에 있습니다.
>
> 프레임 번호는 GDB의 표준 `backtrace` 명령이 표시하는 번호에 해당합니다. 이 명령은 파이썬 코드를 실행하지 않는 C 프레임을 건너뜁니다.
>
> 다시 아래로 내려가면:
>
> ```text
> (gdb) py-down
> #37 Frame 0x9420b04, for file /usr/lib/python2.6/site-packages/gnome_sudoku/main.py, line 906, in start_game ()
>     u = UI()
> (gdb) py-down
> #34 (unable to read python frame information)
> (gdb) py-down
> #23 (unable to read python frame information)
> (gdb) py-down
> #19 (unable to read python frame information)
> (gdb) py-down
> #14 Frame 0x99262ac, for file /usr/lib/python2.6/site-packages/gnome_sudoku/game_selector.py, line 201, in run_swallowed_dialog (self=<NewOrSavedGameSelector(new_game_model=<gtk.ListStore at remote 0x98fab44>, puzzle=None, saved_games=[{'gsd.auto_fills': 0, 'tracking': {}, 'trackers': {}, 'notes': [], 'saved_at': 1270084485, 'game': '7 8 0 0 0 0 0 5 6 0 0 9 0 8 0 1 0 0 0 4 6 0 0 0 0 7 0 6 5 0 0 0 4 7 9 2 0 0 0 9 0 1 0 0 0 3 9 7 6 0 0 0 1 8 0 6 0 0 0 0 2 8 0 0 0 5 0 4 0 6 0 0 2 1 0 0 0 0 0 4 5\n7 8 0 0 0 0 0 5 6 0 0 9 0 8 0 1 0 0 0 4 6 0 0 0 0 7 0 6 5 1 8 3 4 7 9 2 0 0 0 9 0 1 0 0 0 3 9 7 6 0 0 0 1 8 0 6 0 0 0 0 2 8 0 0 0 5 0 4 0 6 0 0 2 1 0 0 0 0 0 4 5', 'gsd.impossible_hints': 0, 'timer.__absolute_start_time__': <float at remote 0x984b474>, 'gsd.hints': 0, 'timer.active_time': <float at remote 0x984b494>, 'timer.total_time': <float at remote 0x984b464>}], dialog=<gtk.Dialog at remote 0x98faaa4>, saved_game_model=<gtk.ListStore at remote 0x98fad24>, sudoku_maker=<SudokuMaker(terminated=False, played=[], batch_siz...(truncated)
>             swallower.run_dialog(self.dialog)
> (gdb) py-down
> #11 Frame 0x9aead74, for file /usr/lib/python2.6/site-packages/gnome_sudoku/dialog_swallower.py, line 48, in run_dialog (self=<SwappableArea(running=<gtk.Dialog at remote 0x98faaa4>, main_page=0) at remote 0x98fa6e4>, d=<gtk.Dialog at remote 0x98faaa4>)
>             gtk.main()
> (gdb) py-down
> #8 (unable to read python frame information)
> (gdb) py-down
> Unable to find a newer python frame
> ```
>
> 이제 우리는 파이썬 스택의 바닥에 있습니다.
>
> 파이썬 3.12 이상에서는, 같은 C 스택 프레임이 여러 파이썬 스택 프레임에 사용될 수 있음에 유의하세요. 이는 `py-up`과 `py-down`이 한 번에 여러 파이썬 프레임을 이동할 수 있음을 의미합니다. 예를 들면:
>
> ```text
> (gdb) py-up
> #6 Frame 0x7ffff7fb62b0, for file /tmp/rec.py, line 5, in recursive_function (n=0)
>    time.sleep(5)
> #6 Frame 0x7ffff7fb6240, for file /tmp/rec.py, line 7, in recursive_function (n=1)
>    recursive_function(n-1)
> #6 Frame 0x7ffff7fb61d0, for file /tmp/rec.py, line 7, in recursive_function (n=2)
>    recursive_function(n-1)
> #6 Frame 0x7ffff7fb6160, for file /tmp/rec.py, line 7, in recursive_function (n=3)
>    recursive_function(n-1)
> #6 Frame 0x7ffff7fb60f0, for file /tmp/rec.py, line 7, in recursive_function (n=4)
>    recursive_function(n-1)
> #6 Frame 0x7ffff7fb6080, for file /tmp/rec.py, line 7, in recursive_function (n=5)
>    recursive_function(n-1)
> #6 Frame 0x7ffff7fb6020, for file /tmp/rec.py, line 9, in <module> ()
>    recursive_function(5)
> (gdb) py-up
> Unable to find an older python frame
> ```

### `py-bt`

> `py-bt` 명령은 현재 스레드의 파이썬 수준 백트레이스를 표시하려고 시도합니다.
>
> 예를 들면:
>
> ```text
> (gdb) py-bt
> #8 (unable to read python frame information)
> #11 Frame 0x9aead74, for file /usr/lib/python2.6/site-packages/gnome_sudoku/dialog_swallower.py, line 48, in run_dialog (self=<SwappableArea(running=<gtk.Dialog at remote 0x98faaa4>, main_page=0) at remote 0x98fa6e4>, d=<gtk.Dialog at remote 0x98faaa4>)
>             gtk.main()
> #14 Frame 0x99262ac, for file /usr/lib/python2.6/site-packages/gnome_sudoku/game_selector.py, line 201, in run_swallowed_dialog (self=<NewOrSavedGameSelector(new_game_model=<gtk.ListStore at remote 0x98fab44>, puzzle=None, saved_games=[{'gsd.auto_fills': 0, 'tracking': {}, 'trackers': {}, 'notes': [], 'saved_at': 1270084485, 'game': '7 8 0 0 0 0 0 5 6 0 0 9 0 8 0 1 0 0 0 4 6 0 0 0 0 7 0 6 5 0 0 0 4 7 9 2 0 0 0 9 0 1 0 0 0 3 9 7 6 0 0 0 1 8 0 6 0 0 0 0 2 8 0 0 0 5 0 4 0 6 0 0 2 1 0 0 0 0 0 4 5\n7 8 0 0 0 0 0 5 6 0 0 9 0 8 0 1 0 0 0 4 6 0 0 0 0 7 0 6 5 1 8 3 4 7 9 2 0 0 0 9 0 1 0 0 0 3 9 7 6 0 0 0 1 8 0 6 0 0 0 0 2 8 0 0 0 5 0 4 0 6 0 0 2 1 0 0 0 0 0 4 5', 'gsd.impossible_hints': 0, 'timer.__absolute_start_time__': <float at remote 0x984b474>, 'gsd.hints': 0, 'timer.active_time': <float at remote 0x984b494>, 'timer.total_time': <float at remote 0x984b464>}], dialog=<gtk.Dialog at remote 0x98faaa4>, saved_game_model=<gtk.ListStore at remote 0x98fad24>, sudoku_maker=<SudokuMaker(terminated=False, played=[], batch_siz...(truncated)
>             swallower.run_dialog(self.dialog)
> #19 (unable to read python frame information)
> #23 (unable to read python frame information)
> #34 (unable to read python frame information)
> #37 Frame 0x9420b04, for file /usr/lib/python2.6/site-packages/gnome_sudoku/main.py, line 906, in start_game ()
>     u = UI()
> #40 Frame 0x948e82c, for file /usr/lib/python2.6/site-packages/gnome_sudoku/gnome_sudoku.py, line 22, in start_game (main=<module at remote 0xb771b7f4>)
>     main.start_game()
> ```
>
> 프레임 번호는 GDB의 표준 `backtrace` 명령이 표시하는 번호에 해당합니다.

### `py-print`

> `py-print` 명령은 파이썬 이름을 조회하고 인쇄하려고 시도합니다. 현재 스레드 내의 지역, 전역, 마지막으로 내장 순으로 찾습니다:
>
> ```text
> (gdb) py-print self
> local 'self' = <SwappableArea(running=<gtk.Dialog at remote 0x98faaa4>,
> main_page=0) at remote 0x98fa6e4>
> (gdb) py-print __name__
> global '__name__' = 'gnome_sudoku.dialog_swallower'
> (gdb) py-print len
> builtin 'len' = <built-in function len>
> (gdb) py-print scarlet_pimpernel
> 'scarlet_pimpernel' not found
> ```
>
> 현재 C 프레임이 여러 파이썬 프레임에 해당하면, `py-print`는 첫 번째 것만 고려합니다.

### `py-locals`

> `py-locals` 명령은 선택한 스레드의 현재 파이썬 프레임 내에 있는 모든 파이썬 지역을 조회하고, 그 표현을 인쇄합니다:
>
> ```text
> (gdb) py-locals
> self = <SwappableArea(running=<gtk.Dialog at remote 0x98faaa4>,
> main_page=0) at remote 0x98fa6e4>
> d = <gtk.Dialog at remote 0x98faaa4>
> ```
>
> 현재 C 프레임이 여러 파이썬 프레임에 해당하면, 그 모두의 지역이 표시됩니다:
>
> ```text
> (gdb) py-locals
> Locals for recursive_function
> n = 0
> Locals for recursive_function
> n = 1
> Locals for recursive_function
> n = 2
> Locals for recursive_function
> n = 3
> Locals for recursive_function
> n = 4
> Locals for recursive_function
> n = 5
> Locals for <module>
> ```

## GDB 명령과 함께 사용하기

확장 명령은 GDB의 내장 명령을 보완합니다. 예를 들어, 다음과 같이 `py-bt`가 표시한 프레임 번호를 `frame` 명령과 함께 사용하여 선택한 스레드 내의 특정 프레임으로 이동할 수 있습니다:

```text
(gdb) py-bt
(output snipped)
#68 Frame 0xaa4560, for file Lib/test/regrtest.py, line 1548, in <module> ()
        main()
(gdb) frame 68
#68 0x00000000004cd1e6 in PyEval_EvalFrameEx (f=Frame 0xaa4560, for file Lib/test/regrtest.py, line 1548, in <module> (), throwflag=0) at Python/ceval.c:2665
2665                            x = call_function(&sp, oparg);
(gdb) py-list
1543        # Run the tests in a context manager that temporary changes the CWD to a
1544        # temporary and writable directory. If it's not possible to create or
1545        # change the CWD, the original CWD will be used. The original CWD is
1546        # available from test_support.SAVEDCWD.
1547        with test_support.temp_cwd(TESTCWD, quiet=True):
>1548            main()
```

`info threads` 명령은 프로세스 내의 스레드 목록을 제공하며, `thread` 명령을 사용하여 다른 스레드를 선택할 수 있습니다:

```text
(gdb) info threads
  105 Thread 0x7fffefa18710 (LWP 10260)  sem_wait () at ../nptl/sysdeps/unix/sysv/linux/x86_64/sem_wait.S:86
  104 Thread 0x7fffdf5fe710 (LWP 10259)  sem_wait () at ../nptl/sysdeps/unix/sysv/linux/x86_64/sem_wait.S:86
* 1 Thread 0x7ffff7fe2700 (LWP 10145)  0x00000038e46d73e3 in select () at ../sysdeps/unix/syscall-template.S:82
```

`thread apply all COMMAND`(또는 줄여서 `t a a COMMAND`)를 사용하여 모든 스레드에서 명령을 실행할 수 있습니다. `py-bt`와 함께 사용하면, 모든 스레드가 파이썬 수준에서 무엇을 하고 있는지 볼 수 있습니다:

```text
(gdb) t a a py-bt

Thread 105 (Thread 0x7fffefa18710 (LWP 10260)):
#5 Frame 0x7fffd00019d0, for file /home/david/coding/python-svn/Lib/threading.py, line 155, in _acquire_restore (self=<_RLock(_Verbose__verbose=False, _RLock__owner=140737354016512, _RLock__block=<thread.lock at remote 0x858770>, _RLock__count=1) at remote 0xd7ff40>, count_owner=(1, 140737213728528), count=1, owner=140737213728528)
        self.__block.acquire()
#8 Frame 0x7fffac001640, for file /home/david/coding/python-svn/Lib/threading.py, line 269, in wait (self=<_Condition(_Condition__lock=<_RLock(_Verbose__verbose=False, _RLock__owner=140737354016512, _RLock__block=<thread.lock at remote 0x858770>, _RLock__count=1) at remote 0xd7ff40>, acquire=<instancemethod at remote 0xd80260>, _is_owned=<instancemethod at remote 0xd80160>, _release_save=<instancemethod at remote 0xd803e0>, release=<instancemethod at remote 0xd802e0>, _acquire_restore=<instancemethod at remote 0xd7ee60>, _Verbose__verbose=False, _Condition__waiters=[]) at remote 0xd7fd10>, timeout=None, waiter=<thread.lock at remote 0x858a90>, saved_state=(1, 140737213728528))
            self._acquire_restore(saved_state)
#12 Frame 0x7fffb8001a10, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 348, in f ()
            cond.wait()
#16 Frame 0x7fffb8001c40, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 37, in task (tid=140737213728528)
                f()

Thread 104 (Thread 0x7fffdf5fe710 (LWP 10259)):
#5 Frame 0x7fffe4001580, for file /home/david/coding/python-svn/Lib/threading.py, line 155, in _acquire_restore (self=<_RLock(_Verbose__verbose=False, _RLock__owner=140737354016512, _RLock__block=<thread.lock at remote 0x858770>, _RLock__count=1) at remote 0xd7ff40>, count_owner=(1, 140736940992272), count=1, owner=140736940992272)
        self.__block.acquire()
#8 Frame 0x7fffc8002090, for file /home/david/coding/python-svn/Lib/threading.py, line 269, in wait (self=<_Condition(_Condition__lock=<_RLock(_Verbose__verbose=False, _RLock__owner=140737354016512, _RLock__block=<thread.lock at remote 0x858770>, _RLock__count=1) at remote 0xd7ff40>, acquire=<instancemethod at remote 0xd80260>, _is_owned=<instancemethod at remote 0xd80160>, _release_save=<instancemethod at remote 0xd803e0>, release=<instancemethod at remote 0xd802e0>, _acquire_restore=<instancemethod at remote 0xd7ee60>, _Verbose__verbose=False, _Condition__waiters=[]) at remote 0xd7fd10>, timeout=None, waiter=<thread.lock at remote 0x858860>, saved_state=(1, 140736940992272))
            self._acquire_restore(saved_state)
#12 Frame 0x7fffac001c90, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 348, in f ()
            cond.wait()
#16 Frame 0x7fffac0011c0, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 37, in task (tid=140736940992272)
                f()

Thread 1 (Thread 0x7ffff7fe2700 (LWP 10145)):
#5 Frame 0xcb5380, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 16, in _wait ()
    time.sleep(0.01)
#8 Frame 0x7fffd00024a0, for file /home/david/coding/python-svn/Lib/test/lock_tests.py, line 378, in _check_notify (self=<ConditionTests(_testMethodName='test_notify', _resultForDoCleanups=<TestResult(_original_stdout=<cStringIO.StringO at remote 0xc191e0>, skipped=[], _mirrorOutput=False, testsRun=39, buffer=False, _original_stderr=<file at remote 0x7ffff7fc6340>, _stdout_buffer=<cStringIO.StringO at remote 0xc9c7f8>, _stderr_buffer=<cStringIO.StringO at remote 0xc9c790>, _moduleSetUpFailed=False, expectedFailures=[], errors=[], _previousTestClass=<type at remote 0x928310>, unexpectedSuccesses=[], failures=[], shouldStop=False, failfast=False) at remote 0xc185a0>, _threads=(0,), _cleanups=[], _type_equality_funcs={<type at remote 0x7eba00>: <instancemethod at remote 0xd750e0>, <type at remote 0x7e7820>: <instancemethod at remote 0xd75160>, <type at remote 0x7e30e0>: <instancemethod at remote 0xd75060>, <type at remote 0x7e7d20>: <instancemethod at remote 0xd751e0>, <type at remote 0x7f19e0...(truncated)
        _wait()
```
