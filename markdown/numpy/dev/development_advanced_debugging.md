<!-- 원문: https://numpy.org/doc/stable/dev/development_advanced_debugging.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 고급 디버깅 도구

여기까지 왔다면 더 고급 도구를 깊이 살펴보거나 사용하고 싶다는 뜻입니다. 처음 기여하는 사람과 대부분의 일상적인 개발에는 보통 필요하지 않습니다. 이러한 도구는 예를 들어 새 NumPy 릴리스가 가까웠을 때나 크거나 특히 복잡한 변경을 했을 때처럼 더 드물게 사용됩니다.

이 도구 중 일부는 NumPy의 지속적 통합 테스트에서 사용됩니다. 디버깅 도구에서만 발생하는 테스트 실패를 보았다면, 이 안내를 통해 테스트 실패를 로컬에서 재현할 수 있을 것입니다.

이 도구가 모두 정기적으로 사용되는 것은 아니며 일부 시스템에서만 사용할 수 있으므로 차이나 문제, 특이한 점이 있을 수 있습니다. 막히면 기꺼이 도와드리며, 이러한 작업 흐름에 대한 개선이나 제안을 환영합니다.

## 추가 도구로 C 오류 찾기

대부분의 개발에는 [디버깅](development_environment.md#debugging)에 나온 일반적인 디버깅 도구 이상이 필요하지 않습니다. 그러나 예를 들어 메모리 누수는 특히 미묘하거나 범위를 좁히기 어려울 수 있습니다.

대부분의 기여자가 이러한 도구를 실행할 것으로 기대하지는 않습니다. 그러나 다음과 같이 하면 우리가 그러한 문제를 더 쉽게 추적할 수 있습니다.

- 테스트는 오류 경로를 포함한 모든 코드 경로를 다루어야 합니다.
- 짧고 간단한 테스트를 작성하도록 노력하세요. 매우 복잡한 테스트가 있다면 더 간단한 테스트도 추가로 만드는 것을 고려하세요. 어떤 테스트가 문제를 일으키는지만 쉽게 찾을 수 있고 테스트의 어느 줄인지는 찾기 어려운 경우가 많으므로 도움이 될 수 있습니다.
- 데이터를 읽거나 사용한다면 `np.empty`를 절대 사용하지 마세요. [Valgrind](https://valgrind.org/)가 이를 감지하고 오류를 보고합니다. 값이 중요하지 않다면 대신 임의의 값을 생성할 수 있습니다.

이렇게 하면 변경이 릴리스되기 전에 실수를 잡아내는 데 도움이 되며, 부담스러울 수 있는 참조 카운팅 오류를 걱정하지 않아도 됩니다.

### Python 디버그 빌드

Python 디버그 빌드는 예를 들어 Linux 시스템에서 시스템 패키지 관리자를 통해 쉽게 구할 수 있으며, 덜 편리한 형태일 수 있지만 다른 플랫폼에서도 사용할 수 있습니다. 시스템 패키지 관리자에서 Python 디버그 빌드를 쉽게 설치할 수 없다면 [pyenv](https://github.com/pyenv/pyenv)를 사용해 직접 빌드할 수 있습니다. 예를 들어 Python 3.13.3의 디버그 빌드를 설치하고 전역으로 활성화하려면 다음과 같이 합니다:

```python
pyenv install -g 3.13.3
pyenv global 3.13.3
```

`pyenv install`은 소스에서 Python을 빌드하므로 빌드하기 전에 Python의 의존성이 설치되어 있는지 확인해야 합니다. 플랫폼별 설치 안내는 pyenv 문서를 참고하세요. 디버깅 세션에 필요할 수 있는 Python 의존성은 `pip`로 설치할 수 있습니다. *pypi,*에 사용할 수 있는 디버그 휠이 없다면 소스에서 의존성을 빌드하고 그 의존성도 디버그 빌드로 컴파일되도록 해야 합니다.

Python 디버그 빌드는 Python 실행 파일의 이름을 `python` 대신 `pythond`로 하는 경우가 많습니다. Python 디버그 빌드가 설치되어 있는지 확인하려면 예를 들어 `pythond -m sysconfig`를 실행해 Python 실행 파일의 빌드 설정을 얻을 수 있습니다. 디버그 빌드는 `CFLAGS`에 디버그 컴파일러 옵션(예: `-g -Og`)을 넣어 빌드됩니다.

Numpy 테스트나 대화형 터미널을 실행하는 것은 보통 다음과 같이 간단합니다:

```python
python3.8d runtests.py
# or
python3.8d runtests.py --ipython
```

이 명령은 이미 [디버깅](development_environment.md#debugging)에서 언급했습니다.

Python 디버그 빌드는 다음과 같은 도움을 줍니다.

- 그렇지 않으면 임의의 동작을 일으킬 수 있는 버그를 찾습니다. 한 가지 예는 객체가 삭제된 뒤에도 계속 사용되는 경우입니다.
- Python 디버그 빌드를 사용하면 올바른 참조 카운팅을 확인할 수 있습니다. 이는 다음과 같은 추가 명령을 사용해 동작합니다:

  ```python
  sys.gettotalrefcount()
  sys.getallocatedblocks()
  ```
- Python 디버그 빌드를 사용하면 gdb와 다른 C 디버거로 더 쉽게 디버깅할 수 있습니다.

#### `pytest`와 함께 사용하기

Python 디버그 빌드로 테스트 스위트를 실행하기만 해서는 그 자체로 많은 오류를 찾지 못합니다. Python 디버그 빌드의 추가적인 장점은 메모리 누수를 감지할 수 있다는 것입니다.

이를 더 쉽게 해 주는 도구는 [pytest-leaks](https://github.com/abalkin/pytest-leaks)이며 `pip`로 설치할 수 있습니다. 안타깝게도 `pytest` 자체가 메모리를 누수할 수 있지만, 보통 (현재로서는) 다음을 제거하면 좋은 결과를 얻을 수 있습니다:

```python
@pytest.fixture(autouse=True)
def add_np(doctest_namespace):
    doctest_namespace['np'] = numpy

@pytest.fixture(autouse=True)
def env_setup(monkeypatch):
    monkeypatch.setenv('PYTHONHASHSEED', '0')
```

이 내용은 `numpy/conftest.py`에서 제거합니다(새 `pytest-leaks` 버전이나 `pytest` 업데이트에 따라 바뀔 수 있습니다).

이렇게 하면 테스트 스위트의 전부나 일부를 편리하게 실행할 수 있습니다:

```python
python3.8d runtests.py -t numpy/_core/tests/test_multiarray.py -- -R2:3 -s
```

여기서 `-R2:3`은 `pytest-leaks` 명령이고(해당 문서 참고), `-s`는 출력이 인쇄되게 하며 필요할 수 있습니다(일부 버전에서는 캡처된 출력이 누수로 감지되었습니다).

일부 테스트는 참조를 누수하는 것으로 알려져 있으며(심지어 그렇게 설계되어 있으며), 우리는 이를 표시하려고 노력하지만 약간의 오탐을 예상하세요.

### `valgrind`

[Valgrind](https://valgrind.org/)는 특정 메모리 접근 문제를 찾는 강력한 도구이며 복잡한 C 코드에 대해 실행해야 합니다. `valgrind`의 기본적인 사용에는 보통 다음 이상이 필요하지 않습니다:

```python
PYTHONMALLOC=malloc valgrind python runtests.py
```

여기서 `PYTHONMALLOC=malloc`은 python 자체에서 발생하는 오탐을 피하기 위해 필요합니다. 시스템과 valgrind 버전에 따라 더 많은 오탐이 보일 수 있습니다. `valgrind`는 이 중 일부를 무시하는 “suppressions”를 지원하며, Python에는 suppression 파일(그리고 컴파일 시 옵션까지)이 있으므로 필요하다면 도움이 될 수 있습니다.

Valgrind는 다음과 같은 도움을 줍니다.

- 초기화되지 않은 변수/메모리의 사용을 찾습니다.
- 메모리 접근 위반(할당된 메모리 밖을 읽거나 쓰는 것)을 감지합니다.
- *많은* 메모리 누수를 찾습니다. *대부분의* 누수에 대해서는 python 디버그 빌드 방식(과 `pytest-leaks`)이 훨씬 더 민감하다는 점에 유의하세요. 그 이유는 `valgrind`가 메모리가 확실히 손실된 경우만 감지할 수 있기 때문입니다. 만약:

  ```python
  dtype = np.dtype(np.int64)
  arr.astype(dtype=dtype)
  ```

  이 코드에서 `dtype`의 참조 카운팅이 잘못되었다면 이는 버그이지만, `np.dtype(np.int64)`는 항상 같은 객체를 반환하므로 valgrind는 이를 볼 수 없습니다. 그러나 모든 dtype이 싱글턴은 아니므로 다른 입력에 대해서는 메모리를 누수할 수 있습니다. 드물게 NumPy는 Python 메모리 할당자가 아니라 `malloc`을 사용하며, 이는 Python 디버그 빌드에 보이지 않습니다. `malloc`은 보통 피해야 하지만 몇 가지 예외가 있습니다(예: `PyArray_Dims` 구조체는 공개 API이며 Python 할당자를 사용할 수 없습니다).

메모리 누수 감지에 valgrind를 사용하는 것은 느리고 덜 민감하지만 편리할 수 있습니다. 대부분의 프로그램을 수정 없이 valgrind로 실행할 수 있기 때문입니다.

알아 두어야 할 점은 다음과 같습니다.

- Valgrind는 numpy `longdouble`을 지원하지 않습니다. 즉 테스트가 실패하거나 전혀 문제없는 것이 오류로 표시됩니다.
- NumPy 코드를 실행하기 전후에 약간의 오류를 예상하세요.
- 캐시 때문에 오류(특히 메모리 누수)가 감지되지 않거나, 나중에 관련 없는 시점에야 감지될 수 있습니다.

valgrind의 큰 장점은 valgrind 자체 외에 요구 사항이 없다는 것입니다(다만 더 나은 트레이스백을 위해 디버그 빌드를 사용하는 것이 좋을 것입니다).

#### `pytest`와 함께 사용하기

valgrind로 테스트 스위트를 실행할 수 있으며, 몇 가지 테스트에만 관심이 있다면 이것으로 충분할 수 있습니다:

```python
PYTHONMALLOC=malloc valgrind python runtests.py \
 -t numpy/_core/tests/test_multiarray.py -- --continue-on-collection-errors
```

`--continue-on-collection-errors`에 유의하세요. 이 옵션은 누락된 `longdouble` 지원이 실패를 일으키기 때문에 현재 필요합니다(전체 테스트 스위트를 실행하지 않는다면 보통 필요하지 않습니다).

메모리 누수를 감지하려면 `--show-leak-kinds=definite`와 경우에 따라 더 많은 valgrind 옵션도 필요합니다. `pytest-leaks`와 마찬가지로 특정 테스트는 누수하거나 valgrind에서 오류를 일으키는 것으로 알려져 있으며, 그렇게 표시되어 있을 수도 있고 아닐 수도 있습니다.

우리가 개발한 [pytest-valgrind](https://github.com/seberg/pytest-valgrind)는 다음을 수행합니다.

- 각 테스트에 대해 오류를 개별적으로 보고합니다.
- 메모리 누수를 개별 테스트로 좁힙니다(기본적으로 valgrind는 프로그램이 멈춘 뒤에만 메모리 누수를 확인하므로 매우 번거롭습니다).

자세한 정보는 해당 `README`를 참고하세요(NumPy용 명령 예시가 포함되어 있습니다).

### C 디버거

NumPy가 크래시할 때나 NumPy의 저수준 C 또는 C++ 코드를 변경할 때는 더 많은 정보를 얻기 위해 C 디버거에서 Python을 실행하는 것이 편리한 경우가 많습니다. 디버거는 크래시가 발생한 지점의 C 호출 스택을 제공해 인터프리터 크래시(예: 세그멘테이션 오류로 인한)를 이해하는 데 도움을 줄 수 있습니다. 호출 스택은 크래시의 성격을 이해하는 데 귀중한 맥락을 제공하는 경우가 많습니다. C 디버거는 개발 중에도 매우 유용하며, NumPy의 C 구현을 대화형으로 디버깅할 수 있게 해 줍니다.

NumPy 개발자는 Numpy를 디버깅할 때 `gdb`와 `lldb`를 모두 자주 사용합니다. 경험상 Linux에서는 `gdb`가, Mac 환경에서는 `lldb`가 더 사용하기 쉬운 경우가 많습니다. 두 도구의 사용자 인터페이스는 서로 다르므로 선택한 도구의 사용법을 배워야 합니다. `gdb`에서 `lldb`로의 [명령 대응표](https://lldb.llvm.org/use/map.html)는 두 디버거에서 흔히 하는 작업을 수행하는 방법에 대한 편리한 참고 자료입니다.

#### 디버그 심볼로 빌드하기

`spin` [개발 작업 흐름 도구](https://github.com/scientific-python/spin)에는 `spin gdb`와 `spin lldb` 명령을 통해 `gdb`와 `lldb`를 모두 사용하는 기능이 내장되어 있습니다.

참고

`-Dbuildtype=debug`로 빌드하면 알아 두어야 할 몇 가지 중요한 효과가 있습니다.

- **단언이 활성화됩니다**: 이 빌드 타입은 `NDEBUG` 매크로를 정의하지 않으므로 코드의 모든 C 수준 단언이 활성화됩니다. 예상하지 못한 조건이 어디서 발생하는지 정확히 찾는 데 도움이 되므로 디버깅에 매우 유용합니다.
- **컴파일러 플래그를 재정의해야 할 수 있습니다**: 일부 컴파일러 툴체인, 특히 `conda-forge`의 툴체인은 기본적으로 `-O2` 같은 최적화 플래그를 설정할 수 있습니다. 이러한 플래그는 `debug` 빌드 타입을 재정의할 수 있습니다. 그러한 환경에서 진정한 디버그 빌드를 보장하려면 이 플래그를 직접 해제하거나 재정의해야 할 수 있습니다.

두 가지 모두에 대한 자세한 내용은 [meson-python의 디버그 빌드 가이드](https://mesonbuild.com/meson-python/how-to-guides/debug-builds.html)를 참고하세요.

두 디버거 모두 `debug` 또는 `debugoptimized` meson 빌드 프로파일로 NumPy를 빌드하는 것이 좋습니다. `debug`를 사용하려면 `spin build`를 통해 옵션을 전달할 수 있습니다.

```bash
spin build -- -Dbuildtype=debug
```

`debugoptimized`를 사용하려면 대신 `-Dbuildtype=debugoptimized`를 전달합니다.

`spin build`에 같은 위치 인수 구문을 사용해 `buildtype` 외에 추가 인수를 [meson setup](https://mesonbuild.com/Builtin-options.html)에 전달할 수 있습니다.

#### 테스트 스크립트 실행하기

NumPy 소스 체크아웃과 같은 디렉터리의 `test` 폴더에 *test.py*라는 테스트 스크립트가 있다고 합시다. 다음 명령으로 NumPy의 `spin` 빌드를 사용해 테스트 스크립트를 실행할 수 있습니다.

```bash
spin gdb ../test/test.py
```

이렇게 하면 gdb가 실행됩니다. 크래시의 호출 스택에만 관심이 있다면 “r”을 입력하고 엔터를 누르세요. 테스트 스크립트가 실행되고, 크래시가 발생하면 “bt”를 입력해 트레이스백을 얻습니다. `lldb`의 경우도 방법이 비슷하며 `spin gdb`를 `spin lldb`로 바꾸기만 하면 됩니다.

중단점을 설정하고 다른 더 고급 기법을 사용할 수도 있습니다. 자세한 내용은 사용하는 디버거의 문서를 참고하세요.

NumPy에서 중단점과 관련된 흔한 문제 하나는 `numpy` 모듈을 임포트하는 동안 일부 코드 경로에 반복해서 도달한다는 것입니다. 이 때문에 NumPy 임포트가 끝나고 `numpy` 모듈이 완전히 초기화된 뒤의 첫 번째 “진짜” 호출을 찾기가 까다롭거나 지루할 수 있습니다.

한 가지 해결 방법은 다음과 같은 스크립트를 사용하는 것입니다.

```python
import os
import signal

import numpy as np

PID = os.getpid()

def do_nothing(*args):
    pass

signal.signal(signal.SIGUSR1, do_nothing)

os.kill(PID, signal.SIGUSR1)

# the code to run under a debugger follows
```

이 예제는 아무것도 하지 않는 `SIGUSR1` 시그널용 시그널 핸들러를 설치한 다음 `SIGUSR1` 시그널로 Python 프로세스에 `os.kill`을 호출합니다. 그러면 시그널 핸들러가 실행되며, 중요하게는 `gdb`와 `lldb` 모두 `kill` 시스템 호출 안에서 실행을 멈춥니다.

`lldb`를 실행하면 다음과 같은 출력이 보일 것입니다.

```python
Process 67365 stopped
 * thread #1, queue = 'com.apple.main-thread', stop reason = signal SIGUSR1
     frame #0: 0x000000019c4b9da4 libsystem_kernel.dylib`__kill + 8
 libsystem_kernel.dylib`__kill:
 ->  0x19c4b9da4 <+8>:  b.lo   0x19c4b9dc4    ; <+40>
     0x19c4b9da8 <+12>: pacibsp
     0x19c4b9dac <+16>: stp    x29, x30, [sp, #-0x10]!
     0x19c4b9db0 <+20>: mov    x29, sp
 Target 0: (python3.13) stopped.
 (lldb) bt
 * thread #1, queue = 'com.apple.main-thread', stop reason = signal SIGUSR1
   * frame #0: 0x000000019c4b9da4 libsystem_kernel.dylib`__kill + 8
     frame #1: 0x000000010087f5c4 libpython3.13.dylib`os_kill + 104
     frame #2: 0x000000010071374c libpython3.13.dylib`cfunction_vectorcall_FASTCALL + 276
     frame #3: 0x00000001006c1e3c libpython3.13.dylib`PyObject_Vectorcall + 88
     frame #4: 0x00000001007edd1c libpython3.13.dylib`_PyEval_EvalFrameDefault + 23608
     frame #5: 0x00000001007e7e6c libpython3.13.dylib`PyEval_EvalCode + 252
     frame #6: 0x0000000100852944 libpython3.13.dylib`run_eval_code_obj + 180
     frame #7: 0x0000000100852610 libpython3.13.dylib`run_mod + 220
     frame #8: 0x000000010084fa4c libpython3.13.dylib`_PyRun_SimpleFileObject + 868
     frame #9: 0x000000010084f400 libpython3.13.dylib`_PyRun_AnyFileObject + 160
     frame #10: 0x0000000100874ab8 libpython3.13.dylib`pymain_run_file + 336
     frame #11: 0x0000000100874324 libpython3.13.dylib`Py_RunMain + 1516
     frame #12: 0x000000010087459c libpython3.13.dylib`pymain_main + 324
     frame #13: 0x000000010087463c libpython3.13.dylib`Py_BytesMain + 40
     frame #14: 0x000000019c152b98 dyld`start + 6076
(lldb)
```

보다시피 C 스택 트레이스는 `kill` 시스템 호출 안에 있고 `lldb` 프롬프트가 활성화되어 대화형으로 중단점을 설정할 수 있습니다. `os.kill` 호출은 `numpy` 모듈이 이미 완전히 초기화된 뒤에 일어나므로, `kill` 안에서 설정한 모든 중단점은 `numpy`가 초기화를 마친 *뒤에* 발생합니다.

#### `pytest`와 함께 사용하기

디버거에서 `pytest` 테스트를 실행할 수도 있습니다. `spin`이 아직 이 과정을 자동화하지 않으므로 디버거를 조금 더 수동적인 방식으로 사용해야 합니다. 먼저 `spin build`를 실행해 `spin`이 관리하는 완전히 빌드된 NumPy 사본이 있는지 확인하세요. 그런 다음 `lldb`에서 테스트를 실행하려면 다음과 같이 합니다.

```bash
spin lldb $(which python) $(which pytest) build-install/usr/lib/python3.13/site-packages/numpy/_core/tests/test_multiarray.py
```

‘r’을 입력하고 엔터를 누르면 lldb에서 `test_multiarray.py`의 테스트가 실행됩니다. 이 명령은 Mac에서 Python 3.13을 사용한 세션에서 가져온 것입니다. 다른 Python 버전이나 운영 체제를 사용한다면 `build-install` 안의 디렉터리 구조가 조금 다를 수 있습니다.

위에서 설명한 대로 중단점을 설정할 수 있습니다. NumPy 임포트 중에 중단점에 흔히 도달하는 문제도 마찬가지로 적용됩니다. 위에서 설명한 `os.kill`을 사용하는 해결 방법을 적용할 수 있도록 테스트 작업 흐름을 테스트 스크립트로 리팩터링하는 것을 고려하세요.

디버거가 Python 실행 파일의 경로를 받도록 `$(which python)`을 사용한 점에 유의하세요. `pyenv`를 사용한다면 `which python`을 `pyenv which python`으로 바꿔야 할 수 있습니다. `pyenv`는 `which`가 알지 못하는 shim 스크립트에 의존하기 때문입니다.

### 컴파일러 새니타이저

GCC와 LLVM이 모두 제공하는 [컴파일러 새니타이저](https://hpc-wiki.info/hpc/Compiler_Sanitizers) 모음은 많은 흔한 프로그래밍 오류를 런타임에 감지하는 수단을 제공합니다. 새니타이저는 빌드 시 애플리케이션 코드를 계측해 추가적인 런타임 검사가 실행되도록 하는 방식으로 동작합니다. 일반적으로 새니타이저는 정기적인 테스트 과정에서 실행되며, 새니타이저 검사가 실패하면 테스트 실패나 크래시로 이어지고 실패의 성격에 대한 보고서가 함께 나옵니다.

CPython의 “일반” 빌드로 새니타이저를 사용할 수도 있지만, 새니타이저 계측을 넣어 소스에서 빌드한 Python을 기반으로 Python 환경을 설정한 다음 계측된 Python으로 NumPy를 빌드하고 테스트를 실행하는 것이 가장 좋습니다. 전체 Python 스택을 같은 새니타이저 런타임으로 계측하면 Python 스택 전반에 걸쳐 발생하는 문제를 식별할 수 있습니다. 예를 들어 CPython에서 할당된 메모리를 잘못 사용해 NumPy에서 발생하는 메모리 누수를 감지할 수 있습니다.

#### 새니타이저 계측으로 Python 빌드하기

소스에서 Python을 빌드하는 방법에 대한 자세한 정보는 이 주제를 다루는 [Python 개발자 가이드의 절](https://devguide.python.org/getting-started/setup-building/)을 참고하세요. 주소 새니타이저를 활성화하려면 Python을 빌드할 때 `configure` 스크립트 호출에 `--with-address-sanitizer`를 전달해야 합니다.

[pyenv](https://github.com/pyenv/pyenv)를 사용해 Python 빌드 과정을 자동화하고, 가상 환경과 비슷한 명령줄 인터페이스로 Python 설치를 빠르게 활성화하거나 비활성화할 수도 있습니다. `pyenv`를 사용하면 다음과 같이 ASAN으로 계측된 Python 3.13 빌드를 설치할 수 있습니다.

```bash
CONFIGURE_OPTS="--with-address-sanitizer" pyenv install 3.13
```

스레드 새니타이저에 관심이 있다면 `cpython_sanity` [docker 이미지](https://github.com/nascheme/cpython_sanity)도 소스에서 Python을 빌드하는 과정을 건너뛰는 더 빠른 선택일 수 있습니다. 다만 docker 이미지 안에서 디버깅 작업을 하는 것은 번거로울 수 있습니다.

#### `spin`과 함께 사용하기

Python을 어떻게 빌드했든 계측된 Python 빌드가 있으면 NumPy의 개발 및 테스트 의존성을 설치하고 주소 새니타이저 계측으로 NumPy를 빌드할 수 있습니다. 예를 들어 `debug` 프로파일과 주소 새니타이저로 NumPy를 빌드하려면 다음과 같이 `meson`에 추가 빌드 옵션을 전달합니다.

```bash
spin build -- -Dbuildtype=debug -Db_sanitize=address
```

빌드가 끝나면 다른 Python 빌드와 마찬가지로 `spin test`와 `spin gdb` 같은 다른 `spin` 명령을 사용할 수 있습니다.

#### 특별히 고려할 사항

일부 NumPy 테스트는 의도적으로 `malloc`이 `NULL`을 반환하게 합니다. 기본 설정에서 일부 컴파일러 새니타이저는 이를 오류로 표시합니다. `allocator_may_return_null=1`을 새니타이저 옵션으로 전달하면 이 검사를 비활성화할 수 있습니다. 예를 들어 주소 새니타이저의 경우 다음과 같습니다.

```bash
ASAN_OPTIONS=allocator_may_return_null=1 spin test
```

특히 MacOS에서는 Python 인터프리터에서 발생하는 메모리 누수가 보일 수 있습니다. 메모리 누수 보고가 유용하지 않다면 `ASAN_OPTIONS`에 `detect_leaks=0`을 전달해 누수 감지를 비활성화할 수 있습니다. 다음과 같이 쌍점으로 구분한 목록을 사용해 둘 이상의 옵션을 전달할 수 있습니다.

```bash
ASAN_OPTIONS=allocator_may_return_null=1:halt_on_error=1:detect_leaks=1 spin test
```

`halt_on_error` 옵션은 특히 유용할 수 있습니다. 이 옵션은 오류를 감지할 때마다 Python 실행 파일을 강제로 크래시시키고, 스택 트레이스가 포함된 오류 보고서를 함께 내보냅니다.

`compiler_sanitizers.yml` GitHub actions 작업 흐름 설정도 살펴볼 수 있습니다. 여기에는 스레드, 주소, 정의되지 않은 동작 새니타이저를 사용해 NumPy 테스트의 일부로 실행되는 여러 CI 작업이 설명되어 있습니다.
