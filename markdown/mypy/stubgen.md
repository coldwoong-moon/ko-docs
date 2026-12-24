<!-- 원문: https://mypy.readthedocs.io/en/stable/stubgen.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 자동 스텁 생성 (stubgen)

스텁 파일([**PEP 484**](https://peps.python.org/pep-0484/) 참고)은 모듈의 공개 인터페이스에 대한 타입 힌트만 담고 함수 본문은 비어 있습니다. Mypy는 실제 구현 대신 스텁 파일을 사용하여 모듈의 타입 정보를 제공할 수 있습니다. 스텁 파일은 작성자가 아직 타입 힌트를 추가하지 않은 서드 파티 모듈(typeshed에도 스텁이 없는 경우)과 (mypy가 직접 처리할 수 없는) C 확장 모듈에 유용합니다.

Mypy에는 Python 모듈과 C 확장 모듈의 스텁 파일(`.pyi` 파일)을 자동으로 생성할 수 있는 `stubgen` 도구가 포함되어 있습니다. 예를 들어 다음 소스 파일을 살펴보세요.

```python
from other_module import dynamic

BORDER_WIDTH = 15

class Window:
    parent = dynamic()
    def __init__(self, width, height):
        self.width = width
        self.height = height

def create_empty() -> Window:
    return Window(0, 0)
```

Stubgen은 위 파일을 바탕으로 다음 스텁 파일을 생성할 수 있습니다.

```python
from typing import Any

BORDER_WIDTH: int = ...

class Window:
    parent: Any = ...
    width: Any = ...
    height: Any = ...
    def __init__(self, width, height) -> None: ...

def create_empty() -> Window: ...
```

Stubgen은 스텁 *초안*을 생성합니다. 자동 생성된 스텁 파일은 흔히 수동으로 수정해야 하며, 대부분의 타입은 기본적으로 `Any`가 됩니다. 적어도 가장 흔히 사용하는 기능에 더 정밀한 타입 어노테이션을 추가하면 스텁이 훨씬 더 유용해집니다.

이 절의 나머지 부분에서는 stubgen의 명령줄 인터페이스를 설명합니다. 옵션의 간단한 요약을 보려면 [`stubgen --help`](#cmdoption-stubgen-h)를 실행하세요.

참고

명령줄 플래그는 릴리스마다 달라질 수 있습니다.

## 스텁을 만들 대상 지정하기

스텁을 생성하려는 소스 파일의 경로를 stubgen에 줄 수 있습니다.

```python
$ stubgen foo.py bar.py
```

그러면 스텁 `out/foo.pyi`와 `out/bar.pyi`가 생성됩니다. 기본 출력 디렉터리 `out`은 [`-o DIR`](#cmdoption-stubgen-o)로 재정의할 수 있습니다.

디렉터리를 넘길 수도 있습니다. 그러면 stubgen이 `.py` 파일을 재귀적으로 검색하여 모든 파일의 스텁을 생성합니다.

```python
$ stubgen my_pkg_dir
```

또는 [`-m`](#cmdoption-stubgen-m)이나 [`-p`](#cmdoption-stubgen-p) 옵션으로 모듈 이름이나 패키지 이름을 줄 수 있습니다.

```python
$ stubgen -m foo -m bar -p my_pkg_dir
```

옵션의 세부 사항은 다음과 같습니다.

**-m MODULE, --module MODULE**
  주어진 모듈의 스텁 파일을 생성합니다. 이 플래그는 여러 번 반복할 수 있습니다.

  Stubgen은 제공된 모듈의 하위 모듈에 대한 스텁을 재귀적으로 생성하지 *않습니다*.

**-p PACKAGE, --package PACKAGE**
  주어진 패키지의 스텁을 생성합니다. 이 플래그는 여러 번 반복할 수 있습니다.

  Stubgen은 제공된 패키지의 모든 하위 모듈에 대한 스텁을 재귀적으로 *생성합니다*. 이 동작을 제외하면 이 플래그는 [`--module`](#cmdoption-stubgen-m)과 같습니다.

참고

같은 stubgen 호출에서 경로와 [`-m`](#cmdoption-stubgen-m)/[`-p`](#cmdoption-stubgen-p) 옵션을 섞을 수 없습니다.

Stubgen은 휴리스틱을 적용하여, 테스트가 들어 있거나 서드 파티 패키지를 벤더링한 하위 모듈의 스텁은 생성하지 않습니다.

## 스텁 생성 방법 지정하기

기본적으로 stubgen은 대상 모듈과 패키지를 임포트하려고 합니다. 이렇게 하면 stubgen이 런타임 내부 검사를 사용하여 C 확장 모듈의 스텁을 생성하고, 생성된 스텁의 품질을 높일 수 있습니다. 또한 stubgen은 기본적으로 mypy를 사용하여 모든 Python 모듈에 가벼운 의미 분석을 수행합니다. 기본 동작을 바꾸려면 다음 플래그를 사용하세요.

**--no-import**
  모듈을 임포트하려고 하지 않습니다. 대신 mypy의 일반적인 검색 메커니즘만 사용하여 소스를 찾습니다. C 확장 모듈은 지원하지 않습니다. 이 플래그는 mypy가 `__all__`의 값을 찾는 데 사용하는 런타임 내부 검사 기능도 비활성화합니다. 그 결과 스텁에서 내보내는 임포트된 이름의 집합이 불완전할 수 있습니다. 이 플래그는 일반적으로 모듈을 임포트하면 테스트 실행 같은 원하지 않는 부작용이 생길 때만 유용합니다. Stubgen은 이 옵션이 없어도 테스트 모듈을 건너뛰려고 하지만 항상 그렇게 되는 것은 아닙니다.

**--no-analysis**
  소스 파일의 의미 분석을 수행하지 않습니다. 그 결과 더 나쁜 스텁이 생성될 수 있습니다. 특히 일부 모듈, 클래스, 함수 별칭이 `Any` 타입의 변수로 표현될 수 있습니다. 일반적으로 의미 분석이 심각한 mypy 오류를 일으킬 때만 유용합니다. C 확장 모듈에는 적용되지 않습니다. [`--inspect-mode`](#cmdoption-stubgen-inspect-mode)와 함께 사용할 수 없습니다.

**--inspect-mode**
  소스 코드를 구문 분석하는 대신 모듈을 임포트하여 검사합니다. C 모듈과 pyc 전용 패키지에서는 이것이 기본 동작입니다. 이 플래그는 동적으로 생성되는 멤버를 사용하는 순수 Python 모듈을 강제로 검사할 때 유용합니다. 기본 동작인 코드 구문 분석을 사용하면 그런 멤버가 누락되기 때문입니다. 분석에는 소스 코드가 필요하므로 [`--no-analysis`](#cmdoption-stubgen-no-analysis)를 함께 적용합니다.

**--doc-dir PATH**
  `PATH`에 있는 .rst 문서를 구문 분석하여 더 나은 시그니처를 추론하려고 합니다. 더 나은 스텁을 얻을 수 있지만, 현재는 C 확장 모듈에서만 작동합니다.

## 추가 플래그

**-h, --help**
  도움말 메시지를 표시하고 종료합니다.

**--ignore-errors**
  스텁을 생성하는 동안 예외가 발생하면 즉시 오류로 실패하지 않고 나머지 모듈을 계속 처리합니다.

**--include-private**
  비공개로 간주되는 정의(`_foo`처럼 앞에 밑줄이 하나 있고 뒤에는 밑줄이 없는 이름)를 스텁에 포함합니다.

**--export-less**
  같은 패키지 안의 다른 모듈에서 임포트한 모든 이름을 내보내지 않습니다. 대신 임포트한 이름 중 임포트가 들어 있는 모듈에서 참조하지 않는 것만 내보냅니다.

**--include-docstrings**
  스텁에 독스트링을 포함합니다. Python 함수와 클래스의 스텁, 그리고 C 확장 함수의 스텁에 독스트링을 추가합니다.

**--search-path PATH**
  모듈 검색 디렉터리를 콜론으로 구분하여 지정합니다([`--no-import`](#cmdoption-stubgen-no-import)가 주어졌을 때만 사용합니다).

**-o PATH, --output PATH**
  출력 디렉터리를 바꿉니다. 기본적으로 스텁은 `./out` 디렉터리에 씁니다. 출력 디렉터리가 없으면 만듭니다. 출력 디렉터리에 있는 기존 스텁은 경고 없이 덮어씁니다.

**-v, --verbose**
  더 자세한 출력을 생성합니다.

**-q, --quiet**
  덜 자세한 출력을 생성합니다.
