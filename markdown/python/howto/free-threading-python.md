<!-- 원문: https://docs.python.org/3.15/howto/free-threading-python.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 자유 스레딩에 대한 파이썬 지원

3.13 릴리스부터 CPython은 [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)(GIL)이 비활성화된 [자유 스레딩](../glossary.md#term-free-threading)이라는 파이썬 빌드를 지원합니다. 자유 스레드 실행은 사용 가능한 CPU 코어에서 스레드를 병렬로 실행하여 사용 가능한 처리 능력을 완전히 활용할 수 있게 합니다. 모든 소프트웨어가 자동으로 혜택을 받는 것은 아니지만, 스레딩을 염두에 두고 설계된 프로그램은 다중 코어 하드웨어에서 더 빠르게 실행됩니다.

일부 제삼자 패키지, 특히 [확장 모듈](../glossary.md#term-extension-module)이 있는 패키지는 자유 스레드 빌드에서 사용할 준비가 되지 않았을 수 있으며, [GIL](../glossary.md#term-GIL)을 다시 활성화합니다.

이 문서는 자유 스레딩이 파이썬 코드에 미치는 영향을 설명합니다. 자유 스레드 빌드를 지원하는 C 확장을 작성하는 방법에 대한 정보는 [자유 스레딩을 위한 C API 확장 지원](free-threading-extensions.md#freethreading-extensions-howto)를 참조하세요.

더 보기

자유 스레드 파이썬에 대한 전반적인 설명은 [**PEP 703**](https://peps.python.org/pep-0703/) - Making the Global Interpreter Lock Optional in CPython을 참조하세요.

## 설치

파이썬 3.13부터, 공식 macOS와 윈도우 설치 프로그램은 자유 스레드 파이썬 바이너리 설치를 선택적으로 지원합니다. 설치 프로그램은 <https://www.python.org/downloads/> 에서 구할 수 있습니다.

다른 플랫폼에 대한 정보는 커뮤니티에서 관리하는 자유 스레드 파이썬 설치 안내서인 [자유 스레드 파이썬 설치하기](https://py-free-threading.github.io/installing-cpython/)를 참조하세요.

소스에서 CPython을 빌드할 때, 자유 스레드 파이썬 인터프리터를 빌드하려면 [`--disable-gil`](../using/configure.md#cmdoption-disable-gil) 구성 옵션을 사용해야 합니다.

## 자유 스레드 파이썬 식별하기

현재 인터프리터가 자유 스레딩을 지원하는지 확인하려면, [`python -VV`](../using/cmdline.md#cmdoption-V)와 [`sys.version`](../library/sys.md#sys.version "sys.version")에 “free-threading build”가 포함되어 있는지 보면 됩니다. 새로운 [`sys._is_gil_enabled()`](../library/sys.md#sys._is_gil_enabled "sys._is_gil_enabled") 함수를 사용하면 실행 중인 프로세스에서 GIL이 실제로 비활성화되었는지 확인할 수 있습니다.

`sysconfig.get_config_var("Py_GIL_DISABLED")` 구성 변수를 사용하면 빌드가 자유 스레딩을 지원하는지 판단할 수 있습니다. 변수가 `1`로 설정되어 있으면, 빌드가 자유 스레딩을 지원합니다. 이것이 빌드 구성과 관련된 결정에 권장되는 메커니즘입니다.

## 자유 스레드 파이썬의 전역 인터프리터 록

CPython의 자유 스레드 빌드는 환경 변수 [`PYTHON_GIL`](../using/cmdline.md#envvar-PYTHON_GIL)이나 명령줄 옵션 [`-X gil`](../using/cmdline.md#cmdoption-X)을 사용하여 런타임에 선택적으로 GIL을 활성화한 상태로 실행하는 것을 지원합니다.

자유 스레딩을 지원한다고 명시적으로 표시되지 않은 C-API 확장 모듈을 임포트할 때도 GIL이 자동으로 활성화될 수 있습니다. 이 경우 경고가 인쇄됩니다.

개별 패키지 설명서 외에, 다음 웹사이트들은 인기 있는 패키지의 자유 스레딩 지원 상태를 추적합니다:

- <https://py-free-threading.github.io/tracking/>
- <https://hugovk.github.io/free-threaded-wheels/>

## 스레드 안전

CPython의 자유 스레드 빌드는 파이썬 수준에서 GIL이 활성화된 기본 빌드와 비슷한 스레드 안전 동작을 제공하는 것을 목표로 합니다. [`dict`](../builtins/stdtypes.md#dict "dict"), [`list`](../builtins/stdtypes.md#list "list"), [`set`](../builtins/stdtypes.md#set "set")과 같은 내장형은 내부 록을 사용하여 GIL과 비슷하게 동작하는 방식으로 동시 수정으로부터 보호합니다. 내장형이 제공하는 보장은 [스레드 안전 보장](../builtins/threadsafety.md#threadsafety)를 참조하세요.

참고

가능하면 내장형의 내부 록에 의존하는 대신 [`threading.Lock`](../library/threading.md#threading.Lock "threading.Lock")이나 다른 동기화 프리미티브를 사용하는 것이 좋습니다.

## 알려진 제한 사항

이 섹션에서는 자유 스레드 CPython 빌드의 알려진 제한 사항을 설명합니다.

### 불멸화

자유 스레드 빌드에서, 일부 객체는 [불멸](../glossary.md#term-immortal)입니다. 불멸 객체는 할당 해제되지 않으며 절대 수정되지 않는 참조 횟수를 갖습니다. 이는 효율적인 다중 스레드 확장을 방해하는 참조 횟수 경합을 피하기 위한 것입니다.

3.14 릴리스부터, 불멸화는 다음으로 제한됩니다:

- 코드 상수: 숫자 리터럴, 문자열 리터럴, 그리고 다른 상수로 구성된 튜플 리터럴.
- [`sys.intern()`](../library/sys.md#sys.intern "sys.intern")으로 인턴 된 문자열.

### 프레임 객체(Frame objects)

프레임이 현재 다른 스레드에서 실행 중이면 [프레임](../reference/datamodel.md#frame-objects) 객체에서 [`frame.f_locals`](../reference/datamodel.md#frame.f_locals "frame.f_locals")에 접근하는 것은 안전하지 않으며, 그렇게 하면 인터프리터가 충돌할 수 있습니다.

### 이터레이터

일반적으로 여러 스레드에서 같은 이터레이터 객체에 동시에 접근하는 것은 스레드 안전하지 않으며, 스레드에서 요소가 중복되거나 누락될 수 있습니다.

### 단일 스레드 성능

자유 스레드 빌드는 GIL이 활성화된 기본 빌드와 비교하여 파이썬 코드를 실행할 때 추가 오버헤드가 있습니다. 오버헤드의 양은 작업 부하와 하드웨어에 따라 다릅니다. pyperformance 벤치마크 스위트에서, 평균 오버헤드는 macOS aarch64의 약 1%에서 x86-64 리눅스 시스템의 8%에 이릅니다.

## 동작 변경 사항

이 섹션에서는 자유 스레드 빌드에서 CPython의 동작 변경 사항을 설명합니다.

### 컨텍스트 변수

자유 스레드 빌드에서, 플래그 [`thread_inherit_context`](../library/sys.md#sys.flags.thread_inherit_context "sys.flags.thread_inherit_context")는 기본적으로 참으로 설정되며, 이로 인해 [`threading.Thread`](../library/threading.md#threading.Thread "threading.Thread")로 만들어진 스레드는 [`start()`](../library/threading.md#threading.Thread.start "threading.Thread.start") 호출자의 [`Context()`](../library/contextvars.md#contextvars.Context "contextvars.Context") 사본으로 시작합니다. GIL이 활성화된 기본 빌드에서는 플래그의 기본값이 거짓이므로 스레드는 빈 `Context()`로 시작합니다.

### 경고 필터

자유 스레드 빌드에서, 플래그 [`context_aware_warnings`](../library/sys.md#sys.flags.context_aware_warnings "sys.flags.context_aware_warnings")는 기본적으로 참으로 설정됩니다. GIL이 활성화된 기본 빌드에서는 플래그의 기본값이 거짓입니다. 플래그가 참이면 [`warnings.catch_warnings`](../library/warnings.md#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자는 경고 필터에 컨텍스트 변수를 사용합니다. 플래그가 거짓이면 `catch_warnings`는 전역 필터 리스트를 수정하며, 이는 스레드 안전하지 않습니다. 자세한 내용은 [`warnings`](../library/warnings.md#module-warnings "warnings: Issue warning messages and control their disposition.") 모듈을 참조하세요.

### 증가한 메모리 사용량

자유 스레드 빌드는 일반적으로 기본 빌드보다 더 많은 메모리를 사용합니다. 여기에는 여러 가지 이유가 있으며, 대부분 설계 결정 때문입니다.

#### 인턴 된 모든 문자열은 불멸입니다

최신 파이썬 버전(버전 2.3부터)에서는, 문자열을 인턴 하더라도(예를 들어 [`sys.intern()`](../library/sys.md#sys.intern "sys.intern")으로) 불멸이 되지 않습니다. 대신, 그 문자열에 대한 마지막 참조가 사라지면, 인턴 된 문자열 테이블에서 제거됩니다. 자유 스레드 빌드에서는 그렇지 않으며, 인턴 된 모든 문자열은 불멸이 되어 인터프리터 종료 때까지 살아남습니다.

#### 비 GC 객체의 객체 헤더가 더 큽니다

자유 스레드 빌드는 다른 [`PyObject`](https://docs.python.org/3.15/c-api/structures.html#c.PyObject "PyObject") 구조체를 사용합니다. 기본 빌드처럼 `PyObject` 구조체 앞에 GC 관련 정보를 할당하는 대신, GC 관련 정보가 일반 객체 헤더의 일부입니다. 예를 들어, AMD64 플랫폼에서 `None`은 기본 빌드에서는 16바이트를 사용하지만 자유 스레드 빌드에서는 32바이트를 사용합니다. 자유 스레드 빌드는 GC 정보에 추가 공간을 사용하지 않으므로, GC 객체(가령 딕셔너리와 리스트)는 두 빌드에서 크기가 같습니다.

#### QSBR은 메모리 해제를 지연시킬 수 있습니다

록 없는 자료 구조를 안전하게 구현하기 위해, 정지 상태 기반 회수(QSBR, quiescent state-based reclamation)라고 하는 안전한 메모리 회수(SMR, safe memory reclamation) 체계가 사용됩니다. 이는 록 없는 접근을 허용하는 자료 구조를 뒷받침하는 메모리가 QSBR을 사용한다는 뜻이며, QSBR은 메모리를 즉시 해제하지 않고 해제 연산을 미룹니다. 이러한 자료 구조의 두 가지 예는 리스트 객체와 딕셔너리 키 객체입니다. QSBR이 구현되는 방식에 대한 자세한 내용은 CPython 소스 트리의 `InternalDocs/qsbr.md`를 참조하세요. [`gc.collect()`](../library/gc.md#gc.collect "gc.collect")를 실행하면 QSBR이 보유하고 있는 모든 메모리가 실제로 해제되어야 합니다. QSBR이 메모리를 해제하더라도, 하부 메모리 할당자가 그 메모리를 OS에 즉시 반환하지 않을 수 있으므로 프로세스의 상주 집합 크기(RSS)가 줄어들지 않을 수 있음에 유의하십시오.

#### mimalloc 할당자와 pymalloc 비교

기본 빌드는 일반적으로 작은 할당(512바이트 이하)에 “pymalloc” 메모리 할당자를 사용합니다. 자유 스레드 빌드는 pymalloc을 사용하지 않고 “mimalloc” 할당자를 사용하여 모든 파이썬 객체를 할당합니다. pymalloc 할당자에는 메모리 사용량을 낮게 유지하는 데 도움이 되는 다음과 같은 특성이 있습니다: 할당된 블록당 적은 오버헤드, 효과적인 메모리 단편화 방지, 운영 체제로의 빠른 여유 메모리 반환. mimalloc 할당자도 이러한 측면에서 상당히 우수하지만 오버헤드가 좀 더 있을 수 있습니다.

자유 스레드 빌드에서, mimalloc은 여러 개의 분리된 힙(현재 네 개)에서 메모리를 관리합니다. 예를 들어, GC를 지원하는 모든 객체는 자체 힙에서 할당됩니다. 분리된 힙을 사용한다는 것은 한 힙의 여유 메모리를 다른 힙을 사용하는 할당에 사용할 수 없다는 뜻입니다. 또한, 일부 힙은 힙을 뒷받침하는 메모리(mimalloc 용어로 “페이지”라고 합니다)를 해제할 때 QSBR(정지 상태 기반 회수)을 사용하도록 구성됩니다. QSBR을 사용하면 한 페이지의 모든 메모리 블록이 해제되는 시점과, 새로운 할당을 위해서든 OS로 돌려주기 위해서든 메모리 페이지가 해제되는 시점 사이에 지연이 생깁니다.

mimalloc 할당자는 해제된 메모리를 OS로 반환하는 것도 미룹니다. 환경 변수 `MIMALLOC_PURGE_DELAY`를 `0`으로 설정하여 그 지연을 줄일 수 있습니다. 이렇게 하면 할당자의 성능이 떨어질 가능성이 있음에 유의하십시오.

#### 자유 스레드 참조 횟수 계산은 객체의 수명을 더 길게 만들 수 있습니다

기본 빌드에서는, 객체의 참조 횟수가 0에 도달하면 일반적으로 할당 해제됩니다. 자유 스레드 빌드는 “편향된 참조 횟수 계산(biased reference counting)”을 사용하며, 현재 스레드가 “소유한” 객체에는 빠른 경로를, 다른 객체에는 느린 경로를 사용합니다. 자세한 내용은 [**PEP 703**](https://peps.python.org/pep-0703/)을 참조하세요. 객체의 참조 횟수가 “대기열에 들어간(queued)” 상태가 될 때마다, 할당 해제가 미뤄질 수 있습니다. 대기열에 들어간 상태는 바이트코드 평가기의 “eval breaker” 섹션에서 해소됩니다.

자유 스레드 빌드는 “지연된 참조 횟수 계산(deferred reference counting)”이라고 하는 다른 참조 횟수 계산 모드도 허용합니다. 이 모드는 객체별로 플래그를 설정하여 활성화됩니다. 지연된 참조 횟수 계산은 다음 형에 대해 활성화됩니다:

- 모듈 객체
- 모듈 최상위 수준 함수
- 클래스 스코프에 정의된 클래스 메서드
- 디스크립터 객체
- [`threading.local`](../library/threading.md#threading.local "threading.local")로 만들어진 스레드 로컬 객체

지연된 참조 횟수 계산이 활성화되면, 파이썬 함수 스택에서의 참조는 참조 횟수에 더해지지 않습니다. 이 방식은 참조 횟수 계산의 오버헤드를 줄이며, 여러 스레드에서 사용되는 객체에 특히 그렇습니다. 스택 참조는 세지 않으므로, 지연된 참조 횟수 계산을 사용하는 객체는 내부 참조 횟수가 0이 되어도 즉시 해제되지 않습니다. 대신, 다음 GC 실행에서 검사하고, 그 객체에 대한 스택 참조가 발견되지 않으면 해제됩니다. 이는 이러한 객체가 일반적인 경우처럼 참조 횟수가 0이 될 때가 아니라 GC에 의해 해제된다는 뜻입니다.

#### 스레드별 참조 횟수 계산은 객체 해제를 지연시킬 수 있습니다

자주 공유되는 객체의 참조 횟수 필드에 대한 경합을 피하기 위해, 자유 스레드 빌드는 선택된 몇 가지 객체 형에 “스레드별 참조 횟수 계산(per-thread reference counting)”도 사용합니다. 하나의 공유 참조 횟수를 갱신하는 대신, 각 스레드는 객체에 할당된 고유한 id로 인덱싱되는 자체 로컬 참조 횟수 배열을 유지합니다. 진짜 참조 횟수는 객체의 로컬 횟수가 0으로 떨어질 때 스레드별 횟수를 합산해야만 계산됩니다. 스레드별 참조 횟수 계산은 현재 다음에 사용됩니다:

- 힙 형 객체 (파이썬에서 만들어진 클래스)
- 코드 객체
- 모듈 객체의 `__dict__`

객체를 할당 해제하기 전에 스레드별 횟수를 객체에 다시 병합해야 하므로, 스레드별 참조 횟수 계산을 사용하는 객체는 일반적으로 기본 빌드에서보다 늦게 해제됩니다. 특히, 그러한 객체는 보통 객체를 참조한 스레드가 안전 지점(예를 들어, 바이트코드 평가기의 “eval breaker” 섹션)에 도달하거나 종료할 때까지 해제되지 않습니다. [`gc.collect()`](../library/gc.md#gc.collect "gc.collect")를 실행하면 스레드별 횟수가 병합되어 이러한 객체를 해제할 수 있게 됩니다.
