<!-- 원문: https://docs.python.org/3.15/howto/perf_profiling.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `perf map` 호환 프로파일러에 대한 파이썬 지원

[리눅스 perf 프로파일러](https://perf.wiki.kernel.org)와 [samply](https://github.com/mstange/samply)는 응용 프로그램을 프로파일링하고 성능에 대한 정보를 얻을 수 있게 하는 강력한 도구입니다. 두 도구 모두 생성하는 데이터의 분석을 돕는 활발한 생태계를 가지고 있습니다.

파이썬 응용 프로그램에서 이러한 프로파일러를 사용할 때의 주요 문제점은 네이티브 심볼, 즉 C로 작성된 함수와 프로시저의 이름에 대한 정보만 얻는다는 것입니다. 이는 코드에 있는 파이썬 함수의 이름과 파일 이름이 프로파일러 출력에 나타나지 않음을 의미합니다.

파이썬 3.12부터, 인터프리터는 파이썬 함수가 호환되는 프로파일러의 출력에 나타날 수 있게 하는 특수 모드에서 실행될 수 있습니다. 이 모드가 활성화되면, 인터프리터는 모든 파이썬 함수가 실행되기 전에 즉석에서 컴파일된 작은 코드 조각을 끼워 넣고, [perf map 파일](https://docs.python.org/3.15/c-api/perfmaps.html)을 사용하여 이 코드 조각과 연관된 파이썬 함수 사이의 관계를 프로파일러에 알려줍니다.

참고

프로파일링 지원은 일부 아키텍처의 리눅스와 macOS에서 사용할 수 있습니다. Perf는 리눅스에서 사용할 수 있고, samply는 리눅스와 macOS 모두에서 사용할 수 있습니다. macOS에서의 samply 지원은 파이썬 3.15부터 사용할 수 있습니다. 시스템이 지원되는지 알아보려면 `configure` 빌드 단계의 출력을 확인하거나 `python -m sysconfig | grep HAVE_PERF_TRAMPOLINE`의 출력을 확인하세요.

예를 들어, 다음 스크립트를 고려해 봅시다:

```python
def foo(n):
    result = 0
    for _ in range(n):
        result += 1
    return result

def bar(n):
    foo(n)

def baz(n):
    bar(n)

if __name__ == "__main__":
    baz(1000000)
```

`perf`를 실행하여 9999 헤르츠로 CPU 스택 트레이스를 샘플링할 수 있습니다:

```shell-session
$ perf record -F 9999 -g -o perf.data python my_script.py
```

그런 다음 `perf report`를 사용하여 데이터를 분석할 수 있습니다:

```shell-session
$ perf report --stdio -n -g

# Children      Self       Samples  Command     Shared Object       Symbol
# ........  ........  ............  ..........  ..................  ..........................................
#
    91.08%     0.00%             0  python.exe  python.exe          [.] _start
            |
            ---_start
            |
                --90.71%--__libc_start_main
                        Py_BytesMain
                        |
                        |--56.88%--pymain_run_python.constprop.0
                        |          |
                        |          |--56.13%--_PyRun_AnyFileObject
                        |          |          _PyRun_SimpleFileObject
                        |          |          |
                        |          |          |--55.02%--run_mod
                        |          |          |          |
                        |          |          |           --54.65%--PyEval_EvalCode
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     |
                        |          |          |                     |--51.67%--_PyEval_EvalFrameDefault
                        |          |          |                     |          |
                        |          |          |                     |          |--11.52%--_PyCompactLong_Add
                        |          |          |                     |          |          |
                        |          |          |                     |          |          |--2.97%--_PyObject_Malloc
...
```

보시다시피, 파이썬 함수는 출력에 표시되지 않고, `_PyEval_EvalFrameDefault`(파이썬 바이트코드를 평가하는 함수)만 나타납니다. 불행하게도 이것은 그다지 유용하지 않습니다. 모든 파이썬 함수가 바이트코드를 평가하는 데 같은 C 함수를 사용하므로, 어떤 파이썬 함수가 어떤 바이트코드 평가 함수에 해당하는지 알 수 없기 때문입니다.

대신, `perf` 지원을 활성화하여 같은 실험을 실행하면 다음을 얻습니다:

```shell-session
$ perf report --stdio -n -g

# Children      Self       Samples  Command     Shared Object       Symbol
# ........  ........  ............  ..........  ..................  .....................................................................
#
    90.58%     0.36%             1  python.exe  python.exe          [.] _start
            |
            ---_start
            |
                --89.86%--__libc_start_main
                        Py_BytesMain
                        |
                        |--55.43%--pymain_run_python.constprop.0
                        |          |
                        |          |--54.71%--_PyRun_AnyFileObject
                        |          |          _PyRun_SimpleFileObject
                        |          |          |
                        |          |          |--53.62%--run_mod
                        |          |          |          |
                        |          |          |           --53.26%--PyEval_EvalCode
                        |          |          |                     py::<module>:/src/script.py
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     py::baz:/src/script.py
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     py::bar:/src/script.py
                        |          |          |                     _PyEval_EvalFrameDefault
                        |          |          |                     PyObject_Vectorcall
                        |          |          |                     _PyEval_Vector
                        |          |          |                     py::foo:/src/script.py
                        |          |          |                     |
                        |          |          |                     |--51.81%--_PyEval_EvalFrameDefault
                        |          |          |                     |          |
                        |          |          |                     |          |--13.77%--_PyCompactLong_Add
                        |          |          |                     |          |          |
                        |          |          |                     |          |          |--3.26%--_PyObject_Malloc
```

## samply 프로파일러 사용하기

samply는 perf의 대안으로 사용할 수 있는 현대적인 프로파일러입니다. 파이썬이 생성하는 것과 같은 perf map 파일을 사용하므로, 파이썬의 프로파일링 지원과 호환됩니다. samply는 perf를 사용할 수 없는 macOS에서 특히 유용합니다.

파이썬과 함께 samply를 사용하려면, 먼저 <https://github.com/mstange/samply> 의 지침에 따라 설치한 다음, 다음을 실행하세요:

```shell-session
$ samply record PYTHONPERFSUPPORT=1 python my_script.py
```

이렇게 하면 프로파일링 데이터를 대화형으로 분석할 수 있는 웹 인터페이스가 열립니다. samply의 장점은 프로파일링 데이터를 분석하기 위한 현대적인 웹 기반 인터페이스를 제공하며 리눅스와 macOS 모두에서 작동한다는 것입니다.

macOS에서, samply 지원에는 파이썬 3.15 이상이 필요합니다. 또한 macOS에서, samply는 macOS의 제한 때문에 서명된 파이썬 실행 파일을 프로파일링할 수 없습니다. 직접 컴파일한 파이썬 바이너리나, 서명되지 않았거나 로컬에서 서명된 파이썬 바이너리(예를 들어 Homebrew가 설치한 모든 것)로는 프로파일링할 수 있습니다. macOS에서 실행 중인 프로세스에 연결하려면, `samply setup`을 한 번 (그리고 samply가 갱신될 때마다) 실행하여 samply 바이너리에 자체 서명하세요.

## `perf` 프로파일링 지원을 활성화하는 방법

`perf` 프로파일링 지원은 환경 변수 [`PYTHONPERFSUPPORT`](../using/cmdline.md#envvar-PYTHONPERFSUPPORT)나 [`-X perf`](../using/cmdline.md#cmdoption-X) 옵션을 사용하여 처음부터 활성화하거나, [`sys.activate_stack_trampoline()`](../library/sys.md#sys.activate_stack_trampoline "sys.activate_stack_trampoline")과 [`sys.deactivate_stack_trampoline()`](../library/sys.md#sys.deactivate_stack_trampoline "sys.deactivate_stack_trampoline")을 사용하여 동적으로 활성화할 수 있습니다.

`sys` 함수는 `-X` 옵션보다 우선하고, `-X` 옵션은 환경 변수보다 우선합니다.

환경 변수를 사용하는 예:

```shell-session
$ PYTHONPERFSUPPORT=1 perf record -F 9999 -g -o perf.data python my_script.py
$ perf report -g -i perf.data
```

`-X` 옵션을 사용하는 예:

```shell-session
$ perf record -F 9999 -g -o perf.data python -X perf my_script.py
$ perf report -g -i perf.data
```

파일 `example.py`에서 [`sys`](../library/sys.md#module-sys "sys: Access system-specific parameters and functions.") API를 사용하는 예:

```python
import sys

sys.activate_stack_trampoline("perf")
do_profiled_stuff()
sys.deactivate_stack_trampoline()

non_profiled_stuff()
```

… 그런 다음:

```shell-session
$ perf record -F 9999 -g -o perf.data python ./example.py
$ perf report -g -i perf.data
```

## 최상의 결과를 얻는 방법

최상의 결과를 얻으려면, 프레임 포인터를 활성화된 상태로 유지하세요. 지원되는 GCC 호환 툴체인에서, CPython은 `-fno-omit-frame-pointer`와 이와 유사한 플래그를 사용하여 자신을 빌드합니다 (자세한 내용은 [`--without-frame-pointers`](../using/configure.md#cmdoption-without-frame-pointers)를 참조하세요). 이러한 플래그를 사용하면 프로파일러가 DWARF 디버그 정보가 아니라 프레임 포인터만 사용하여 되감을 수 있습니다. `perf` 지원을 허용하기 위해 끼워 넣는 코드는 동적으로 생성되므로 사용할 수 있는 DWARF 디버깅 정보가 없기 때문입니다.

다음을 실행하여 시스템이 이 플래그로 컴파일되었는지 확인할 수 있습니다:

```shell-session
$ python -m sysconfig | grep 'no-omit-frame-pointer'
```

출력이 보이지 않으면 인터프리터가 프레임 포인터를 사용하여 컴파일되지 않았음을 의미하며, 따라서 `perf`의 출력에 파이썬 함수를 표시하지 못할 수 있습니다.

## 프레임 포인터 없이 작업하는 방법

프레임 포인터 없이 컴파일된 파이썬 인터프리터로 작업하는 경우에도, 여전히 `perf` 프로파일러를 사용할 수 있지만, 파이썬이 모든 파이썬 함수 호출에 대해 되감기 정보를 즉석에서 생성해야 하므로 오버헤드가 조금 더 높습니다. 또한, `perf`는 스택을 되감기 위해 DWARF 디버깅 정보를 사용해야 하고 이것은 느린 과정이므로, 데이터를 처리하는 데 더 많은 시간이 걸립니다.

이 모드를 활성화하려면, 환경 변수 [`PYTHON_PERF_JIT_SUPPORT`](../using/cmdline.md#envvar-PYTHON_PERF_JIT_SUPPORT)나 [`-X perf_jit`](../using/cmdline.md#cmdoption-X) 옵션을 사용할 수 있으며, 이는 `perf` 프로파일러의 JIT 모드를 활성화합니다.

참고

`perf` 도구의 버그 때문에, v6.8보다 높은 `perf` 버전만 JIT 모드에서 작동합니다. 이 수정은 도구의 v6.7.2 버전에도 백포트되었습니다.

`perf` 도구의 버전을 확인할 때 (`perf version`을 실행하여 확인할 수 있습니다), 일부 배포판은 `-` 문자를 포함하는 사용자 정의 버전 번호를 추가한다는 점을 고려해야 함에 유의하세요. 이는 `perf 6.7-3`이 반드시 `perf 6.7.3`은 아님을 의미합니다.

perf JIT 모드를 사용할 때는, `perf report`를 실행하기 전에 추가 단계가 필요합니다. `perf inject` 명령을 호출하여 JIT 정보를 `perf.data` 파일에 주입해야 합니다.:

```shell-session
$ perf record -F 9999 -g -k 1 --call-graph dwarf -o perf.data python -Xperf_jit my_script.py
$ perf inject -i perf.data --jit --output perf.jit.data
$ perf report -g -i perf.jit.data
```

또는 환경 변수를 사용합니다:

```shell-session
$ PYTHON_PERF_JIT_SUPPORT=1 perf record -F 9999 -g --call-graph dwarf -o perf.data python my_script.py
$ perf inject -i perf.data --jit --output perf.jit.data
$ perf report -g -i perf.jit.data
```

`perf inject --jit` 명령은 `perf.data`를 읽고, 파이썬이 만드는 perf 덤프 파일(`/tmp/jit-$PID.dump`에 있습니다)을 자동으로 찾아낸 다음, 모든 JIT 정보를 함께 병합하는 `perf.jit.data`를 만듭니다. 또한 현재 디렉터리에 파이썬이 만든 모든 JIT 트램펄린의 ELF 이미지인 `jitted-XXXX-N.so` 파일을 많이 만들어야 합니다.

경고

`--call-graph dwarf`를 사용할 때, `perf` 도구는 프로파일링 중인 프로세스의 스택 스냅숏을 찍어 `perf.data` 파일에 정보를 저장합니다. 기본적으로, 스택 덤프의 크기는 8192 바이트이지만, `--call-graph dwarf,16384`와 같이 쉼표 뒤에 전달하여 크기를 변경할 수 있습니다.

스택 덤프의 크기는 중요합니다. 크기가 너무 작으면 `perf`가 스택을 되감을 수 없어 출력이 불완전해지기 때문입니다. 반면에, 크기가 너무 크면, 오버헤드가 더 높아지므로 `perf`가 원하는 만큼 자주 프로세스를 샘플링할 수 없게 됩니다.

스택 크기는 (`-O0`과 같은) 낮은 최적화 수준으로 컴파일된 파이썬 코드를 프로파일링할 때 특히 중요합니다. 이러한 빌드는 스택 프레임이 더 큰 경향이 있기 때문입니다. `-O0`으로 파이썬을 컴파일하고 있는데 프로파일링 출력에서 파이썬 함수가 보이지 않으면, 스택 덤프 크기를 65528 바이트(최댓값)로 늘려 보세요:

```shell-session
$ perf record -F 9999 -g -k 1 --call-graph dwarf,65528 -o perf.data python -Xperf_jit my_script.py
```

서로 다른 컴파일 플래그가 스택 크기에 상당한 영향을 줄 수 있습니다:

- `-O0`을 사용하는 빌드는 일반적으로 `-O1` 이상을 사용하는 빌드보다 스택 프레임이 훨씬 더 큽니다
- 최적화(`-O1`, `-O2` 등)를 추가하면 일반적으로 스택 크기가 줄어듭니다
- 프레임 포인터(`-fno-omit-frame-pointer`)는 일반적으로 더 안정적인 스택 되감기를 제공합니다
