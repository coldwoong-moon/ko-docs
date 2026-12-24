<!-- 원문: https://docs.python.org/3.15/library/dis.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `dis` — 파이썬 바이트 코드 역 어셈블러

**소스 코드:** [Lib/dis.py](https://github.com/python/cpython/tree/3.15/Lib/dis.py)

---

`dis` 모듈은 CPython [바이트 코드](../glossary.md#term-bytecode)를 역 어셈블 하여 분석을 지원합니다. 이 모듈이 입력으로 취하는 CPython 바이트 코드는 파일 `Include/opcode.h`에 정의되어 있으며 컴파일러와 인터프리터에서 사용됩니다.

바이트 코드는 CPython 인터프리터의 구현 세부 사항입니다. 파이썬 버전 간에 바이트 코드가 추가, 제거 또는 변경되지 않을 것이라는 보장은 없습니다. 이 모듈을 사용하는 것이 파이썬 VM이나 파이썬 릴리스에 걸쳐 작동할 것으로 생각하지 말아야 합니다.

버전 3.6에서 변경: 명령어마다 2바이트를 사용합니다. 이전에는 바이트 수가 명령어에 따라 달랐습니다.

버전 3.10에서 변경: 점프, 예외 처리 및 루프 명령어의 인자는 이제 바이트 오프셋이 아니라 명령어 오프셋입니다.

버전 3.11에서 변경: 일부 명령어에는 하나 이상의 인라인 캐시 항목이 따라오며, 이는 [`CACHE`](#opcode-CACHE) 명령어의 형태를 취합니다. 이 명령어들은 기본적으로 숨겨지지만, 모든 `dis` 유틸리티에 `show_caches=True`를 전달하여 표시할 수 있습니다. 또한 이제 인터프리터는 바이트 코드를 적응시켜 서로 다른 실행 시간 조건에 맞게 특수화합니다. 적응형 바이트 코드는 `adaptive=True`를 전달하여 표시할 수 있습니다.

버전 3.12에서 변경: 점프의 인자는 점프 명령어의 [`CACHE`](#opcode-CACHE) 항목 바로 뒤에 나타나는 명령어에 상대적인 대상 명령어의 오프셋입니다.

그 결과, [`CACHE`](#opcode-CACHE) 명령어의 존재는 정방향 점프에는 투명하지만 역방향 점프를 따져볼 때는 고려해야 합니다.

버전 3.13에서 변경: 출력은 점프 대상과 예외 처리기에 대해 명령어 오프셋 대신 논리적 레이블을 표시합니다. `-O` 명령 줄 옵션과 `show_offsets` 인자가 추가되었습니다.

버전 3.14에서 변경: [`-P`](#cmdoption-dis-P) 명령 줄 옵션과 `show_positions` 인자가 추가되었습니다.

[`-S`](#cmdoption-dis-S) 명령 줄 옵션이 추가되었습니다.

예: 다음과 같은 함수 `myfunc()`가 주어졌을 때:

```python
def myfunc(alist):
    return len(alist)
```

다음 명령을 사용하여 `myfunc()`의 역 어셈블리를 표시할 수 있습니다:

```pycon
>>> dis.dis(myfunc)
  2           RESUME                   0

  3           LOAD_GLOBAL              1 (len + NULL)
              LOAD_FAST_BORROW         0 (alist)
              CALL                     1
              RETURN_VALUE
```

(“2”는 줄 번호입니다).

## 명령 줄 인터페이스

`dis` 모듈은 명령 줄에서 스크립트로 호출할 수 있습니다:

```sh
python -m dis [-h] [-C] [-O] [-P] [-S] [infile]
```

다음과 같은 옵션이 허용됩니다:

**-h, --help**
  사용법을 표시하고 종료합니다.

**-C, --show-caches**
  인라인 캐시를 표시합니다.

  버전 3.13에 추가.

**-O, --show-offsets**
  명령어의 오프셋을 표시합니다.

  버전 3.13에 추가.

**-P, --show-positions**
  소스 코드에서 명령어의 위치를 표시합니다.

  버전 3.14에 추가.

**-S, --specialized**
  특수화된 바이트 코드를 표시합니다.

  버전 3.14에 추가.

`infile`이 지정되면, 역 어셈블 된 코드가 stdout에 기록됩니다. 그렇지 않으면, stdin에서 받은 소스 코드를 컴파일하여 역 어셈블 합니다.

## 바이트 코드 분석

버전 3.4에 추가.

바이트 코드 분석 API는 컴파일된 코드의 세부 사항에 쉽게 액세스 할 수 있도록 하는 [`Bytecode`](#dis.Bytecode "dis.Bytecode") 객체로 파이썬 코드 조각을 감쌀 수 있도록 합니다.

**class dis.Bytecode(*x*, *, *first_line=None*, *current_offset=None*, *show_caches=False*, *adaptive=False*, *show_offsets=False*, *show_positions=False*)**
  함수, 제너레이터, 비동기 제너레이터, 코루틴, 메서드, 소스 코드 문자열 또는 ([`compile()`](../builtins/functions.md#compile "compile")에서 반환된) 코드 객체에 해당하는 바이트 코드를 분석합니다.

  이것은 아래에 나열된 많은 함수, 특히 [`get_instructions()`](#dis.get_instructions "dis.get_instructions")를 둘러싼 편리한 래퍼입니다, [`Bytecode`](#dis.Bytecode "dis.Bytecode") 인스턴스를 이터레이트 하면 바이트 코드 연산이 [`Instruction`](#dis.Instruction "dis.Instruction") 인스턴스로 산출되기 때문입니다.

  *first_line*이 `None`이 아니면, 역 어셈블 된 코드에서 첫 번째 소스 줄에 대해 보고해야 하는 줄 번호를 나타냅니다. 그렇지 않으면, 소스 줄 정보(있다면)를 역 어셈블 된 코드 객체에서 직접 취합니다.

  *current_offset*이 `None`이 아니면, 역 어셈블 된 코드의 명령어 오프셋을 나타냅니다. 이를 설정하면, [`dis()`](#dis.Bytecode.dis "dis.Bytecode.dis")가 지정된 옵코드(opcode)에 대해 “현재 명령어” 마커를 표시합니다.

  *show_caches*가 `True`이면, [`dis()`](#dis.Bytecode.dis "dis.Bytecode.dis")는 인터프리터가 바이트 코드를 특수화하는 데 사용하는 인라인 캐시 항목을 표시합니다.

  *adaptive*가 `True`이면, [`dis()`](#dis.Bytecode.dis "dis.Bytecode.dis")는 원래 바이트 코드와 다를 수 있는 특수화된 바이트 코드를 표시합니다.

  *show_offsets*가 `True`이면, [`dis()`](#dis.Bytecode.dis "dis.Bytecode.dis")는 출력에 명령어 오프셋을 포함합니다.

  *show_positions*가 `True`이면, [`dis()`](#dis.Bytecode.dis "dis.Bytecode.dis")는 출력에 명령어의 소스 코드 위치를 포함합니다.

  **classmethod from_traceback(*tb*, *, *show_caches=False*)**
    주어진 트레이스백에서 [`Bytecode`](#dis.Bytecode "dis.Bytecode") 인스턴스를 구성하고, *current_offset*을 예외를 일으킨 명령어로 설정합니다.

  **codeobj**
    컴파일된 코드 객체.

  **first_line**
    코드 객체의 첫 번째 소스 줄 (사용 가능하다면)

  **dis()**
    바이트 코드 연산의 포맷된 보기를 반환합니다 ([`dis.dis()`](#dis.dis "dis.dis")가 인쇄하는 것과 같지만, 여러 줄 문자열로 반환됩니다).

  **info()**
    [`code_info()`](#dis.code_info "dis.code_info")처럼, 코드 객체에 대한 자세한 정보가 포함된 포맷된 여러 줄 문자열을 반환합니다.

  버전 3.7에서 변경: 이제 코루틴과 비동기 제너레이터 객체를 처리할 수 있습니다.

  버전 3.11에서 변경: *show_caches*와 *adaptive* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: *show_offsets* 매개변수가 추가되었습니다

  버전 3.14에서 변경: *show_positions* 매개변수가 추가되었습니다.

예:

```pycon
>>> bytecode = dis.Bytecode(myfunc)
>>> for instr in bytecode:
...     print(instr.opname)
...
RESUME
LOAD_GLOBAL
LOAD_FAST_BORROW
CALL
RETURN_VALUE
```

## 분석 함수

`dis` 모듈은 입력을 원하는 출력으로 직접 변환하는 다음 분석 함수도 정의합니다. 이 함수들은 단일 연산만 수행하여 중간 분석 객체가 유용하지 않은 경우에 유용할 수 있습니다:

**dis.code_info(*x*)**
  제공된 함수, 제너레이터, 비동기 제너레이터, 코루틴, 메서드, 소스 코드 문자열 또는 코드 객체에 대한 자세한 코드 객체 정보가 포함된 포맷된 여러 줄 문자열을 반환합니다.

  코드 정보 문자열의 정확한 내용은 구현에 따라 달라지며 파이썬 VM이나 파이썬 릴리스에 걸쳐 임의로 변경될 수 있습니다.

  버전 3.2에 추가.

  버전 3.7에서 변경: 이제 코루틴과 비동기 제너레이터 객체를 처리할 수 있습니다.

**dis.show_code(*x*, *, *file=None*)**
  제공된 함수, 메서드, 소스 코드 문자열 또는 코드 객체에 대한 자세한 코드 객체 정보를 *file*(또는 *file*이 지정되지 않으면 `sys.stdout`)로 인쇄합니다.

  이것은 `print(code_info(x), file=file)`의 편리한 축약 형으로, 인터프리터 프롬프트에서의 대화식 탐색을 위한 것입니다.

  버전 3.2에 추가.

  버전 3.4에서 변경: *file* 매개 변수를 추가했습니다.

**dis.dis(*x=None*, *, *file=None*, *depth=None*, *show_caches=False*, *adaptive=False*, *show_offsets=False*, *show_positions=False*)**
  *x* 객체를 역 어셈블 합니다. *x*는 모듈, 클래스, 메서드, 함수, 제너레이터, 비동기 제너레이터, 코루틴, 코드 객체, 소스 코드 문자열 또는 원시 바이트 코드의 바이트 시퀀스를 나타낼 수 있습니다. 모듈의 경우, 모든 함수를 역 어셈블 합니다. 클래스의 경우, 모든 메서드(클래스 메서드와 정적 메서드를 포함합니다)를 역 어셈블 합니다. 코드 객체나 원시 바이트 코드 시퀀스의 경우, 바이트 코드 명령어마다 한 줄을 인쇄합니다. 또한 중첩된 코드 객체를 재귀적으로 역 어셈블 합니다. 여기에는 제너레이터 표현식, 중첩된 함수, 중첩된 클래스의 본문 및 [어노테이션 스코프](../reference/executionmodel.md#annotation-scopes)에 사용되는 코드 객체가 포함될 수 있습니다. 문자열은 역 어셈블 하기 전에 먼저 [`compile()`](../builtins/functions.md#compile "compile") 내장 함수를 사용하여 코드 객체로 컴파일됩니다. 객체가 제공되지 않으면, 이 함수는 마지막 트레이스백을 역 어셈블 합니다.

  역 어셈블리는 제공된다면 제공된 *file* 인자에, 그렇지 않으면 `sys.stdout`에 텍스트로 기록됩니다.

  재귀의 최대 깊이는 `None`이 아닌 한 *depth*에 의해 제한됩니다. `depth=0`은 재귀가 없음을 의미합니다.

  *show_caches*가 `True`이면, 이 함수는 인터프리터가 바이트 코드를 특수화하는 데 사용하는 인라인 캐시 항목을 표시합니다.

  *adaptive*가 `True`이면, 이 함수는 원래 바이트 코드와 다를 수 있는 특수화된 바이트 코드를 표시합니다.

  버전 3.4에서 변경: *file* 매개 변수를 추가했습니다.

  버전 3.7에서 변경: 재귀 역 어셈블을 구현하고 *depth* 매개 변수를 추가했습니다.

  버전 3.7에서 변경: 이제 코루틴과 비동기 제너레이터 객체를 처리할 수 있습니다.

  버전 3.11에서 변경: *show_caches*와 *adaptive* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: *show_offsets* 매개변수가 추가되었습니다.

  버전 3.14에서 변경: *show_positions* 매개변수가 추가되었습니다.

**dis.distb(*tb=None*, *, *file=None*, *show_caches=False*, *adaptive=False*, *show_offset=False*, *show_positions=False*)**
  트레이스백의 최상단 함수를 역 어셈블 합니다. 전달되지 않으면 마지막 트레이스백을 사용합니다. 예외를 일으키는 명령어가 표시됩니다.

  역 어셈블리는 제공된다면 제공된 *file* 인자에, 그렇지 않으면 `sys.stdout`에 텍스트로 기록됩니다.

  버전 3.4에서 변경: *file* 매개 변수를 추가했습니다.

  버전 3.11에서 변경: *show_caches*와 *adaptive* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: *show_offsets* 매개변수가 추가되었습니다.

  버전 3.14에서 변경: *show_positions* 매개변수가 추가되었습니다.

**dis.disassemble(*code*, *lasti=-1*, *, *file=None*, *show_caches=False*, *adaptive=False*, *show_offsets=False*, *show_positions=False*)**

**dis.disco(*code*, *lasti=-1*, *, *file=None*, *show_caches=False*, *adaptive=False*, *show_offsets=False*, *show_positions=False*)**
  코드 객체를 역 어셈블 하고, *lasti*가 제공되면 마지막 명령어를 표시합니다. 출력은 다음 열로 나뉩니다:

  1. 명령어의 소스 코드 위치. *show_positions*가 참이면 완전한 위치 정보가 표시됩니다. 그렇지 않으면 (기본값) 줄 번호만 표시됩니다.
  2. 현재 명령어, `-->`로 표시됩니다,
  3. 레이블이 있는 명령어, `>>`로 표시됩니다,
  4. 명령어의 주소,
  5. 연산 코드 이름,
  6. 연산 매개 변수, 그리고
  7. 괄호 안에 있는 매개 변수의 해석.

  매개 변수 해석은 지역과 전역 변수 이름, 상숫값, 분기 대상 및 비교 연산자를 인식합니다.

  역 어셈블리는 제공된다면 제공된 *file* 인자에, 그렇지 않으면 `sys.stdout`에 텍스트로 기록됩니다.

  버전 3.4에서 변경: *file* 매개 변수를 추가했습니다.

  버전 3.11에서 변경: *show_caches*와 *adaptive* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: *show_offsets* 매개변수가 추가되었습니다.

  버전 3.14에서 변경: *show_positions* 매개변수가 추가되었습니다.

**dis.get_instructions(*x*, *, *first_line=None*, *show_caches=False*, *adaptive=False*)**
  제공된 함수, 메서드, 소스 코드 문자열 또는 코드 객체의 명령어들에 대한 이터레이터를 반환합니다.

  이터레이터는 제공된 코드의 각 연산에 대한 세부 정보를 제공하는 [`Instruction`](#dis.Instruction "dis.Instruction") 네임드 튜플의 연속을 생성합니다.

  *first_line*이 `None`이 아니면, 역 어셈블 된 코드에서 첫 번째 소스 줄에 대해 보고해야 하는 줄 번호를 나타냅니다. 그렇지 않으면, 소스 줄 정보(있다면)를 역 어셈블 된 코드 객체에서 직접 취합니다.

  *adaptive* 매개변수는 [`dis()`](#dis.dis "dis.dis")에서와 같이 작동합니다.

  버전 3.4에 추가.

  버전 3.11에서 변경: *show_caches*와 *adaptive* 매개변수가 추가되었습니다.

  버전 3.13에서 변경: *show_caches* 매개변수는 폐지되었으며 아무런 효과가 없습니다. 이터레이터는 (*show_caches*의 값과 관계없이) *cache_info* 필드가 채워진 [`Instruction`](#dis.Instruction "dis.Instruction") 인스턴스를 생성하며, 더는 캐시 항목에 대해 별도의 항목을 생성하지 않습니다.

**dis.findlinestarts(*code*)**
  이 제너레이터 함수는 [코드 객체](../reference/datamodel.md#code-objects) *code*의 [`co_lines()`](../reference/datamodel.md#codeobject.co_lines "codeobject.co_lines") 메서드를 사용하여 소스 코드에서 줄의 시작인 오프셋을 찾습니다. 이들은 `(offset, lineno)` 쌍으로 생성됩니다.

  버전 3.6에서 변경: 줄 번호가 줄어들 수 있습니다. 전에는, 언제나 증가했습니다.

  버전 3.10에서 변경: [코드 객체](../reference/datamodel.md#code-objects)의 [`co_firstlineno`](../reference/datamodel.md#codeobject.co_firstlineno "codeobject.co_firstlineno")와 `codeobject.co_lnotab` 어트리뷰트 대신 [**PEP 626**](https://peps.python.org/pep-0626/) [`co_lines()`](../reference/datamodel.md#codeobject.co_lines "codeobject.co_lines") 메서드가 사용됩니다.

  버전 3.13에서 변경: 소스 줄에 매핑되지 않는 바이트 코드의 경우 줄 번호가 `None`일 수 있습니다.

**dis.findlabels(*code*)**
  원시 컴파일된 바이트 코드 문자열 *code*에서 점프 대상인 모든 오프셋을 감지하고, 이러한 오프셋의 리스트를 반환합니다.

**dis.stack_effect(*opcode*, *oparg=None*, *, *jump=None*)**
  인자 *oparg*를 갖는 *opcode*의 스택 효과를 계산합니다.

  코드에 점프 대상이 있고 *jump*가 `True`이면, [`stack_effect()`](#dis.stack_effect "dis.stack_effect")는 점프의 스택 효과를 반환합니다. *jump*가 `False`이면, 점프하지 않는 스택 효과를 반환합니다. *jump*가 `None`(기본값)이면, 두 경우의 최대 스택 효과를 반환합니다.

  버전 3.4에 추가.

  버전 3.8에서 변경: *jump* 매개 변수를 추가했습니다.

  버전 3.13에서 변경: `oparg`를 생략하면 (또는 `None`이면), 이제 `oparg=0`에 대한 스택 효과가 반환됩니다. 이전에는 인자를 사용하는 옵코드의 경우 이것이 에러였습니다. 또한 `opcode`가 사용하지 않을 때 정수 `oparg`를 전달하는 것도 더는 에러가 아닙니다. 이 경우 `oparg`는 무시됩니다.

## 파이썬 바이트 코드 명령어

[`get_instructions()`](#dis.get_instructions "dis.get_instructions") 함수와 [`Bytecode`](#dis.Bytecode "dis.Bytecode") 클래스는 바이트 코드 명령어의 세부 사항을 [`Instruction`](#dis.Instruction "dis.Instruction") 인스턴스로 제공합니다:

**class dis.Instruction**
  바이트 코드 연산에 대한 세부 사항

  **opcode**
    연산의 숫자 코드, 아래 나열된 옵코드 값과 [옵코드 모음](#opcode-collections)에 있는 바이트 코드 값에 해당합니다.

  **opname**
    연산의 사람이 읽을 수 있는 이름

  **baseopcode**
    연산이 특수화된 경우 기본 연산의 숫자 코드, 그렇지 않으면 [`opcode`](#dis.Instruction.opcode "dis.Instruction.opcode")와 같습니다

  **baseopname**
    연산이 특수화된 경우 기본 연산의 사람이 읽을 수 있는 이름, 그렇지 않으면 [`opname`](#dis.opname "dis.opname")과 같습니다

  **arg**
    연산에 대한 숫자 인자 (있다면), 그렇지 않으면 `None`

  **oparg**
    [`arg`](#dis.Instruction.arg "dis.Instruction.arg")의 별칭

  **argval**
    결정된 arg 값 (있다면), 그렇지 않으면 `None`

  **argrepr**
    연산 인자에 대한 사람이 읽을 수 있는 설명 (있다면), 그렇지 않으면 빈 문자열.

  **offset**
    바이트 코드 시퀀스 내에서 연산의 시작 인덱스

  **start_offset**
    접두사로 붙은 `EXTENDED_ARG` 연산이 있으면 이를 포함하여, 바이트 코드 시퀀스 내에서 연산의 시작 인덱스, 그렇지 않으면 [`offset`](#dis.Instruction.offset "dis.Instruction.offset")과 같습니다

  **cache_offset**
    연산 뒤에 오는 캐시 항목의 시작 인덱스

  **end_offset**
    연산 뒤에 오는 캐시 항목의 끝 인덱스

  **starts_line**
    이 옵코드가 소스 줄을 시작하면 `True`, 그렇지 않으면 `False`

  **line_number**
    이 옵코드와 연관된 소스 줄 번호 (있다면), 그렇지 않으면 `None`

  **is_jump_target**
    다른 코드가 여기로 점프하면 `True`, 그렇지 않으면 `False`

  **jump_target**
    점프 연산이면 점프 대상의 바이트 코드 인덱스, 그렇지 않으면 `None`

  **positions**
    이 명령어가 포함하는 시작 위치와 끝 위치를 담고 있는 [`dis.Positions`](#dis.Positions "dis.Positions") 객체.

  **cache_info**
    이 명령어의 캐시 항목에 대한 정보로, `(name, size, data)` 형식의 세 쌍입니다. 여기서 `name`과 `size`는 캐시 형식을 설명하고 data는 캐시의 내용입니다. 명령어에 캐시가 없으면 `cache_info`는 `None`입니다.

  버전 3.4에 추가.

  버전 3.11에서 변경: 필드 `positions`가 추가되었습니다.

  버전 3.13에서 변경: 필드 `starts_line`이 변경되었습니다.

  필드 `start_offset`, `cache_offset`, `end_offset`, `baseopname`, `baseopcode`, `jump_target`, `oparg`, `line_number` 및 `cache_info`가 추가되었습니다.

**class dis.Positions**
  정보를 사용할 수 없는 경우, 일부 필드가 `None`일 수 있습니다.

  **lineno**

  **end_lineno**

  **col_offset**

  **end_col_offset**

  버전 3.11에 추가.

파이썬 컴파일러는 현재 다음 바이트 코드 명령어를 생성합니다.

**일반 명령어**

이하에서는 인터프리터 스택을 `STACK`이라고 하고, 마치 파이썬 리스트인 것처럼 스택에 대한 연산을 설명합니다. 이 표현에서 스택의 최상단은 `STACK[-1]`에 해당합니다.

**NOP**
  아무것도 하지 않는 코드. 바이트 코드 최적화기에서 자리 표시자로 사용되며, 줄 추적 이벤트를 생성하는 데도 사용됩니다.

**NOT_TAKEN**
  아무것도 하지 않는 코드. 인터프리터가 [`sys.monitoring`](sys.monitoring.md#module-sys.monitoring "sys.monitoring: Access and control event monitoring")을 위해 [`BRANCH_LEFT`](sys.monitoring.md#monitoring-event-BRANCH_LEFT)와 [`BRANCH_RIGHT`](sys.monitoring.md#monitoring-event-BRANCH_RIGHT) 이벤트를 기록하는 데 사용합니다.

  버전 3.14에 추가.

**POP_ITER**
  이터레이터와 [`GET_ITER`](#opcode-GET_ITER)가 이와 함께 푸시한 값을 스택의 최상단에서 제거합니다.

  버전 3.14에 추가.

  버전 3.15에서 변경: 이제 두 개의 값이 제거됩니다.

**POP_TOP**
  스택 최상단 항목을 제거합니다:

  ```python
  STACK.pop()
  ```

**END_FOR**
  스택 최상단 항목을 제거합니다. `POP_TOP`과 동등합니다. 루프의 끝에서 정리하는 데 사용되며, 이름도 여기에서 유래했습니다.

  버전 3.12에 추가.

**END_SEND**
  `del STACK[-3:-1]`을 구현합니다. 제너레이터가 종료할 때 정리하는 데 사용됩니다.

  버전 3.12에 추가.

  버전 3.15에서 변경: 수신자만 제거하는 대신, 수신자와 [`GET_ITER`](#opcode-GET_ITER)가 이와 함께 푸시한 값이 제거됩니다.

**COPY(*i*)**
  i번째 항목을 원래 위치에서 제거하지 않고 스택의 최상단으로 푸시합니다:

  ```python
  assert i > 0
  STACK.append(STACK[-i])
  ```

  버전 3.11에 추가.

**SWAP(*i*)**
  스택의 최상단을 i번째 요소와 맞바꿉니다:

  ```python
  STACK[-i], STACK[-1] = STACK[-1], STACK[-i]
  ```

  버전 3.11에 추가.

**CACHE**
  이 옵코드는 실제 명령어가 아니라, 인터프리터가 유용한 데이터를 바이트 코드 자체에 직접 캐시하기 위한 추가 공간을 표시하는 데 사용됩니다. 모든 `dis` 유틸리티에서 자동으로 숨겨지지만, `show_caches=True`로 볼 수 있습니다.

  논리적으로, 이 공간은 앞에 오는 명령어의 일부입니다. 많은 옵코드는 정확한 수의 캐시가 뒤따를 것으로 기대하며, 실행 시간에 인터프리터에게 이를 건너뛰도록 지시합니다.

  채워진 캐시는 임의의 명령어처럼 보일 수 있으므로, 가속된(quickened) 데이터를 포함하는 원시 적응형 바이트 코드를 읽거나 수정할 때는 각별히 주의해야 합니다.

  버전 3.11에 추가.

**단항 연산**

단항 연산은 스택의 최상단을 취하고, 연산을 적용한 다음, 결과를 스택에 다시 푸시합니다.

**UNARY_NEGATIVE**
  `STACK[-1] = -STACK[-1]`을 구현합니다.

**UNARY_NOT**
  `STACK[-1] = not STACK[-1]`을 구현합니다.

  버전 3.13에서 변경: 이제 이 명령어는 정확히 [`bool`](../builtins/functions.md#bool "bool")인 피연산자를 요구합니다.

**UNARY_INVERT**
  `STACK[-1] = ~STACK[-1]`을 구현합니다.

**GET_ITER(*yield_from*)**
  `STACK[-1]`을 그것의 이터레이터로 바꾸고, [`FOR_ITER`](#opcode-FOR_ITER), [`SEND`](#opcode-SEND) 및 [`POP_ITER`](#opcode-POP_ITER)가 사용하는 두 번째 값을 푸시합니다.

  [`list`](../builtins/stdtypes.md#list "list")와 [`tuple`](../builtins/stdtypes.md#tuple "tuple") 같은 일부 내장 시퀀스 형의 경우, 객체 자체를 “가상 이터레이터”로서 스택에 남겨두고 이터레이션을 시작할 인덱스를 푸시합니다. 그렇지 않으면 `STACK[-1] = iter(STACK[-1])`을 구현하고 `NULL`을 푸시합니다.

  *yield_from*이 0이 아니면, 이 명령어는 `yield from`에 사용됩니다. [코루틴](../glossary.md#term-coroutine) 객체는 그대로 두지만, 현재 코드가 일반 제너레이터이면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  버전 3.15에서 변경: 이제 이터레이터 다음에 두 번째 값이 푸시됩니다. `GET_YIELD_FROM_ITER` 명령어를 대체하는 *yield_from* 인자가 추가되었습니다.

**TO_BOOL**
  `STACK[-1] = bool(STACK[-1])`을 구현합니다.

  버전 3.13에 추가.

**이항 및 제자리 연산**

이항 연산은 스택에서 최상단의 두 항목(`STACK[-1]`과 `STACK[-2]`)을 제거합니다. 연산을 수행하고, 결과를 다시 스택에 넣습니다.

제자리 연산은 이항 연산과 비슷하지만, `STACK[-2]`가 지원하는 경우 연산이 제자리에서 수행되며, 결과로 얻는 `STACK[-1]`은 원래의 `STACK[-2]`일 수 있습니다 (하지만 반드시 그럴 필요는 없습니다).

**BINARY_OP(*op*)**
  (*op* 값에 따라) 이항 및 제자리 연산자를 구현합니다:

  ```python
  rhs = STACK.pop()
  lhs = STACK.pop()
  STACK.append(lhs op rhs)
  ```

  버전 3.11에 추가.

  버전 3.14에서 변경: oparg가 `NB_SUBSCR`이면, 이항 서브 스크립트를 구현합니다 (옵코드 `BINARY_SUBSCR`을 대체합니다)

**STORE_SUBSCR**
  다음을 구현합니다:

  ```python
  key = STACK.pop()
  container = STACK.pop()
  value = STACK.pop()
  container[key] = value
  ```

**DELETE_SUBSCR**
  다음을 구현합니다:

  ```python
  key = STACK.pop()
  container = STACK.pop()
  del container[key]
  ```

**BINARY_SLICE**
  다음을 구현합니다:

  ```python
  end = STACK.pop()
  start = STACK.pop()
  container = STACK.pop()
  STACK.append(container[start:end])
  ```

  버전 3.12에 추가.

**STORE_SLICE**
  다음을 구현합니다:

  ```python
  end = STACK.pop()
  start = STACK.pop()
  container = STACK.pop()
  value = STACK.pop()
  container[start:end] = value
  ```

  버전 3.12에 추가.

**코루틴 옵코드**

**GET_AWAITABLE(*where*)**
  `STACK[-1] = get_awaitable(STACK[-1])`을 구현합니다. 여기서 `get_awaitable(o)`는 `o`가 코루틴 객체이거나 [`CO_ITERABLE_COROUTINE`](inspect.md#inspect.CO_ITERABLE_COROUTINE "inspect.CO_ITERABLE_COROUTINE") 플래그가 있는 제너레이터 객체이면 `o`를 반환하고, 그렇지 않으면 `o.__await__`를 해석(resolve)합니다.

  > `where` 피연산자가 0이 아니면, 명령어가 나타나는 위치를 나타냅니다:
  >
  > - `1`: `__aenter__`에 대한 호출 뒤
  > - `2`: `__aexit__`에 대한 호출 뒤

  버전 3.5에 추가.

  버전 3.11에서 변경: 이전에는 이 명령어에 oparg가 없었습니다.

**GET_AITER**
  `STACK[-1] = STACK[-1].__aiter__()`를 구현합니다.

  버전 3.5에 추가.

  버전 3.7에서 변경: `__aiter__`로부터 어웨이터블 객체를 반환하는 것은 더는 지원되지 않습니다.

**GET_ANEXT**
  스택에 대해 `STACK.append(get_awaitable(STACK[-1].__anext__()))`를 구현합니다. `get_awaitable`에 대한 자세한 내용은 `GET_AWAITABLE`을 참조하세요.

  버전 3.5에 추가.

**END_ASYNC_FOR**
  [`async for`](../reference/compound_stmts.md#async-for) 루프를 종료합니다. 다음 항목을 어웨이트 할 때 발생한 예외를 처리합니다. 스택에는 `STACK[-2]`에 비동기 이터러블이, `STACK[-1]`에 발생한 예외가 있습니다. 둘 다 팝 됩니다. 예외가 [`StopAsyncIteration`](../builtins/exceptions.md#StopAsyncIteration "StopAsyncIteration")이 아니면, 다시 발생시킵니다.

  버전 3.8에 추가.

  버전 3.11에서 변경: 스택의 예외 표현은 이제 세 개가 아닌 한 개의 항목으로 구성됩니다.

**CLEANUP_THROW**
  현재 프레임을 통한 [`throw()`](../builtins/stdtypes.md#generator.throw "generator.throw")나 [`close()`](../builtins/stdtypes.md#generator.close "generator.close") 호출 중에 발생한 예외를 처리합니다. `STACK[-1]`이 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration")의 인스턴스이면, 스택에서 세 개의 값을 팝 하고 그 `value` 멤버를 푸시합니다. 그렇지 않으면 `STACK[-1]`을 다시 발생시킵니다.

  버전 3.12에 추가.

**기타 옵코드**

**SET_ADD(*i*)**
  다음을 구현합니다:

  ```python
  item = STACK.pop()
  set.add(STACK[-i], item)
  ```

  집합 컴프리헨션을 구현하는 데 사용됩니다.

**LIST_APPEND(*i*)**
  다음을 구현합니다:

  ```python
  item = STACK.pop()
  list.append(STACK[-i], item)
  ```

  리스트 컴프리헨션을 구현하는 데 사용됩니다.

**MAP_ADD(*i*)**
  다음을 구현합니다:

  ```python
  value = STACK.pop()
  key = STACK.pop()
  dict.__setitem__(STACK[-i], key, value)
  ```

  딕셔너리 컴프리헨션을 구현하는 데 사용됩니다.

  버전 3.1에 추가.

  버전 3.8에서 변경: 맵 값은 `STACK[-1]`이고 맵 키는 `STACK[-2]`입니다. 이전에는 반대였습니다.

모든 [`SET_ADD`](#opcode-SET_ADD), [`LIST_APPEND`](#opcode-LIST_APPEND) 및 [`MAP_ADD`](#opcode-MAP_ADD) 명령어에 대해, 추가된 값이나 키/값 쌍이 팝 되지만, 컨테이너 객체는 스택에 남아 있어서 루프의 추가 이터레이션에 사용할 수 있습니다.

**RETURN_VALUE**
  `STACK[-1]`을 함수의 호출자에게 반환합니다.

**YIELD_VALUE**
  [제너레이터](../glossary.md#term-generator)에서 `STACK.pop()`을 산출합니다.

  버전 3.11에서 변경: oparg가 스택 깊이로 설정됩니다.

  버전 3.12에서 변경: 제너레이터를 효율적으로 닫기 위해, oparg가 예외 블록 깊이로 설정됩니다.

  버전 3.13에서 변경: 이 명령어가 yield-from이나 await의 일부이면 oparg는 `1`이고, 그렇지 않으면 `0`입니다.

**SETUP_ANNOTATIONS**
  `locals()`에 `__annotations__`가 정의되어 있는지 확인합니다, 그렇지 않으면 비어있는 `dict`로 설정됩니다. 이 옵코드는 클래스나 모듈 본문에 [변수 어노테이션](../glossary.md#term-variable-annotation)이 정적으로 포함될 때만 생성됩니다.

  버전 3.6에 추가.

**POP_EXCEPT**
  스택에서 값을 팝 하며, 이 값은 예외 상태를 복원하는 데 사용됩니다.

  버전 3.11에서 변경: 스택의 예외 표현은 이제 세 개가 아닌 한 개의 항목으로 구성됩니다.

**RERAISE**
  현재 스택의 최상단에 있는 예외를 다시 발생시킵니다. oparg가 0이 아니면, 스택에서 값을 하나 더 팝 하여 현재 프레임의 [`f_lasti`](../reference/datamodel.md#frame.f_lasti "frame.f_lasti")를 설정하는 데 사용합니다.

  버전 3.9에 추가.

  버전 3.11에서 변경: 스택의 예외 표현은 이제 세 개가 아닌 한 개의 항목으로 구성됩니다.

**PUSH_EXC_INFO**
  스택에서 값을 팝 합니다. 현재 예외를 스택의 최상단에 푸시합니다. 원래 팝 한 값을 다시 스택에 푸시합니다. 예외 처리기에서 사용됩니다.

  버전 3.11에 추가.

**CHECK_EXC_MATCH**
  `except`를 위한 예외 일치를 수행합니다. `STACK[-2]`가 `STACK[-1]`과 일치하는 예외인지 검사합니다. `STACK[-1]`을 팝 하고 검사의 불리언 결과를 푸시합니다.

  버전 3.11에 추가.

**CHECK_EG_MATCH**
  `except*`를 위한 예외 일치를 수행합니다. `STACK[-2]`를 나타내는 예외 그룹에 `split(STACK[-1])`을 적용합니다.

  일치하는 경우, 스택에서 두 항목을 팝 하고 일치하지 않는 하위 그룹(완전히 일치하면 `None`)을 푸시한 다음 일치하는 하위 그룹을 푸시합니다. 일치하는 것이 없으면, 한 항목(일치 형)을 팝 하고 `None`을 푸시합니다.

  버전 3.11에 추가.

**WITH_EXCEPT_START**
  스택 최상단의 예외를 나타내는 인자 (type, val, tb)로 스택의 위치 4에 있는 함수를 호출합니다. [`with`](../reference/compound_stmts.md#with) 문에서 예외가 발생했을 때 `context_manager.__exit__(*exc_info())` 호출을 구현하는 데 사용됩니다.

  버전 3.9에 추가.

  버전 3.11에서 변경: `__exit__` 함수는 스택의 위치 7이 아니라 위치 4에 있습니다. 스택의 예외 표현은 이제 세 개가 아닌 한 개의 항목으로 구성됩니다.

**LOAD_COMMON_CONSTANT**
  공통 상수를 스택으로 푸시합니다. 인터프리터에는 이 명령어가 지원하는 상수의 하드 코딩된 목록이 포함되어 있습니다. [`assert`](../reference/simple_stmts.md#assert) 문에서 [`AssertionError`](../builtins/exceptions.md#AssertionError "AssertionError")를 로드하는 데 사용됩니다.

  버전 3.14에 추가.

**LOAD_BUILD_CLASS**
  `builtins.__build_class__()`를 스택으로 푸시합니다. 나중에 클래스를 생성하기 위해 호출됩니다.

**GET_LEN**
  `STACK.append(len(STACK[-1]))`을 수행합니다. 패턴의 구조와 비교해야 하는 [`match`](../reference/compound_stmts.md#match) 문에서 사용됩니다.

  버전 3.10에 추가.

**MATCH_MAPPING**
  `STACK[-1]`이 [`collections.abc.Mapping`](collections.abc.md#collections.abc.Mapping "collections.abc.Mapping")의 인스턴스이면 (더 엄밀하게는, [`tp_flags`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_flags "PyTypeObject.tp_flags")에 [`Py_TPFLAGS_MAPPING`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_MAPPING "Py_TPFLAGS_MAPPING") 플래그가 설정되어 있으면), `True`를 스택으로 푸시합니다. 그렇지 않으면 `False`를 푸시합니다.

  버전 3.10에 추가.

**MATCH_SEQUENCE**
  `STACK[-1]`이 [`collections.abc.Sequence`](collections.abc.md#collections.abc.Sequence "collections.abc.Sequence")의 인스턴스이고 [`str`](../builtins/stdtypes.md#str "str")/[`bytes`](../builtins/stdtypes.md#bytes "bytes")/[`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")의 인스턴스가 *아니면* (더 엄밀하게는, [`tp_flags`](https://docs.python.org/3.15/c-api/typeobj.html#c.PyTypeObject.tp_flags "PyTypeObject.tp_flags")에 [`Py_TPFLAGS_SEQUENCE`](https://docs.python.org/3.15/c-api/typeobj.html#c.Py_TPFLAGS_SEQUENCE "Py_TPFLAGS_SEQUENCE") 플래그가 설정되어 있으면), `True`를 스택으로 푸시합니다. 그렇지 않으면 `False`를 푸시합니다.

  버전 3.10에 추가.

**MATCH_KEYS**
  `STACK[-1]`은 매핑 키의 튜플이고, `STACK[-2]`는 매치 대상입니다. `STACK[-2]`가 `STACK[-1]`의 모든 키를 포함하면, 해당하는 값을 담은 [`tuple`](../builtins/stdtypes.md#tuple "tuple")을 푸시합니다. 그렇지 않으면 `None`을 푸시합니다.

  버전 3.10에 추가.

  버전 3.11에서 변경: 이전에는, 이 명령어가 성공(`True`)이나 실패(`False`)를 나타내는 불리언 값도 푸시했습니다.

**STORE_NAME(*namei*)**
  `name = STACK.pop()`을 구현합니다. *namei*는 [코드 객체](../reference/datamodel.md#code-objects)의 어트리뷰트 [`co_names`](../reference/datamodel.md#codeobject.co_names "codeobject.co_names")에서 *name*의 인덱스입니다. 컴파일러는 가능하면 [`STORE_FAST`](#opcode-STORE_FAST)나 [`STORE_GLOBAL`](#opcode-STORE_GLOBAL)을 사용하려고 합니다.

**DELETE_NAME(*namei*)**
  `del name`을 구현합니다. 여기서 *namei*는 [코드 객체](../reference/datamodel.md#code-objects)의 [`co_names`](../reference/datamodel.md#codeobject.co_names "codeobject.co_names") 어트리뷰트에 대한 인덱스입니다.

**UNPACK_SEQUENCE(*count*)**
  `STACK[-1]`을 *count* 개의 개별 값으로 언팩합니다. 이 값들은 오른쪽에서 왼쪽으로 스택에 넣습니다. 정확히 *count* 개의 값이 있어야 합니다.:

  ```python
  assert(len(STACK[-1]) == count)
  STACK.extend(STACK.pop()[:-count-1:-1])
  ```

**UNPACK_EX(*counts*)**
  별표가 붙은 대상으로의 대입을 구현합니다. `STACK[-1]`에 있는 이터러블을 개별 값으로 언팩합니다. 여기서 값의 총수는 이터러블에 있는 항목의 수보다 적을 수 있습니다. 새 값 중 하나는 남은 모든 항목의 리스트입니다.

  리스트값 앞뒤에 있는 값의 수는 255로 제한됩니다.

  리스트값 앞에 있는 값의 수는 옵코드의 인자에 인코딩됩니다. 리스트 뒤에 값이 있으면 그 수는 `EXTENDED_ARG`를 사용하여 인코딩됩니다. 그 결과, 인자는 2바이트 값으로 볼 수 있으며, *counts*의 하위 바이트는 리스트값 앞에 있는 값의 수이고, *counts*의 상위 바이트는 그 뒤에 있는 값의 수입니다.

  추출된 값은 오른쪽에서 왼쪽으로 스택에 넣습니다. 즉, `a, *b, c = d`는 실행 후 `STACK.extend((a, b, c))`로 저장됩니다.

**STORE_ATTR(*namei*)**
  다음을 구현합니다:

  ```python
  obj = STACK.pop()
  value = STACK.pop()
  obj.name = value
  ```

  여기서 *namei*는 [코드 객체](../reference/datamodel.md#code-objects)의 [`co_names`](../reference/datamodel.md#codeobject.co_names "codeobject.co_names")에서 name의 인덱스입니다.

**DELETE_ATTR(*namei*)**
  다음을 구현합니다:

  ```python
  obj = STACK.pop()
  del obj.name
  ```

  여기서 *namei*는 [코드 객체](../reference/datamodel.md#code-objects)의 [`co_names`](../reference/datamodel.md#codeobject.co_names "codeobject.co_names")에 대한 name의 인덱스입니다.

**STORE_GLOBAL(*namei*)**
  [`STORE_NAME`](#opcode-STORE_NAME)처럼 작동하지만, 이름을 전역으로 저장합니다.

**DELETE_GLOBAL(*namei*)**
  [`DELETE_NAME`](#opcode-DELETE_NAME)처럼 작동하지만, 전역 이름을 삭제합니다.

**LOAD_CONST(*consti*)**
  `co_consts[consti]`를 스택으로 푸시합니다.

**LOAD_SMALL_INT(*i*)**
  정수 `i`를 스택으로 푸시합니다. `i`는 `range(256)`에 있어야 합니다

  버전 3.14에 추가.

**LOAD_NAME(*namei*)**
  `co_names[namei]`와 연관된 값을 스택으로 푸시합니다. 이름은 지역, 전역, 내장 순으로 조회합니다.

**LOAD_LOCALS**
  지역 딕셔너리에 대한 참조를 스택으로 푸시합니다. 이것은 [`LOAD_FROM_DICT_OR_DEREF`](#opcode-LOAD_FROM_DICT_OR_DEREF)와 [`LOAD_FROM_DICT_OR_GLOBALS`](#opcode-LOAD_FROM_DICT_OR_GLOBALS)를 위한 이름 공간 딕셔너리를 준비하는 데 사용됩니다.

  버전 3.12에 추가.

**LOAD_FROM_DICT_OR_GLOBALS(*i*)**
  스택에서 매핑을 팝 하고 `co_names[namei]`의 값을 조회합니다. 거기에서 이름을 찾을 수 없으면, [`LOAD_GLOBAL`](#opcode-LOAD_GLOBAL)과 비슷하게 전역에서 조회한 다음 내장에서 조회합니다. 이것은 클래스 본문 내의 [어노테이션 스코프](../reference/executionmodel.md#annotation-scopes)에서 전역 변수를 로드하는 데 사용됩니다.

  버전 3.12에 추가.

**BUILD_TEMPLATE**
  문자열의 튜플과 보간의 튜플로 새 [`Template`](string.templatelib.md#string.templatelib.Template "string.templatelib.Template") 인스턴스를 생성하고 결과 객체를 스택으로 푸시합니다:

  ```python
  interpolations = STACK.pop()
  strings = STACK.pop()
  STACK.append(_build_template(strings, interpolations))
  ```

  버전 3.14에 추가.

**BUILD_INTERPOLATION(*format*)**
  값과 그 소스 표현식으로 새 [`Interpolation`](string.templatelib.md#string.templatelib.Interpolation "string.templatelib.Interpolation") 인스턴스를 생성하고 결과 객체를 스택으로 푸시합니다.

  변환이나 포맷 명세가 없으면, `format`은 `2`로 설정됩니다.

  `format`의 하위 비트가 설정되어 있으면, 보간에 포맷 명세가 포함되어 있음을 나타냅니다.

  `format >> 2`가 0이 아니면, 보간에 변환이 포함되어 있음을 나타냅니다. `format >> 2`의 값은 변환 유형입니다 (`0`은 변환 없음, `1`은 `!s`, `2`는 `!r`, `3`은 `!a`):

  ```python
  conversion = format >> 2
  if format & 1:
      format_spec = STACK.pop()
  else:
      format_spec = None
  expression = STACK.pop()
  value = STACK.pop()
  STACK.append(_build_interpolation(value, expression, conversion, format_spec))
  ```

  버전 3.14에 추가.

**BUILD_TUPLE(*count*)**
  스택에서 *count* 개의 항목을 소비하는 튜플을 만들고, 결과 튜플을 스택으로 푸시합니다:

  ```python
  if count == 0:
      value = ()
  else:
      value = tuple(STACK[-count:])
      STACK = STACK[:-count]

  STACK.append(value)
  ```

**BUILD_LIST(*count*)**
  [`BUILD_TUPLE`](#opcode-BUILD_TUPLE)처럼 작동하지만, 리스트를 만듭니다.

**BUILD_SET(*count*)**
  [`BUILD_TUPLE`](#opcode-BUILD_TUPLE)처럼 작동하지만, 집합을 만듭니다.

**BUILD_MAP(*count*)**
  새 딕셔너리 객체를 스택으로 푸시합니다. 딕셔너리가 *count* 개의 항목을 갖도록 `2 * count` 개의 항목을 팝 합니다: `{..., STACK[-4]: STACK[-3], STACK[-2]: STACK[-1]}`.

  버전 3.5에서 변경: 딕셔너리는 *count* 항목을 갖도록 미리 크기가 조정된 빈 딕셔너리를 만드는 대신 스택 항목에서 만들어집니다.

**BUILD_STRING(*count*)**
  스택에서 *count* 문자열을 이어붙이고 결과 문자열을 스택으로 푸시합니다.

  버전 3.6에 추가.

**LIST_EXTEND(*i*)**
  다음을 구현합니다:

  ```python
  seq = STACK.pop()
  list.extend(STACK[-i], seq)
  ```

  리스트를 만드는 데 사용됩니다.

  버전 3.9에 추가.

**SET_UPDATE(*i*)**
  다음을 구현합니다:

  ```python
  seq = STACK.pop()
  set.update(STACK[-i], seq)
  ```

  집합을 만드는 데 사용됩니다.

  버전 3.9에 추가.

**DICT_UPDATE(*i*)**
  다음을 구현합니다:

  ```python
  map = STACK.pop()
  dict.update(STACK[-i], map)
  ```

  딕셔너리를 만드는 데 사용됩니다.

  버전 3.9에 추가.

**DICT_MERGE(*i*)**
  [`DICT_UPDATE`](#opcode-DICT_UPDATE)와 유사하지만, 중복 키에 대해 예외를 발생시킵니다.

  버전 3.9에 추가.

**LOAD_ATTR(*namei*)**
  `namei`의 하위 비트가 설정되어 있지 않으면, `STACK[-1]`을 `getattr(STACK[-1], co_names[namei>>1])`로 바꿉니다.

  `namei`의 하위 비트가 설정되어 있으면, `STACK[-1]` 객체에서 `co_names[namei>>1]`이라는 이름의 메서드를 로드하려고 시도합니다. `STACK[-1]`이 팝 됩니다. 이 바이트 코드는 두 가지 경우를 구별합니다. `STACK[-1]`에 올바른 이름의 메서드가 있으면, 바이트 코드는 연결되지 않은 메서드와 `STACK[-1]`을 푸시합니다. `STACK[-1]`은 연결되지 않은 메서드를 호출할 때 [`CALL`](#opcode-CALL)이나 [`CALL_KW`](#opcode-CALL_KW)가 첫 번째 인자(`self`)로 사용합니다. 그렇지 않으면, `NULL`과 어트리뷰트 조회가 반환한 객체가 푸시됩니다.

  버전 3.12에서 변경: `namei`의 하위 비트가 설정되어 있으면, 어트리뷰트나 연결되지 않은 메서드 앞에 각각 `NULL`이나 `self`가 스택으로 푸시됩니다.

**LOAD_SUPER_ATTR(*namei*)**
  이 옵코드는 인자가 없는 형태와 인자가 두 개인 형태(예를 들어 `super().method()`, `super().attr` 및 `super(cls, self).method()`, `super(cls, self).attr`) 모두로 [`super()`](../builtins/functions.md#super "super")를 구현합니다.

  스택에서 세 개의 값을 팝 합니다 (스택의 최상단에서 아래로):

  - `self`: 현재 메서드의 첫 번째 인자
  - `cls`: 현재 메서드가 정의된 클래스
  - 전역 `super`

  인자와 관련해서는 [`LOAD_ATTR`](#opcode-LOAD_ATTR)과 비슷하게 작동하지만, `namei`가 1비트 대신 2비트만큼 오른쪽으로 시프트 됩니다.

  `namei`의 하위 비트는 [`LOAD_ATTR`](#opcode-LOAD_ATTR)과 마찬가지로 메서드 로드를 시도하라는 신호이며, 그 결과 `NULL`과 로드된 메서드가 푸시됩니다. 설정되어 있지 않으면 단일 값이 스택으로 푸시됩니다.

  `namei`의 두 번째 하위 비트가 설정되어 있으면, 인자가 두 개인 [`super()`](../builtins/functions.md#super "super") 호출이었음을 의미합니다 (설정되어 있지 않으면 인자가 없는 호출을 의미합니다).

  버전 3.12에 추가.

**COMPARE_OP(*opname*)**
  불리언 연산을 수행합니다. 연산 이름은 `cmp_op[opname >> 5]`에서 찾을 수 있습니다. `opname`의 다섯 번째 최하위 비트가 설정되어 있으면 (`opname & 16`), 결과를 `bool`로 강제 변환해야 합니다.

  버전 3.13에서 변경: 이제 oparg의 다섯 번째 최하위 비트가 [`bool`](../builtins/functions.md#bool "bool")로의 강제 변환을 나타냅니다.

**IS_OP(*invert*)**
  `is` 비교를 수행하거나, `invert`가 1이면 `is not`을 수행합니다.

  버전 3.9에 추가.

**CONTAINS_OP(*invert*)**
  `in` 비교를 수행하거나, `invert`가 1이면 `not in`을 수행합니다.

  버전 3.9에 추가.

**IMPORT_NAME(*namei*)**
  모듈 `co_names[namei >> 2]`를 임포트 합니다. `STACK[-1]`과 `STACK[-2]`는 임포트의 *fromlist*와 *level* 인자를 제공합니다. 이 명령어는 두 값을 모두 스택에서 제거합니다. 결과는 모듈 객체이거나 [`지연 임포트 프락시`](types.md#types.LazyImportType "types.LazyImportType")입니다. 이 명령어는 결과를 스택으로 푸시합니다.

  이 명령어는 현재 이름 공간을 변경하지 않습니다. `import spam`의 경우, 뒤따르는 저장 명령어가 결과를 연결합니다.

  *namei*의 최하위 두 비트는 [지연 임포트](../reference/simple_stmts.md#lazy-imports)를 제어합니다. 비트 `0`은 명시적인 지연 임포트를 표시합니다. 비트 `1`은 즉시 임포트를 강제합니다. 두 비트가 모두 0이면, 실행 시간 지연 임포트 제어가 적용됩니다.

  버전 3.15에서 변경: 최하위 두 비트는 지연 임포트 플래그를 인코딩합니다.

**IMPORT_FROM(*namei*)**
  `STACK[-1]`에 있는 모듈에서 어트리뷰트 `co_names[namei]`를 로드합니다. 결과 객체는 스택으로 푸시되어, 뒤따르는 [`STORE_FAST`](#opcode-STORE_FAST) 명령어로 저장됩니다.

  [`지연 임포트 프락시`](types.md#types.LazyImportType "types.LazyImportType")의 경우, 결과는 요청된 어트리뷰트를 나타내는 또 다른 프락시일 수 있습니다.

  버전 3.15에서 변경: 지연 임포트 프락시에 대한 지원이 추가되었습니다.

**JUMP_FORWARD(*delta*)**
  바이트 코드 카운터를 *delta*만큼 증가시킵니다.

**JUMP_BACKWARD(*delta*)**
  바이트 코드 카운터를 *delta*만큼 감소시킵니다. 인터럽트를 확인합니다.

  버전 3.11에 추가.

**JUMP_BACKWARD_NO_INTERRUPT(*delta*)**
  바이트 코드 카운터를 *delta*만큼 감소시킵니다. 인터럽트를 확인하지 않습니다.

  버전 3.11에 추가.

**POP_JUMP_IF_TRUE(*delta*)**
  `STACK[-1]`이 참이면, 바이트 코드 카운터를 *delta*만큼 증가시킵니다. `STACK[-1]`이 팝 됩니다.

  버전 3.11에서 변경: oparg는 이제 절대적인 대상이 아니라 상대적인 델타입니다. 이 옵코드는 의사 명령어이며, 최종 바이트 코드에서는 방향이 지정된 버전(정방향/역방향)으로 대체됩니다.

  버전 3.12에서 변경: 이것은 더는 의사 명령어가 아닙니다.

  버전 3.13에서 변경: 이제 이 명령어는 정확히 [`bool`](../builtins/functions.md#bool "bool")인 피연산자를 요구합니다.

**POP_JUMP_IF_FALSE(*delta*)**
  `STACK[-1]`이 거짓이면, 바이트 코드 카운터를 *delta*만큼 증가시킵니다. `STACK[-1]`이 팝 됩니다.

  버전 3.11에서 변경: oparg는 이제 절대적인 대상이 아니라 상대적인 델타입니다. 이 옵코드는 의사 명령어이며, 최종 바이트 코드에서는 방향이 지정된 버전(정방향/역방향)으로 대체됩니다.

  버전 3.12에서 변경: 이것은 더는 의사 명령어가 아닙니다.

  버전 3.13에서 변경: 이제 이 명령어는 정확히 [`bool`](../builtins/functions.md#bool "bool")인 피연산자를 요구합니다.

**POP_JUMP_IF_NOT_NONE(*delta*)**
  `STACK[-1]`이 `None`이 아니면, 바이트 코드 카운터를 *delta*만큼 증가시킵니다. `STACK[-1]`이 팝 됩니다.

  버전 3.11에 추가.

  버전 3.12에서 변경: 이것은 더는 의사 명령어가 아닙니다.

**POP_JUMP_IF_NONE(*delta*)**
  `STACK[-1]`이 `None`이면, 바이트 코드 카운터를 *delta*만큼 증가시킵니다. `STACK[-1]`이 팝 됩니다.

  버전 3.11에 추가.

  버전 3.12에서 변경: 이것은 더는 의사 명령어가 아닙니다.

**FOR_ITER(*delta*)**
  `STACK[-2]`는 [이터레이터](../glossary.md#term-iterator)(또는 가상 이터레이터, [`GET_ITER`](#opcode-GET_ITER)를 참조하세요)이고 `STACK[-1]`은 `GET_ITER`가 이와 함께 푸시한 값입니다. 필요하면 이터레이터의 [`__next__()`](../builtins/stdtypes.md#iterator.__next__ "iterator.__next__") 메서드를 호출하여 다음 항목을 얻습니다. 새 값을 산출하면, 그것을 스택으로 푸시합니다 (이터레이터는 그 아래에 남겨둡니다). 이터레이터가 [소진되었음](../glossary.md#term-exhausted)을 나타내면 바이트 코드 카운터가 *delta*만큼 증가합니다.

  버전 3.12에서 변경: 3.11까지는 이터레이터가 소진되면 팝 되었습니다.

  버전 3.15에서 변경: 이제 스택에서 이터레이터 다음에 [`GET_ITER`](#opcode-GET_ITER)가 이와 함께 푸시한 값이 옵니다.

**LOAD_GLOBAL(*namei*)**
  `co_names[namei>>1]`이라는 이름의 전역을 스택에 로드합니다. `namei`의 하위 비트가 설정되어 있으면, 전역 변수 다음에 `NULL`이 스택으로 푸시됩니다.

  버전 3.11에서 변경: `namei`의 하위 비트는 `NULL`이 푸시되는지를 나타냅니다.

  버전 3.13에서 변경: `NULL`이 전역 변수 앞이 아니라 뒤에 푸시됩니다.

**LOAD_FAST(*var_num*)**
  지역 `co_varnames[var_num]`에 대한 참조를 스택으로 푸시합니다.

  버전 3.12에서 변경: 이 옵코드는 이제 지역 변수가 초기화되었음이 보장되는 상황에서만 사용됩니다. [`UnboundLocalError`](../builtins/exceptions.md#UnboundLocalError "UnboundLocalError")를 발생시킬 수 없습니다.

**LOAD_FAST_BORROW(*var_num*)**
  지역 `co_varnames[var_num]`에 대한 빌린 참조를 스택으로 푸시합니다.

  버전 3.14에 추가.

**LOAD_FAST_LOAD_FAST(*var_nums*)**
  `co_varnames[var_nums >> 4]`와 `co_varnames[var_nums & 15]`에 대한 참조를 스택으로 푸시합니다.

  버전 3.13에 추가.

**LOAD_FAST_BORROW_LOAD_FAST_BORROW(*var_nums*)**
  `co_varnames[var_nums >> 4]`와 `co_varnames[var_nums & 15]`에 대한 빌린 참조를 스택으로 푸시합니다.

  버전 3.14에 추가.

**LOAD_FAST_CHECK(*var_num*)**
  지역 `co_varnames[var_num]`에 대한 참조를 스택으로 푸시하고, 지역 변수가 초기화되지 않았으면 [`UnboundLocalError`](../builtins/exceptions.md#UnboundLocalError "UnboundLocalError")를 발생시킵니다.

  버전 3.12에 추가.

**LOAD_FAST_AND_CLEAR(*var_num*)**
  지역 `co_varnames[var_num]`에 대한 참조를 스택으로 푸시하고 (또는 지역 변수가 초기화되지 않았으면 `NULL`을 스택으로 푸시하고) `co_varnames[var_num]`을 `NULL`로 설정합니다.

  버전 3.12에 추가.

**STORE_FAST(*var_num*)**
  `STACK.pop()`을 지역 `co_varnames[var_num]`에 저장합니다.

**STORE_FAST_STORE_FAST(*var_nums*)**
  `STACK[-1]`을 `co_varnames[var_nums >> 4]`에 저장하고 `STACK[-2]`를 `co_varnames[var_nums & 15]`에 저장합니다.

  버전 3.13에 추가.

**STORE_FAST_LOAD_FAST(*var_nums*)**
  `STACK.pop()`을 지역 `co_varnames[var_nums >> 4]`에 저장하고 지역 `co_varnames[var_nums & 15]`에 대한 참조를 스택으로 푸시합니다.

  버전 3.13에 추가.

**DELETE_FAST(*var_num*)**
  지역 `co_varnames[var_num]`을 삭제합니다.

**MAKE_CELL(*i*)**
  슬롯 `i`에 새 셀을 만듭니다. 그 슬롯이 비어 있지 않으면 그 값이 새 셀에 저장됩니다.

  버전 3.11에 추가.

**LOAD_DEREF(*i*)**
  “빠른 지역(fast locals)” 스토리지의 슬롯 `i`에 포함된 셀을 로드합니다. 셀이 포함하는 객체에 대한 참조를 스택으로 푸시합니다.

  버전 3.11에서 변경: `i`는 더는 [`co_varnames`](../reference/datamodel.md#codeobject.co_varnames "codeobject.co_varnames")의 길이만큼 오프셋 되지 않습니다.

**LOAD_FROM_DICT_OR_DEREF(*i*)**
  스택에서 매핑을 팝 하고 “빠른 지역(fast locals)” 스토리지의 슬롯 `i`와 연관된 이름을 이 매핑에서 조회합니다. 거기에서 이름을 찾을 수 없으면, [`LOAD_DEREF`](#opcode-LOAD_DEREF)와 비슷하게 슬롯 `i`에 포함된 셀에서 로드합니다. 이것은 클래스 본문(이전에는 `LOAD_CLASSDEREF`를 사용했습니다)과 클래스 본문 내의 [어노테이션 스코프](../reference/executionmodel.md#annotation-scopes)에서 [클로저 변수](../glossary.md#term-closure-variable)를 로드하는 데 사용됩니다.

  버전 3.12에 추가.

**STORE_DEREF(*i*)**
  `STACK.pop()`을 “빠른 지역(fast locals)” 스토리지의 슬롯 `i`에 포함된 셀에 저장합니다.

  버전 3.11에서 변경: `i`는 더는 [`co_varnames`](../reference/datamodel.md#codeobject.co_varnames "codeobject.co_varnames")의 길이만큼 오프셋 되지 않습니다.

**DELETE_DEREF(*i*)**
  “빠른 지역(fast locals)” 스토리지의 슬롯 `i`에 포함된 셀을 비웁니다. [`del`](../reference/simple_stmts.md#del) 문에서 사용됩니다.

  버전 3.2에 추가.

  버전 3.11에서 변경: `i`는 더는 [`co_varnames`](../reference/datamodel.md#codeobject.co_varnames "codeobject.co_varnames")의 길이만큼 오프셋 되지 않습니다.

**COPY_FREE_VARS(*n*)**
  클로저에서 프레임으로 `n` 개의 [자유 (클로저) 변수](../glossary.md#term-closure-variable)를 복사합니다. 클로저를 호출할 때 호출자 쪽에서 특별한 코드가 필요하지 않게 합니다.

  버전 3.11에 추가.

**RAISE_VARARGS(*argc*)**
  *argc*의 값에 따라, `raise` 문의 3가지 형식 중 하나를 사용하여 예외를 발생시킵니다:

  - 0: `raise` (이전 예외를 다시 발생시킵니다)
  - 1: `raise STACK[-1]` (`STACK[-1]`에 있는 예외 인스턴스나 형을 발생시킵니다)
  - 2: `raise STACK[-2] from STACK[-1]` (`__cause__`를 `STACK[-1]`로 설정하여 `STACK[-2]`에 있는 예외 인스턴스나 형을 발생시킵니다)

**CALL(*argc*)**
  `argc`로 지정된 수의 인자로 콜러블 객체를 호출합니다. 스택에는 다음이 있습니다 (오름차순):

  - 콜러블
  - `self` 또는 `NULL`
  - 나머지 위치 인자

  `argc`는 `self`를 제외한 위치 인자의 총수입니다.

  `CALL`은 모든 인자와 콜러블 객체를 스택에서 팝 하고, 그 인자로 콜러블 객체를 호출하고, 콜러블 객체가 반환한 반환 값을 푸시합니다.

  버전 3.11에 추가.

  버전 3.13에서 변경: 이제 콜러블은 항상 스택의 같은 위치에 나타납니다.

  버전 3.13에서 변경: 키워드 인자가 있는 호출은 이제 [`CALL_KW`](#opcode-CALL_KW)가 처리합니다.

**CALL_KW(*argc*)**
  하나 이상의 이름 있는 인자를 포함하여, `argc`로 지정된 수의 인자로 콜러블 객체를 호출합니다. 스택에는 다음이 있습니다 (오름차순):

  - 콜러블
  - `self` 또는 `NULL`
  - 나머지 위치 인자
  - 이름 있는 인자
  - 키워드 인자 이름의 [`tuple`](../builtins/stdtypes.md#tuple "tuple")

  `argc`는 `self`를 제외한 위치 인자와 이름 있는 인자의 총수입니다. 키워드 인자 이름 튜플의 길이는 이름 있는 인자의 수입니다.

  `CALL_KW`는 모든 인자, 키워드 이름 및 콜러블 객체를 스택에서 팝 하고, 그 인자로 콜러블 객체를 호출하고, 콜러블 객체가 반환한 반환 값을 푸시합니다.

  버전 3.13에 추가.

**CALL_FUNCTION_EX(*flags*)**
  위치와 키워드 인자의 변수 집합으로 콜러블 객체를 호출합니다. *flags*의 최하위 비트가 설정되면, 스택의 맨 위에 추가 키워드 인자가 포함된 매핑 객체가 포함됩니다. 콜러블이 호출되기 전에, 매핑 객체와 이터러블 객체는 각각 “언팩” 되고 그 내용이 각각 키워드와 위치 인자로 전달됩니다. `CALL_FUNCTION_EX`는 모든 인자와 콜러블 객체를 스택에서 팝하고, 해당 인자로 콜러블 객체를 호출한 다음, 콜러블 객체가 반환한 반환 값을 푸시합니다.

  버전 3.6에 추가.

**PUSH_NULL**
  `NULL`을 스택으로 푸시합니다. 메서드가 아닌 호출에서 [`LOAD_ATTR`](#opcode-LOAD_ATTR)이 푸시하는 `NULL`과 일치시키기 위해 호출 시퀀스에서 사용됩니다.

  버전 3.11에 추가.

**MAKE_FUNCTION**
  `STACK[-1]`에 있는 코드 객체로 만든 새 함수 객체를 스택으로 푸시합니다.

  버전 3.10에서 변경: 플래그 값 `0x04`는 딕셔너리 대신 문자열의 튜플입니다

  버전 3.11에서 변경: `STACK[-1]`에 있던 정규화된 이름이 제거되었습니다.

  버전 3.13에서 변경: oparg 플래그로 표시되던 스택의 추가 함수 어트리뷰트가 제거되었습니다. 이제 [`SET_FUNCTION_ATTRIBUTE`](#opcode-SET_FUNCTION_ATTRIBUTE)를 사용합니다.

**SET_FUNCTION_ATTRIBUTE(*flag*)**
  함수 객체에 어트리뷰트를 설정합니다. `STACK[-1]`에 함수가, `STACK[-2]`에 설정할 어트리뷰트 값이 있을 것으로 기대합니다. 둘 다 소비하고 `STACK[-1]`에 함수를 남겨둡니다. 플래그는 설정할 어트리뷰트를 결정합니다:

  - `0x01` 위치 전용과 위치-키워드 매개 변수를 위한 기본값의 위치 순서 튜플
  - `0x02` 키워드 전용 매개 변수의 기본값 딕셔너리
  - `0x04` 매개변수의 어노테이션을 담은 문자열의 튜플
  - `0x08` 자유 변수를 위한 셀을 포함하는 튜플, 클로저를 만듭니다
  - `0x10` 함수 객체의 [어노테이트 함수](../glossary.md#term-annotate-function)

  버전 3.13에 추가.

  버전 3.14에서 변경: 함수 객체의 어노테이트 함수를 나타내는 `0x10`이 추가되었습니다.

**BUILD_SLICE(*argc*)**
  스택에 슬라이스 객체를 푸시합니다. *argc*는 2나 3이어야 합니다. 2이면 다음을 구현합니다:

  ```python
  end = STACK.pop()
  start = STACK.pop()
  STACK.append(slice(start, end))
  ```

  3이면 다음을 구현합니다:

  ```python
  step = STACK.pop()
  end = STACK.pop()
  start = STACK.pop()
  STACK.append(slice(start, end, step))
  ```

  자세한 정보는 [`slice()`](../builtins/functions.md#slice "slice") 내장 함수를 참조하세요.

**EXTENDED_ARG(*ext*)**
  너무 커서 기본 1바이트에 맞지 않는 인자를 가진 옵코드에 접두어로 붙입니다. *ext*는 인자에서 더 높은 비트로 작동하는 추가 바이트를 보유합니다. 각 옵코드마다, 최대 3개의 접두사 `EXTENDED_ARG`가 허용되며, 2바이트에서 4바이트 사이의 인자를 형성합니다.

**CONVERT_VALUE(*oparg*)**
  `oparg`에 따라 value를 문자열로 변환합니다:

  ```python
  value = STACK.pop()
  result = func(value)
  STACK.append(result)
  ```

  - `oparg == 1`: *value*에 대해 [`str()`](../builtins/stdtypes.md#str "str")을 호출합니다
  - `oparg == 2`: *value*에 대해 [`repr()`](../builtins/functions.md#repr "repr")을 호출합니다
  - `oparg == 3`: *value*에 대해 [`ascii()`](../builtins/functions.md#ascii "ascii")를 호출합니다

  포맷 문자열 리터럴(f-문자열)을 구현하는 데 사용됩니다.

  버전 3.13에 추가.

**FORMAT_SIMPLE**
  스택 최상단의 값을 포맷합니다:

  ```python
  value = STACK.pop()
  result = value.__format__("")
  STACK.append(result)
  ```

  포맷 문자열 리터럴(f-문자열)을 구현하는 데 사용됩니다.

  버전 3.13에 추가.

**FORMAT_WITH_SPEC**
  주어진 포맷 명세로 주어진 값을 포맷합니다:

  ```python
  spec = STACK.pop()
  value = STACK.pop()
  result = value.__format__(spec)
  STACK.append(result)
  ```

  포맷 문자열 리터럴(f-문자열)을 구현하는 데 사용됩니다.

  버전 3.13에 추가.

**MATCH_CLASS(*count*)**
  `STACK[-1]`은 키워드 어트리뷰트 이름의 튜플이고, `STACK[-2]`는 일치 여부를 검사할 클래스이며, `STACK[-3]`은 매치 대상입니다. *count*는 위치 하위 패턴의 수입니다.

  `STACK[-1]`, `STACK[-2]` 및 `STACK[-3]`을 팝 합니다. `STACK[-3]`이 `STACK[-2]`의 인스턴스이고 *count*와 `STACK[-1]`이 요구하는 위치 및 키워드 어트리뷰트를 가지면, 추출된 어트리뷰트의 튜플을 푸시합니다. 그렇지 않으면 `None`을 푸시합니다.

  버전 3.10에 추가.

  버전 3.11에서 변경: 이전에는, 이 명령어가 성공(`True`)이나 실패(`False`)를 나타내는 불리언 값도 푸시했습니다.

**RESUME(*context*)**
  아무 작업도 하지 않습니다. 내부 추적, 디버깅 및 최적화 검사를 수행합니다.

  `context` 피연산자는 두 부분으로 구성됩니다. 최하위 두 비트는 `RESUME`이 나타나는 위치를 나타냅니다:

  - `0` 함수의 시작. 이 함수는 제너레이터도, 코루틴도, 비동기 제너레이터도 아닙니다
  - `1` `yield` 표현식 뒤
  - `2` `yield from` 표현식 뒤
  - `3` `await` 표현식 뒤

  다음 비트는 RESUME이 except 깊이 `1`에 있으면 `1`이고, 그렇지 않으면 `0`입니다.

  버전 3.11에 추가.

  버전 3.13에서 변경: except 깊이에 대한 정보를 포함하도록 oparg 값이 변경되었습니다

**RETURN_GENERATOR**
  현재 프레임으로 제너레이터, 코루틴 또는 비동기 제너레이터를 만듭니다. 위에서 언급한 콜러블의 코드 객체에서 첫 번째 옵코드로 사용됩니다. 현재 프레임을 지우고 새로 만들어진 제너레이터를 반환합니다.

  버전 3.11에 추가.

**SEND(*delta*)**
  `STACK[-1] = STACK[-3].send(STACK[-1])`과 동등합니다. `yield from`과 `await` 문에서 사용됩니다. `STACK[-2]`는 [`GET_ITER`](#opcode-GET_ITER)가 수신자와 함께 푸시한 값입니다. 수신자가 가상 이터레이터이면, [`FOR_ITER`](#opcode-FOR_ITER)와 같은 방식으로 진행됩니다.

  호출이 [`StopIteration`](../builtins/exceptions.md#StopIteration "StopIteration")을 발생시키면, 스택에서 최상단 값을 팝 하고, 예외의 `value` 어트리뷰트를 푸시하고, 바이트 코드 카운터를 *delta*만큼 증가시킵니다.

  버전 3.11에 추가.

  버전 3.15에서 변경: 수신자는 이제 `STACK[-3]`에 있고, 그다음에 [`GET_ITER`](#opcode-GET_ITER)가 이와 함께 푸시한 값이 옵니다.

**HAVE_ARGUMENT**
  이것은 진짜 옵코드가 아닙니다. [0,255] 범위에서 인자를 사용하지 않는 옵코드와 사용하는 옵코드 사이의 구분 선을 식별합니다 (각각 `< HAVE_ARGUMENT`와 `>= HAVE_ARGUMENT`).

  응용 프로그램이 의사 명령어나 특수화된 명령어를 사용한다면, 대신 [`hasarg`](#dis.hasarg "dis.hasarg") 모음을 사용하세요.

  버전 3.6에서 변경: 이제 모든 명령어에는 인자가 있지만, `< HAVE_ARGUMENT`인 옵코드는 이를 무시합니다. 이전에는, `>= HAVE_ARGUMENT`인 옵코드에만 인자가 있었습니다.

  버전 3.12에서 변경: 의사 명령어가 `dis` 모듈에 추가되었으며, 의사 명령어의 경우 `HAVE_ARGUMENT`와의 비교가 인자를 사용하는지를 나타낸다는 것은 참이 아닙니다.

  버전 3.13부터 폐지됨: 대신 [`hasarg`](#dis.hasarg "dis.hasarg")를 사용하세요.

**CALL_INTRINSIC_1**
  하나의 인자로 내재(intrinsic) 함수를 호출합니다. `STACK[-1]`을 인자로 전달하고 `STACK[-1]`을 결과로 설정합니다. 성능이 중요하지 않은 기능을 구현하는 데 사용됩니다.

  피연산자는 호출할 내재 함수를 결정합니다:

  | 피연산자 | 설명 |
  | --- | --- |
  | `INTRINSIC_1_INVALID` | 유효하지 않음 |
  | `INTRINSIC_PRINT` | 인자를 표준 출력으로 인쇄합니다. REPL에서 사용됩니다. |
  | `INTRINSIC_IMPORT_STAR` | 이름이 지정된 모듈에 대해 `import *`를 수행합니다. |
  | `INTRINSIC_STOPITERATION_ERROR` | `StopIteration` 예외에서 반환 값을 추출합니다. |
  | `INTRINSIC_ASYNC_GEN_WRAP` | 비동기 제너레이터 값을 래핑합니다 |
  | `INTRINSIC_UNARY_POSITIVE` | 단항 `+` 연산을 수행합니다 |
  | `INTRINSIC_LIST_TO_TUPLE` | 리스트를 튜플로 변환합니다 |
  | `INTRINSIC_TYPEVAR` | [`typing.TypeVar`](typing.md#typing.TypeVar "typing.TypeVar")를 만듭니다 |
  | `INTRINSIC_PARAMSPEC` | [`typing.ParamSpec`](typing.md#typing.ParamSpec "typing.ParamSpec")을 만듭니다 |
  | `INTRINSIC_TYPEVARTUPLE` | [`typing.TypeVarTuple`](typing.md#typing.TypeVarTuple "typing.TypeVarTuple")을 만듭니다 |
  | `INTRINSIC_SUBSCRIPT_GENERIC` | 인자로 서브 스크립트 된 [`typing.Generic`](typing.md#typing.Generic "typing.Generic")을 반환합니다 |
  | `INTRINSIC_TYPEALIAS` | [`typing.TypeAliasType`](typing.md#typing.TypeAliasType "typing.TypeAliasType")을 만듭니다. [`type`](../reference/simple_stmts.md#type) 문에서 사용됩니다. 인자는 형 별칭의 이름, 형 매개변수 및 값의 튜플입니다. |

  버전 3.12에 추가.

**CALL_INTRINSIC_2**
  두 개의 인자로 내재(intrinsic) 함수를 호출합니다. 성능이 중요하지 않은 기능을 구현하는 데 사용됩니다:

  ```python
  arg2 = STACK.pop()
  arg1 = STACK.pop()
  result = intrinsic2(arg1, arg2)
  STACK.append(result)
  ```

  피연산자는 호출할 내재 함수를 결정합니다:

  | 피연산자 | 설명 |
  | --- | --- |
  | `INTRINSIC_2_INVALID` | 유효하지 않음 |
  | `INTRINSIC_PREP_RERAISE_STAR` | `try-except*`에서 발생시킬 [`ExceptionGroup`](../builtins/exceptions.md#ExceptionGroup "ExceptionGroup")을 계산합니다. |
  | `INTRINSIC_TYPEVAR_WITH_BOUND` | 경계가 있는 [`typing.TypeVar`](typing.md#typing.TypeVar "typing.TypeVar")를 만듭니다. |
  | `INTRINSIC_TYPEVAR_WITH_CONSTRAINTS` | 제약 조건이 있는 [`typing.TypeVar`](typing.md#typing.TypeVar "typing.TypeVar")를 만듭니다. |
  | `INTRINSIC_SET_FUNCTION_TYPE_PARAMS` | 함수의 `__type_params__` 어트리뷰트를 설정합니다. |

  버전 3.12에 추가.

**LOAD_SPECIAL**
  `STACK[-1]`에 대해 특수 메서드 조회를 수행합니다. `type(STACK[-1]).__xxx__`가 메서드이면, 스택에 `type(STACK[-1]).__xxx__; STACK[-1]`을 남겨둡니다. `type(STACK[-1]).__xxx__`가 메서드가 아니면, 스택에 `STACK[-1].__xxx__; NULL`을 남겨둡니다.

  버전 3.14에 추가.

**Pseudo-instructions**

이 옵코드들은 파이썬 바이트 코드에 나타나지 않습니다. 컴파일러가 사용하지만, 바이트 코드가 생성되기 전에 실제 옵코드로 대체되거나 제거됩니다.

**SETUP_FINALLY(*target*)**
  뒤따르는 코드 블록에 대한 예외 처리기를 설정합니다. 예외가 발생하면, 값 스택 수준이 현재 상태로 복원되고 제어가 `target`에 있는 예외 처리기로 넘어갑니다.

**SETUP_CLEANUP(*target*)**
  `SETUP_FINALLY`와 비슷하지만, 예외가 발생하면 `RERAISE`가 복원할 수 있도록 마지막 명령어(`lasti`)도 스택으로 푸시합니다. 예외가 발생하면, 값 스택 수준과 프레임의 마지막 명령어가 현재 상태로 복원되고, 제어가 `target`에 있는 예외 처리기로 넘어갑니다.

**SETUP_WITH(*target*)**
  `SETUP_CLEANUP`과 비슷하지만, 예외가 발생하면 제어가 `target`에 있는 예외 처리기로 넘어가기 전에 스택에서 항목이 하나 더 팝 됩니다.

  이 변형은 컨텍스트 관리자의 [`__enter__()`](../reference/datamodel.md#object.__enter__ "object.__enter__")나 [`__aenter__()`](../reference/datamodel.md#object.__aenter__ "object.__aenter__")의 반환 값을 스택으로 푸시하는 [`with`](../reference/compound_stmts.md#with)와 [`async with`](../reference/compound_stmts.md#async-with) 구문에서 사용됩니다.

**POP_BLOCK**
  마지막 `SETUP_FINALLY`, `SETUP_CLEANUP` 또는 `SETUP_WITH`와 연관된 코드 블록의 끝을 표시합니다.

**JUMP**

**JUMP_NO_INTERRUPT**
  방향이 지정되지 않은 상대 점프 명령어로, 어셈블러가 방향이 지정된 (정방향/역방향) 대응 명령어로 대체합니다.

**JUMP_IF_TRUE**

**JUMP_IF_FALSE**
  스택에 영향을 주지 않는 조건부 점프. `COPY 1`, `TO_BOOL`, `POP_JUMP_IF_TRUE/FALSE` 시퀀스로 대체됩니다.

**LOAD_CLOSURE(*i*)**
  “빠른 지역(fast locals)” 스토리지의 슬롯 `i`에 포함된 셀에 대한 참조를 푸시합니다.

  `LOAD_CLOSURE`는 어셈블러에서 `LOAD_FAST`로 대체됨에 유의하세요.

  버전 3.13에서 변경: 이 옵코드는 이제 의사 명령어입니다.

## 옵코드 모음

이 모음은 바이트 코드 명령어의 자동 검사를 위해 제공됩니다:

버전 3.12에서 변경: 이제 이 모음들은 의사 명령어와 계측된 명령어도 포함합니다. 이들은 값이 `>= MIN_PSEUDO_OPCODE`와 `>= MIN_INSTRUMENTED_OPCODE`인 옵코드입니다.

**dis.opname**
  연산 이름의 시퀀스, 바이트 코드를 사용하여 인덱싱할 수 있습니다.

**dis.opmap**
  연산 이름을 바이트 코드로 매핑하는 딕셔너리.

**dis.cmp_op**
  모든 비교 연산 이름의 시퀀스.

**dis.hasarg**
  인자를 사용하는 바이트 코드의 시퀀스.

  버전 3.12에 추가.

**dis.hasconst**
  상수에 액세스하는 바이트 코드의 시퀀스.

**dis.hasfree**
  [자유 (클로저) 변수](../glossary.md#term-closure-variable)에 액세스하는 바이트 코드의 시퀀스. 이 문맥에서 ‘자유’는 내부 스코프에서 참조되는 현재 스코프의 이름이나 이 스코프에서 참조되는 외부 스코프의 이름을 나타냅니다. 전역이나 내장 스코프에 대한 참조는 포함하지 *않습니다*.

**dis.hasname**
  어트리뷰트를 이름으로 액세스하는 바이트 코드의 시퀀스.

**dis.hasjump**
  점프 대상이 있는 바이트 코드의 시퀀스. 모든 점프는 상대적입니다.

  버전 3.13에 추가.

**dis.haslocal**
  지역 변수에 액세스하는 바이트 코드의 시퀀스.

**dis.hascompare**
  불리언 연산의 바이트 코드의 시퀀스.

**dis.hasexc**
  예외 처리기를 설정하는 바이트 코드의 시퀀스.

  버전 3.12에 추가.

**dis.hasjrel**
  상대 점프 대상이 있는 바이트 코드의 시퀀스.

  버전 3.13부터 폐지됨: 이제 모든 점프는 상대적입니다. [`hasjump`](#dis.hasjump "dis.hasjump")를 사용하세요.

**dis.hasjabs**
  절대 점프 대상이 있는 바이트 코드의 시퀀스.

  버전 3.13부터 폐지됨: 이제 모든 점프는 상대적입니다. 이 리스트는 비어 있습니다.
