<!-- 원문: https://mypy.readthedocs.io/en/stable/command_line.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# mypy 명령줄

이 절에서는 mypy의 명령줄 인터페이스를 설명합니다. [`mypy --help`](#cmdoption-mypy-h)를 실행하면 사용할 수 있는 플래그의 간단한 요약을 볼 수 있습니다.

참고

명령줄 플래그는 릴리스마다 달라질 수 있습니다.

## 타입 검사할 대상 지정하기

기본적으로 타입 검사하려는 대상의 경로를 넘겨 mypy가 타입 검사할 코드를 지정할 수 있습니다.

```python
$ mypy foo.py bar.py some_directory
```

디렉터리는 재귀적으로 검사한다는 점에 유의하세요.

Mypy에서는 타입 검사할 코드를 다른 여러 방법으로도 지정할 수 있습니다. 관련 플래그의 짧은 요약은 아래에 있으며, 전체 세부 사항은 [mypy 실행과 임포트 관리](running_mypy.md#running-mypy)를 참고하세요.

**-m MODULE, --module MODULE**
  제공된 모듈을 타입 검사하도록 mypy에 요청합니다. 이 플래그는 여러 번 반복할 수 있습니다.

  Mypy는 제공된 모듈의 하위 모듈을 재귀적으로 타입 검사하지 *않습니다*.

**-p PACKAGE, --package PACKAGE**
  제공된 패키지를 타입 검사하도록 mypy에 요청합니다. 이 플래그는 여러 번 반복할 수 있습니다.

  Mypy는 제공된 패키지의 모든 하위 모듈을 재귀적으로 타입 검사*합니다*. 이 동작을 제외하면 이 플래그는 [`--module`](#cmdoption-mypy-m)과 같습니다.

**-c PROGRAM_TEXT, --command PROGRAM_TEXT**
  제공된 문자열을 프로그램으로서 타입 검사하도록 mypy에 요청합니다.

**--exclude**
  mypy가 검사할 파일을 재귀적으로 발견하는 동안 무시해야 하는 파일 이름, 디렉터리 이름, 경로와 일치하는 정규식입니다. 모든 플랫폼에서 슬래시를 사용하세요.

  예를 들어 setup.py라는 이름의 파일을 발견하지 않게 하려면 `--exclude '/setup\.py$'`를 넘기면 됩니다. 마찬가지로 주어진 이름의 디렉터리를 무시하려면 `--exclude /build/`를, 하위 경로와 일치하는 디렉터리를 무시하려면 `--exclude /project/vendor/`를 사용할 수 있습니다. 여러 파일/디렉터리/경로를 무시하려면 `--exclude '/setup\.py$' --exclude '/build/'`처럼 –exclude 플래그를 여러 번 제공할 수 있습니다.

  이 플래그는 재귀적인 디렉터리 트리 탐색, 즉 mypy가 디렉터리 트리 안의 파일이나 검사할 패키지의 하위 모듈을 발견할 때만 영향을 준다는 점에 유의하세요. 파일이나 모듈을 명시적으로 넘기면 여전히 검사합니다. 예: `mypy --exclude '/setup.py$' but_still_check/setup.py`.

  특히 `--exclude`는 mypy가 [임포트 따라가기](running_mypy.md#follow-imports)로 파일을 발견하는 데는 영향을 주지 않습니다. 모듈별 [`ignore_errors`](config_file.md#confval-ignore_errors) 설정 옵션을 사용하여 주어진 모듈의 오류를 잠재우거나, 모듈별 [`follow_imports`](config_file.md#confval-follow_imports) 설정 옵션을 사용하여 추가로 mypy가 임포트를 따라가 검사하고 싶지 않은 코드를 검사하는 것을 막을 수 있습니다.

  mypy는 “site-packages”, “node_modules”, “__pycache__”라는 이름의 파일과 디렉터리, 또는 이름이 마침표로 시작하는 파일과 디렉터리를 결코 재귀적으로 발견하지 않는다는 점에 유의하세요. 이는 `--exclude '/(site-packages|node_modules|__pycache__|\..*)/$'`를 사용한 것과 정확히 같습니다. 또한 mypy는 확장자가 `.py`나 `.pyi`가 아닌 파일도 결코 재귀적으로 발견하지 않습니다.

**--exclude-gitignore**
  이 플래그는 `.gitignore` 파일과 일치하는 모든 것을 [`--exclude`](#cmdoption-mypy-exclude)에 추가합니다.

## 선택적 인자

**-h, --help**
  도움말 메시지를 표시하고 종료합니다.

**-v, --verbose**
  더 자세한 메시지를 표시합니다.

**-V, --version**
  프로그램의 버전 번호를 표시하고 종료합니다.

**-O FORMAT, --output FORMAT {json}**
  사용자 정의 출력 형식을 설정합니다.

## 설정 파일

**--config-file CONFIG_FILE**
  이 플래그는 mypy가 주어진 파일에서 설정을 읽게 합니다.

  기본적으로 현재 디렉터리의 `mypy.ini`, `.mypy.ini`, `pyproject.toml`, `setup.cfg`에서 설정을 읽습니다. 설정은 mypy의 내장 기본값을 재정의하고, 명령줄 플래그는 설정을 재정의할 수 있습니다.

  (파일 이름 없이) [`--config-file=`](#cmdoption-mypy-config-file)를 지정하면 *모든* 설정 파일을 무시합니다.

  설정 파일의 구문은 [mypy 설정 파일](config_file.md#config-file)을 참고하세요.

**--warn-unused-configs**
  이 플래그는 사용되지 않은 `[mypy-<pattern>]` 설정 파일 절에 대해 mypy가 경고하게 합니다.

## 임포트 발견

다음 플래그는 mypy가 임포트를 발견하고 따라가는 정확한 방식을 사용자 정의합니다.

**--explicit-package-bases**
  이 플래그는 최상위 패키지의 기준이 현재 디렉터리이거나 `MYPYPATH` 환경 변수 또는 [`mypy_path`](config_file.md#confval-mypy_path) 설정 옵션의 구성원이라고 mypy에 알립니다. 이 옵션은 __init__.py가 없을 때만 유용합니다. 자세한 내용은 [파일 경로를 모듈에 매핑하기](running_mypy.md#mapping-paths-to-modules)를 참고하세요.

**--ignore-missing-imports**
  이 플래그는 mypy가 누락된 임포트를 모두 무시하게 합니다. 코드 베이스에서 해석되지 않은 모든 임포트에 `# type: ignore` 주석을 추가하는 것과 동등합니다.

  이 플래그는 성공적으로 해석된 모듈에서 누락된 이름에 대한 오류는 억제하지 *않는다*는 점에 유의하세요. 예를 들어 다음 파일이 있다면

  ```python
  package/__init__.py
  package/mod.py
  ```

  mypy는 [`--ignore-missing-imports`](#cmdoption-mypy-ignore-missing-imports)를 사용할 때 다음 오류를 냅니다.

  ```python
  import package.unknown      # No error, ignored
  x = package.unknown.func()  # OK. 'func' is assumed to be of type 'Any'

  from package import unknown          # No error, ignored
  from package.mod import NonExisting  # Error: Module has no attribute 'NonExisting'
  ```

  자세한 내용은 [누락된 임포트](running_mypy.md#ignore-missing-imports)를 참고하세요.

**--follow-untyped-imports**
  이 플래그는 [py.typed 마커나 스텁](installed_packages.md#installed-packages)이 없더라도 mypy가 설치된 패키지에서 온 임포트를 분석하게 합니다.

  경고

  어노테이션이 없는 모듈을 모두 분석하면, 타입 검사를 염두에 두지 않은 코드를 분석할 때 문제가 생길 수 있고 mypy 실행 시간이 크게 늘어날 수 있다는 점에 유의하세요.

**--follow-imports {normal,silent,skip,error}**
  이 플래그는 명령줄에서 명시적으로 넘기지 않은 임포트된 모듈을 mypy가 따라가는 방식을 조정합니다.

  기본 옵션은 `normal`이며, mypy가 모든 모듈을 따라가 타입 검사합니다. 다른 옵션이 하는 일에 대한 자세한 내용은 [임포트 따라가기](running_mypy.md#follow-imports)를 참고하세요.

**--python-executable EXECUTABLE**
  이 플래그를 사용하면 mypy가 Python 실행 파일 `EXECUTABLE`용으로 설치된 [**PEP 561**](https://peps.python.org/pep-0561/) 준수 패키지에서 타입 정보를 수집합니다. 제공하지 않으면 mypy를 실행하는 Python 실행 파일용으로 설치된 PEP 561 준수 패키지를 사용합니다.

  PEP 561 준수 패키지를 만드는 방법에 대한 자세한 내용은 [설치된 패키지 사용하기](installed_packages.md#installed-packages)를 참고하세요.

**--no-site-packages**
  이 플래그는 [**PEP 561**](https://peps.python.org/pep-0561/) 준수 패키지 검색을 비활성화합니다. 사용할 수 있는 Python 실행 파일을 검색하는 것도 비활성화합니다.

  mypy가 검사 대상 Python 버전의 Python 실행 파일을 찾을 수 없고 PEP 561 타입 패키지를 사용할 필요가 없다면 이 플래그를 사용하세요. 그렇지 않으면 [`--python-executable`](#cmdoption-mypy-python-executable)을 사용하세요.

**--no-silence-site-packages**
  기본적으로 mypy는 [**PEP 561**](https://peps.python.org/pep-0561/) 준수 패키지 안에서 발생한 오류 메시지를 모두 억제합니다. 이 플래그를 추가하면 이 동작이 비활성화됩니다.

**--fast-module-lookup**
  임포트를 해석하기 위해 검색 경로를 훑는 기본 로직은 경우에 따라 최악의 경우 제곱에 비례하는 동작을 보입니다. 예를 들어 다음과 같이 많은 폴더가 최상위 네임스페이스를 공유할 때 발생합니다.

  ```python
  foo/
      company/
          foo/
              a.py
  bar/
      company/
          bar/
              b.py
  baz/
      company/
          baz/
              c.py
  ...
  ```

  이런 상황이라면 [`--fast-module-lookup`](#cmdoption-mypy-fast-module-lookup) 옵션을 설정하여 실험적인 빠른 경로를 활성화할 수 있습니다.

**--no-namespace-packages**
  이 플래그는 네임스페이스 패키지([**PEP 420**](https://peps.python.org/pep-0420/) 참고)의 임포트 발견을 비활성화합니다. 특히 `__init__.py`(또는 `__init__.pyi`) 파일이 없는 패키지를 발견하지 않게 합니다.

  이 플래그는 명령줄에서 명시적으로 넘긴 모듈과 패키지를 mypy가 찾는 방식에 영향을 줍니다. 명령줄에서 넘긴 파일의 정규화된 모듈 이름을 mypy가 결정하는 방식에도 영향을 줍니다. 자세한 내용은 [파일 경로를 모듈에 매핑하기](running_mypy.md#mapping-paths-to-modules)를 참고하세요.

## 플랫폼 설정

기본적으로 mypy는 mypy 자체를 실행하는 데 사용하는 것과 같은 운영 체제와 Python 버전으로 코드를 실행하려 한다고 가정합니다. 다음 플래그로 이 동작을 바꿀 수 있습니다.

이 플래그를 사용하는 방법에 대한 자세한 내용은 [Python 버전과 시스템 플랫폼 검사](common_issues.md#version-and-platform-checks)를 참고하세요.

**--python-version X.Y**
  이 플래그는 코드가 Python 버전 X.Y에서 실행되는 것처럼 mypy가 타입 검사하게 합니다. 이 옵션이 없으면 mypy는 기본적으로 mypy를 실행하는 Python 버전을 사용합니다.

  이 플래그는 [**PEP 561**](https://peps.python.org/pep-0561/) 준수 패키지를 검색하기 위해 해당 버전의 Python 실행 파일을 찾으려고 합니다. 이를 비활성화하려면 [`--no-site-packages`](#cmdoption-mypy-no-site-packages) 플래그를 사용하세요(자세한 내용은 [임포트 발견](#import-discovery) 참고).

**--platform PLATFORM**
  이 플래그는 코드가 주어진 운영 체제에서 실행되는 것처럼 mypy가 타입 검사하게 합니다. 이 옵션이 없으면 mypy는 기본적으로 현재 사용 중인 운영 체제를 사용합니다.

  `PLATFORM` 매개변수는 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)")이 지원하는 모든 문자열일 수 있습니다.

**--always-true NAME**
  이 플래그는 이름이 `NAME`인 모든 변수를 항상 참인 컴파일 시점 상수로 취급합니다. 이 플래그는 반복할 수 있습니다.

**--always-false NAME**
  이 플래그는 이름이 `NAME`인 모든 변수를 항상 거짓인 컴파일 시점 상수로 취급합니다. 이 플래그는 반복할 수 있습니다.

## 동적 타이핑 금지

`Any` 타입은 [동적 타입](dynamic_typing.md#dynamic-typing)을 가진 값을 나타내는 데 사용합니다. `--disallow-any` 계열 플래그는 모듈에서 `Any` 타입의 여러 사용을 금지합니다. 이를 통해 동적 타이핑의 사용을 통제된 방식으로 전략적으로 금지할 수 있습니다.

다음 옵션을 사용할 수 있습니다.

**--disallow-any-unimported**
  이 플래그는 따라가지 않은 임포트에서 온 타입의 사용을 금지합니다(그런 타입은 `Any`의 별칭이 됩니다). 따라가지 않은 임포트는 임포트된 모듈이 존재하지 않거나 [`--follow-imports=skip`](#cmdoption-mypy-follow-imports)가 설정되어 있을 때 생깁니다.

**--disallow-any-expr**
  이 플래그는 모듈에서 `Any` 타입을 가진 모든 표현식을 금지합니다. 모듈 어딘가에 `Any` 타입의 표현식이 나타나면, 그 표현식을 즉시 [`cast()`](../python/library/typing.md#typing.cast "(in Python v3.15)")의 인자로 사용하거나 명시적 타입 어노테이션이 있는 변수에 할당하지 않는 한 mypy가 오류를 출력합니다.

  또한 `Any` 타입의 변수를 선언하거나 `Any` 타입으로 캐스트하는 것은 허용되지 않습니다. `Any` 타입의 매개변수를 받는 함수를 호출하는 것은 여전히 허용된다는 점에 유의하세요.

**--disallow-any-decorated**
  이 플래그는 데코레이터 변환 후의 시그니처에 `Any`가 있는 함수를 금지합니다.

**--disallow-any-explicit**
  이 플래그는 타입 어노테이션과 제네릭 타입 매개변수 같은 타입 위치에서 명시적인 `Any`를 금지합니다.

**--disallow-any-generics**
  이 플래그는 명시적인 타입 매개변수를 지정하지 않은 제네릭 타입의 사용을 금지합니다. 예를 들어 단순히 `x: list`를 사용할 수 없습니다. 대신 항상 `x: list[int]`처럼 써야 합니다.

**--disallow-subclassing-any**
  이 플래그는 클래스가 `Any` 타입의 값을 서브클래싱할 때마다 오류를 보고합니다. 기반 클래스가 ([`--ignore-missing-imports`](#cmdoption-mypy-ignore-missing-imports)를 사용할 때) 존재하지 않는 모듈에서 임포트되었거나, [`--follow-imports=skip`](#cmdoption-mypy-follow-imports) 또는 `import` 문의 `# type: ignore` 주석 때문에 무시될 때 발생할 수 있습니다.

  모듈이 조용히 처리되므로 임포트된 클래스에는 `Any` 타입이 주어집니다. 기본적으로 mypy는 실제로는 그렇지 않을 수 있더라도 서브클래스가 기반 클래스를 올바르게 상속했다고 가정합니다. 이 플래그는 대신 mypy가 오류를 내게 합니다.

## 타입 없는 정의와 호출

다음 플래그는 타입이 없는 함수 정의나 호출을 mypy가 처리하는 방식을 설정합니다.

**--disallow-untyped-calls**
  이 플래그는 타입 어노테이션이 있는 함수가 어노테이션 없이 정의된 함수를 호출할 때마다 오류를 보고합니다.

**--untyped-calls-exclude**
  이 플래그를 사용하면 특정 패키지, 모듈, 클래스에 정의된 함수와 메서드에 대해 [`--disallow-untyped-calls`](#cmdoption-mypy-disallow-untyped-calls)를 선택적으로 비활성화할 수 있습니다. 각 제외 항목은 접두사로 작용한다는 점에 유의하세요. 예를 들면 다음과 같습니다(`third_party_lib`의 타입 어노테이션이 없다고 가정).

  ```python
  # mypy --disallow-untyped-calls
  #      --untyped-calls-exclude=third_party_lib.module_a
  #      --untyped-calls-exclude=foo.A
  from third_party_lib.module_a import some_func
  from third_party_lib.module_b import other_func
  import foo

  some_func()  # OK, function comes from module `third_party_lib.module_a`
  other_func()  # E: Call to untyped function "other_func" in typed context

  foo.A().meth()  # OK, method was defined in class `foo.A`
  foo.B().meth()  # E: Call to untyped function "meth" in typed context

  # file foo.py
  class A:
      def meth(self): pass
  class B:
      def meth(self): pass
  ```

**--disallow-untyped-defs**
  이 플래그는 타입 어노테이션이 없거나 불완전한 함수 정의를 만날 때마다 오류를 보고합니다([`--disallow-incomplete-defs`](#cmdoption-mypy-disallow-incomplete-defs)를 포함하는 상위 집합입니다).

  예를 들어 `def f(a, b)`와 `def f(a: int, b)`에 대해 오류를 보고합니다.

**--disallow-incomplete-defs**
  이 플래그는 부분적으로만 어노테이션된 함수 정의를 만날 때마다 오류를 보고하지만, 어노테이션이 전혀 없는 정의는 계속 허용합니다.

  예를 들어 `def f(a: int, b)`에 대해서는 오류를 보고하지만 `def f(a, b)`에 대해서는 보고하지 않습니다.

**--check-untyped-defs**
  이 플래그는 앞의 두 옵션보다 덜 엄격합니다. 타입 어노테이션이 있는지와 관계없이 모든 함수의 본문을 타입 검사합니다. (기본적으로 어노테이션이 없는 함수의 본문은 타입 검사하지 않습니다.)

  모든 인자가 `Any` 타입이라고 가정하고 반환 타입은 항상 `Any`로 추론합니다.

**--disallow-untyped-decorators**
  이 플래그는 타입 어노테이션이 있는 함수가 어노테이션 없는 데코레이터로 데코레이트될 때마다 오류를 보고합니다.

## None과 Optional 처리

다음 플래그는 `None` 타입의 값을 mypy가 처리하는 방식을 조정합니다.

**--implicit-optional**
  이 플래그는 기본값이 `None`인 매개변수를 암시적인 선택적 타입(`T | None`)으로 mypy가 취급하게 합니다.

  예를 들어 이 플래그가 설정되어 있으면, 아래 코드 조각에서 기본 매개변수가 `None`이므로 mypy는 `x` 매개변수가 실제로 `int | None` 타입이라고 가정합니다.

  ```python
  def foo(x: int = None) -> None:
      print(x)
  ```

  **참고:** 이 동작은 mypy 0.980부터 기본적으로 비활성화되었습니다.

**--no-strict-optional**
  이 플래그는 선택적 타입과 `None` 값의 검사를 사실상 비활성화합니다. 이 옵션을 사용하면 mypy는 일반적으로 `None` 값의 사용을 검사하지 않으며, 모든 타입과 호환되는 것으로 취급합니다.

  경고

  `--no-strict-optional`은 해롭습니다. 사용을 피하고, 무엇을 하는지 이해하지 못한 채로는 절대 사용하지 마세요.

## 경고 설정

다음 플래그는 타당하지만 어떤 식으로든 문제가 될 수 있거나 중복되는 코드에 대한 경고를 활성화합니다.

**--warn-redundant-casts**
  이 플래그는 안전하게 제거할 수 있는 불필요한 캐스트를 코드에서 사용할 때마다 mypy가 오류를 보고하게 합니다.

**--warn-unused-ignores**
  이 플래그는 실제로 오류 메시지를 내지 않는 줄에서 `# type: ignore` 주석을 사용할 때마다 mypy가 오류를 보고하게 합니다.

  이 플래그와 [`--warn-redundant-casts`](#cmdoption-mypy-warn-redundant-casts) 플래그는 모두 mypy를 업그레이드할 때 특히 유용합니다. 이전에는 mypy의 버그나 서드 파티 라이브러리의 스텁 누락을 우회하기 위해 캐스트나 `# type: ignore` 어노테이션을 추가해야 했을 수 있습니다.

  이 두 플래그를 사용하면 우회 방법이 더 이상 필요하지 않은 경우를 발견할 수 있습니다.

**--no-warn-no-return**
  기본적으로 mypy는 함수의 일부 실행 경로에 return 문이 없으면 오류를 냅니다. 다음 경우만 예외입니다.

  - 함수의 반환 타입이 `None`이거나 `Any`인 경우
  - 함수의 본문이 비어 있고, 추상 메서드로 표시되어 있거나 프로토콜 클래스 안에 있거나 스텁 파일 안에 있는 경우
  - **실행 경로가 결코 반환할 수 없는 경우. 예를 들어 예외가**
      항상 발생하는 경우

  [`--no-warn-no-return`](#cmdoption-mypy-no-warn-no-return)을 넘기면 모든 경우에 이 오류 메시지가 비활성화됩니다.

**--warn-return-any**
  이 플래그는 `Any`가 아닌 반환 타입으로 선언된 함수에서 `Any` 타입의 값을 반환할 때 mypy가 경고를 내게 합니다.

**--warn-unreachable**
  이 플래그는 타입 분석을 수행한 뒤 도달할 수 없거나 중복된다고 판단한 코드를 만날 때마다 mypy가 오류를 보고하게 합니다. 코드에서 특정 종류의 버그를 탐지하는 데 유용한 방법이 될 수 있습니다.

  예를 들어 이 플래그를 활성화하면 mypy는 아래의 `x > 7` 검사가 중복되고 `else` 블록에 도달할 수 없다고 보고합니다.

  ```python
  def process(x: int) -> None:
      # Error: Right operand of "or" is never evaluated
      if isinstance(x, int) or x > 7:
          # Error: Unsupported operand types for + ("int" and "str")
          print(x + "bad")
      else:
          # Error: 'Statement is unreachable' error
          print(x + "bad")
  ```

  mypy가 잘못된 경고를 내는 것을 막기 위해, 정확히 다음 세 경우에는 “Statement is unreachable” 경고를 잠재웁니다.

  1. 도달할 수 없는 문이 `raise` 문이거나, `assert False` 문이거나, 반환 타입 힌트가 [`NoReturn`](../python/library/typing.md#typing.NoReturn "(in Python v3.15)")인 함수를 호출하는 경우. 즉, 도달할 수 없는 문이 오류를 발생시키거나 어떤 식으로든 프로그램을 종료하는 경우입니다.
  2. 도달할 수 없는 문이 `return NotImplemented`인 경우. 연산자 오버로딩에서 사용되므로 mypy가 허용합니다.
  3. 도달할 수 없는 문이 [Python 버전과 시스템 플랫폼 검사](common_issues.md#version-and-platform-checks)를 사용하여 *의도적으로* 도달할 수 없다고 표시된 경우.

  참고

  Mypy는 현재 [값이 제약된 타입 변수](generics.md#value-constrained-type-variables)를 사용하는 함수 안에서 도달할 수 없거나 중복되는 코드를 탐지하고 보고할 수 없습니다.

  이 제한은 앞으로의 mypy 릴리스에서 제거될 예정입니다.

**--report-deprecated-as-note**
  오류 코드 `deprecated`가 활성화되어 있으면, 코드가 사용 중단된 기능을 임포트하거나 사용할 때 mypy가 오류를 냅니다. 이 플래그는 그런 오류를 참고(note)로 바꾸어 mypy가 최종적으로 종료 코드 0으로 끝나게 합니다. `warnings.deprecated`로 데코레이트된 기능은 사용 중단된 것으로 간주합니다.

**--deprecated-calls-exclude**
  이 플래그를 사용하면 특정 패키지, 모듈, 클래스에 정의된 함수와 메서드에 대해 [deprecated](error_code_list2.md#code-deprecated) 경고를 선택적으로 비활성화할 수 있습니다. 각 제외 항목은 접두사로 작용한다는 점에 유의하세요. 예를 들면 다음과 같습니다(`foo.A.func`가 사용 중단되었다고 가정).

  ```python
  # mypy --enable-error-code deprecated
  #      --deprecated-calls-exclude=foo.A
  import foo

  foo.A().func()  # OK, the deprecated warning is ignored

  # file foo.py
  from typing_extensions import deprecated
  class A:
      @deprecated("Use A.func2 instead")
      def func(self): pass
  ```

## 기타 엄격성 플래그

이 절에서는 위의 어느 절에도 깔끔하게 속하지 않는 다른 플래그를 설명합니다.

**--allow-untyped-globals**
  이 플래그는 전역 변수와 클래스 변수의 타입을 완전히 추론할 수 없어서 생기는 오류를 mypy가 억제하게 합니다.

**--allow-redefinition**
  기본적으로 mypy는 변수를 관련 없는 타입으로 다시 정의하는 것을 허용하지 않습니다. 이 플래그는 *어노테이션이 없는* 변수를 임의의 타입으로 다시 정의할 수 있게 합니다. 이를 위해서는 mypy 2.0부터 기본적으로 활성화되는 [`--local-partial-types`](#cmdoption-mypy-no-local-partial-types)도 필요합니다. 예는 다음과 같습니다.

  ```python
  def maybe_convert(n: int, b: bool) -> int | str:
      if b:
          x = str(n)  # Assign "str"
      else:
          x = n       # Assign "int"
      # Type of "x" is "int | str" here.
      return x
  ```

  이 플래그가 없으면 mypy는 여러 할당에서 선택적 타입(`X | None`)만 추론할 수 있습니다. 이 옵션을 활성화하면 mypy가 임의의 유니언 타입을 추론할 수 있습니다.

  또한 어노테이션이 없는 변수가 코드의 서로 다른 위치에서 서로 다른 타입을 가질 수 있게 합니다.

  ```python
  if check():
      for x in range(n):
          # Type of "x" is "int" here.
          ...
  else:
      for x in ['a', 'b']:
          # Type of "x" is "str" here.
          ...
  ```

  함수 인자는 특별합니다. 어노테이션이 있더라도 함수 본문 안에서 타입을 바꿀 수 있지만, 그 어노테이션은 이후의 모든 할당에서 오른쪽의 타입을 추론하는 데 사용됩니다. 이런 절충적인 의미 체계는 대다수의 흔한 사용 사례에 좋은 균형을 제공합니다. 예를 들면 다음과 같습니다.

  ```python
  def process(values: list[float]) -> None:
      if not values:
          values = [0, 0, 0]
      reveal_type(values)  # Revealed type is list[float]
  ```

  참고: 앞으로의 mypy 릴리스에서 이 플래그를 기본적으로 켤 계획입니다.

**--allow-redefinition-new**
  [`--allow-redefinition`](#cmdoption-mypy-allow-redefinition)의 사용 중단된 별칭입니다.

**--allow-redefinition-old**
  [`--allow-redefinition`](#cmdoption-mypy-allow-redefinition)의 더 오래되고 제한적인 변형입니다. 이 플래그는 *일부 문맥에서* 변수를 임의의 타입으로 다시 정의할 수 있게 합니다. 원래 정의와 같은 블록과 중첩 깊이 안에서 다시 정의하는 것만 허용됩니다.

  이 플래그를 제거할 계획은 없지만, 새로운 사용 사례에는 [`--allow-redefinition`](#cmdoption-mypy-allow-redefinition)를 권장합니다.

  유용할 수 있는 예는 다음과 같습니다.

  ```python
  def process(items: list[str]) -> None:
      # 'items' has type list[str]
      items = [item.split() for item in items]
      # 'items' now has type list[list[str]]
  ```

  변수를 다시 정의하려면 그 전에 변수를 사용해야 합니다.

  ```python
  def process(items: list[str]) -> None:
     items = "mypy"  # invalid redefinition to str because the variable hasn't been used yet
     print(items)
     items = "100"  # valid, items now has type str
     items = int(items)  # valid, items now has type int
  ```

**--no-local-partial-types**
  지역 부분 타입을 비활성화하여 컨테이너에 대한 레거시 타입 추론 모드를 활성화합니다.

  지역 부분 타입(local partial types)은 최초 할당이 모듈 최상위나 클래스 본문에서 일어나고 컨테이너 항목 타입이 함수 안에서만 설정될 때, 변수의 컨테이너 타입을 추론하지 않게 합니다. 예는 다음과 같습니다.

  ```python
  a = []  # Need type annotation unless using --no-local-partial-types

  def func() -> None:
      a.append(1)

  reveal_type(a)  # "list[int]" if using --no-local-partial-types
  ```

  지역 부분 타입은 mypy 2.0부터 기본적으로 활성화됩니다. mypy 데몬에는 지역 부분 타입이 필요합니다.

**--no-implicit-reexport**
  기본적으로 모듈에 임포트된 값은 내보낸 것으로 취급되며, mypy는 다른 모듈이 그것을 임포트하도록 허용합니다. 이 플래그는 항목을 from-as로 임포트했거나 `__all__`에 포함하지 않은 한 다시 내보내지 않도록 동작을 바꿉니다. 스텁 파일에서는 항상 활성화된 것으로 취급한다는 점에 유의하세요. 예를 들면 다음과 같습니다.

  ```python
  # This won't re-export the value
  from foo import bar

  # Neither will this
  from foo import bar as bang

  # This will re-export it as bar and allow other modules to import it
  from foo import bar as bar

  # This will also re-export bar
  from foo import bar
  __all__ = ['bar']
  ```

**--strict-equality**
  기본적으로 mypy는 `42 == 'no'`처럼 항상 거짓인 비교를 허용합니다. 겹치지 않는 타입의 이런 비교와 비슷한 동일성 검사 및 컨테이너 검사를 금지하려면 이 플래그를 사용하세요.

  ```python
  items: list[int]
  if 'some string' in items:  # Error: non-overlapping container check!
      ...

  text: str
  if text != b'other bytes':  # Error: non-overlapping equality check!
      ...

  assert text is not None  # OK, check against None is allowed
  ```

**--strict-equality-for-none**
  이 플래그는 `None`에 대한 검사에도 [`--strict-equality`](#cmdoption-mypy-strict-equality)를 확장합니다.

  ```python
  text: str
  assert text is not None  # Error: non-overlapping identity check!
  ```

  [`--strict-equality-for-none`](#cmdoption-mypy-strict-equality-for-none)은 [`--strict-equality`](#cmdoption-mypy-strict-equality)와 함께 사용할 때만 작동한다는 점에 유의하세요.

**--no-strict-bytes**
  `bytearray`와 `memoryview`를 `bytes`의 서브타입으로 취급합니다. 이는 런타임에 사실이 아니며 예상하지 못한 동작으로 이어질 수 있습니다. mypy 2.0 이전에는 이것이 기본 동작이었습니다.

  ```python
  def f(buf: bytes) -> None:
      assert isinstance(buf, bytes)  # Raises runtime AssertionError with bytearray/memoryview
      with open("binary_file", "wb") as fp:
          fp.write(buf)

  # Using --no-strict-bytes disables the following errors
  f(bytearray(b""))  # Argument 1 to "f" has incompatible type "bytearray"; expected "bytes"
  f(memoryview(b""))  # Argument 1 to "f" has incompatible type "memoryview"; expected "bytes"

  # If `f` accepts any object that implements the buffer protocol,
  # consider using Buffer instead:
  from collections.abc import Buffer  # "from typing_extensions" in Python 3.11 and earlier

  def f(buf: Buffer) -> None:
      with open("binary_file", "wb") as fp:
          fp.write(buf)

  f(b"")  # Ok
  f(bytearray(b""))  # Ok
  f(memoryview(b""))  # Ok
  ```

**--extra-checks**
  이 플래그는 기술적으로는 올바르지만 비현실적일 수 있는 추가 검사를 활성화합니다. 특히 `TypedDict` 갱신에서 부분적인 겹침을 금지하고, `Concatenate`로 앞에 추가된 인자를 위치 전용으로 만듭니다. 예를 들면 다음과 같습니다.

  ```python
  from typing import TypedDict

  class Foo(TypedDict):
      a: int

  class Bar(TypedDict):
      a: int
      b: int

  def test(foo: Foo, bar: Bar) -> None:
      # This is technically unsafe since foo can have a subtype of Foo at
      # runtime, where type of key "b" is incompatible with int, see below
      bar.update(foo)

  class Bad(Foo):
      b: str
  bad: Bad = {"a": 0, "b": "no"}
  test(bad, bar)
  ```

  앞으로 다음과 같은 경우 이 플래그에 검사가 더 추가될 수 있습니다.

  - 해당 사용 사례가 드물어 전용 엄격성 플래그를 둘 만하지 않은 경우.
  - 새 검사를 선택적으로 사용하는 오류 코드로 지원할 수 없는 경우.

**--strict**
  이 플래그 모드는 선택적 오류 검사 플래그의 정해진 일부를 활성화합니다. 이 부분 집합에는 주로 의도하지 않은 타입 불건전성에 대한 검사가 포함됩니다(즉, type ignore나 캐스팅 같은 의도적인 방법을 사용하지 않는 한 strict가 타입 오류를 잡아냅니다).

  참고: [`--warn-unreachable`](#cmdoption-mypy-warn-unreachable) 플래그는 strict 플래그로 자동 활성화되지 않습니다.

  strict 플래그는 엄격성과 관련된 다른 플래그보다 우선하지 않습니다. 다른 동작을 하는 플래그를 직접 지정하면, 전달된 순서와 관계없이 strict의 동작을 재정의합니다. 전체 [`mypy --help`](#cmdoption-mypy-h) 출력에서 엄격 모드로 활성화되는 플래그 목록을 볼 수 있습니다.

  참고: [`--strict`](#cmdoption-mypy-strict)를 실행하여 활성화되는 플래그의 정확한 목록은 시간이 지나면서 바뀔 수 있습니다.

  이 버전의 mypy에서 strict로 활성화되는 플래그 목록은 다음과 같습니다: [`--disallow-any-generics`](#cmdoption-mypy-disallow-any-generics), [`--disallow-subclassing-any`](#cmdoption-mypy-disallow-subclassing-any), [`--disallow-untyped-calls`](#cmdoption-mypy-disallow-untyped-calls), [`--disallow-untyped-defs`](#cmdoption-mypy-disallow-untyped-defs), [`--disallow-incomplete-defs`](#cmdoption-mypy-disallow-incomplete-defs), [`--check-untyped-defs`](#cmdoption-mypy-check-untyped-defs), [`--disallow-untyped-decorators`](#cmdoption-mypy-disallow-untyped-decorators), [`--warn-redundant-casts`](#cmdoption-mypy-warn-redundant-casts), [`--warn-unused-ignores`](#cmdoption-mypy-warn-unused-ignores), [`--warn-return-any`](#cmdoption-mypy-warn-return-any), [`--no-implicit-reexport`](#cmdoption-mypy-no-implicit-reexport), [`--strict-equality`](#cmdoption-mypy-strict-equality), [`--extra-checks`](#cmdoption-mypy-extra-checks)

**--disable-error-code**
  이 플래그를 사용하면 하나 이상의 오류 코드를 전역에서 비활성화할 수 있습니다. 자세한 내용은 [오류 코드](error_codes.md#error-codes)를 참고하세요.

  ```python
  # no flag
  x = 'a string'
  x.trim()  # error: "str" has no attribute "trim"  [attr-defined]

  # When using --disable-error-code attr-defined
  x = 'a string'
  x.trim()
  ```

**--enable-error-code**
  이 플래그를 사용하면 하나 이상의 오류 코드를 전역에서 활성화할 수 있습니다. 자세한 내용은 [오류 코드](error_codes.md#error-codes)를 참고하세요.

  참고: 이 플래그는 [`--disable-error-code`](#cmdoption-mypy-disable-error-code) 플래그로 비활성화한 오류 코드를 재정의합니다.

  ```python
  # When using --disable-error-code attr-defined
  x = 'a string'
  x.trim()

  # --disable-error-code attr-defined --enable-error-code attr-defined
  x = 'a string'
  x.trim()  # error: "str" has no attribute "trim"  [attr-defined]
  ```

## 오류 메시지 설정

다음 플래그를 사용하면 mypy가 오류 메시지에 표시하는 세부 정보의 양을 조정할 수 있습니다.

**--show-error-context**
  이 플래그는 모든 오류 앞에 오류의 문맥을 설명하는 “note” 메시지를 붙입니다. 예를 들어 다음 프로그램을 살펴보세요.

  ```python
  class Test:
      def foo(self, x: int) -> int:
          return x + "bar"
  ```

  Mypy는 보통 다음과 같은 오류 메시지를 표시합니다.

  ```python
  main.py:3: error: Unsupported operand types for + ("int" and "str")
  ```

  이 플래그를 활성화하면 이제 오류 메시지는 다음과 같습니다.

  ```python
  main.py: note: In member "foo" of class "Test":
  main.py:3: error: Unsupported operand types for + ("int" and "str")
  ```

**--show-column-numbers**
  이 플래그는 오류 메시지에 열 오프셋을 추가합니다. 예를 들어 다음은 12번째 줄 9번 열의 오류를 나타냅니다(열 오프셋은 0부터 시작한다는 점에 유의하세요).

  ```python
  main.py:12:9: error: Unsupported operand types for / ("int" and "str")
  ```

**--show-error-code-links**
  이 플래그는 mypy가 보고한 오류 코드의 앵커가 포함된 오류 코드 문서 링크도 표시합니다. 문서 페이지에서 해당 오류 코드가 강조 표시됩니다. 이 플래그를 활성화하면 이제 오류 메시지는 다음과 같습니다.

  ```python
  main.py:3: error: Unsupported operand types for - ("int" and "str")  [operator]
  main.py:3: note: See 'https://mypy.rtfd.io/en/stable/_refs.html#code-operator' for more info
  ```

**--show-error-end**
  이 플래그는 오류가 탐지된 시작 위치뿐 아니라 관련 표현식의 끝 위치도 mypy가 표시하게 합니다. 이렇게 하면 여러 도구가 전체 오류 범위를 쉽게 강조 표시할 수 있습니다. 형식은 `file:line:column:end_line:end_column`입니다. 이 옵션은 `--show-column-numbers`를 함께 적용합니다.

**--hide-error-codes**
  이 플래그는 오류 메시지에서 오류 코드 `[<code>]`를 숨깁니다. 기본적으로 오류 코드는 각 오류 메시지 뒤에 표시됩니다.

  ```python
  prog.py:1: error: "str" has no attribute "trim"  [attr-defined]
  ```

  자세한 내용은 [오류 코드](error_codes.md#error-codes)를 참고하세요.

**--pretty**
  오류 메시지에 시각적으로 더 보기 좋은 출력을 사용합니다. 부드러운 단어 줄 바꿈을 사용하고, 소스 코드 조각과 오류 위치 표시를 보여 줍니다.

**--no-color-output**
  이 플래그는 기본적으로 활성화되어 있는 오류 메시지의 색상 출력을 비활성화합니다.

**--no-error-summary**
  이 플래그는 오류 요약을 비활성화합니다. 기본적으로 mypy는 총 오류 수, 오류가 있는 파일 수, 검사한 파일 수가 포함된 요약 줄을 표시합니다.

**--show-absolute-path**
  파일의 절대 경로를 표시합니다.

**--soft-error-limit N**
  이 플래그는 mypy가 (때때로) 대부분의 추가 오류 보고를 비활성화하기 시작하는 한도를 조정합니다. 한도는 나머지 오류의 대부분이 유용하지 않거나 지나치게 많을 가능성이 커 보일 때만 적용됩니다. `N`이 음수이면 한도가 없습니다. 기본 한도는 -1입니다.

## 증분 모드

기본적으로 mypy는 타입 정보를 캐시에 저장합니다. 코드를 다시 타입 검사할 때 이 정보를 사용하여 불필요한 재계산을 피합니다. 특히 이전 mypy 실행 이후 프로그램의 대부분이 바뀌지 않았을 때 타입 검사 과정의 속도를 높일 수 있습니다.

증분 모드가 제공하는 것 이상으로 코드를 다시 검사하는 속도를 높이고 싶다면 [데몬 모드](mypy_daemon.md#mypy-daemon)로 mypy를 실행해 보세요.

**--no-incremental**
  이 플래그는 증분 모드를 비활성화합니다. mypy를 다시 실행할 때 더 이상 캐시를 참조하지 않습니다.

  증분 모드를 비활성화해도 mypy는 여전히 캐시에 쓴다는 점에 유의하세요. 자세한 내용은 아래의 [`--cache-dir`](#cmdoption-mypy-cache-dir) 플래그를 참고하세요.

**--cache-dir DIR**
  기본적으로 mypy는 모든 캐시 데이터를 현재 디렉터리의 `.mypy_cache`라는 폴더 안에 저장합니다. 이 플래그로 폴더를 바꿀 수 있습니다. [원격 캐싱](additional_features.md#remote-cache)을 사용할 때 캐시 사용을 제어하는 데도 유용할 수 있습니다.

  `MYPY_CACHE_DIR` 환경 변수가 설정되어 있으면 이 설정이 재정의합니다.

  증분 모드를 비활성화하더라도 mypy는 캐시를 “예열”할 수 있도록 항상 캐시에 씁니다. 캐시에 쓰는 것을 비활성화하려면 `--cache-dir=/dev/null`(UNIX) 또는 `--cache-dir=nul`(Windows)을 사용하세요.

**--no-sqlite-cache**
  캐시를 저장하는 데 [SQLite](https://www.sqlite.org/) 데이터베이스를 사용하지 않고, 대신 캐시 데이터를 개별 파일에 씁니다.

**--cache-fine-grained**
  mypy 데몬을 위한 세밀한 의존성 정보를 캐시에 포함합니다.

**--skip-version-check**
  기본적으로 mypy는 다른 버전의 mypy가 생성한 캐시 데이터를 무시합니다. 이 플래그는 그 동작을 비활성화합니다.

**--skip-cache-mtime-checks**
  mtime을 기반으로 한 캐시 내부 일관성 검사를 건너뜁니다.

## 병렬 타입 검사

기본적으로 mypy는 모든 모듈을 같은 Python 프로세스에서 검사합니다. 큰 코드 베이스에서는 느릴 수 있습니다. Mypy는 여러 워커 프로세스를 사용하는 병렬 타입 검사 모드를 제공합니다. 병렬 모드에서는 서로 의존하지 않는 모듈을 병렬로 타입 검사합니다. 공유 상태의 대부분은 [증분 캐시](#incremental)로 관리합니다. 병렬 타입 검사에는 mypy 2.0부터 기본적으로 활성화되는 [`--local-partial-types`](#cmdoption-mypy-no-local-partial-types)도 필요합니다.

**-n VALUE, --num-workers VALUE**
  지정한 개수의 병렬 워커 프로세스(코디네이터 프로세스와 별도)를 사용하여 타입 검사를 수행합니다. `--num-workers 0`(기본값)을 지정하면 병렬 검사가 비활성화됩니다. `--num-workers auto`를 지정하면 mypy가 사용할 수 있는 CPU 자원을 바탕으로 개수를 선택합니다.

  각 워커가 대략 10%의 메모리 부담을 더하므로, 자동 선택은 최대 8개의 워커를 사용합니다. 명시적인 값을 지정하면 이 상한이 적용되지 않습니다.

  `MYPY_NUM_WORKERS` 환경 변수가 설정되어 있으면 이 설정이 재정의합니다.

참고:

- 임포트 순환은 항상 하나의 워커 프로세스가 통째로 처리합니다. 따라서 코드에서 큰 임포트 순환을 피하면 타입 검사 속도가 *크게* 향상됩니다.
- mypy는 보통 CPU에 의해 제한되므로 *물리적* CPU 코어 수보다 많은 워커를 지정하는 것은 도움이 되지 않습니다. 주어진 컴퓨터에서 워커 수를 튜닝하는 가장 좋은 방법은 3~4개의 워커로 시작하여 성능 향상이 보이는 동안 수를 늘리는 것입니다.
- 병렬 모드에는 네이티브 파서가 필요하며, 네이티브 파서는 mypy 2.4부터 기본적으로 활성화됩니다([`--no-native-parser`](#cmdoption-mypy-no-native-parser) 참고).

## 고급 옵션

다음 플래그는 주로 mypy 내부를 개발하거나 디버깅하는 데 관심이 있는 사람에게 유용합니다.

**--pdb**
  이 플래그는 mypy가 치명적인 오류를 만나면 Python 디버거를 호출합니다.

**--show-traceback, --tb**
  설정하면 mypy가 치명적인 오류를 만났을 때 전체 트레이스백을 표시합니다.

**--raise-exceptions**
  치명적인 오류에서 예외를 발생시킵니다.

**--custom-typing-module MODULE**
  이 플래그를 사용하면 사용자 정의 모듈을 [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈의 대체물로 사용할 수 있습니다.

**--custom-typeshed-dir DIR**
  이 플래그는 mypy에 함께 들어 있는 typeshed 대신, mypy가 표준 라이브러리 typeshed 스텁을 찾을 디렉터리를 지정합니다. 주로 typeshed 변경 사항을 업스트림에 제출하기 전에 쉽게 테스트할 수 있도록 하기 위한 것이지만, 포크한 typeshed 버전을 사용할 수도 있게 해 줍니다.

  이는 서드 파티 라이브러리 스텁에는 영향을 주지 않는다는 점에 유의하세요. 서드 파티 스텁을 테스트하려면 예를 들어 `MYPYPATH=stubs/six mypy ...`를 시도해 보세요.

**--warn-incomplete-stub**
  이 플래그는 [`--disallow-untyped-defs`](#cmdoption-mypy-disallow-untyped-defs)와 [`--disallow-incomplete-defs`](#cmdoption-mypy-disallow-incomplete-defs) 플래그를 모두 수정하여, typeshed의 스텁에 타입 어노테이션이 없거나 불완전할 때도 오류를 보고하게 합니다. 두 플래그가 모두 없으면 [`--warn-incomplete-stub`](#cmdoption-mypy-warn-incomplete-stub)도 아무 일도 하지 않습니다.

  이 플래그는 주로 typeshed에 기여하고 싶고, 빈틈과 누락을 편리하게 찾고 싶은 사람을 위한 것입니다.

  함수가 typeshed에 정의되었는지와 관계없이 코드 베이스가 타입이 없는 함수를 *사용*할 때 mypy가 오류를 보고하게 하려면 [`--disallow-untyped-calls`](#cmdoption-mypy-disallow-untyped-calls) 플래그를 사용하세요. 자세한 내용은 [타입 없는 정의와 호출](#untyped-definitions-and-calls)를 참고하세요.

**--shadow-file SOURCE_FILE SHADOW_FILE**
  mypy에 `SOURCE_FILE`을 타입 검사하라고 요청하면, 이 플래그는 mypy가 대신 `SHADOW_FILE`의 내용을 읽어 타입 검사하게 합니다. 그러나 진단은 계속 `SOURCE_FILE`을 가리킵니다.

  이 인자를 여러 번 지정하면(`--shadow-file X1 Y1 --shadow-file X2 Y2`) mypy가 여러 대체를 수행할 수 있습니다.

  이를 통해 도구는 소스 파일을 직접 바꾸지 않고도 유용한 수정을 가한 임시 파일을 만들 수 있습니다. 예를 들어 특정 변수에 `reveal_type`을 추가하는 파이프라인이 있다고 합시다. 이 파이프라인을 `original.py`에 실행하여 `temp.py`를 만듭니다. 그런 다음 `mypy --shadow-file original.py temp.py original.py`를 실행하면 mypy는 `original.py` 대신 `temp.py`의 내용을 타입 검사하지만, 오류 메시지는 여전히 `original.py`를 가리킵니다.

**--no-native-parser**
  mypy AST로 직접 구문 분석하는 빠른 Rust 기반 네이티브 파서를 비활성화하고, 대신 표준 라이브러리 [`ast`](../python/library/ast.md#module-ast "(in Python v3.15)") 모듈을 기반으로 한 레거시 파서를 사용합니다. mypy 2.4부터는 네이티브 파서가 기본값입니다.

  레거시 파서는 mypy를 실행하는 데 사용하는 Python 버전이 지원하는 구문만 구문 분석할 수 있습니다. 레거시 파서는 앞으로의 mypy 릴리스에서 제거될 예정입니다.

## 보고서 생성

이 플래그를 설정하면 mypy가 지정한 형식의 보고서를 지정한 디렉터리에 생성합니다.

**--any-exprs-report DIR**
  코드 베이스에 `Any` 타입의 표현식이 얼마나 있는지 기록한 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**--cobertura-xml-report DIR**
  Cobertura XML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**--html-report / --xslt-html-report DIR**
  HTML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**--linecount-report DIR**
  코드 베이스에서 타입이 있는 함수와 줄, 타입이 없는 함수와 줄을 기록한 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**--linecoverage-report DIR**
  각 소스 파일의 절대 파일 이름을, 그 파일에서 타입이 있는 함수에 속하는 줄 번호 목록에 매핑하는 JSON 파일을 mypy가 생성하게 합니다.

**--lineprecision-report DIR**
  타입 검사한 줄 수 등 모듈별 통계가 담긴 평문 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**--txt-report / --xslt-txt-report DIR**
  텍스트 파일 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**--xml-report DIR**
  XML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

## 미완성/실험적 기능 활성화

**--enable-incomplete-feature {PreciseTupleTypes,InlineTypedDict}**
  일부 기능은 복잡성이나 하위 호환성을 깨뜨릴 가능성, 커뮤니티의 피드백이 도움이 될 모호한 의미 체계 등으로 인해 구현하는 데 여러 mypy 릴리스가 필요할 수 있습니다. 이 플래그를 사용하면 이런 기능을 미리 활성화해 볼 수 있습니다. 모든 기능이 궁극적으로 기본 활성화된다는 보장은 없다는 점에 유의하세요. *드문 경우*에는 특정 기능을 진행하지 않기로 결정할 수도 있습니다.

현재 미완성/실험적 기능 목록:

- `PreciseTupleTypes`: 이 기능은 여러 상황에서 더 정밀한 튜플 타입을 추론합니다. [**PEP 646**](https://peps.python.org/pep-0646/)으로 가변 길이 타입이 Python 타입 시스템에 추가되기 전에는 “정수가 두 개 이상 있는 튜플” 같은 타입을 표현할 수 없었습니다. 사용할 수 있는 가장 좋은 타입은 `tuple[int, ...]`였습니다. 그래서 mypy는 길이가 가변적인 튜플에 매우 관대한 검사를 적용했습니다. 이제 이 타입은 `tuple[int, int, *tuple[int, ...]]`로 표현할 수 있습니다. 사용자가 명시적으로 *정의*한 이런 더 정밀한 타입에 대해 mypy는 예를 들어 안전하지 않은 인덱스 접근을 경고하며, 일반적으로 타입 안전한 방식으로 처리합니다. 그러나 기존 코드에서 문제가 생기는 것을 피하기 위해, mypy는 기술적으로 가능하더라도 이런 정밀한 타입을 *추론하지* 않습니다. `PreciseTupleTypes`가 더 정밀한 타입을 추론하는 주목할 만한 예는 다음과 같습니다.

  ```python
  numbers: tuple[int, ...]

  more_numbers = (1, *numbers, 1)
  reveal_type(more_numbers)
  # Without PreciseTupleTypes: tuple[int, ...]
  # With PreciseTupleTypes: tuple[int, *tuple[int, ...], int]

  other_numbers = (1, 1) + numbers
  reveal_type(other_numbers)
  # Without PreciseTupleTypes: tuple[int, ...]
  # With PreciseTupleTypes: tuple[int, int, *tuple[int, ...]]

  if len(numbers) > 2:
      reveal_type(numbers)
      # Without PreciseTupleTypes: tuple[int, ...]
      # With PreciseTupleTypes: tuple[int, int, int, *tuple[int, ...]]
  else:
      reveal_type(numbers)
      # Without PreciseTupleTypes: tuple[int, ...]
      # With PreciseTupleTypes: tuple[()] | tuple[int] | tuple[int, int]
  ```
- `InlineTypedDict`: 이 기능은 인라인 [TypedDict](typed_dict.md#typeddict)를 위한 비표준 구문을 활성화합니다. 예를 들면 다음과 같습니다.

  ```python
  def test_values() -> {"width": int, "description": str}:
      return {"width": 42, "description": "test"}
  ```

## 기타

**--install-types**
  이 플래그는 mypy가 pip를 사용하여 서드 파티 라이브러리의 누락된 것으로 알려진 스텁 패키지를 설치하게 합니다. 실행할 pip 명령을 표시하고, 무언가를 설치하기 전에 확인을 요구합니다. 보안상의 이유로 이 스텁은 typeshed 팀이 검증한, 수동으로 선택된 소수의 패키지로 제한됩니다. 이 패키지에는 스텁 파일만 있고 실행 가능한 코드는 없습니다.

  타입 검사할 파일이나 모듈을 제공하지 않고 이 옵션을 사용하면, mypy는 이전 mypy 실행에서 제안된 스텁 패키지를 설치합니다. 타입 검사할 파일이나 모듈이 있으면 mypy는 먼저 그것을 타입 검사하고, 누락된 모듈이 탐지된 경우에만 실행이 끝날 때 누락된 스텁을 설치할 것을 제안합니다.

  참고

  이는 mypy 0.900에서 새로 추가되었습니다. 이전 mypy 버전은 서드 파티 패키지 스텁을 별도로 설치하게 하는 대신 일부를 포함하고 있었습니다.

**--non-interactive**
  [`--install-types`](#cmdoption-mypy-install-types)와 함께 사용하면, mypy가 확인을 묻지 않고 pip를 사용하여 제안된 스텁 패키지를 모두 설치한 다음, 타입 검사할 파일이나 모듈이 제공된 경우 설치된 스텁을 사용하여 계속 타입 검사를 수행합니다.

  내부적으로는 최대 두 번의 mypy 실행으로 구현됩니다. 첫 번째 실행은 누락된 스텁 패키지를 찾는 데 사용하며, 누락된 스텁 패키지가 발견되지 않은 경우에만 이 실행의 출력을 표시합니다. 누락된 스텁 패키지가 발견되면 설치한 다음 한 번 더 실행합니다.

**--junit-xml JUNIT_XML_OUTPUT_FILE**
  타입 검사 결과가 담긴 JUnit XML 테스트 결과 문서를 mypy가 생성하게 합니다. 이를 통해 mypy를 지속적 통합(CI) 도구와 더 쉽게 통합할 수 있습니다.

**--junit-format {global,per_file}**
  –junit-xml을 설정한 경우 형식을 지정합니다. global(기본값): 모든 오류를 담은 단일 테스트, per_file: 실패가 있는 파일마다 테스트 항목 하나.

**--find-occurrences CLASS.MEMBER**
  이 플래그는 정적 타입 정보를 바탕으로 클래스 멤버의 모든 사용을 mypy가 출력하게 합니다. 이 기능은 실험적입니다.

**--scripts-are-modules**
  이 플래그는 스크립트로 보이는 명령줄 인자(즉, 이름이 `.py`로 끝나지 않는 파일)에 고정된 이름 [`__main__`](../python/library/__main__.md#module-__main__ "(in Python v3.15)") 대신 스크립트 이름에서 파생한 모듈 이름을 부여합니다.

  이를 통해 단일 mypy 호출에서 둘 이상의 스크립트를 검사할 수 있습니다. (기본값인 [`__main__`](../python/library/__main__.md#module-__main__ "(in Python v3.15)")이 기술적으로 더 올바르지만, 큰 패키지를 임포트하는 스크립트가 많다면 이 플래그로 활성화되는 동작이 더 편리한 경우가 많습니다.)
