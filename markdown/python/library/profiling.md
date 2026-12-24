<!-- 원문: https://docs.python.org/3.15/library/profiling.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `profiling` — 파이썬 프로파일러

버전 3.15에 추가.

**소스 코드:** [Lib/profiling/](https://github.com/python/cpython/tree/3.15/Lib/profiling/)

---

## 프로파일링 소개

*프로파일(profile)*은 프로그램의 다양한 부분이 얼마나 자주, 얼마나 오래 실행되는지를 설명하는 통계 집합입니다. 이 통계는 성능 병목을 식별하고 최적화 작업의 방향을 잡는 데 도움이 됩니다. 파이썬은 이 정보를 수집하는 데 근본적으로 다른 두 가지 접근 방식, 즉 통계적 샘플링과 결정론적 추적을 제공합니다.

`profiling` 패키지는 파이썬의 내장 프로파일링 도구를 단일 이름 공간으로 구성합니다. 각각 다른 프로파일링 방법론을 구현하는 두 개의 서브 모듈을 포함합니다:

**[`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.")**
  호출 스택을 주기적으로 샘플링하는 통계적 프로파일러. 스크립트를 직접 실행하거나 PID로 실행 중인 프로세스에 연결합니다. 사실상 오버헤드 없이 여러 출력 형식(플레임 그래프, 히트맵, Firefox Profiler), GIL 분석, GC 추적 및 여러 프로파일링 모드(실제 경과 시간, CPU, GIL)를 제공합니다.

**[`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")**
  모든 함수 호출, 반환 및 예외 이벤트를 추적하는 결정론적 프로파일러. 정확한 호출 횟수와 정밀한 시간 측정 정보를 제공하며, 매우 빠른 함수를 포함한 모든 호출을 포착합니다.

참고

프로파일러 모듈은 주어진 프로그램의 실행 프로파일을 제공하도록 설계되었으며, 벤치마킹 목적이 아닙니다. 벤치마킹에는 상당히 정확한 시간 측정을 제공하는 [`timeit`](timeit.md#module-timeit "timeit: Measure the execution time of small code snippets.") 모듈을 사용하세요. 이 구분은 파이썬 코드와 C 코드를 비교할 때 특히 중요합니다. 결정론적 프로파일러는 파이썬 코드에는 오버헤드를 일으키지만 C 수준 함수에는 그렇지 않으므로, 비교를 왜곡할 수 있습니다.

## 프로파일러 선택하기

대부분의 성능 분석에는 통계적 프로파일러([`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes."))를 사용하세요. 오버헤드가 최소이고, 개발과 프로덕션 모두에서 작동하며, 플레임 그래프, 히트맵, GIL 분석 등을 포함한 풍부한 시각화 옵션을 제공합니다.

**정확한 호출 횟수**가 필요하고 어떤 함수 호출도 놓쳐서는 안 될 때는 결정론적 프로파일러([`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs."))를 사용하세요. 모든 함수 호출과 반환을 계측하므로, 샘플링 간격 사이에 완료되는 매우 빠른 함수도 포착합니다. 그 대신 오버헤드가 더 높습니다.

다음 표는 주요 차이점을 요약합니다:

| 기능 | 통계적 샘플링 ([`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.")) | 결정론적 ([`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")) |
| --- | --- | --- |
| **Overhead** | 사실상 없음 | 보통 |
| **Accuracy** | 통계적 추정치 | 정확한 호출 횟수 |
| **출력 형식** | pstats, 플레임 그래프, 히트맵, gecko, collapsed | pstats |
| **프로파일링 모드** | 실제 경과 시간, CPU, GIL | 실제 경과 시간 |
| **특수 프레임** | GC, 네이티브 (C 확장) | 해당 없음 |
| **PID에 연결** | 예 | 아니요 |

### 통계적 샘플링을 사용해야 할 때

대부분의 성능 분석 작업에는 통계적 프로파일러([`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes."))를 권장합니다. [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")을 사용할 때와 같은 방식으로 사용하세요:

```sh
python -m profiling.sampling run script.py
```

샘플링 프로파일러의 주요 강점 중 하나는 다양한 출력 형식입니다. 전통적인 pstats 표 외에도, 호출 계층을 시각화하는 대화형 플레임 그래프, 코드에서 시간이 정확히 어디에 소비되는지 보여주는 줄 수준 소스 히트맵, 타임라인 기반 분석을 위한 Firefox Profiler 출력을 생성할 수 있습니다.

이 프로파일러는 결정론적 프로파일링이 포착할 수 없는 파이썬 인터프리터 동작에 대한 통찰도 제공합니다. `--mode gil`을 사용하여 다중 스레드 코드에서 GIL 경합을 식별하거나, `--mode cpu`를 사용하여 I/O 대기를 제외한 실제 CPU 시간을 측정하거나, `<GC>` 프레임을 검사하여 가비지 수거 오버헤드를 파악하세요. `--native` 옵션은 C 확장에서 소비된 시간을 드러내어, 파이썬 오버헤드와 라이브러리 성능을 구별하는 데 도움이 됩니다.

다중 스레드 응용 프로그램의 경우, `-a` 옵션은 모든 스레드를 동시에 샘플링하여 작업이 어떻게 분배되는지 보여줍니다. 그리고 프로덕션 디버깅의 경우, `attach` 명령은 재시작이나 코드 변경 없이 실행 중인 모든 파이썬 프로세스에 PID로 연결합니다.

### 결정론적 추적을 사용해야 할 때

결정론적 프로파일러([`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs."))는 모든 함수 호출과 반환을 계측합니다. 이 접근 방식은 샘플링보다 오버헤드가 높지만, 프로그램 실행을 빠짐없이 포괄함을 보장합니다.

결정론적 추적을 선택하는 주된 이유는 정확한 호출 횟수가 필요할 때입니다. 통계적 프로파일링은 샘플링에 기반하여 빈도를 추정하므로, 샘플 사이에 완료되는 수명이 짧은 함수를 실제보다 적게 셀 수 있습니다. 최적화가 실제로 함수 호출 횟수를 줄였는지 확인해야 하거나, 호출자와 피호출자 관계를 이해하기 위해 전체 호출 그래프를 추적하려면, 결정론적 추적이 올바른 선택입니다.

결정론적 추적은 마이크로초 단위로 실행되는 함수를 포착하는 데에도 뛰어납니다. 이러한 함수는 통계적 샘플에 충분히 자주 나타나지 않을 수 있지만, 결정론적 추적은 지속 시간과 관계없이 모든 호출을 기록합니다.

## 빠른 시작

이 섹션에서는 프로파일링을 시작하는 데 필요한 최소한의 단계를 제공합니다. 전체 설명서는 각 프로파일러의 전용 페이지를 참조하세요.

### 통계적 프로파일링

스크립트를 프로파일하려면, `run` 명령과 함께 [`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.") 모듈을 사용하세요:

```sh
python -m profiling.sampling run script.py
python -m profiling.sampling run -m mypackage.module
```

이는 프로파일러에서 스크립트를 실행하고 시간이 소비된 곳의 요약을 인쇄합니다. 대화형 플레임 그래프를 원하면:

```sh
python -m profiling.sampling run --flamegraph script.py
```

이미 실행 중인 프로세스를 프로파일하려면, 프로세스 ID와 함께 `attach` 명령을 사용하세요:

```sh
python -m profiling.sampling attach 1234
```

사용자 정의 설정을 사용하려면, 샘플링 간격(마이크로초 단위)과 지속 시간(초 단위)을 지정하세요:

```sh
python -m profiling.sampling run -i 50 -d 30 script.py
```

### 결정론적 프로파일링

명령 줄에서 스크립트를 프로파일하려면:

```sh
python -m profiling.tracing script.py
```

프로그래밍 방식으로 코드 조각을 프로파일하려면:

```python
import profiling.tracing
profiling.tracing.run('my_function()')
```

이는 프로파일러에서 주어진 코드를 실행하고 정확한 함수 호출 횟수와 시간 측정을 보여주는 요약을 인쇄합니다.

## 프로파일 출력 이해하기

두 프로파일러 모두 함수 수준의 통계를 수집하지만, 이를 서로 다른 형식으로 표시합니다. 샘플링 프로파일러는 여러 시각화(플레임 그래프, 히트맵, Firefox Profiler, pstats 표)를 제공하는 반면, 결정론적 프로파일러는 pstats와 호환되는 출력을 생성합니다. 형식과 관계없이 기본 개념은 같습니다.

주요 프로파일링 개념:

**직접 시간 (*자체 시간(self time)* 또는 *tottime*이라고도 합니다)**
  함수가 호출한 함수에서 소비된 시간을 제외하고, 함수 자체의 코드를 실행하는 데 소비된 시간. 직접 시간이 길면 함수에 비용이 많이 드는 연산이 포함되어 있음을 나타냅니다.

**누적 시간 (*총 시간(total time)* 또는 *cumtime*이라고도 합니다)**
  함수와 그 함수가 호출한 모든 함수에서 소비된 시간. 이는 전체 호출 하위 트리를 포함하여 함수를 호출하는 총비용을 측정합니다.

**호출 횟수 (*ncalls* 또는 *샘플(samples)*이라고도 합니다)**
  함수가 호출된 횟수(결정론적) 또는 샘플링된 횟수(통계적). 결정론적 프로파일링에서 이는 정확합니다. 통계적 프로파일링에서는 함수가 스택 샘플에 나타난 횟수를 나타냅니다.

**원시 호출**
  재귀로 인해 발생하지 않은 호출. 함수가 재귀하면, 총 호출 횟수에는 재귀 호출이 포함되지만, 원시 호출은 최초 진입만 셉니다. `total/primitive`로 표시됩니다 (예를 들어, `3/1`은 총 세 번의 호출 중 한 번이 원시 호출임을 의미합니다).

**호출자/피호출자 관계**
  어떤 함수가 주어진 함수를 호출했는지(호출자)와 주어진 함수가 어떤 함수를 호출했는지(피호출자). 플레임 그래프는 이를 중첩된 사각형으로 시각화합니다. pstats는 [`print_callers()`](pstats.md#pstats.Stats.print_callers "pstats.Stats.print_callers")와 [`print_callees()`](pstats.md#pstats.Stats.print_callees "pstats.Stats.print_callees") 메서드를 통해 이를 표시할 수 있습니다.

## 레거시 호환성

이전 버전과의 호환성을 위해, `cProfile` 모듈은 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")의 별칭으로 계속 사용할 수 있습니다. `import cProfile`을 사용하는 기존 코드는 향후 모든 파이썬 버전에서 수정 없이 계속 작동합니다.

버전 3.15부터 폐지됨: 순수 파이썬 [`profile`](profile.md#module-profile "profile: Pure Python profiler (deprecated). (폐지됨)") 모듈은 폐지되었으며 파이썬 3.17에서 제거될 예정입니다. 대신 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")(또는 그 별칭 `cProfile`)을 사용하세요. 마이그레이션 지침은 `profile`을 참조하세요.

더 보기

**[`profiling.sampling`](profiling.sampling.md#module-profiling.sampling "profiling.sampling: Statistical sampling profiler for Python processes.")**
  플레임 그래프, 히트맵 및 GIL 분석을 갖춘 통계적 샘플링 프로파일러. 대부분의 사용자에게 권장합니다.

**[`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")**
  정확한 호출 횟수를 위한 결정론적 추적 프로파일러.

**[`pstats`](pstats.md#module-pstats "pstats: Statistics object for analyzing profiler output.")**
  프로파일 데이터에 대한 통계 분석과 포매팅.

**[`timeit`](timeit.md#module-timeit "timeit: Measure the execution time of small code snippets.")**
  작은 코드 조각의 실행 시간을 측정하기 위한 모듈.

서브 모듈

- [`profiling.tracing` — 결정론적 프로파일러](profiling.tracing.md)
- [`profiling.sampling` — 통계적 프로파일러](profiling.sampling.md)
