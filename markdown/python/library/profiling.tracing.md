<!-- 원문: https://docs.python.org/3.15/library/profiling.tracing.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `profiling.tracing` — 결정론적 프로파일러

버전 3.15에 추가.

**소스 코드:** [Lib/profiling/tracing/](https://github.com/python/cpython/tree/3.15/Lib/profiling/tracing/)

---

`profiling.tracing` 모듈은 파이썬 프로그램의 결정론적 프로파일링을 제공합니다. 모든 함수 호출, 함수 반환, 예외 이벤트를 감시하고, 각각에 대한 정밀한 시간을 기록합니다. 이 접근 방식은 정확한 호출 횟수와 프로그램 실행에 대한 완전한 가시성을 제공하므로 개발과 테스트 시나리오에 이상적입니다.

참고

이 모듈은 하위 호환성을 위해 `cProfile`로도 사용할 수 있습니다. `cProfile` 이름은 향후 모든 파이썬 버전에서 계속 작동합니다. 코드 베이스에 맞는 임포트 스타일을 사용하세요:

```python
# Preferred (new style)
import profiling.tracing
profiling.tracing.run('my_function()')

# Also works (backward compatible)
import cProfile
cProfile.run('my_function()')
```

## 결정론적 프로파일링이란 무엇입니까?

*결정론적 프로파일링(deterministic profiling)*은 프로그램이 실행되는 동안 모든 함수 호출, 함수 반환, 예외 이벤트를 포착합니다. 프로파일러는 이러한 이벤트 사이의 정밀한 시간 간격을 측정하여, 프로그램이 어떻게 동작하는지에 대한 정확한 통계를 제공합니다.

호출 스택을 주기적으로 샘플링하여 시간이 어디에 쓰이는지 추정하는 [통계적 프로파일링](profiling.sampling.md#profiling-sampling)과 달리, 결정론적 프로파일링은 모든 이벤트를 기록합니다. 이는 통계적 근삿값이 아니라 정확한 호출 횟수를 얻는다는 뜻입니다. 그 대가로 모든 이벤트를 계측하면 프로그램 실행을 느리게 할 수 있는 오버헤드가 생깁니다.

파이썬의 인터프리터적 특성은 결정론적 프로파일링을 실용적으로 만듭니다. 인터프리터는 이미 함수 호출과 반환에 대한 이벤트를 전달하므로, 프로파일러는 코드 수정 없이 이 메커니즘에 훅을 걸 수 있습니다. 오버헤드는 인터프리트의 고유한 비용에 비해 적당한 편이어서, 결정론적 프로파일링은 대부분의 개발 작업 흐름에 적합합니다.

결정론적 프로파일링은 다음과 같은 질문에 답하는 데 도움이 됩니다:

- 이 함수는 몇 번 호출되었는가?
- 내 프로그램의 전체 호출 그래프는 무엇인가?
- 특정 함수는 어떤 함수들을 호출하는가?
- 예상치 못한 함수 호출이 일어나고 있는가?

호출 횟수 통계는 버그(예상 밖의 횟수)와 인라인 확장 기회(높은 호출 횟수)를 식별할 수 있습니다. 내부 시간 통계는 최적화가 필요한 “핫 루프”를 드러냅니다. 누적 시간 통계는 알고리즘의 비효율성을 식별하는 데 도움이 됩니다. 이 프로파일러가 누적 시간을 처리하는 방식 덕분에 재귀적 구현과 반복적 구현을 직접 비교할 수 있습니다.

## 명령 줄 인터페이스

`profiling.tracing` 모듈은 다른 스크립트나 모듈을 프로파일링하는 스크립트로 호출할 수 있습니다:

```shell-session
python -m profiling.tracing [-o output_file] [-s sort_order] (-m module | script.py)
```

이것은 지정된 스크립트나 모듈을 프로파일러 아래에서 실행하고 결과를 표준 출력으로 인쇄합니다 (또는 파일에 저장합니다).

**-o <output_file>**
  프로파일 결과를 표준 출력 대신 파일에 씁니다. 출력 파일은 나중에 분석하기 위해 [`pstats`](pstats.md#module-pstats "pstats: Statistics object for analyzing profiler output.") 모듈로 읽을 수 있습니다.

**-s <sort_order>**
  지정된 키로 출력을 정렬합니다. `cumulative`, `time`, `calls`, `name`과 같이 [`pstats.Stats.sort_stats()`](pstats.md#pstats.Stats.sort_stats "pstats.Stats.sort_stats")가 인식하는 모든 정렬 키를 받아들입니다. 이 옵션은 [`-o`](#cmdoption-profiling.tracing-o)가 지정되지 않았을 때만 적용됩니다.

**-m <module>**
  스크립트 대신 모듈을 프로파일링합니다. 모듈은 표준 임포트 메커니즘을 사용하여 찾습니다.

  버전 3.7에 추가: `cProfile`의 `-m` 옵션.

  버전 3.8에 추가: [`profile`](profile.md#module-profile "profile: Pure Python profiler (deprecated). (폐지됨)")의 `-m` 옵션.

## 프로그래밍 방식의 사용 예

프로파일링을 더 세밀하게 제어하려면, 모듈의 함수와 클래스를 직접 사용하세요.

### 기본 프로파일링

가장 간단한 접근 방식은 `run()` 함수를 사용하는 것입니다:

```python
import profiling.tracing
profiling.tracing.run('my_function()')
```

이것은 주어진 코드 문자열을 프로파일링하고 요약을 표준 출력으로 인쇄합니다. 나중에 분석하기 위해 결과를 저장하려면:

```python
profiling.tracing.run('my_function()', 'output.prof')
```

### `Profile` 클래스 사용하기

`Profile` 클래스는 세밀한 제어를 제공합니다:

```python
import profiling.tracing
import pstats
from io import StringIO

pr = profiling.tracing.Profile()
pr.enable()
# ... code to profile ...
pr.disable()

# Print results
s = StringIO()
ps = pstats.Stats(pr, stream=s).sort_stats(pstats.SortKey.CUMULATIVE)
ps.print_stats()
print(s.getvalue())
```

`Profile` 클래스는 컨텍스트 관리자로도 작동합니다:

```python
import profiling.tracing

with profiling.tracing.Profile() as pr:
    # ... code to profile ...

pr.print_stats()
```

## 모듈 레퍼런스

**profiling.tracing.run(*command*, *filename=None*, *sort=-1*)**
  명령의 실행을 프로파일링하고 결과를 인쇄하거나 저장합니다.

  이 함수는 `__main__` 모듈의 이름 공간에서 [`exec()`](../builtins/functions.md#exec "exec")를 사용하여 *command* 문자열을 실행합니다:

  ```python
  exec(command, __main__.__dict__, __main__.__dict__)
  ```

  *filename*이 제공되지 않으면, 이 함수는 [`pstats.Stats`](pstats.md#pstats.Stats "pstats.Stats") 인스턴스를 만들고 요약을 표준 출력으로 인쇄합니다. *filename*이 제공되면, 나중에 [`pstats`](pstats.md#module-pstats "pstats: Statistics object for analyzing profiler output.")로 분석할 수 있도록 원시 프로파일 데이터가 그 파일에 저장됩니다.

  *sort* 인자는 인쇄되는 출력의 정렬 순서를 지정하며, [`pstats.Stats.sort_stats()`](pstats.md#pstats.Stats.sort_stats "pstats.Stats.sort_stats")가 인식하는 모든 값을 받아들입니다.

**profiling.tracing.runctx(*command*, *globals*, *locals*, *filename=None*, *sort=-1*)**
  명시적인 이름 공간으로 명령의 실행을 프로파일링합니다.

  [`run()`](#profiling.tracing.run "profiling.tracing.run")과 비슷하지만, `__main__` 모듈의 이름 공간을 사용하는 대신 지정된 *globals*와 *locals* 매핑으로 명령을 실행합니다:

  ```python
  exec(command, globals, locals)
  ```

**class profiling.tracing.Profile(*timer=None*, *timeunit=0.0*, *subcalls=True*, *builtins=True*)**
  실행 통계를 수집하는 프로파일러 객체.

  선택적 *timer* 인자는 사용자 정의 시간 측정 함수를 지정합니다. 제공되지 않으면, 프로파일러는 플랫폼에 적합한 기본 타이머를 사용합니다. 사용자 정의 타이머를 제공할 때, 그것은 현재 시간을 나타내는 하나의 숫자를 반환해야 합니다. 타이머가 정수를 반환하면, *timeunit*을 사용하여 시간 단위 하나의 길이를 지정하세요 (예를 들어, 밀리초의 경우 `0.001`).

  *subcalls* 인자는 프로파일러가 함수 간의 호출 관계를 추적할지 제어합니다. *builtins* 인자는 내장 함수를 프로파일링할지 제어합니다.

  버전 3.8에서 변경: 컨텍스트 관리자 지원 추가.

  **enable()**
    프로파일링 데이터 수집을 시작합니다.

  **disable()**
    프로파일링 데이터 수집을 중지합니다.

  **create_stats()**
    데이터 수집을 중지하고 결과를 현재 프로파일로 내부에 기록합니다.

  **print_stats(*sort=-1*)**
    현재 프로파일에서 [`pstats.Stats`](pstats.md#pstats.Stats "pstats.Stats") 객체를 만들고 결과를 표준 출력으로 인쇄합니다.

    *sort* 인자는 정렬 순서를 지정합니다. 단일 키나 다단계 정렬을 위한 키의 튜플을 받아들이며, [`pstats.Stats.sort_stats()`](pstats.md#pstats.Stats.sort_stats "pstats.Stats.sort_stats")와 같은 값을 사용합니다.

    버전 3.13에 추가: 정렬 키 튜플에 대한 지원.

  **dump_stats(*filename*)**
    현재 프로파일 데이터를 *filename*에 씁니다. 이 파일은 나중에 분석하기 위해 [`pstats.Stats`](pstats.md#pstats.Stats "pstats.Stats")로 읽을 수 있습니다.

  **run(*cmd*)**
    [`exec()`](../builtins/functions.md#exec "exec")를 통해 명령 문자열을 프로파일링합니다.

  **runctx(*cmd*, *globals*, *locals*)**
    지정된 이름 공간으로 [`exec()`](../builtins/functions.md#exec "exec")를 통해 명령 문자열을 프로파일링합니다.

  **runcall(*func*, */*, args*, *kwargs*)**
    함수 호출을 프로파일링합니다. *func*가 반환하는 것을 그대로 반환합니다:

    ```python
    result = pr.runcall(my_function, arg1, arg2, keyword=value)
    ```

참고

프로파일링하려면 프로파일링되는 코드가 정상적으로 반환해야 합니다. 프로파일링 중에 (예를 들어, [`sys.exit()`](sys.md#sys.exit "sys.exit")를 통해) 인터프리터가 종료되면, 결과를 사용할 수 없습니다.

## 사용자 정의 타이머 사용하기

[`Profile`](#profiling.tracing.Profile "profiling.tracing.Profile") 클래스는 사용자 정의 시간 측정 함수를 받아들여, 벽시계 시간이나 CPU 시간과 같은 실행의 다양한 측면을 측정할 수 있게 합니다. 시간 측정 함수를 생성자에 전달하세요:

```python
pr = profiling.tracing.Profile(my_timer_function)
```

타이머 함수는 현재 시간을 나타내는 하나의 숫자를 반환해야 합니다. 정수를 반환하면, *timeunit*도 지정하여 한 단위의 길이를 나타내세요:

```python
# Timer returns time in milliseconds
pr = profiling.tracing.Profile(my_ms_timer, 0.001)
```

최상의 성능을 위해, 타이머 함수는 가능한 한 빨라야 합니다. 프로파일러가 자주 호출하므로, 타이머 오버헤드는 프로파일링 오버헤드에 직접 영향을 줍니다.

[`time`](time.md#module-time "time: Time access and conversions.") 모듈은 사용자 정의 타이머로 사용하기에 적합한 여러 함수를 제공합니다:

- 고해상도 벽시계 시간에는 [`time.perf_counter()`](time.md#time.perf_counter "time.perf_counter")
- CPU 시간(잠자기 제외)에는 [`time.process_time()`](time.md#time.process_time "time.process_time")
- 단조 시계 시간에는 [`time.monotonic()`](time.md#time.monotonic "time.monotonic")

## 한계

결정론적 프로파일링에는 시간 측정 정확도와 관련된 고유한 한계가 있습니다.

하부 타이머의 해상도는 일반적으로 약 1밀리초입니다. 측정은 이 해상도보다 더 정확할 수 없습니다. 측정을 충분히 하면 시간 측정 오차는 평균화되어 상쇄되는 경향이 있지만, 개별 측정은 부정확할 수 있습니다.

이벤트가 발생한 시점과 프로파일러가 타임스탬프를 포착하는 시점 사이에도 지연이 있습니다. 마찬가지로, 타임스탬프를 읽은 후 사용자 코드가 재개되기 전에도 지연이 있습니다. 자주 호출되는 함수는 이 지연이 누적되어, 실제보다 느린 것처럼 보일 수 있습니다. 이 오차는 일반적으로 호출당 한 클럭 틱보다 작지만, 여러 번 호출되는 함수에서는 상당해질 수 있습니다.

`profiling.tracing` 모듈(과 그 `cProfile` 별칭)은 오버헤드가 낮은 C 확장으로 구현되어 있으므로, 이러한 시간 측정 문제는 폐지된 순수 파이썬 [`profile`](profile.md#module-profile "profile: Pure Python profiler (deprecated). (폐지됨)") 모듈보다 덜 두드러집니다.

더 보기

**[`profiling`](profiling.md#module-profiling "profiling: Python profiling tools for performance analysis.")**
  파이썬 프로파일링 도구의 개요와 프로파일러 선택에 관한 지침.

**[`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.")**
  프로덕션 용도의 통계적 샘플링 프로파일러.

**[`pstats`](pstats.md#module-pstats "pstats: Statistics object for analyzing profiler output.")**
  프로파일 데이터에 대한 통계 분석과 포매팅.

**[`profile`](profile.md#module-profile "profile: Pure Python profiler (deprecated). (폐지됨)")**
  폐지된 순수 파이썬 프로파일러 (보정에 관한 설명 포함).
