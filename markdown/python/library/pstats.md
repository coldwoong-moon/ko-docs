<!-- 원문: https://docs.python.org/3.15/library/pstats.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `pstats` — 프로파일러를 위한 통계

**소스 코드:** [Lib/pstats.py](https://github.com/python/cpython/tree/3.15/Lib/pstats.py)

---

`pstats` 모듈은 파이썬의 프로파일러가 생성한 프로파일링 통계를 읽고, 조작하고, 표시하기 위한 도구를 제공합니다. [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.") (결정론적 프로파일러)과 [`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.") (통계적 프로파일러)의 출력을 모두 읽습니다.

## 프로파일 데이터 읽고 표시하기

[`Stats`](#pstats.Stats "pstats.Stats") 클래스는 프로파일 데이터로 작업하기 위한 주 인터페이스입니다. 파일에서 또는 [`Profile`](profiling.tracing.md#profiling.tracing.Profile "profiling.tracing.Profile") 객체에서 직접 통계를 읽을 수 있습니다.

파일에서 통계를 로드하고 기본 보고서를 인쇄합니다:

```python
import pstats

p = pstats.Stats('profile_output.prof')
p.print_stats()
```

[`Stats`](#pstats.Stats "pstats.Stats") 객체는 인쇄하기 전에 데이터를 정렬하고 필터링하는 메서드를 제공합니다. 예를 들어, 누적 시간이 가장 높은 열 개의 함수를 보려면:

```python
from pstats import SortKey

p = pstats.Stats('profile_output.prof')
p.sort_stats(SortKey.CUMULATIVE).print_stats(10)
```

### 통계로 작업하기

[`Stats`](#pstats.Stats "pstats.Stats") 클래스는 메서드 연쇄(chaining)를 지원하여 여러 연산을 편리하게 수행할 수 있게 합니다:

```python
p = pstats.Stats('restats')
p.strip_dirs().sort_stats(-1).print_stats()
```

[`strip_dirs()`](#pstats.Stats.strip_dirs "pstats.Stats.strip_dirs") 메서드는 파일 이름에서 디렉터리 경로를 제거하여 출력을 더 간결하게 만듭니다. [`sort_stats()`](#pstats.Stats.sort_stats "pstats.Stats.sort_stats") 메서드는 정렬 순서를 제어하는 다양한 키를 받아들입니다.

정렬 키마다 성능의 서로 다른 측면을 강조합니다:

```python
from pstats import SortKey

# Functions that consume the most cumulative time
p.sort_stats(SortKey.CUMULATIVE).print_stats(10)

# Functions that consume the most time in their own code
p.sort_stats(SortKey.TIME).print_stats(10)

# Functions sorted by name
p.sort_stats(SortKey.NAME).print_stats()
```

### 출력 필터링하기

[`print_stats()`](#pstats.Stats.print_stats "pstats.Stats.print_stats") 메서드는 어떤 함수를 표시할지 필터링하는 제한을 받아들입니다. 제한은 정수(개수 제한), 0과 1 사이의 실수(비율 선택) 또는 문자열(정규식으로 함수 이름 일치)일 수 있습니다.

상위 10%만 인쇄합니다:

```python
p.print_stats(.1)
```

이름에 “init”가 포함된 함수만 인쇄합니다:

```python
p.print_stats('init')
```

제한을 결합합니다 (순차적으로 적용됩니다):

```python
# Top 10%, then only those containing "init"
p.print_stats(.1, 'init')

# Functions in files matching "foo:", limited to top 50%
p.sort_stats(SortKey.FILENAME).print_stats('foo:', .5)
```

### 호출 관계 분석하기

[`print_callers()`](#pstats.Stats.print_callers "pstats.Stats.print_callers") 메서드는 표시된 각 함수를 어떤 함수가 호출했는지 보여줍니다:

```python
p.print_callers()
```

[`print_callees()`](#pstats.Stats.print_callees "pstats.Stats.print_callees") 메서드는 반대 관계를 보여주며, 표시된 각 함수가 어떤 함수를 호출했는지 나열합니다:

```python
p.print_callees()
```

두 메서드 모두 [`print_stats()`](#pstats.Stats.print_stats "pstats.Stats.print_stats")와 같은 제한 인자를 받아들입니다.

### 여러 프로파일 결합하기

여러 프로파일링 실행의 통계를 단일 [`Stats`](#pstats.Stats "pstats.Stats") 객체로 결합할 수 있습니다:

```python
# Load multiple files at once
p = pstats.Stats('run1.prof', 'run2.prof', 'run3.prof')

# Or add files incrementally
p = pstats.Stats('run1.prof')
p.add('run2.prof')
p.add('run3.prof')
```

파일이 결합될 때, 동일한 함수(같은 파일, 줄 및 이름)에 대한 통계가 누적되어, 모든 프로파일링 실행에 걸친 집계된 뷰를 제공합니다.

## `Stats` 클래스

**class pstats.Stats(filenames_or_profile*, *stream=sys.stdout*)**
  프로파일 데이터에서 통계 객체를 만듭니다.

  인자는 파일 이름(문자열이나 경로류 객체)이나 [`Profile`](profiling.tracing.md#profiling.tracing.Profile "profiling.tracing.Profile") 객체일 수 있습니다. 여러 소스가 제공되면, 그 통계가 결합됩니다.

  *stream* 인자는 [`print_stats()`](#pstats.Stats.print_stats "pstats.Stats.print_stats")와 관련 메서드의 출력이 기록되는 위치를 지정합니다. 기본값은 [`sys.stdout`](sys.md#sys.stdout "sys.stdout")입니다.

  프로파일 데이터 형식은 그것을 만든 파이썬 버전에 특정합니다. 파이썬 버전 간이나 서로 다른 프로파일러 간의 호환성은 보장되지 않습니다.

  **strip_dirs()**
    모든 파일 이름에서 선행 경로 정보를 제거합니다.

    이 메서드는 객체를 제자리에서 수정하고 메서드 연쇄를 위해 그 객체를 반환합니다. 제거한 후, 통계는 무작위 순서로 되어 있는 것으로 간주됩니다.

    제거로 인해 두 함수를 구별할 수 없게 되면 (같은 파일 이름, 줄 번호 및 함수 이름), 그 통계는 단일 항목으로 결합됩니다.

  **add(filenames*)**
    추가 파일에서 프로파일링 데이터를 추가합니다.

    파일은 같은 유형의 프로파일러가 만든 것이어야 합니다. 동일한 함수에 대한 통계는 누적됩니다.

  **dump_stats(*filename*)**
    현재 통계를 파일에 저장합니다.

    파일은 존재하지 않으면 만들어지고 존재하면 덮어쓰입니다. 저장된 데이터는 새 [`Stats`](#pstats.Stats "pstats.Stats") 객체를 만들어 로드할 수 있습니다.

  **sort_stats(keys*)**
    지정된 기준에 따라 통계를 정렬합니다.

    각 키는 문자열이나 [`SortKey`](#pstats.SortKey "pstats.SortKey") 열거형 멤버일 수 있습니다. 여러 키가 제공되면, 앞의 키가 같을 때 뒤의 키가 순서를 결정합니다.

    [`SortKey`](#pstats.SortKey "pstats.SortKey") 열거형 멤버를 사용하는 것이 더 나은 에러 검사를 제공하므로 문자열보다 선호됩니다:

    ```python
    from pstats import SortKey
    p.sort_stats(SortKey.CUMULATIVE)
    ```

    유효한 정렬 키:

    | 문자열 | 열거형 | 의미 |
    | --- | --- | --- |
    | `'calls'` | `SortKey.CALLS` | 호출 수 |
    | `'cumulative'` | `SortKey.CUMULATIVE` | 누적 시간 |
    | `'cumtime'` | 해당 없음 | 누적 시간 |
    | `'file'` | 해당 없음 | 파일명 |
    | `'filename'` | `SortKey.FILENAME` | 파일명 |
    | `'module'` | 해당 없음 | 파일명 |
    | `'ncalls'` | 해당 없음 | 호출 수 |
    | `'pcalls'` | `SortKey.PCALLS` | 프리미티브 호출 수 |
    | `'line'` | `SortKey.LINE` | 줄 번호 |
    | `'name'` | `SortKey.NAME` | 함수 이름 |
    | `'nfl'` | `SortKey.NFL` | 이름/파일/줄 |
    | `'stdname'` | `SortKey.STDNAME` | 표준 이름 |
    | `'time'` | `SortKey.TIME` | 내부 시간 |
    | `'tottime'` | 해당 없음 | 내부 시간 |

    통계에 대한 모든 정렬은 내림차순(가장 시간이 오래 걸리는 것이 먼저)이지만, 이름, 파일 및 줄 번호 정렬은 오름차순(알파벳 순)입니다.

    `SortKey.NFL`과 `SortKey.STDNAME`의 차이는 NFL이 줄 번호를 숫자로 정렬하는 반면 STDNAME은 문자열로 정렬한다는 것입니다. `sort_stats(SortKey.NFL)`은 `sort_stats(SortKey.NAME, SortKey.FILENAME, SortKey.LINE)`과 동등합니다.

    하위 호환성을 위해, 숫자 인자 `-1`, `0`, `1` 및 `2`도 허용되며, 각각 `'stdname'`, `'calls'`, `'time'` 및 `'cumulative'`를 의미합니다.

    버전 3.7에 추가: [`SortKey`](#pstats.SortKey "pstats.SortKey") 열거형.

  **reverse_order()**
    현재 정렬 순서를 뒤집습니다.

    기본적으로, 정렬 방향은 정렬 키에 맞게 선택됩니다 (시간 기반 키는 내림차순, 이름 기반 키는 오름차순). 이 메서드는 그 선택을 뒤집습니다.

  **print_stats(restrictions*)**
    프로파일링 통계의 보고서를 인쇄합니다.

    출력에는 데이터를 요약하는 헤더 줄과, 그 뒤에 마지막 [`sort_stats()`](#pstats.Stats.sort_stats "pstats.Stats.sort_stats") 호출에 따라 정렬된 함수 통계 표가 포함됩니다.

    제한은 출력을 필터링합니다. 각 제한은 다음 중 하나입니다:

    - 정수: 출력을 그 수만큼의 항목으로 제한합니다
    - 0.0과 1.0 사이의 실수: 그 비율만큼의 항목을 선택합니다
    - 문자열: 정규식으로 함수 이름을 일치시킵니다

    제한은 순차적으로 적용됩니다. 예를 들면:

    ```python
    print_stats(.1, 'foo:')
    ```

    먼저 상위 10%로 제한한 다음, ‘foo:’와 일치하는 함수로 필터링합니다.

  **print_callers(restrictions*)**
    통계에 있는 각 함수의 호출자를 인쇄합니다.

    필터링 된 결과의 각 함수에 대해, 어떤 함수가 얼마나 자주 호출했는지 보여줍니다.

    [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")(또는 `cProfile`)에서, 각 호출자 줄은 세 개의 숫자를 표시합니다. 그 호출자로부터의 호출 수와 그 특정 호출에 대한 총 시간 및 누적 시간입니다.

    [`print_stats()`](#pstats.Stats.print_stats "pstats.Stats.print_stats")와 같은 제한 인자를 받아들입니다.

  **print_callees(restrictions*)**
    통계에 있는 각 함수가 호출한 함수를 인쇄합니다.

    이것은 [`print_callers()`](#pstats.Stats.print_callers "pstats.Stats.print_callers")의 반대로, 나열된 각 함수가 어떤 함수를 호출했는지 보여줍니다.

    [`print_stats()`](#pstats.Stats.print_stats "pstats.Stats.print_stats")와 같은 제한 인자를 받아들입니다.

  **get_stats_profile()**
    통계를 담은 `StatsProfile` 객체를 반환합니다.

    반환된 객체는 프로파일 데이터에 대한 프로그래밍 방식의 액세스를 제공하며, 함수 이름은 타이밍과 호출 횟수 정보를 담은 `FunctionProfile` 객체에 매핑됩니다.

    버전 3.9에 추가.

**class pstats.SortKey**
  [`Stats.sort_stats()`](#pstats.Stats.sort_stats "pstats.Stats.sort_stats")에 유효한 정렬 키의 열거형.

  **CALLS**
    호출 횟수로 정렬합니다.

  **CUMULATIVE**
    누적 시간으로 정렬합니다.

  **FILENAME**
    파일 이름으로 정렬합니다.

  **LINE**
    줄 번호로 정렬합니다.

  **NAME**
    함수 이름으로 정렬합니다.

  **NFL**
    이름, 파일, 줄 번호 순으로 정렬합니다 (줄은 숫자로 정렬합니다).

  **PCALLS**
    기본(재귀적이지 않은) 호출 횟수로 정렬합니다.

  **STDNAME**
    표준 이름으로 정렬합니다 (줄은 문자열 기반으로 정렬합니다).

  **TIME**
    내부 시간(하위 호출을 제외하고 함수에서 보낸 시간)으로 정렬합니다.

## 명령 줄 인터페이스

`pstats` 모듈은 프로파일 데이터를 대화형으로 탐색하기 위해 스크립트로 호출할 수 있습니다:

```python
python -m pstats profile_output.prof
```

그러면 통계를 살펴보기 위한 줄 지향 인터페이스([`cmd`](cmd.md#module-cmd "cmd: Build line-oriented command interpreters.")를 기반으로 만들어졌습니다)가 열립니다. 사용 가능한 명령을 보려면 프롬프트에 `help`를 입력하세요.

더 보기

**[`profiling`](profiling.md#module-profiling "profiling: Python profiling tools for performance analysis.")**
  파이썬 프로파일링 도구의 개요.

**[`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")**
  결정론적 추적 프로파일러.

**[`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.")**
  통계적 샘플링 프로파일러.
