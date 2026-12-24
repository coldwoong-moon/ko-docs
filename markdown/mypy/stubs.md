<!-- 원문: https://mypy.readthedocs.io/en/stable/stubs.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 스텁 파일

*스텁 파일(stub file)*은 Python 모듈의 공개 인터페이스 골격을 담은 파일입니다. 여기에는 클래스, 변수, 함수가 포함되며, 가장 중요하게는 그 타입이 포함됩니다.

Mypy는 [typeshed](https://github.com/python/typeshed) 저장소에 있는 스텁 파일을 사용하여 표준 라이브러리와 서드 파티 라이브러리의 함수, 클래스, 그 밖의 정의의 타입을 결정합니다. 코드를 타입 검사하는 데 사용할 스텁을 직접 만들 수도 있습니다.

## 스텁 만들기

스텁 파일을 만드는 방법은 대략 다음과 같습니다.

- 라이브러리(또는 임의의 모듈)의 스텁 파일을 작성하여 라이브러리 모듈과 같은 디렉터리에 `.pyi` 파일로 저장합니다.
- 또는 스텁(`.pyi` 파일)을 스텁 전용 디렉터리(예: `myproject/stubs`)에 둡니다. 이 경우 환경 변수 `MYPYPATH`가 그 디렉터리를 가리키도록 설정해야 합니다. 예를 들면 다음과 같습니다.

  ```python
  $ export MYPYPATH=~/work/myproject/stubs
  ```

모듈에는 일반적인 Python 파일 이름 규칙을 사용합니다. 예를 들어 `csv` 모듈에는 `csv.pyi`를 사용합니다. 패키지에는 `__init__.pyi`가 있는 하위 디렉터리를 사용합니다. [**PEP 561**](https://peps.python.org/pep-0561/) 스텁 전용 패키지는 반드시 설치해야 하며, `MYPYPATH`로 가리킬 수 없다는 점에 유의하세요([PEP 561 지원](installed_packages.md#installed-packages) 참고).

디렉터리에 같은 모듈의 `.py` 파일과 `.pyi` 파일이 모두 있으면 `.pyi` 파일이 우선합니다. 따라서 소스 코드를 수정하고 싶지 않더라도 모듈에 쉽게 어노테이션을 추가할 수 있습니다. 예를 들어 프로그램에서 서드 파티 오픈 소스 라이브러리를 사용하는데 typeshed에 아직 스텁이 없을 때 유용할 수 있습니다.

이것으로 끝입니다!

이제 mypy 프로그램에서 그 모듈에 접근하고, 라이브러리를 사용하는 코드를 타입 검사할 수 있습니다. 라이브러리 모듈의 스텁을 작성했다면 typeshed 저장소에 기여하여 mypy를 사용하는 다른 프로그래머도 쓸 수 있게 하는 것을 고려하세요.

Mypy에는 스텁을 더 쉽게 만들고 유지 관리할 수 있는 두 가지 도구 [자동 스텁 생성 (stubgen)](stubgen.md#stubgen)과 [자동 스텁 테스트 (stubtest)](stubtest.md#stubtest)도 함께 들어 있습니다.

다음 절에서는 프로그램과 스텁 파일에서 사용할 수 있는 타입 어노테이션의 종류를 설명합니다.

참고

`MYPYPATH`가 표준 라이브러리나 서드 파티 패키지가 설치된 `site-packages` 디렉터리를 가리키게 하고 싶을 수 있습니다. 이는 거의 항상 좋지 않은 생각입니다. 직접 작성하지 않았고 mypy가 아직 잘 분석하지 못하는 코드에 대한 오류 메시지가 쏟아질 가능성이 크며, 최악의 경우 mypy가 예상하지 못한 서드 파티 패키지의 어떤 구성 때문에 비정상 종료할 수도 있습니다.

## 스텁 파일 구문

스텁 파일은 일반 Python 구문으로 작성하지만, 보통 변수 초기화, 함수 본문, 기본 인자 같은 런타임 로직은 생략합니다.

런타임 로직의 일부를 완전히 생략할 수 없다면, 줄임표 표현식(`...`)으로 대체하거나 생략하는 것이 권장 관례입니다. 아래의 각 줄임표는 스텁 파일에 말 그대로 점 세 개로 쓰입니다.

```python
# Variables with annotations do not need to be assigned a value.
# So by convention, we omit them in the stub file.
x: int

# Function bodies cannot be completely removed. By convention,
# we replace them with `...` instead of the `pass` statement.
def func_1(code: str) -> int: ...

# We can do the same with default arguments.
def func_2(a: int, b: int = ...) -> int: ...
```

참고

줄임표 `...`는 [콜러블 타입](kinds_of_types.md#callable-types)과 [튜플 타입](kinds_of_types.md#tuple-types)에서 다른 의미로도 사용됩니다.

## 런타임에 스텁 파일 구문 사용하기

일반 Python 코드에서도 가끔 실제 로직을 생략해야 할 수 있습니다. 예를 들어 [오버로드 변형](more_types.md#function-overloading)이나 [사용자 정의 프로토콜](protocols.md#protocol-types)의 메서드를 작성할 때입니다.

권장하는 스타일은 스텁 파일에서처럼 줄임표를 사용하는 것입니다. 코드 사용자가 실제 로직이 없는 함수를 실수로 호출할 수 있는 경우에는 [`NotImplementedError`](../python/builtins/exceptions.md#NotImplementedError "(in Python v3.15)")를 발생시키는 것도 스타일상 허용되는 것으로 봅니다.

함수 본문에도 런타임 로직이 없다면 기본 인자를 생략할 수도 있습니다. 즉, 함수 본문에 줄임표 하나, pass 문, 또는 `raise NotImplementedError()`만 있는 경우입니다. 함수 본문에 독스트링이 있어도 괜찮습니다. 예를 들면 다음과 같습니다.

```python
from typing import Protocol

class Resource(Protocol):
    def ok_1(self, foo: list[str] = ...) -> None: ...

    def ok_2(self, foo: list[str] = ...) -> None:
        raise NotImplementedError()

    def ok_3(self, foo: list[str] = ...) -> None:
        """Some docstring"""
        pass

    # Error: Incompatible default for parameter "foo" (default has
    # type "ellipsis", parameter has type "list[str]")
    def not_ok(self, foo: list[str] = ...) -> None:
        print(foo)
```
