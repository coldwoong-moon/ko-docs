<!-- 원문: https://docs.python.org/3.15/library/profiling.sampling.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `profiling.sampling` — 통계적 프로파일러

버전 3.15에 추가.

**소스 코드:** [Lib/profiling/sampling/](https://github.com/python/cpython/tree/3.15/Lib/profiling/sampling/)

---

[Tachyon 로고](../_images/tachyon-logo.png)

**Tachyon**이라는 이름의 `profiling.sampling` 모듈은 주기적인 스택 샘플링을 통해 파이썬 프로그램의 통계적 프로파일링을 제공합니다. Tachyon은 코드를 변경하거나 다시 시작하지 않고도 스크립트를 직접 실행하거나 실행 중인 파이썬 프로세스에 연결할 수 있습니다. 샘플링이 대상 프로세스 외부에서 이루어지므로 오버헤드가 사실상 0이며, 따라서 Tachyon은 개발 환경과 프로덕션 환경 모두에 적합합니다.

Tachyon은 [Austin](https://github.com/P403n1x87/austin), [py-spy](https://github.com/benfred/py-spy), [Pyflame](https://github.com/uber-archive/pyflame), [rbspy](https://github.com/rbspy/rbspy) 와 같은 외부 샘플링 프로파일러에 관한 이전 작업을 따릅니다. 그 저자들과 더 넓은 프로파일링 커뮤니티의 작업과 아이디어에 감사드립니다.

## 통계적 프로파일링이란 무엇입니까?

통계적 프로파일링은 호출 스택의 스냅숏을 주기적으로 포착하여 프로그램 동작의 그림을 만들어 냅니다. 결정론적 프로파일러처럼 모든 함수 호출과 반환을 계측하는 대신, Tachyon은 일정한 간격으로 호출 스택을 읽어 현재 어떤 코드가 실행되고 있는지 기록합니다.

이 접근 방식은 간단한 원리에 기반합니다: 상당한 CPU 시간을 소비하는 함수는 수집된 샘플에 자주 나타납니다. 프로파일링 세션 동안 수천 개의 샘플을 모아서, Tachyon은 시간이 어디에 쓰이는지에 대한 정확한 통계적 추정치를 구성합니다. 샘플을 많이 수집할수록 이 추정치는 더 정밀해집니다.

다음 대화형 시각화는 샘플링 프로파일링이 어떻게 작동하는지 보여줍니다. **Play**를 눌러 파이썬 프로그램이 실행되는 것을 지켜보면서, 프로파일러가 호출 스택의 스냅숏을 주기적으로 포착하는 모습을 관찰하세요. **샘플 간격**을 조정하여 샘플링 빈도가 결과에 어떤 영향을 주는지 확인하세요.

### 시간을 추정하는 방법

Tachyon의 출력에 표시되는 시간 값은 직접 측정한 것이 아니라 **샘플 수에서 도출한 추정치**입니다. Tachyon은 수집된 샘플에 각 함수가 몇 번 나타나는지 센 다음, 샘플링 간격을 곱하여 시간을 추정합니다.

예를 들어, 10 kHz의 샘플링 속도로 10초 동안 프로파일링하면 Tachyon은 약 100,000개의 샘플을 수집합니다. 어떤 함수가 5,000개의 샘플(전체의 5%)에 나타나면, Tachyon은 그 함수가 10초의 지속 시간 중 5%, 즉 약 500밀리초를 소비했다고 추정합니다. 이것은 통계적 추정치이지 정밀한 측정값이 아닙니다.

이러한 추정치의 정확도는 샘플 수에 따라 달라집니다. 샘플이 100,000개이면, 5%로 표시되는 함수의 오차 범위는 대략 ±0.5%입니다. 샘플이 1,000개뿐이면, 같은 5%라는 측정값이 실제로는 실제 시간의 3%에서 7% 사이 어디든 나타낼 수 있습니다.

이것이 프로파일링 지속 시간이 길고 샘플링 간격이 짧을수록 더 신뢰할 수 있는 결과가 나오는 이유입니다. 더 많은 샘플을 수집하기 때문입니다. 대부분의 성능 분석에서는 기본 설정으로도 병목을 식별하고 최적화 작업의 방향을 잡기에 충분한 정확도를 제공합니다.

샘플링은 통계적이므로 결과가 실행마다 조금씩 다릅니다. 한 실행에서 12%로 표시된 함수가 다음 실행에서는 11%나 13%로 표시될 수 있습니다. 이것은 정상이며 예상되는 일입니다. 정확한 백분율보다는 전체적인 패턴에 집중하고, 실행 간의 작은 차이는 걱정하지 마세요.

### 다른 접근 방식을 사용해야 할 때

통계적 샘플링이 모든 상황에 이상적인 것은 아닙니다.

1초 이내에 완료되는 매우 짧은 스크립트의 경우, 프로파일러가 신뢰할 수 있는 결과를 얻기에 충분한 샘플을 수집하지 못할 수 있습니다. 대신 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")을 사용하거나, 스크립트를 루프로 실행하여 프로파일링 시간을 늘리세요.

정확한 호출 횟수가 필요할 때 샘플링은 이를 제공할 수 없습니다. 샘플링은 스냅숏에서 빈도를 추정하므로, 함수가 몇 번 호출되었는지 정확하게 알아야 한다면 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")을 사용하세요.

차이가 1-2%에 불과할 수 있는 두 구현을 비교할 때는, 샘플링 노이즈가 실제 차이를 가릴 수 있습니다. 마이크로 벤치마크에는 [`timeit`](timeit.md#module-timeit "timeit: Measure the execution time of small code snippets.")을, 정밀한 측정에는 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")을 사용하세요.

[`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")과의 핵심적인 차이는 측정이 이루어지는 방식입니다. 추적 프로파일러는 코드를 계측하여 모든 함수 호출과 반환을 기록합니다. 이는 정확한 호출 횟수와 정밀한 시간을 제공하지만 모든 함수 호출에 오버헤드를 더합니다. 반면에 샘플링 프로파일러는 프로그램의 실행을 수정하지 않고 외부에서 고정된 간격으로 프로그램을 관찰합니다. 차이를 이렇게 생각해 보세요: 추적은 누군가가 여러분을 따라다니며 모든 걸음을 적는 것과 같고, 샘플링은 매초 사진을 찍고 그 스냅숏들로부터 여러분의 경로를 추론하는 것과 같습니다.

이 외부 관찰 모델이 샘플링 프로파일링을 프로덕션 용도로 실용적이게 만드는 요소입니다. 프로파일링되는 프로그램 내부에서 실행되는 계측 코드가 없으므로 프로그램은 최고 속도로 실행되고, 대상 프로세스는 샘플링 중에 절대 중지되거나 일시 정지되지 않습니다. Tachyon은 프로세스가 계속 실행되는 동안 프로세스의 메모리에서 직접 호출 스택을 읽습니다. 응용 프로그램이 관찰되었다는 사실을 전혀 모르는 상태에서 라이브 서버에 연결하고, 데이터를 수집하고, 분리할 수 있습니다. 그 대가로 수명이 매우 짧은 함수는 샘플과 샘플 사이에 완료되면 놓칠 수 있습니다.

통계적 프로파일링은 “내 프로그램은 어디에 시간을 쓰고 있는가?”라는 질문에 답하는 데 뛰어납니다. 결정론적 프로파일링의 오버헤드를 받아들일 수 없는 프로덕션 코드에서 핫스폿과 병목을 드러냅니다. 정확한 호출 횟수와 완전한 호출 그래프가 필요하면 대신 [`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")을 사용하세요.

## 빠른 예제

스크립트를 프로파일링하고 결과를 즉시 확인합니다:

```sh
python -m profiling.sampling run script.py
```

모듈을 인자와 함께 프로파일링합니다:

```sh
python -m profiling.sampling run -m mypackage.module arg1 arg2
```

대화형 플레임 그래프를 생성합니다:

```sh
python -m profiling.sampling run --flamegraph -o profile.html script.py
```

실행 중인 프로세스에 PID로 연결합니다:

```sh
python -m profiling.sampling attach 12345
```

실행 중인 프로세스의 스택 스냅숏 하나를 인쇄합니다:

```sh
python -m profiling.sampling dump 12345
```

실시간 모니터링을 위해 라이브 모드를 사용합니다 (종료하려면 `q`를 누르세요):

```sh
python -m profiling.sampling run --live script.py
```

더 빠른 샘플링 속도로 60초 동안 프로파일링합니다:

```sh
python -m profiling.sampling run -d 60 -r 20khz script.py
```

줄 단위 히트맵을 생성합니다:

```sh
python -m profiling.sampling run --heatmap script.py
```

옵코드 수준 프로파일링을 활성화하여 어떤 바이트코드 명령어가 실행되고 있는지 확인합니다:

```sh
python -m profiling.sampling run --opcodes --flamegraph script.py
```

## 명령

Tachyon은 여러 하위 명령을 통해 작동합니다. `run`과 `attach`는 시간에 걸쳐 샘플을 수집하고, `dump`는 스냅숏 하나를 포착하며, `replay`는 바이너리 프로파일을 다른 형식으로 변환합니다.

### `run` 명령

`run` 명령은 파이썬 스크립트나 모듈을 실행하고 시작 시점부터 프로파일링합니다:

```sh
python -m profiling.sampling run script.py
python -m profiling.sampling run -m mypackage.module
```

스크립트를 프로파일링할 때, 프로파일러는 대상을 서브 프로세스로 시작하고, 초기화될 때까지 기다린 다음, 샘플 수집을 시작합니다. `-m` 플래그는 대상을 모듈로 실행해야 함을 나타냅니다 (`python -m`과 동등합니다). 대상 뒤의 인자들은 프로파일링되는 프로그램으로 전달됩니다:

```sh
python -m profiling.sampling run script.py --config settings.yaml
```

### `attach` 명령

`attach` 명령은 이미 실행 중인 파이썬 프로세스에 프로세스 ID로 연결합니다:

```sh
python -m profiling.sampling attach 12345
```

이 명령은 프로덕션 시스템의 성능 문제를 조사할 때 특히 유용합니다. 대상 프로세스는 수정할 필요가 없고 다시 시작할 필요도 없습니다. 프로파일러는 연결하고, 지정된 지속 시간 동안 샘플을 수집한 다음, 분리하고 출력을 생성합니다.

```sh
python -m profiling.sampling attach --live 12345
python -m profiling.sampling attach --flamegraph -d 30 -o profile.html 12345
```

대부분의 시스템에서 다른 프로세스에 연결하려면 적절한 권한이 필요합니다. 플랫폼별 요구 사항은 [플랫폼 요구 사항](#profiling-permissions)를 참조하세요.

### `dump` 명령

`dump` 명령은 트레이스백과 비슷하게, 실행 중인 프로세스의 파이썬 스택 스냅숏 하나를 인쇄하고 종료합니다:

```sh
python -m profiling.sampling dump 12345
```

`attach`와 달리 `dump`는 샘플링 루프를 실행하지 않고, 스택을 한 번만 읽습니다. 이는 멈췄거나 응답하지 않는 프로세스를 조사하거나, “이 프로세스가 지금 무엇을 하고 있는가?”라는 질문에 답하는 데 유용합니다.

출력은 트레이스백(가장 최근 호출이 마지막)을 그대로 따르며, 각 스레드에 현재 상태(메인 스레드, GIL 보유, CPU에서 실행 중, GIL 대기 중, 예외 있음 또는 유휴)를 주석으로 표시합니다:

```text
Stack dump for PID 12345, thread 140735 (main thread, has GIL, on CPU; most recent call last):
  File "server.py", line 28, in serve
    await handle_request(req)
  File "handler.py", line 91, in handle_request
    result = expensive_call(req)
```

대상의 소스 파일을 읽을 수 있으면, `dump`는 각 프레임의 소스 줄을 인쇄하고 실행 중인 표현식을 강조 표시합니다.

`attach`와 마찬가지로, `dump`는 대상 프로세스의 메모리를 읽을 권한이 필요합니다. [플랫폼 요구 사항](#profiling-permissions)를 참조하세요.

`dump` 명령은 다음 옵션을 지원합니다:

**`-a`, `--all-threads`**
  대상 프로세스의 모든 스레드를 덤프합니다. 이 플래그가 없으면 메인 스레드만 표시됩니다.

**`--native`**
  C 확장이나 다른 비 파이썬 코드로의 전환을 표시하는 합성 `<native>` 프레임을 포함합니다.

**`--no-gc`**
  활성 상태의 가비지 수거를 표시하는 합성 `<GC>` 프레임을 숨깁니다.

**`--opcodes`**
  각 프레임에 스레드가 현재 실행 중인 바이트코드 옵코드를 주석으로 표시합니다 (예를 들어, `opcode=CALL_KW`). 적응형 인터프리터가 선택한 특수화를 식별하는 것을 포함하여, 명령어 수준의 조사에 유용합니다.

**`--async-aware`**
  `await` 경계를 넘어 스택을 재구성합니다. `dump`는 태스크 그래프를 따라가며 태스크마다 한 섹션을 출력하고, `<task>` 표시로 서로를 기다리는 코루틴을 구분합니다.

**`--async-mode {running,all}`**
  `--async-aware`가 활성화되었을 때 어떤 태스크를 포함할지 제어합니다. `running`은 각 스레드에서 현재 실행 중인 태스크만 표시합니다. `all`(`dump`의 기본값)은 대기로 일시 중단된 태스크도 포함합니다. 이 플래그에 대한 `attach`의 기본값은 `running`입니다. `dump`의 기본값이 `all`인 것은 단일 스냅숏은 전체 태스크 그래프를 보여줄 때 가장 유용하기 때문입니다.

**`--blocking`**
  스택을 읽는 동안 대상의 모든 스레드를 일시 정지하고 그 후에 재개합니다. 대상을 잠시 멈추는 비용으로 완전히 일관된 스냅숏을 보장합니다. 이것이 없으면 `dump`는 대상이 계속 실행되는 동안 메모리를 읽는데, 이는 더 빠르지만 때때로 찢어진 스택을 만들 수 있습니다.

### `replay` 명령

`replay` 명령은 바이너리 프로파일 파일을 다른 출력 형식으로 변환합니다:

```sh
python -m profiling.sampling replay profile.bin
python -m profiling.sampling replay --flamegraph -o profile.html profile.bin
```

이 명령은 프로파일링 데이터를 바이너리 형식으로 포착해 두고 나중에 분석하거나 시각화 형식으로 변환하고 싶을 때 유용합니다. 바이너리 프로파일은 다시 프로파일링하지 않고도 여러 번 서로 다른 형식으로 재생할 수 있습니다.

```sh
# Convert binary to pstats (default, prints to stdout)
python -m profiling.sampling replay profile.bin

# Convert binary to flame graph
python -m profiling.sampling replay --flamegraph -o output.html profile.bin

# Convert binary to gecko format for Firefox Profiler
python -m profiling.sampling replay --gecko -o profile.json profile.bin

# Convert binary to heatmap
python -m profiling.sampling replay --heatmap -o my_heatmap profile.bin
```

### 프로덕션에서의 프로파일링

샘플링 프로파일러는 프로덕션 용도로 설계되었습니다. 코드를 계측하는 대신 외부에서 메모리를 읽기 때문에 대상 프로세스에 측정할 만한 오버헤드를 주지 않습니다. 대상 응용 프로그램은 계속 최고 속도로 실행되며 프로파일링되고 있다는 사실을 알지 못합니다.

프로덕션 시스템을 프로파일링할 때는 다음 지침을 염두에 두세요:

짧은 지속 시간(10-30초)으로 시작하여 빠르게 결과를 얻은 다음, 통계적 정확도가 더 필요하면 늘리세요. 기본적으로 프로파일링은 대상 프로세스가 완료될 때까지 실행되며, 이는 보통 주요 핫스폿을 식별하기에 충분합니다.

가능하면 최대 트래픽 때보다는 대표적인 부하가 걸려 있을 때 프로파일링하세요. 정상 작동 중에 수집한 프로파일이 비정상적인 급증 중에 수집한 것보다 해석하기 쉽습니다.

프로파일러 자체는 (대상 프로세스가 아니라) 자신이 실행되는 기계에서 약간의 CPU를 소비합니다. 같은 기계에서라면 이는 일반적으로 무시할 만합니다. 원격 프로세스를 프로파일링할 때 네트워크 지연은 대상에 영향을 주지 않습니다.

프로덕션에서의 결과는 데이터 크기, 동시 부하 또는 캐싱 효과의 차이 때문에 개발 환경과 다를 수 있습니다. 이것은 예상되는 일이며, 종종 바로 그것이 여러분이 포착하려는 것입니다.

### 플랫폼 요구 사항

프로파일러는 스택 트레이스를 포착하기 위해 대상 프로세스의 메모리를 읽습니다. 이를 위해서는 대부분의 운영 체제에서 상승된 권한이 필요합니다.

**Linux**

리눅스에서, 프로파일러는 `ptrace`나 `process_vm_readv`를 사용하여 대상 프로세스의 메모리를 읽습니다. 일반적으로 다음 중 하나가 필요합니다:

- root로 실행
- `CAP_SYS_PTRACE` 캐퍼빌리티 보유
- Yama ptrace 스코프 조정: `/proc/sys/kernel/yama/ptrace_scope`

기본 ptrace_scope인 1은 ptrace를 부모 프로세스로만 제한합니다. 같은 사용자가 소유한 모든 프로세스에 연결할 수 있게 하려면 0으로 설정하세요:

```sh
echo 0 | sudo tee /proc/sys/kernel/yama/ptrace_scope
```

**macOS**

macOS에서, 프로파일러는 `task_for_pid()`를 사용하여 대상 프로세스에 접근합니다. 다음 중 하나가 필요합니다:

- root로 실행
- 프로파일러 바이너리가 `com.apple.security.cs.debugger` 자격(entitlement)을 가지고 있을 것
- 시스템 무결성 보호(System Integrity Protection, SIP)가 비활성화되어 있을 것 (권장하지 않음)

**Windows**

윈도우에서, 프로파일러가 다른 프로세스의 메모리를 읽으려면 관리자 권한이나 `SeDebugPrivilege` 권한이 필요합니다.

### 버전 호환성

프로파일러와 대상 프로세스는 같은 파이썬 부 버전을 실행해야 합니다 (예를 들어, 둘 다 파이썬 3.15). 파이썬 3.14에서 파이썬 3.15 프로세스에 연결하는 것은 지원되지 않습니다.

시험판 파이썬 버전에는 추가 제한이 적용됩니다: 프로파일러나 대상 중 하나라도 시험판(알파, 베타 또는 출시 후보)을 실행하고 있으면, 둘 다 정확히 같은 버전을 실행해야 합니다.

자유 스레드 파이썬 빌드의 경우, 프로파일러는 자유 스레드 빌드에서 표준 빌드로 연결할 수 없으며, 그 반대도 마찬가지입니다.

## 샘플링 구성

다양한 출력 형식과 시각화 옵션을 살펴보기 전에, 샘플링 과정 자체를 구성하는 방법을 이해하는 것이 중요합니다. 프로파일러는 샘플을 얼마나 자주 수집할지, 프로파일링을 얼마나 오래 실행할지, 어떤 스레드를 관찰할지, 각 샘플에 어떤 추가 컨텍스트를 포착할지를 제어하는 여러 옵션을 제공합니다.

기본 구성은 대부분의 사용 사례에 잘 맞습니다:

| 옵션 | 기본값 |
| --- | --- |
| `--sampling-rate` / `-r`의 기본값 | 1 kHz |
| `--duration` / `-d`의 기본값 | 완료될 때까지 실행 |
| `--all-threads` / `-a`의 기본값 | 메인 스레드만 |
| `--native`의 기본값 | `<native>` 프레임 없음 (C 코드 시간은 호출자에게 귀속됨) |
| `--no-gc`의 기본값 | 가비지 수거가 활성 상태일 때 `<GC>` 프레임이 포함됨 |
| `--mode`의 기본값 | 벽시계 모드 (모든 샘플을 기록함) |
| `--realtime-stats`의 기본값 | 비활성화됨 |
| `--subprocesses`의 기본값 | 비활성화됨 |
| `--blocking`의 기본값 | 비활성화됨 (비 블로킹 샘플링) |

### 샘플링 속도와 지속 시간

가장 기본적인 두 매개변수는 샘플링 속도와 지속 시간입니다. 이 둘이 함께 프로파일링 세션 동안 몇 개의 샘플이 수집될지 결정합니다.

[`--sampling-rate`](#cmdoption-profiling.sampling-r) 옵션([`-r`](#cmdoption-profiling.sampling-r))은 샘플을 얼마나 자주 수집할지 설정합니다. 기본값은 1 kHz(초당 1,000개의 샘플)입니다:

```sh
python -m profiling.sampling run -r 20khz script.py
```

속도가 높을수록 프로파일러의 CPU 사용량이 약간 늘어나는 대신 더 많은 샘플을 포착하고 더 세분화된 데이터를 제공합니다. 속도가 낮을수록 프로파일러의 오버헤드가 줄어들지만 수명이 짧은 함수를 놓칠 수 있습니다. 대부분의 응용 프로그램에서 기본 속도는 정확도와 오버헤드 사이에 좋은 균형을 제공합니다.

[`--duration`](#cmdoption-profiling.sampling-d) 옵션([`-d`](#cmdoption-profiling.sampling-d))은 프로파일링할 시간을 초 단위로 설정합니다. 기본적으로 프로파일링은 대상 프로세스가 종료되거나 인터럽트될 때까지 계속됩니다:

```sh
python -m profiling.sampling run -d 60 script.py
```

지속 시간을 지정하는 것은 오래 실행되는 프로세스에 연결할 때나 프로파일링을 특정 시간대로 제한하고 싶을 때 유용합니다. 스크립트를 프로파일링할 때는 완료될 때까지 실행하는 기본 동작이 보통 여러분이 원하는 것입니다.

### 스레드 선택

파이썬 프로그램은 [`threading`](threading.md#module-threading "threading: Thread-based parallelism.") 모듈을 통해 명시적으로든, 스레드 풀을 관리하는 라이브러리를 통해 묵시적으로든, 종종 여러 스레드를 사용합니다.

기본적으로 프로파일러는 메인 스레드만 샘플링합니다. [`--all-threads`](#cmdoption-profiling.sampling-a) 옵션([`-a`](#cmdoption-profiling.sampling-a))은 프로세스의 모든 스레드에 대한 샘플링을 활성화합니다:

```sh
python -m profiling.sampling run -a script.py
```

다중 스레드 프로파일링은 작업이 스레드 간에 어떻게 분산되는지 드러내고, 블록되었거나 기아 상태인 스레드를 식별할 수 있습니다. 각 스레드의 샘플은 출력에서 합쳐지며, 일부 형식에서는 스레드별로 필터링할 수 있습니다. 이 옵션은 동시성 문제를 조사할 때나 작업이 스레드 풀에 분산되어 있을 때 특히 유용합니다.

### 블로킹 모드

기본적으로 Tachyon은 대상 프로세스를 멈추지 않고 그 메모리를 읽습니다. 이 비 블로킹 접근 방식은 대상 응용 프로그램에 사실상 오버헤드를 전혀 주지 않으므로 대부분의 프로파일링 시나리오에 이상적입니다: 프로파일링되는 프로그램은 최고 속도로 실행되며 관찰되고 있다는 사실을 알지 못합니다.

그러나 비 블로킹 샘플링은, 산출 지점 사이를 빠르게 전환하는 제너레이터나 코루틴이 많은 응용 프로그램이나, 한 번의 스택 읽기가 시작되고 끝나는 사이에 함수가 진입하고 빠져나가는 매우 빠르게 변하는 호출 스택을 가진 프로그램에서, 때때로 불완전하거나 일관성 없는 스택 트레이스를 만들 수 있습니다. 그 결과 재구성된 스택은 서로 다른 실행 상태의 프레임이 섞여 있거나 실제로는 존재한 적이 없는 것일 수 있습니다.

이런 경우를 위해, [`--blocking`](#cmdoption-profiling.sampling-blocking) 옵션은 각 샘플 동안 대상 프로세스를 멈춥니다:

```sh
python -m profiling.sampling run --blocking script.py
python -m profiling.sampling attach --blocking 12345
```

블로킹 모드가 활성화되면, 프로파일러는 대상 프로세스를 일시 중단하고, 스택을 읽은 다음, 재개합니다. 이는 포착된 각 스택이 그 순간 프로세스가 하고 있던 일에 대한 실제적이고 일관된 스냅숏을 나타내도록 보장합니다. 그 대가로 대상 프로세스는 반복적으로 일시 정지되기 때문에 더 느리게 실행됩니다.

경고

블로킹 모드에서 매우 높은 샘플 속도(낮은 `--interval` 값)를 사용하지 마세요. 프로세스를 일시 중단하고 재개하는 데는 시간이 걸리며, 샘플링 간격이 너무 짧으면 대상은 실행되는 시간보다 멈춰 있는 시간이 더 길어집니다. 블로킹 모드에서는 1000마이크로초(1밀리초) 이상의 간격을 권장합니다. 기본값인 100마이크로초 간격은 대상 응용 프로그램을 눈에 띄게 느리게 만들 수 있습니다.

프로파일에서 일관성 없는 스택이 관찰될 때만, 특히 제너레이터나 코루틴을 많이 사용하는 코드에서만 블로킹 모드를 사용하세요. 대부분의 응용 프로그램에서 기본 비 블로킹 모드는 대상 프로세스에 영향을 전혀 주지 않고 정확한 결과를 제공합니다.

### 특수 프레임

프로파일러는 각 샘플을 채취하는 순간에 인터프리터가 무엇을 하고 있는지에 대한 추가 컨텍스트를 제공하기 위해 포착된 스택에 인공적인 프레임을 삽입할 수 있습니다. 이러한 합성 프레임은 그렇지 않으면 보이지 않을 서로 다른 유형의 실행을 구별하는 데 도움이 됩니다.

[`--native`](#cmdoption-profiling.sampling-native) 옵션은 파이썬이 C 코드(확장 모듈, 내장 함수 또는 인터프리터 자체)를 호출했음을 나타내는 `<native>` 프레임을 추가합니다:

```sh
python -m profiling.sampling run --native script.py
```

이러한 프레임은 파이썬 코드에서 쓴 시간과 네이티브 라이브러리에서 쓴 시간을 구별하는 데 도움이 됩니다. 이 옵션이 없으면, 네이티브 코드 실행은 그것을 호출한 파이썬 함수의 시간으로 나타납니다. 이는 NumPy나 데이터베이스 드라이버와 같은 C 확장을 많이 사용하는 코드를 최적화할 때 유용합니다.

기본적으로 프로파일러는 가비지 수거가 활성 상태일 때 `<GC>` 프레임을 포함합니다. [`--no-gc`](#cmdoption-profiling.sampling-no-gc) 옵션은 이러한 프레임을 억제합니다:

```sh
python -m profiling.sampling run --no-gc script.py
```

GC 프레임은 가비지 수거가 상당한 시간을 소비하는 프로그램을 식별하는 데 도움이 되며, 이는 최적화할 가치가 있는 메모리 할당 패턴을 나타낼 수 있습니다. `<GC>` 프레임에서 상당한 시간이 보이면, 객체 할당 속도를 조사하거나 객체 풀링을 사용하는 것을 고려하세요.

### 옵코드 인식 프로파일링

[`--opcodes`](#cmdoption-profiling.sampling-opcodes) 옵션은 각 샘플에서 어떤 파이썬 바이트코드 명령어가 실행되고 있는지 포착하는 명령어 수준 프로파일링을 활성화합니다:

```sh
python -m profiling.sampling run --opcodes --flamegraph script.py
```

이 기능은 적응형 특수화 최적화를 포함하여 파이썬의 바이트코드 실행에 대한 가시성을 제공합니다. `LOAD_ATTR`와 같은 일반 명령어가 실행 시간에 `LOAD_ATTR_INSTANCE_VALUE`와 같은 더 효율적인 변형으로 특수화되면, 프로파일러는 특수화된 이름과 기본 명령어를 모두 표시합니다.

옵코드 정보는 여러 출력 형식에 나타납니다:

- **플레임 그래프**: 프레임 위에 마우스를 올리면 바이트코드 명령어 분석이 담긴 툴팁이 표시되어, 그 함수에서 어떤 옵코드가 시간을 소비했는지 보여줍니다
- **히트맵**: 소스 줄마다 펼칠 수 있는 바이트코드 패널이 특수화 백분율과 함께 명령어 분석을 보여줍니다
- **라이브 모드**: 옵코드 패널이 선택한 함수에 대한 명령어 수준 통계를 보여주며, 키보드 탐색으로 접근할 수 있습니다
- **Gecko 형식**: 옵코드 전환이 Firefox Profiler 타임라인에서 구간 마커로 출력됩니다

이 수준의 세부 정보는 특히 다음에 유용합니다:

- 파이썬의 적응형 특수화가 성능에 미치는 영향 이해
- 최적화의 이점을 얻을 수 있는 핫 바이트코드 명령어 식별
- 명령어 수준에서 서로 다른 코드 패턴의 효과 분석
- 바이트코드 수준에서 발생하는 성능 문제 디버깅

[`--opcodes`](#cmdoption-profiling.sampling-opcodes) 옵션은 [`--live`](#cmdoption-profiling.sampling-live), [`--flamegraph`](#cmdoption-profiling.sampling-flamegraph), [`--heatmap`](#cmdoption-profiling.sampling-heatmap), [`--gecko`](#cmdoption-profiling.sampling-gecko) 형식과 호환됩니다. 옵코드 정보를 저장하기 위해 추가 메모리가 필요하고 샘플링 성능이 약간 떨어질 수 있지만, 파이썬의 실행 모델에 대한 전례 없는 가시성을 제공합니다.

### 실시간 통계

[`--realtime-stats`](#cmdoption-profiling.sampling-realtime-stats) 옵션은 프로파일링 중에 샘플링 속도 통계를 표시합니다:

```sh
python -m profiling.sampling run --realtime-stats script.py
```

이것은 실제로 달성한 샘플링 속도를 보여주는데, 프로파일러가 따라가지 못하면 요청한 것보다 낮을 수 있습니다. 이 통계는 프로파일링이 올바르게 작동하고 있고 충분한 샘플이 수집되고 있는지 확인하는 데 도움이 됩니다. 이러한 지표를 해석하는 방법에 대한 자세한 내용은 [샘플링 효율](#sampling-efficiency)를 참조하세요.

### 서브 프로세스 프로파일링

[`--subprocesses`](#cmdoption-profiling.sampling-subprocesses) 옵션은 대상이 생성한 서브 프로세스의 자동 프로파일링을 활성화합니다:

```sh
python -m profiling.sampling run --subprocesses script.py
python -m profiling.sampling attach --subprocesses 12345
```

활성화되면, 프로파일러는 대상 프로세스의 자식 프로세스 생성을 감시합니다. 새로운 파이썬 자식 프로세스가 감지되면, 그것을 프로파일링하기 위해 별도의 프로파일러 인스턴스가 자동으로 생성됩니다. 이는 [`multiprocessing`](multiprocessing.md#module-multiprocessing "multiprocessing: Process-based parallelism."), [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management."), [`ProcessPoolExecutor`](concurrent.futures.md#concurrent.futures.ProcessPoolExecutor "concurrent.futures.ProcessPoolExecutor")를 사용하는 [`concurrent.futures`](concurrent.futures.md#module-concurrent.futures "concurrent.futures: Execute computations concurrently using threads or processes.") 또는 다른 프로세스 생성 메커니즘을 사용하는 응용 프로그램에 유용합니다.

worker_pool.py

```python
from concurrent.futures import ProcessPoolExecutor
import math

def compute_factorial(n):
    total = 0
    for i in range(50):
        total += math.factorial(n)
    return total

if __name__ == "__main__":
    numbers = [5000 + i * 100 for i in range(50)]
    with ProcessPoolExecutor(max_workers=4) as executor:
        results = list(executor.map(compute_factorial, numbers))
    print(f"Computed {len(results)} factorials")
```

```sh
python -m profiling.sampling run --subprocesses --flamegraph worker_pool.py
```

이것은 메인 프로세스와 각 작업자 프로세스에 대해 별도의 플레임 그래프를 생성합니다: `flamegraph_<main_pid>.html`, `flamegraph_<worker1_pid>.html` 등입니다.

각 서브 프로세스는 자신만의 출력 파일을 갖습니다. 파일명은 지정된 출력 경로(또는 기본값)에 서브 프로세스의 프로세스 ID를 덧붙여 만들어집니다:

- `-o profile.html`을 지정하면, 서브 프로세스는 `profile_12345.html`, `profile_12346.html` 등을 생성합니다
- 기본 출력을 사용하면, 서브 프로세스는 `flamegraph_12345.html`과 같은 파일이나 `heatmap_12345`와 같은 디렉터리를 생성합니다
- (기본적으로 표준 출력으로 나가는) pstats 형식의 경우, 서브 프로세스는 `profile_12345.pstats`와 같은 파일을 생성합니다

서브 프로세스 프로파일러는 대부분의 샘플링 옵션(샘플링 속도, 지속 시간, 스레드 선택, 네이티브 프레임, GC 프레임, 비동기 인식 모드, 출력 형식)을 부모로부터 상속합니다. 손자와 그 이후의 자손을 포함하여 모든 파이썬 자손 프로세스가 재귀적으로 프로파일링됩니다.

서브 프로세스 감지는 대상 프로세스의 새로운 자손을 주기적으로 검색하고, 프로세스 메모리에서 파이썬 런타임 구조체를 탐색하여 각 새 프로세스가 파이썬 프로세스인지 확인하는 방식으로 작동합니다. 비 파이썬 서브 프로세스(셸 명령이나 외부 도구 등)는 무시됩니다.

많은 프로세스를 생성하는 프로그램에서 자원이 고갈되는 것을 막기 위해 동시 서브 프로세스 프로파일러는 100개로 제한됩니다. 이 제한에 도달하면, 추가 서브 프로세스는 프로파일링되지 않고 경고가 인쇄됩니다.

[`--subprocesses`](#cmdoption-profiling.sampling-subprocesses) 옵션은 [`--live`](#cmdoption-profiling.sampling-live) 모드와 호환되지 않습니다. 라이브 모드는 여러 개의 동시 프로파일러 화면을 수용할 수 없는 대화형 터미널 인터페이스를 사용하기 때문입니다.

### 샘플링 효율

샘플링 효율 지표는 수집된 데이터의 품질을 평가하는 데 도움이 됩니다. 이러한 지표는 프로파일러의 터미널 출력과 플레임 그래프 사이드바에 나타납니다.

**샘플링 효율**은 샘플 시도 중 성공한 비율입니다. 각 샘플 시도는 메모리에서 대상 프로세스의 호출 스택을 읽습니다. 컨텍스트 전환 중이거나 인터프리터가 내부 구조체를 갱신하는 중일 때처럼, 읽는 순간에 프로세스가 일관성 없는 상태에 있으면 시도가 실패할 수 있습니다. 효율이 낮으면 프로파일러가 요청된 샘플링 속도를 따라가지 못했음을 나타낼 수 있으며, 이는 종종 시스템 부하나 지나치게 공격적인 간격 설정 때문입니다.

**놓친 샘플**은 예상되는 샘플 중 수집되지 않은 비율입니다. 구성된 간격과 지속 시간을 기준으로, 프로파일러는 일정한 수의 샘플을 수집할 것으로 예상합니다. 예를 들어 시스템에 부하가 많이 걸렸을 때처럼 프로파일러가 일정보다 뒤처지면 일부 샘플을 놓칠 수 있습니다. 놓친 샘플의 비율이 작은 것은 정상이며 프로파일의 통계적 정확도에 큰 영향을 주지 않습니다.

두 지표 모두 정보 제공용입니다. 일부 시도가 실패하거나 샘플을 놓치더라도, 충분한 샘플이 수집되었다면 프로파일은 통계적으로 여전히 유효합니다. 프로파일러는 실제로 포착된 샘플 수를 보고하므로, 이를 사용하여 데이터가 분석에 충분한지 판단할 수 있습니다.

## 프로파일링 모드

샘플링 프로파일러는 어떤 샘플을 기록할지 제어하는 네 가지 모드를 지원합니다. 모드는 프로파일이 무엇을 측정하는지 결정합니다: 총 경과 시간, CPU 실행 시간, 전역 인터프리터 록을 보유한 시간 또는 예외 처리입니다.

### 벽시계 모드

벽시계 모드([`--mode`](#cmdoption-profiling.sampling-mode)`=wall`)는 스레드가 무엇을 하고 있는지와 관계없이 모든 샘플을 포착합니다. 이것이 기본 모드이며, 프로그램 실행 중에 시간이 어디에서 흘러가는지에 대한 완전한 그림을 제공합니다:

```sh
python -m profiling.sampling run --mode=wall script.py
```

벽시계 모드에서는 스레드가 파이썬 코드를 활발히 실행하고 있든, I/O를 기다리고 있든, 록에 블록되어 있든, 잠들어 있든 샘플이 기록됩니다. 이 때문에 벽시계 프로파일링은 기다리는 데 쓴 시간을 포함하여 프로그램의 전체 시간 분포를 이해하는 데 이상적입니다.

프로그램이 I/O 연산, 네트워크 호출 또는 잠자기에 상당한 시간을 쓴다면, 벽시계 모드는 이러한 대기를 호출하는 함수에 귀속된 시간으로 표시합니다. 종단 간 지연 시간을 최적화할 때는 종종 바로 이것이 여러분이 원하는 것입니다.

### CPU 모드

CPU 모드([`--mode`](#cmdoption-profiling.sampling-mode)`=cpu`)는 스레드가 실제로 CPU 코어에서 실행되고 있을 때만 샘플을 기록합니다:

```sh
python -m profiling.sampling run --mode=cpu script.py
```

스레드가 잠들어 있거나, I/O에 블록되어 있거나, 록을 기다리는 동안 채취된 샘플은 버려집니다. 결과 프로파일은 유휴 시간을 걸러내고 CPU 사이클이 어디에서 소비되는지 보여줍니다.

CPU 모드는 I/O 대기에 방해받지 않고 계산 핫스폿에 집중하고 싶을 때 유용합니다. 프로그램이 계산과 네트워크 호출을 번갈아 수행한다면, CPU 모드는 어떤 계산 부분이 가장 비용이 큰지 드러냅니다.

### 벽시계 프로파일과 CPU 프로파일 비교하기

벽시계 모드와 CPU 모드 프로파일을 모두 실행하면 함수의 시간이 계산에 쓰이는지 대기에 쓰이는지 드러낼 수 있습니다.

함수가 두 프로파일 모두에서 두드러지게 나타나면, 그것은 CPU를 활발히 사용하는 진짜 계산 핫스폿입니다. 최적화는 알고리즘 개선이나 더 효율적인 코드에 집중해야 합니다.

함수가 벽시계 모드에서는 높지만 CPU 모드에서는 낮거나 없으면, I/O에 묶여 있거나 대기 중인 것입니다. 이 함수는 대부분의 시간을 네트워크, 디스크, 록 또는 잠자기를 기다리는 데 씁니다. 여기서는 CPU 최적화가 도움이 되지 않습니다. 대신 비동기 I/O, 커넥션 풀링 또는 대기 시간 줄이기를 고려하세요.

```python
import time

def do_sleep():
    time.sleep(2)

def do_compute():
    sum(i**2 for i in range(1000000))

if __name__ == "__main__":
    do_sleep()
    do_compute()
```

```sh
python -m profiling.sampling run --mode=wall script.py  # do_sleep ~98%, do_compute ~1%
python -m profiling.sampling run --mode=cpu script.py   # do_sleep absent, do_compute dominates
```

### GIL 모드

GIL 모드([`--mode`](#cmdoption-profiling.sampling-mode)`=gil`)는 스레드가 파이썬의 전역 인터프리터 록을 보유하고 있을 때만 샘플을 기록합니다:

```sh
python -m profiling.sampling run --mode=gil script.py
```

GIL은 파이썬 바이트코드를 실행하는 동안에만 보유됩니다. 파이썬이 C 확장을 호출하거나, I/O 연산을 수행하거나, 네이티브 코드를 실행할 때는 일반적으로 GIL이 해제됩니다. 이는 GIL 모드가 네이티브 라이브러리에서 쓴 시간을 걸러내고, 특별히 파이썬 코드를 실행하는 데 쓴 시간을 효과적으로 측정한다는 것을 뜻합니다.

다중 스레드 프로그램에서, GIL 모드는 어떤 코드가 다른 스레드의 파이썬 바이트코드 실행을 막고 있는지 드러냅니다. 한 번에 하나의 스레드만 GIL을 보유할 수 있으므로, GIL 모드 프로파일에 자주 나타나는 함수가 인터프리터를 독점하고 있는 것입니다.

GIL 모드는 “어떤 함수가 GIL을 독점하고 있는가?”와 “왜 다른 스레드들이 기아 상태인가?” 같은 질문에 답하는 데 도움이 됩니다. 단일 스레드 프로그램에서도 파이썬 실행 시간을 C 확장이나 I/O에서 쓴 시간과 구별하는 데 유용할 수 있습니다.

```python
import hashlib

def hash_work():
    # C extension - releases GIL during computation
    for _ in range(200):
        hashlib.sha256(b"data" * 250000).hexdigest()

def python_work():
    # Pure Python - holds GIL during computation
    for _ in range(3):
        sum(i**2 for i in range(1000000))

if __name__ == "__main__":
    hash_work()
    python_work()
```

```sh
python -m profiling.sampling run --mode=cpu script.py  # hash_work ~42%, python_work ~38%
python -m profiling.sampling run --mode=gil script.py  # hash_work ~5%, python_work ~60%
```

### 예외 모드

예외 모드(`--mode=exception`)는 스레드에 활성 예외가 있을 때만 샘플을 기록합니다:

```sh
python -m profiling.sampling run --mode=exception script.py
```

샘플은 두 가지 상황에서 기록됩니다: 예외가 (`raise` 이후 잡히기 전에) 호출 스택 위로 전파되고 있을 때, 또는 예외 정보가 스레드 상태에 아직 남아 있는 `except` 블록 안에서 코드가 실행되고 있을 때입니다.

다음 예제는 어떤 코드 영역이 포착되는지 보여줍니다:

```python
def example():
    try:
        raise ValueError("error")    # Captured: exception being raised
    except ValueError:
        process_error()              # Captured: inside except block
    finally:
        cleanup()                    # NOT captured: exception already handled

def example_propagating():
    try:
        try:
            raise ValueError("error")
        finally:
            cleanup()                # Captured: exception propagating through
    except ValueError:
        pass

def example_no_exception():
    try:
        do_work()
    finally:
        cleanup()                    # NOT captured: no exception involved
```

`finally` 블록은 예외가 그것을 통해 활발히 전파되고 있을 때만 포착된다는 점에 유의하세요. `except` 블록의 실행이 끝나면, 파이썬은 뒤따르는 `finally` 블록을 실행하기 전에 예외 정보를 지웁니다. 마찬가지로, (예외가 발생하지 않은) 정상 실행 중에 실행되는 `finally` 블록은 예외 상태가 없으므로 포착되지 않습니다.

이 모드는 프로그램이 에러를 처리하는 데 어디에서 시간을 쓰는지 이해하는 데 유용합니다. 예외 처리는 흐름 제어에 예외를 사용하는 코드(이터레이터의 `StopIteration` 등)나 많은 에러 조건을 처리하는 응용 프로그램(연결 실패를 처리하는 네트워크 서버 등)에서 상당한 오버헤드의 원인이 될 수 있습니다.

예외 모드는 “예외를 처리하는 데 얼마나 많은 시간을 쓰는가?”와 “어떤 예외 처리기가 가장 비용이 큰가?” 같은 질문에 답하는 데 도움이 됩니다. 많은 예외를 잡아서 처리하는 코드에서, 그 예외들이 우아하게 처리되더라도 숨겨진 성능 비용을 드러낼 수 있습니다. 예를 들어, 구문 분석 라이브러리가 형식 에러를 알리기 위해 내부적으로 예외를 사용한다면, 이 모드는 호출하는 코드가 그 예외를 전혀 보지 못하더라도 그 처리기에서 쓴 시간을 포착합니다.

## 출력 형식

프로파일러는 각기 다른 분석 작업 흐름에 적합한 여러 형식으로 출력을 생성합니다. 형식은 명령줄 플래그로 선택하며, 출력은 형식에 따라 표준 출력, 파일 또는 디렉터리로 나갑니다.

### pstats 형식

pstats 형식([`--pstats`](#cmdoption-profiling.sampling-pstats))은 결정론적 프로파일러가 생성하는 것과 비슷한 텍스트 표를 생성합니다. 이것이 기본 출력 형식입니다:

```sh
python -m profiling.sampling run script.py
python -m profiling.sampling run --pstats script.py
```

[![Tachyon pstats 터미널 출력](../../../python/_images/tachyon-pstats.png.webp)](../../../python/_images/tachyon-pstats.png.webp)

pstats 형식은 함수 핫스폿, 샘플 수, 시간 추정치를 보여주는 색상으로 구분된 표로 프로파일링 결과를 표시합니다.

출력은 기본적으로 표준 출력에 나타납니다:

```sh
Profile Stats (Mode: wall):
     nsamples  sample%    tottime (ms)  cumul%   cumtime (ms)  filename:lineno(function)
       234/892    11.7%       234.00     44.6%       892.00    server.py:145(handle_request)
       156/156     7.8%       156.00      7.8%       156.00    <built-in>:0(socket.recv)
        98/421     4.9%        98.00     21.1%       421.00    parser.py:67(parse_message)
```

열은 샘플링 횟수와 추정 시간을 보여줍니다:

- **nsamples**: `direct/cumulative`로 표시됩니다 (예를 들어, `10/50`). 직접(direct) 샘플은 함수가 스택의 맨 위에서 활발히 실행되고 있을 때의 샘플입니다. 누적(cumulative) 샘플은 자신이 호출한 함수를 기다리고 있을 때를 포함하여, 함수가 스택의 어디에든 나타났을 때의 샘플입니다. 함수가 `10/50`으로 표시되면, 10개의 샘플에서 직접 실행되고 있었고 총 50개의 샘플에서 호출 스택에 있었던 것입니다.
- **sample%** 와 **cumul%**: 각각 직접 횟수와 누적 횟수가 전체 샘플에서 차지하는 백분율입니다.
- **tottime**과 **cumtime**: 샘플 수와 프로파일링 지속 시간에 기반한 추정 벽시계 시간입니다. 시간 단위는 크기에 따라 자동으로 선택됩니다: 큰 값은 초, 중간 값은 밀리초, 작은 값은 마이크로초입니다.

출력에는 각 열을 설명하는 범례와 다음을 강조하는 흥미로운 함수 요약이 포함됩니다:

- **핫스폿(Hot spots)**: 직접/누적 샘플 비율이 높은(비율이 1.0에 가까운) 함수입니다. 이러한 함수는 피호출자를 기다리기보다는 자신의 코드를 실행하는 데 대부분의 시간을 씁니다. 높은 비율은 CPU 시간이 실제로 소비되는 곳을 나타냅니다.
- **간접 호출(Indirect calls)**: 누적 샘플과 직접 샘플의 차이가 큰 함수입니다. 이들은 다른 함수에 작업을 위임하는 조율 함수입니다. 스택에 자주 나타나지만 맨 위에 있는 경우는 드뭅니다.
- **호출 확대(Call magnification)**: 누적 샘플이 직접 샘플을 훨씬 초과하는(누적/직접 배수가 높은) 함수입니다. 이들은 여러 호출 체인의 깊은 곳에 나타나는, 자주 중첩되는 함수입니다.

범례와 요약 섹션을 모두 억제하려면 [`--no-summary`](#cmdoption-profiling.sampling-no-summary)를 사용하세요.

pstats 출력을 표준 출력 대신 바이너리 파일에 저장하려면:

```sh
python -m profiling.sampling run -o profile.pstats script.py
```

pstats 형식은 표시를 제어하는 여러 옵션을 지원합니다. [`--sort`](#cmdoption-profiling.sampling-sort) 옵션은 결과를 정렬하는 데 사용되는 열을 결정합니다:

```sh
python -m profiling.sampling run --sort=tottime script.py
python -m profiling.sampling run --sort=cumtime script.py
python -m profiling.sampling run --sort=nsamples script.py
```

[`--limit`](#cmdoption-profiling.sampling-l) 옵션은 출력을 상위 N개의 항목으로 제한합니다:

```sh
python -m profiling.sampling run --limit=30 script.py
```

[`--no-summary`](#cmdoption-profiling.sampling-no-summary) 옵션은 통계표 앞에 나오는 헤더 요약을 억제합니다.

### 축약 스택 형식

축약 스택 형식([`--collapsed`](#cmdoption-profiling.sampling-collapsed))은 고유한 호출 스택마다 한 줄씩, 그 스택이 몇 번 샘플링되었는지에 대한 횟수와 함께 생성합니다:

```sh
python -m profiling.sampling run --collapsed script.py
```

출력은 다음과 같습니다:

```text
main;process_data;parse_json;decode_utf8 42
main;process_data;parse_json 156
main;handle_request;send_response 89
```

각 줄은 호출 스택을 맨 아래부터 맨 위까지 나타내는 세미콜론으로 구분된 함수 이름들과, 그 뒤의 공백과 샘플 수로 이루어집니다. 이 형식은 외부 플레임 그래프 도구, 특히 Brendan Gregg의 `flamegraph.pl` 스크립트와의 호환성을 위해 설계되었습니다.

축약 스택에서 플레임 그래프를 생성하려면:

```sh
python -m profiling.sampling run --collapsed script.py > stacks.txt
flamegraph.pl stacks.txt > profile.svg
```

결과 SVG는 모든 웹 브라우저에서 볼 수 있으며, 클릭하여 특정 호출 경로로 확대할 수 있는 대화형 시각화를 제공합니다.

### 플레임 그래프 형식

플레임 그래프 형식([`--flamegraph`](#cmdoption-profiling.sampling-flamegraph))은 대화형 플레임 그래프 시각화가 담긴 독립적인 HTML 파일을 생성합니다:

```sh
python -m profiling.sampling run --flamegraph script.py
python -m profiling.sampling run --flamegraph -o profile.html script.py
```

[![Tachyon 대화형 플레임 그래프](../../../python/_images/tachyon-flamegraph.png.webp)](../../../python/_images/tachyon-flamegraph.png.webp)

플레임 그래프 시각화는 호출 스택을 중첩된 사각형으로 표시하며, 너비는 소비한 시간에 비례합니다. 사이드바에는 실행 시간 통계, GIL 지표, 핫스폿 함수가 표시됩니다.

[대화형 예제를 사용해 보세요](https://docs.python.org/3.15/library/_static/tachyon-example-flamegraph.html.html)!

출력 파일을 지정하지 않으면, 프로파일러는 프로세스 ID를 기반으로 파일명을 생성합니다 (예를 들어, `flamegraph_12345.html`).

생성된 HTML 파일은 외부 종속성이 필요하지 않으며 웹 브라우저에서 직접 열 수 있습니다. 시각화는 호출 스택을 중첩된 사각형으로 표시하며, 너비는 소비한 시간에 비례합니다. 사각형 위에 마우스를 올리면 소스 코드 컨텍스트를 포함하여 그 함수에 대한 세부 정보가 표시되고, 클릭하면 호출 트리의 그 부분이 확대됩니다.

플레임 그래프 인터페이스에는 다음이 포함됩니다:

- 프로파일 요약, 스레드 통계, 샘플링 효율 지표([샘플링 효율](#sampling-efficiency)를 참조하세요), 상위 핫스폿 함수를 보여주는 사이드바
- 함수 이름 일치와 `file.py:42` 줄 패턴을 모두 지원하는 검색 기능
- 드롭다운을 통한 스레드별 필터링
- 어두운/밝은 테마 전환 (환경 설정은 세션 간에 저장됨)
- 현재 보기를 저장하기 위한 SVG 내보내기

스레드 통계 섹션은 실행 시간 동작 지표를 보여줍니다:

- **GIL Held**: 스레드가 전역 인터프리터 록을 보유한 (파이썬 코드를 활발히 실행하는) 샘플의 백분율
- **GIL Released**: 어떤 스레드도 GIL을 보유하지 않은 샘플의 백분율
- **Waiting GIL**: 스레드가 GIL을 획득하려고 기다리고 있던 샘플의 백분율
- **GC**: 가비지 수거 중인 샘플의 백분율

이러한 통계는 GIL 경합을 식별하고 파이썬 실행, 네이티브 코드, 대기 사이에 시간이 어떻게 분배되는지 이해하는 데 도움이 됩니다.

플레임 그래프는 깊은 호출 스택을 식별하고 시간 소비의 계층 구조를 이해하는 데 특히 효과적입니다. 맨 위의 넓은 사각형은 직접 또는 피호출자를 통해 상당한 시간을 소비하는 함수를 나타냅니다.

#### 차등 플레임 그래프

차등 플레임 그래프는 두 프로파일링 실행을 비교하여 성능이 어디에서 변했는지 강조합니다. 이는 코드 변경으로 생긴 성능 저하를 식별하고 최적화가 의도한 효과를 달성했는지 검증하는 데 도움이 됩니다:

```sh
# Capture baseline profile
python -m profiling.sampling run --binary -o baseline.bin script.py

# After modifying code, generate differential flamegraph
python -m profiling.sampling run --diff-flamegraph baseline.bin -o diff.html script.py
```

시각화는 현재 시간 소비를 보여주는 프레임 너비로 현재 프로파일을 그린 다음, 각 함수가 기준선에 비해 어떻게 변했는지 나타내도록 색상을 적용합니다.

**색상 구분**:

- **빨간색**: 더 많은 시간을 소비하는 함수(성능 저하)입니다. 밝은 색조는 완만한 증가를 나타내고, 어두운 색조는 심각한 성능 저하를 나타냅니다.
- **파란색**: 더 적은 시간을 소비하는 함수(개선)입니다. 밝은 색조는 완만한 감소를, 어두운 색조는 상당한 속도 향상을 나타냅니다.
- **회색**: 변화가 아주 작거나 없습니다.
- **보라색**: 기준선에 없는 새로운 함수입니다.

프레임 색상은 피호출자를 포함하는 누적 시간이 아니라 **직접 시간**(함수가 스택의 맨 위에서 활발히 실행되고 있던 시간)의 변화를 나타냅니다. 프레임 위에 마우스를 올리면 기준선 시간, 현재 시간, 변화 백분율을 포함한 비교 세부 정보가 표시됩니다.

일부 호출 경로는 프로파일 사이에서 완전히 사라질 수 있습니다. 이를 **제거된 스택(elided stacks)**이라고 하며, 최적화가 코드 경로를 제거하거나 특정 분기가 더는 실행되지 않을 때 발생합니다. 제거된 스택이 있으면 elided 토글이 나타나, 기본 차등 보기와 제거된 경로만 (보라색으로) 보여주는 제거 전용 보기 사이를 전환할 수 있습니다.

### Gecko 형식

Gecko 형식([`--gecko`](#cmdoption-profiling.sampling-gecko))은 Firefox Profiler와 호환되는 JSON 출력을 생성합니다:

```sh
python -m profiling.sampling run --gecko script.py
python -m profiling.sampling run --gecko -o profile.json script.py
```

[Firefox Profiler](https://profiler.firefox.com)는 원래 Firefox 자체를 프로파일링하기 위해 만들어진 정교한 웹 기반 도구입니다. 타임라인 보기, 호출 트리 탐색, 마커 시각화를 포함하여 기본 플레임 그래프를 넘어서는 기능을 제공합니다. 자세한 사용 지침은 [Firefox Profiler 설명서](https://profiler.firefox.com/docs/#/)를 참조하세요.

출력을 사용하려면, 브라우저에서 Firefox Profiler를 열고 JSON 파일을 로드하세요. 이 프로파일러는 전적으로 클라이언트 측에서 실행되므로, 프로파일링 데이터가 여러분의 기계를 떠나는 일은 없습니다.

Gecko 형식은 GIL 상태와 CPU 활동에 대한 추가 메타데이터를 자동으로 수집하여, 파이썬의 스레딩 모델에 특화된 분석 기능을 가능하게 합니다. 프로파일러는 Firefox Profiler 타임라인에서 색깔 있는 띠로 나타나는 구간 마커를 출력합니다:

- **GIL 마커**: 스레드가 전역 인터프리터 록을 보유하거나 해제하는 시점을 보여줍니다
- **CPU 마커**: 스레드가 CPU에서 실행 중인 때와 유휴 상태인 때를 보여줍니다
- **코드 유형 마커**: 파이썬 코드와 네이티브(C 확장) 코드를 구별합니다
- **GC 마커**: 가비지 수거 활동을 나타냅니다

이런 이유로 Gecko 형식에서는 [`--mode`](#cmdoption-profiling.sampling-mode) 옵션을 사용할 수 없으며, 관련된 모든 데이터가 자동으로 포착됩니다.

[![Firefox Profiler의 Call Tree 보기](../../../python/_images/tachyon-gecko-calltree.png.webp)](../../../python/_images/tachyon-gecko-calltree.png.webp)

Call Tree 보기는 샘플 수와 백분율을 포함한 전체 호출 계층 구조를 보여줍니다. 사이드바는 선택한 함수에 대해 실행 시간과 샘플 분포를 포함한 자세한 통계를 표시합니다.

[![Firefox Profiler의 Flame Graph 보기](../../../python/_images/tachyon-gecko-flamegraph.png.webp)](../../../python/_images/tachyon-gecko-flamegraph.png.webp)

Flame Graph 시각화는 호출 스택을 중첩된 사각형으로 보여줍니다. 함수 이름은 호출 계층 구조에서 볼 수 있습니다.

[![옵코드가 있는 Firefox Profiler의 Marker Chart](../../../python/_images/tachyon-gecko-opcodes.png.webp)](../../../python/_images/tachyon-gecko-opcodes.png.webp)

Marker Chart는 CPU 상태, GIL 상태, 옵코드를 포함한 구간 마커를 표시합니다. `--opcodes`를 활성화하면, `BINARY_OP_ADD_FLOAT`, `CALL_PY_EXACT_ARGS`, `CALL_LIST_APPEND` 같은 바이트코드 명령어가 시간에 따른 실행을 보여주는 마커로 나타납니다.

### 히트맵 형식

히트맵 형식([`--heatmap`](#cmdoption-profiling.sampling-heatmap))은 소스 줄 수준에서 샘플 수를 보여주는 대화형 HTML 시각화를 생성합니다:

```sh
python -m profiling.sampling run --heatmap script.py
python -m profiling.sampling run --heatmap -o my_heatmap script.py
```

[![Tachyon 히트맵 시각화](../../../python/_images/tachyon-heatmap.png.webp)](../../../python/_images/tachyon-heatmap.png.webp)

히트맵은 샘플 수를 소스 코드 위에 직접 겹쳐서 보여줍니다. 줄은 차가운 색(적은 샘플)에서 뜨거운 색(많은 샘플)까지 색상으로 구분됩니다. 탐색 버튼(▲▼)으로 호출자와 피호출자 사이를 이동할 수 있습니다.

단일 파일을 생성하는 다른 형식과 달리, 히트맵 출력은 프로파일링된 각 소스 파일에 대한 HTML 파일이 담긴 디렉터리를 생성합니다. 출력 경로를 지정하지 않으면 디렉터리 이름은 `heatmap_PID`가 됩니다.

히트맵 시각화는 각 줄에서 몇 개의 샘플이 수집되었는지 나타내는 색상 그라데이션과 함께 소스 코드를 표시합니다. 핫 라인(많은 샘플)은 따뜻한 색으로 나타나고, 콜드 라인(샘플이 적거나 없음)은 차가운 색으로 나타납니다. 이 보기는 정확히 어떤 코드 줄이 시간 소비의 원인인지 찾아내는 데 도움이 됩니다.

히트맵 인터페이스는 여러 대화형 기능을 제공합니다:

- **색상 모드**: “Self Time”(직접 실행)과 “Total Time”(호출한 함수에서의 시간을 포함하는 누적 시간) 사이를 전환합니다
- **콜드 코드 필터링**: 모든 줄을 표시하거나 샘플이 있는 줄만 표시합니다
- **호출 그래프 탐색**: 각 줄은 코드의 실행 경로를 추적할 수 있게 하는 탐색 버튼(호출자는 ▲, 피호출자는 ▼)을 표시합니다. 한 줄에서 여러 함수를 호출했거나 여러 함수가 그 줄을 호출했으면, 모든 선택지를 샘플 수와 함께 보여주는 메뉴가 나타납니다.
- **스크롤 미니맵**: 파일 전체의 열 분포를 보여주는 세로 개요입니다
- **계층적 색인**: 파일을 유형(stdlib, site-packages, project)별로 정리하고 폴더별 집계 샘플 수를 표시합니다
- **어두운/밝은 테마**: 환경 설정이 세션 간에 저장되는 전환 기능입니다
- **줄 링크**: 줄 번호를 클릭하여 공유할 수 있는 URL을 만듭니다

[`--opcodes`](#cmdoption-profiling.sampling-opcodes)로 옵코드 수준 프로파일링이 활성화되면, 각 핫 라인을 펼쳐 어떤 바이트코드 명령어가 시간을 소비했는지 볼 수 있습니다:

[![바이트코드 패널이 펼쳐진 히트맵](../../../python/_images/tachyon-heatmap-with-opcodes.png.webp)](../../../python/_images/tachyon-heatmap-with-opcodes.png.webp)

핫 라인을 펼치면 특수화된 변형을 포함하여 실행된 바이트코드 명령어가 드러납니다. 패널은 명령어별 샘플 수와 그 줄의 전체 특수화 백분율을 보여줍니다.

[대화형 예제를 사용해 보세요](https://docs.python.org/3.15/library/_static/tachyon-example-heatmap.html.html)!

히트맵은 어떤 파일에 성능 문제가 있는지는 알지만 구체적인 줄을 식별해야 할 때 특히 유용합니다. 많은 개발자가 이 형식을 선호하는데, 소스 코드에 직접 대응되어 읽고 탐색하기 쉽기 때문입니다. 작은 스크립트와 집중적인 분석의 경우, 히트맵은 계층적 시각화를 해석할 필요 없이 정확히 어디에 시간이 쓰이는지 보여주는 직관적인 보기를 제공합니다.

### 바이너리 형식

바이너리 형식([`--binary`](#cmdoption-profiling.sampling-binary))은 프로파일링 데이터를 효율적으로 저장하기 위한 간결한 바이너리 파일을 생성합니다:

```sh
python -m profiling.sampling run --binary -o profile.bin script.py
python -m profiling.sampling attach --binary -o profile.bin 12345
```

[`--compression`](#cmdoption-profiling.sampling-compression) 옵션은 데이터 압축을 제어합니다:

- `auto`(기본값): 사용할 수 있으면 zstd 압축을 사용하고, 그렇지 않으면 압축하지 않습니다
- `zstd`: zstd 압축을 강제합니다 ([`compression.zstd`](compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 지원이 필요합니다)
- `none`: 압축을 비활성화합니다

```sh
python -m profiling.sampling run --binary --compression=zstd -o profile.bin script.py
```

바이너리 프로파일을 분석하려면, [replay 명령](#replay-command)을 사용하여 플레임 그래프나 pstats 출력과 같은 다른 형식으로 변환하세요.

## 기록 및 재생 작업 흐름

바이너리 형식을 replay 명령과 결합하면 데이터 포착과 분석을 분리하는 기록 후 재생 작업 흐름이 가능해집니다. 프로파일링 중에 시각화를 생성하는 대신, 원시 데이터를 간결한 바이너리 파일로 포착하고 나중에 다른 형식으로 변환합니다.

이 접근 방식에는 세 가지 주요 이점이 있습니다:

- 시각화를 위한 자료 구조를 만드는 작업이 재생할 때까지 미루어지므로 샘플링이 더 빠르게 실행됩니다.
- 한 번의 바이너리 포착을 다시 프로파일링하지 않고 여러 출력 형식으로 변환할 수 있습니다: 빠른 개요에는 pstats, 시각적 탐색에는 플레임 그래프, 줄 수준의 세부 사항에는 히트맵을 사용합니다.
- 바이너리 파일은 간결하고 동료와 공유하기 쉬우며, 동료는 이를 원하는 형식으로 변환할 수 있습니다.

일반적인 작업 흐름은 다음과 같습니다:

```sh
# Capture profile in production or during tests
python -m profiling.sampling attach --binary -o profile.bin 12345

# Later, analyze with different formats
python -m profiling.sampling replay profile.bin
python -m profiling.sampling replay --flamegraph -o profile.html profile.bin
python -m profiling.sampling replay --heatmap -o heatmap profile.bin
```

## 라이브 모드

라이브 모드([`--live`](#cmdoption-profiling.sampling-live))는 시스템 프로세스를 위한 `top` 명령과 비슷하게, 프로파일링 데이터에 대한 터미널 기반 실시간 보기를 제공합니다:

```sh
python -m profiling.sampling run --live script.py
python -m profiling.sampling attach --live 12345
```

[![모든 스레드를 보여주는 Tachyon 라이브 모드](../../../python/_images/tachyon-live-mode-2.svg)](../../../python/_images/tachyon-live-mode-2.svg)

라이브 모드는 실시간 프로파일링 통계를 표시하며, 다중 스레드 응용 프로그램에서 여러 스레드의 데이터를 합쳐서 보여줍니다.

새 샘플이 도착하면 화면이 계속 갱신되어 현재 가장 핫한 함수를 보여줍니다. 이 모드에는 유닉스 계열 시스템에서는 사용할 수 있지만 윈도우에서는 사용할 수 없는 [`curses`](curses.md#module-curses "curses: An interface to the curses library, providing portable terminal handling.") 모듈이 필요합니다. 터미널은 최소 60열 너비에 12줄 높이여야 하며, 더 큰 터미널에서는 더 많은 열을 표시합니다.

헤더에는 가장 핫한 상위 3개의 함수, 샘플링 효율 지표, 스레드 상태 통계(GIL 보유 백분율, CPU 사용량, GC 시간)가 표시됩니다. 기본 표에는 함수 통계가 표시되며 현재 정렬된 열은 화살표(▼)로 나타냅니다.

[`--opcodes`](#cmdoption-profiling.sampling-opcodes)가 활성화되면, 기본 표 아래에 추가 옵코드 패널이 나타나 현재 선택한 함수에 대한 명령어 수준 통계를 보여줍니다. 이 패널은 특수화된 변형과 그 기본 옵코드를 포함하여 어떤 바이트코드 명령어가 가장 자주 실행되고 있는지 표시합니다.

[![옵코드 패널이 있는 Tachyon 라이브 모드](../../../python/_images/tachyon-live-mode-1.svg)](../../../python/_images/tachyon-live-mode-1.svg)

`--opcodes`가 활성화된 라이브 모드는 선택한 함수에 대한 바이트코드 명령어 분석이 담긴 옵코드 패널을 보여줍니다.

### 키보드 명령

라이브 모드 안에서는 키보드 명령으로 화면을 제어합니다:

**`q`**
  프로파일러를 종료하고 셸로 돌아갑니다.

**`s` / `S`**
  정렬 순서를 앞으로/뒤로 순환합니다 (샘플 수, 백분율, 총 시간, 누적 백분율, 누적 시간).

**`p`**
  화면 갱신을 일시 정지하거나 재개합니다. 화면이 일시 정지된 동안에도 샘플링은 백그라운드에서 계속되므로, 데이터 수집을 멈추지 않고 화면을 고정하여 결과를 살펴볼 수 있습니다.

**`r`**
  모든 통계를 재설정하고 새로 시작합니다. 우발적인 데이터 손실을 막기 위해 프로파일링이 끝난 후에는 비활성화됩니다.

**`/`**
  이름으로 함수를 검색하는 필터 모드로 들어갑니다. 필터는 파일명과 함수 이름에 대해 대소문자를 구분하지 않는 부분 문자열 일치를 사용합니다. 패턴을 입력하고 Enter를 눌러 적용하거나 Escape를 눌러 취소하세요. 글롭 패턴과 정규식은 지원되지 않습니다.

**`c`**
  현재 필터를 지우고 모든 함수를 다시 표시합니다.

**`t`**
  모든 스레드를 합쳐서 보기와 스레드별 통계 보기 사이를 전환합니다. 스레드별 모드에서는 사용 가능한 스레드 중 현재 위치를 보여주는 스레드 카운터(예를 들어, `1/4`)가 나타납니다.

**`←` `→` 또는 `↑` `↓`**
  스레드별 보기에서 스레드 사이를 이동합니다. 마지막 스레드에서 첫 번째 스레드로, 또 그 반대로 순환하며 이동합니다.

**`+` / `-`**
  화면 새로 고침 속도를 높이거나 낮춥니다. 범위는 0.05초(20 Hz, 매우 빠른 반응)에서 1.0초(1 Hz, 더 낮은 오버헤드)까지입니다. 새로 고침 속도가 빠를수록 CPU를 더 많이 사용합니다. 기본값은 0.1초(10 Hz)입니다.

**`x`**
  시간이 지남에 따라 함수가 더 핫해지는지 식는지 보여주는 추세 표시기를 켜거나 끕니다. 활성화하면, 각 갱신을 이전 갱신과 비교하여 증가하는 지표는 녹색으로, 감소하는 지표는 빨간색으로 나타납니다.

**`h` 또는 `?`**
  사용할 수 있는 모든 명령이 담긴 도움말 화면을 표시합니다.

**`j` / `k` (또는 `Up` / `Down`)**
  (`--opcodes`가 활성화되었을 때) 옵코드 패널의 옵코드 항목을 탐색합니다. 이 키들은 현재 선택한 함수에 대한 명령어 수준 통계를 스크롤합니다.

프로파일링이 끝나면(지속 시간이 만료되거나 대상 프로세스가 종료되면), 화면에 “PROFILING COMPLETE” 배너가 표시되고 최종 결과가 고정됩니다. 종료하려고 `q`를 누르기 전에는 여전히 결과를 탐색, 정렬, 필터링할 수 있습니다.

라이브 모드는 파일 출력을 생성하는 대신 대화형 터미널 인터페이스를 사용하므로 출력 형식 옵션([`--collapsed`](#cmdoption-profiling.sampling-collapsed), [`--flamegraph`](#cmdoption-profiling.sampling-flamegraph) 등)과 호환되지 않습니다.

## 비동기 인식 프로파일링

[`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.")를 사용하는 프로그램을 위해, 프로파일러는 원시 파이썬 프레임이 아니라 태스크 구조를 기반으로 호출 스택을 재구성하는 비동기 인식 모드([`--async-aware`](#cmdoption-profiling.sampling-async-aware))를 제공합니다:

```sh
python -m profiling.sampling run --async-aware async_script.py
```

비동기 코드의 표준 프로파일링은 혼란스러울 수 있습니다. 물리적 호출 스택은 종종 코루틴의 논리적 흐름이 아니라 이벤트 루프 내부를 보여주기 때문입니다. 비동기 인식 모드는 어떤 태스크가 실행 중인지 추적하고 `await` 체인을 반영하는 스택을 제시하여 이 문제를 해결합니다.

```python
import asyncio

async def fetch(url):
    await asyncio.sleep(0.1)
    return url

async def main():
    for _ in range(50):
        await asyncio.gather(fetch("a"), fetch("b"), fetch("c"))

if __name__ == "__main__":
    asyncio.run(main())
```

```sh
python -m profiling.sampling run --async-aware --flamegraph -o out.html script.py
```

참고

비동기 인식 프로파일링을 하려면 대상 프로세스에 [`asyncio`](asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 모듈이 로드되어 있어야 합니다. 스크립트가 asyncio를 임포트하기 전에 프로파일링하면, 비동기 인식 모드는 태스크 정보를 포착할 수 없습니다.

### 비동기 모드

[`--async-mode`](#cmdoption-profiling.sampling-async-mode) 옵션은 어떤 태스크가 프로파일에 나타나는지 제어합니다:

```sh
python -m profiling.sampling run --async-aware --async-mode=running async_script.py
python -m profiling.sampling run --async-aware --async-mode=all async_script.py
```

[`--async-mode`](#cmdoption-profiling.sampling-async-mode)`=running`(기본값)을 사용하면, 현재 CPU에서 실행 중인 태스크만 프로파일링됩니다. 이는 프로그램이 어디에서 활발히 시간을 쓰는지 보여주며, 성능 분석을 위한 일반적인 선택입니다.

[`--async-mode`](#cmdoption-profiling.sampling-async-mode)`=all`을 사용하면, 일시 중단된(I/O, 록 또는 다른 태스크를 기다리는) 태스크도 포함됩니다. 이 모드는 프로그램이 무엇을 기다리고 있는지 이해하는 데 유용하지만, 일시 중단된 모든 태스크가 각 샘플에 나타나므로 더 큰 프로파일을 생성합니다.

### 태스크 마커와 스택 재구성

비동기 인식 프로파일에서는 asyncio 태스크 사이의 경계를 표시하는 `<task>` 프레임이 보입니다. 이것은 태스크 구조를 보여주기 위해 프로파일러가 삽입한 합성 프레임입니다. 이러한 프레임에서는 태스크 이름이 함수 이름으로 나타납니다.

태스크가 다른 태스크를 기다리면, 프로파일러는 `await` 관계를 따라가며 논리적 호출 체인을 재구성합니다. “리프” 태스크(현재 다른 태스크가 기다리고 있지 않은 태스크)만 자신의 스택 항목을 생성합니다. 다른 태스크가 기다리고 있는 태스크는 대신 자신을 기다리는 태스크의 스택 일부로 나타납니다.

태스크를 기다리는 태스크가 여러 개이면(태스크 그래프의 다이아몬드 패턴), 프로파일러는 결정론적으로 부모 하나를 선택하고 태스크 마커에 부모의 수를 주석으로 표시합니다. 예를 들어 `MyTask (2 parents)`와 같습니다. 이것은 다른 실행 경로가 존재하지만 이 특정 스택에는 표시되지 않음을 나타냅니다.

### 옵션 제한

비동기 인식 모드는 다른 스택 재구성 메커니즘을 사용하며 다음과 호환되지 않습니다: [`--native`](#cmdoption-profiling.sampling-native), [`--no-gc`](#cmdoption-profiling.sampling-no-gc), [`--all-threads`](#cmdoption-profiling.sampling-a), 그리고 [`--mode`](#cmdoption-profiling.sampling-mode)`=cpu`나 `--mode``=gil`.

## 명령 줄 인터페이스

참고용 전체 명령줄 인터페이스입니다.

### 전역 옵션

**run**
  파이썬 스크립트나 모듈을 실행하고 프로파일링합니다.

**attach**
  실행 중인 프로세스에 PID로 연결하여 프로파일링합니다.

**dump**
  실행 중인 프로세스의 파이썬 스택에 대한 일회성 스냅숏 하나를 인쇄합니다.

**replay**
  바이너리 프로파일 파일을 다른 출력 형식으로 변환합니다.

### 덤프 옵션

다음 옵션은 `dump` 하위 명령에 적용됩니다:

**-a, --all-threads**
  메인 스레드만이 아니라 대상 프로세스의 모든 스레드를 덤프합니다.

**--native**
  비 파이썬 코드에 대한 `<native>` 프레임을 포함합니다.

**--no-gc**
  활성 상태의 가비지 수거에 대한 `<GC>` 프레임을 제외합니다.

**--opcodes**
  사용할 수 있으면 바이트코드 옵코드 이름을 표시합니다.

**--async-aware**
  asyncio 응용 프로그램에 대해 `await` 경계를 넘어 스택을 재구성합니다.

**--async-mode <mode>**
  비동기 스택 모드: `running`(실행 중인 태스크만) 또는 `all`(대기 중인 태스크를 포함한 모든 태스크)입니다. `dump`의 기본값은 `all`입니다. [`--async-aware`](#cmdoption-profiling.sampling-async-aware)가 필요합니다.

**--blocking**
  스택을 읽는 동안 대상 프로세스의 모든 스레드를 일시 정지합니다.

### 샘플링 옵션

**-r <rate>, --sampling-rate <rate>**
  샘플링 속도입니다 (예를 들어, `10000`, `10khz`, `10k`). 기본값: `1khz`.

**-d <seconds>, --duration <seconds>**
  초 단위 프로파일링 지속 시간입니다. 기본값: 완료될 때까지 실행합니다.

**-a, --all-threads**
  메인 스레드만이 아니라 모든 스레드를 샘플링합니다.

**--realtime-stats**
  프로파일링 중에 샘플링 통계를 표시합니다.

**--native**
  비 파이썬 코드에 대한 `<native>` 프레임을 포함합니다.

**--no-gc**
  가비지 수거에 대한 `<GC>` 프레임을 제외합니다.

**--async-aware**
  asyncio 프로그램에 대한 비동기 인식 프로파일링을 활성화합니다.

**--opcodes**
  명령어 수준 프로파일링을 위해 바이트코드 옵코드 정보를 수집합니다. 특수화를 포함하여 어떤 바이트코드 명령어가 실행되고 있는지 보여줍니다. `--live`, `--flamegraph`, `--heatmap`, `--gecko` 형식과만 호환됩니다.

**--subprocesses**
  서브 프로세스도 프로파일링합니다. 각 서브 프로세스는 자신만의 프로파일러 인스턴스와 출력 파일을 갖습니다. `--live`와 호환되지 않습니다.

**--blocking**
  각 샘플 동안 대상 프로세스를 일시 정지합니다. 이는 대상을 느리게 만드는 비용으로 일관된 스택 트레이스를 보장합니다. 영향을 최소화하려면 더 긴 간격(1000 µs 이상)과 함께 사용하세요. 자세한 내용은 [블로킹 모드](#blocking-mode)를 참조하세요.

### 모드 옵션

**--mode <mode>**
  샘플링 모드: `wall`(기본값), `cpu`, `gil` 또는 `exception`. `cpu`, `gil`, `exception` 모드는 `--async-aware`와 호환되지 않습니다.

**--async-mode <mode>**
  비동기 프로파일링 모드: `running`(기본값) 또는 `all`. `--async-aware`가 필요합니다.

### 출력 옵션

**--pstats**
  pstats 통계를 생성합니다. 이것이 기본값입니다. 표준 출력에 쓸 때 출력은 텍스트 표이고, [`-o`](#cmdoption-profiling.sampling-o)를 사용하면 바이너리 pstats 파일입니다.

**--collapsed**
  외부 플레임 그래프 도구를 위한 축약 스택 형식을 생성합니다.

**--flamegraph**
  독립적인 HTML 플레임 그래프를 생성합니다.

**--diff-flamegraph <baseline.bin>**
  기준선 바이너리 프로파일과 비교하는 차등 플레임 그래프를 생성합니다.

**--gecko**
  Firefox Profiler용 Gecko JSON 형식을 생성합니다.

**--heatmap**
  줄 수준 샘플 수가 담긴 HTML 히트맵을 생성합니다.

**--binary**
  나중에 `replay` 명령으로 변환하기 위한 고성능 바이너리 형식을 생성합니다.

**--compression <type>**
  바이너리 형식의 압축: `auto`(사용할 수 있으면 zstd를 사용, 기본값), `zstd` 또는 `none`.

**-o <path>, --output <path>**
  출력 파일이나 디렉터리 경로입니다. 기본 동작은 형식에 따라 다릅니다: [`--pstats`](#cmdoption-profiling.sampling-pstats)는 텍스트 표를 표준 출력으로 인쇄하고, `-o`는 바이너리 pstats 파일을 씁니다. 다른 형식은 `<format>_<PID>.<ext>`라는 이름의 파일을 생성합니다 (예를 들어, `flamegraph_12345.html`). [`--heatmap`](#cmdoption-profiling.sampling-heatmap)은 `heatmap_<PID>`라는 이름의 디렉터리를 만듭니다.

**--browser**
  HTML 출력([`--flamegraph`](#cmdoption-profiling.sampling-flamegraph)와 [`--heatmap`](#cmdoption-profiling.sampling-heatmap))을 생성한 후 기본 웹 브라우저에서 자동으로 엽니다. [`--subprocesses`](#cmdoption-profiling.sampling-subprocesses)로 프로파일링할 때는 메인 프로세스만 브라우저를 열며, 서브 프로세스의 출력은 절대 자동으로 열리지 않습니다.

### pstats 표시 옵션

이 옵션들은 pstats 형식 출력에만 적용됩니다.

**--sort <key>**
  정렬 순서: `nsamples`, `tottime`, `cumtime`, `sample-pct`, `cumul-pct`, `nsamples-cumul` 또는 `name`. 기본값: `nsamples`.

**-l <count>, --limit <count>**
  표시할 최대 항목 수입니다. 기본값: 15.

**--no-summary**
  출력에서 범례와 흥미로운 함수 요약(Summary of Interesting Functions) 섹션을 생략합니다.

### run 명령 옵션

**-m, --module**
  대상을 스크립트 경로가 아니라 모듈 이름으로 취급합니다.

**--live**
  일괄 프로파일링 대신 대화형 터미널 인터페이스를 시작합니다.

더 보기

**[`profiling`](profiling.md#module-profiling "profiling: Python profiling tools for performance analysis.")**
  파이썬 프로파일링 도구의 개요와 프로파일러 선택에 관한 지침.

**[`profiling.tracing`](profiling.tracing.md#module-profiling.tracing "profiling.tracing: Deterministic tracing profiler for Python programs.")**
  정확한 호출 횟수와 시간 측정을 위한 결정론적 추적 프로파일러.

**[`pstats`](pstats.md#module-pstats "pstats: Statistics object for analyzing profiler output.")**
  프로파일 데이터에 대한 통계 분석.

**[Firefox Profiler](https://profiler.firefox.com)**
  Gecko 형식 출력을 받아들이는 웹 기반 프로파일러. 자세한 사용법은 [설명서](https://profiler.firefox.com/docs/#/)를 참조하세요.

**[FlameGraph](https://github.com/brendangregg/FlameGraph)**
  축약 스택 형식에서 플레임 그래프를 생성하는 도구.
