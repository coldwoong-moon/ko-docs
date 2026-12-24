<!-- 원문: https://mypy.readthedocs.io/en/stable/stubtest.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 자동 스텁 테스트 (stubtest)

스텁 파일은 타입 어노테이션을 담은 파일입니다. 동기와 세부 사항은 [PEP 484](https://www.python.org/dev/peps/pep-0484/#stub-files) 를 참고하세요.

스텁 파일의 흔한 문제는 실제 구현과 어긋나기 쉽다는 것입니다. Mypy에는 스텁과 런타임의 구현 사이의 불일치를 자동으로 검사할 수 있는 `stubtest` 도구가 포함되어 있습니다.

## stubtest가 하는 일과 하지 않는 일

Stubtest는 코드를 임포트하고, 예를 들어 [`inspect`](../python/library/inspect.md#module-inspect "(in Python v3.15)") 모듈의 기능을 사용하여 런타임에 코드 객체를 내부 검사합니다. 그런 다음 스텁 파일을 분석하고 둘을 비교하여, 스텁과 런타임의 구현 사이에 다른 점을 지적합니다.

이 비교의 한계를 아는 것이 중요합니다. Stubtest는 실제 코드를 정적으로 분석하려고 하지 않으며 동적인 런타임 내부 검사에만 의존합니다(특히 이 접근법 덕분에 stubtest는 확장 모듈에서 잘 작동합니다). 그러나 이는 stubtest가 볼 수 있는 것이 제한적이라는 뜻이기도 합니다. 예를 들어 스텁에서 함수의 반환 타입이 정확하게 지정되었는지는 알 수 없습니다.

분명히 하자면, stubtest가 할 수 없는 일은 다음과 같습니다.

- 코드 타입 검사 – 대신 `mypy`를 사용하세요
- 스텁 생성 – 대신 `stubgen`이나 `pyright --createstub`을 사용하세요
- 애플리케이션이나 테스트 스위트 실행을 바탕으로 한 스텁 생성 – 대신 `monkeytype`을 사용하세요
- 스텁을 코드에 적용하여 인라인 타입 만들기 – 대신 `retype`이나 `libcst`를 사용하세요

요약하면 stubtest는 스텁과 구현 사이의 기본적인 일관성을 보장하거나 스텁의 완전성을 검사하는 데 매우 잘 작동합니다. Python의 공식 라이브러리 스텁 모음인 [typeshed](https://github.com/python/typeshed) 를 테스트하는 데 사용됩니다.

경고

stubtest는 검사하는 패키지의 Python 코드를 임포트하고 실행합니다.

## 예제

다음은 stubtest가 할 수 있는 일의 간단한 예입니다.

```shell
$ python3 -m pip install mypy

$ cat library.py
x = "hello, stubtest"

def foo(x=None):
    print(x)

$ cat library.pyi
x: int

def foo(x: int) -> None: ...

$ python3 -m mypy.stubtest library
error: library.foo is inconsistent, runtime argument "x" has a default value but stub argument does not
Stub: at line 3
def (x: builtins.int)
Runtime: in file ~/library.py:3
def (x=None)

error: library.x variable differs from runtime type Literal['hello, stubtest']
Stub: at line 1
builtins.int
Runtime:
'hello, stubtest'
```

## 사용법

`stubtest module_to_check`처럼 간단하게 stubtest를 실행할 수 있습니다. 옵션의 간단한 요약을 보려면 [`stubtest --help`](#cmdoption-stubtest-help)를 실행하세요.

Stubtest는 검사할 코드를 임포트할 수 있어야 하므로, 테스트할 라이브러리와 같은 환경에 mypy가 설치되어 있는지 확인하세요. 경우에 따라 `PYTHONPATH`를 설정하면 stubtest가 임포트할 코드를 찾는 데 도움이 될 수 있습니다.

마찬가지로 stubtest는 검사할 스텁을 찾을 수 있어야 합니다. Stubtest는 `MYPYPATH` 환경 변수를 따릅니다. “failed to find stubs”와 같은 불평이 나온다면 이를 사용하는 것을 고려하세요.

stubtest를 사용하려면 mypy가 스텁을 분석할 수 있어야 한다는 점에 유의하세요. mypy가 스텁을 분석할 수 없으면 “not checking stubs due to mypy build errors”와 같은 오류가 나올 수 있습니다. 이 경우 stubtest를 실행하기 전에 그 오류를 해결해야 합니다. 여기서 오류가 겹칠 수 있지만, stubtest는 mypy를 직접 실행하는 것을 대체하기 위한 것이 아닙니다.

## 허용 목록

stubtest의 불평 중 일부를 무시하고 싶다면, stubtest는 꽤 편리한 [`--allowlist`](#cmdoption-stubtest-allowlist) 시스템을 지원합니다.

`ex`라는 다음 python 모듈이 있다고 합시다.

```python
try:
    import optional_expensive_dep
except ImportError:
    optional_expensive_dep = None

first = 1
if optional_expensive_dep:
    second = 2
```

어떤 이유로 CI에 `optional_expensive_dep`를 설치할 수 없지만, 그래도 스텁 파일에 `second: int`를 포함하고 싶다고 합시다.

```python
first: int
second: int
```

이 경우 stubtest는 올바르게 불평합니다.

```shell
error: ex.second is not present at runtime
Stub: in file /.../ex.pyi:2
builtins.int
Runtime:
MISSING

Found 1 error (checked 1 module)
```

이를 고치려면 `allowlist` 항목을 추가하면 됩니다.

```ini
# Allowlist entries in `allowlist.txt` file:

# Does not exist if `optional_expensive_dep` is not installed:
ex.second
```

이제 `--allowlist=allowlist.txt`로 stubtest를 실행하면 더 이상 오류가 나오지 않습니다.

허용 목록은 정규식도 지원하며, 비슷한 여러 오류를 한꺼번에 무시할 때 유용할 수 있습니다. 모든 CI 실행에서가 아니라 가끔 발생하는 stubtest 오류를 억제할 때도 유용할 수 있습니다. 예를 들어 일부 CI 워커에 `optional_expensive_dep`가 설치되어 있다면, 허용 목록에 `ex.second` 항목이 있을 때 그 워커에서 stubtest가 다음 메시지로 불평할 수 있습니다.

```ini
note: unused allowlist entry ex.second
Found 1 error (checked 1 module)
```

`ex.second`를 `(ex\.second)?`로 바꾸면 이 오류가 선택적이 됩니다. 즉, CI 러너에 `optional_expensive_dep`가 설치되어 있는지와 관계없이 stubtest가 통과합니다.

## CLI

이 절의 나머지 부분에서는 stubtest의 명령줄 인터페이스를 설명합니다.

**--concise**
  stubtest의 출력을 오류마다 한 줄로 더 간결하게 만듭니다

**--ignore-missing-stub**
  런타임에는 있지만 스텁에는 없는 것에 대한 오류를 무시합니다

**--ignore-positional-only**
  인자가 위치 전용이어야 하는지 아닌지에 대한 오류를 무시합니다

**--strict-type-check-only**
  런타임에 없는 비공개 타입에 [`@type_check_only`](../python/library/typing.md#typing.type_check_only "(in Python v3.15)")를 요구합니다.

**--allowlist FILE**
  파일을 허용 목록으로 사용합니다. 여러 번 넘겨 여러 허용 목록을 결합할 수 있습니다. 허용 목록은 [`--generate-allowlist`](#cmdoption-stubtest-generate-allowlist)로 만들 수 있습니다. 허용 목록은 정규식을 지원합니다.

  허용 목록에 항목이 있으면 stubtest는 해당 정의에 대해 오류를 내지 않습니다.

**--generate-allowlist**
  [`--allowlist`](#cmdoption-stubtest-allowlist)와 함께 사용할 허용 목록을 (stdout에) 출력합니다.

  기존 프로젝트에 stubtest를 도입할 때 기존 오류를 모두 잠재우는 쉬운 방법입니다.

**--ignore-unused-allowlist**
  사용되지 않는 허용 목록 항목을 무시합니다

  이 옵션을 활성화하지 않으면, 기본적으로 stubtest는 통과하는 데 필요하지 않은 허용 목록 항목에 대해 불평합니다.

  허용 목록 항목이 빈 문자열과 일치하는 정규식이면 stubtest는 그 항목을 사용되지 않는 것으로 간주하지 않는다는 점에 유의하세요. 예를 들어 `foo.bar` 같은 단일 허용 목록 항목에 `--ignore-unused-allowlist` 동작을 적용하려면 `(foo\.bar)?`라는 허용 목록 항목을 추가하면 됩니다. 오류가 특정 플랫폼에서만 발생할 때 유용할 수 있습니다.

**--mypy-config-file FILE**
  지정한 mypy 설정 *file*을 사용하여 mypy 플러그인과 mypy 경로를 결정합니다

**--custom-typeshed-dir DIR**
  *DIR*에 있는 사용자 정의 typeshed를 사용합니다

**--check-typeshed**
  typeshed의 모든 표준 라이브러리 모듈을 검사합니다

**--help**
  도움말 메시지를 표시합니다 :-)
