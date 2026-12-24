<!-- 원문: https://mypy.readthedocs.io/en/stable/config_file.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# mypy 설정 파일

Mypy는 설정의 폭이 매우 넓습니다. 이는 기존 코드 베이스에 타이핑을 도입할 때 가장 유용합니다. 그런 상황에 대한 구체적인 조언은 [기존 코드 베이스에서 mypy 사용하기](existing_code.md#existing-code)를 참고하세요.

Mypy는 파일에서 설정을 읽는 것을 지원합니다. 기본적으로 mypy는 파일 시스템을 거슬러 올라가며(저장소의 루트나 파일 시스템의 루트까지) 설정 파일을 발견합니다. 각 디렉터리에서 다음 설정 파일을 (이 순서로) 찾습니다.

> 1. `mypy.ini`
> 2. `.mypy.ini`
> 3. `pyproject.toml`(`[tool.mypy]` 절이 있는 경우)
> 4. `setup.cfg`(`[mypy]` 절이 있는 경우)

이 방법으로 설정 파일을 찾지 못하면 mypy는 다음 위치에서 (이 순서로) 설정 파일을 찾습니다.

> 1. `$XDG_CONFIG_HOME/mypy/config`
> 2. `~/.config/mypy/config`
> 3. `~/.mypy.ini`

[`--config-file`](command_line.md#cmdoption-mypy-config-file) 명령줄 플래그의 우선순위가 가장 높으며, 유효한 설정 파일을 가리켜야 합니다. 그렇지 않으면 mypy가 오류를 보고하고 종료합니다. 명령줄 옵션이 없으면 mypy는 위의 우선순위 순서대로 설정 파일을 찾습니다.

설정 파일은 병합되지 않는다는 점을 이해하는 것이 중요합니다. 병합하면 모호해지기 때문입니다.

대부분의 플래그는 [명령줄 플래그](command_line.md#command-line)에 거의 그대로 대응하지만, 플래그 이름에 몇 가지 차이가 있고 일부 플래그는 처리 중인 모듈에 따라 다른 값을 받을 수 있습니다.

일부 플래그는 사용자 홈 디렉터리와 환경 변수의 확장을 지원합니다. 사용자 홈 디렉터리를 가리키려면 경로의 시작에 `~`를 사용하세요. 환경 변수를 확장하려면 `$VARNAME`이나 `${VARNAME}`을 사용하세요.

## 설정 파일 형식

설정 파일 형식은 일반적인 [ini 파일](../python/library/configparser.md "(in Python v3.15)") 형식입니다. 대괄호 안의 절 이름과 NAME = VALUE 형태의 플래그 설정이 있어야 합니다. 주석은 `#` 문자로 시작합니다.

- `[mypy]`라는 이름의 절이 있어야 합니다. 이 절은 전역 플래그를 지정합니다.
- `[mypy-PATTERN1,PATTERN2,...]`라는 이름의 추가 절이 있을 수 있습니다. 여기서 `PATTERN1`, `PATTERN2` 등은 쉼표로 구분된 정규화된 모듈 이름 패턴이며, 일부 구성 요소는 선택적으로 ‘*’ 문자로 대체할 수 있습니다(예: `foo.bar`, `foo.bar.*`, `foo.*.baz`). 이 절은 이름이 패턴 중 하나 이상과 일치하는 *모듈*에만 적용되는 추가 플래그를 지정합니다.

  `qualified_module_name` 형태의 패턴은 그 이름의 모듈에만 일치하지만, `dotted_module_name.*`는 `dotted_module_name`과 모든 하위 모듈에 일치합니다(따라서 `foo.bar.*`는 `foo.bar`, `foo.bar.baz`, `foo.bar.baz.quux`에 모두 일치합니다).

  패턴은 이름 중간에 별표가 나타날 수 있는 “비구조적” 와일드카드일 수도 있습니다(예: `site.*.migrations.*`). 별표는 0개 이상의 모듈 구성 요소와 일치합니다(따라서 `site.*.migrations.*`는 `site.migrations`와 일치할 수 있습니다).

  옵션이 충돌할 때 설정의 우선순위는 다음과 같습니다.

  > 1. 소스 파일의 [인라인 설정](inline_config.md#inline-config)
  > 2. 구체적인 모듈 이름이 있는 절(`foo.bar`)
  > 3. “비구조적” 와일드카드 패턴이 있는 절(`foo.*.baz`). 설정 파일에서 뒤에 나오는 절이 앞의 절을 재정의합니다.
  > 4. “잘 구조화된” 와일드카드 패턴이 있는 절(`foo.bar.*`). 더 구체적인 것이 더 일반적인 것을 재정의합니다.
  > 5. 명령줄 옵션.
  > 6. 최상위 설정 파일 옵션.

“구조적” 패턴(구체성 기준)과 “비구조적” 패턴(파일 안의 순서 기준) 사이의 우선순위 차이는 유감스러운 점이며, 앞으로의 버전에서 바뀔 수 있습니다.

참고

[`warn_unused_configs`](#confval-warn_unused_configs) 플래그는 철자가 틀린 절 이름을 디버깅할 때 유용할 수 있습니다.

참고

설정 플래그는 릴리스마다 달라질 수 있습니다.

## 모듈별 옵션과 전역 옵션

일부 설정 옵션은 전역(`[mypy]` 절)으로 설정하거나 모듈별(`[mypy-foo.bar]` 같은 절)로 설정할 수 있습니다.

한 옵션을 전역과 특정 모듈 모두에 설정하면 모듈 설정 옵션이 우선합니다. 이를 통해 전역 기본값을 설정하고 모듈별로 재정의할 수 있습니다. 여러 패턴 절이 한 모듈과 일치하면 [서로 다른 부분에서는 가장 구체적인 절의 옵션을 사용합니다](#config-precedence).

다른 일부 옵션은 설명에 명시된 대로 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

## 옵션 값 반전하기

불리언 값을 받는 옵션은 이름에 `no_`를 붙이거나 (해당하는 경우) 접두사를 `disallow`에서 `allow`로(또는 그 반대로) 바꾸어 반전할 수 있습니다.

## `mypy.ini` 예제

다음은 `mypy.ini` 파일의 예입니다. 이 설정 파일을 사용하려면 저장소의 루트에 두고 mypy를 실행하세요.

```ini
# Global options:

[mypy]
warn_return_any = True
warn_unused_configs = True

# Per-module options:

[mypy-mycode.foo.*]
disallow_untyped_defs = True

[mypy-mycode.bar]
warn_return_any = False

[mypy-somelibrary]
ignore_missing_imports = True
```

이 설정 파일은 `[mypy]` 절에 두 가지 전역 옵션을 지정합니다. 이 두 옵션은 다음을 수행합니다.

1. 함수가 `Any` 타입으로 추론되는 값을 반환할 때마다 오류를 보고합니다.
2. mypy가 사용하지 않는 설정 옵션을 보고합니다. (설정 파일을 수정할 때 오타를 잡는 데 도움이 됩니다.)

다음으로, 세 가지 모듈별 옵션을 지정합니다. 처음 두 옵션은 `mycode.foo.*`와 `mycode.bar`의 코드를 mypy가 타입 검사하는 방식을 바꿉니다. 여기서는 이 둘이 직접 작성한 모듈이라고 가정합니다. 마지막 설정 옵션은 `somelibrary`를 타입 검사하는 방식을 바꾸며, 여기서는 이것이 설치하여 임포트하는 서드 파티 라이브러리라고 가정합니다. 이 옵션들은 다음을 수행합니다.

1. `mycode.foo` 패키지 안에서만, 즉 `mycode/foo` 디렉터리에 정의된 함수 정의에 대해서만 타입이 없는 함수 정의를 선택적으로 금지합니다.
2. `mycode.bar` 안에서만 “function is returning any” 경고를 선택적으로 *비활성화*합니다. 이는 앞서 설정한 전역 기본값을 재정의합니다.
3. 코드 베이스가 `somelibrary` 모듈을 임포트하려고 할 때 발생하는 오류 메시지를 모두 억제합니다. `somelibrary`가 타입 힌트가 없는 서드 파티 라이브러리일 때 유용합니다.

## 임포트 발견

자세한 내용은 명령줄 문서의 [임포트 발견](command_line.md#import-discovery) 절을 참고하세요.

**mypy_path**
  **타입:**
    문자열

  `MYPYPATH` 환경 변수의 경로를 시도한 다음에 사용할 경로를 지정합니다. 설정 파일과 함께 저장소에 스텁을 보관하고 싶을 때 유용합니다. 여러 경로는 플랫폼과 관계없이 항상 `:`나 `,`로 구분합니다. 사용자 홈 디렉터리와 환경 변수는 확장됩니다.

  상대 경로는 설정 파일이 아니라 mypy 명령의 작업 디렉터리를 기준으로 처리합니다. 설정 파일을 기준으로 경로를 가리키려면 `MYPY_CONFIG_FILE_DIR` 환경 변수를 사용하세요(예: `mypy_path = $MYPY_CONFIG_FILE_DIR/src`).

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

  **참고:** Windows에서는 `:`를 사용하지 않도록 UNC 경로를 사용하세요(예: `\\127.0.0.1\X$\MyDir`, 여기서 `X`는 드라이브 문자).

**files**
  **타입:**
    쉼표로 구분된 문자열 목록

  명령줄에서 아무것도 주어지지 않았을 때 mypy가 검사할 경로의 쉼표로 구분된 목록입니다. [`glob`](../python/library/glob.md#module-glob "(in Python v3.15)")을 사용한 재귀적 파일 글로빙을 지원합니다. `*`(예: `*.py`)는 현재 디렉터리의 파일과 일치하고, `**/`(예: `**/*.py`)는 현재 디렉터리 아래의 모든 디렉터리에 있는 파일과 일치합니다. 사용자 홈 디렉터리와 환경 변수는 확장됩니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**modules**
  **타입:**
    쉼표로 구분된 문자열 목록

  명령줄에서 아무것도 주어지지 않았을 때 mypy가 검사할 패키지의 쉼표로 구분된 목록입니다. Mypy는 제공된 모듈의 하위 모듈을 재귀적으로 타입 검사하지 *않습니다*.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**packages**
  **타입:**
    쉼표로 구분된 문자열 목록

  명령줄에서 아무것도 주어지지 않았을 때 mypy가 검사할 패키지의 쉼표로 구분된 목록입니다. Mypy는 제공된 패키지의 모든 하위 모듈을 재귀적으로 타입 검사*합니다*. 이 동작을 제외하면 이 플래그는 [`modules`](#confval-modules)와 같습니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**exclude**
  **타입:**
    정규식

  mypy가 검사할 파일을 재귀적으로 발견하는 동안 무시해야 하는 파일 이름, 디렉터리 이름, 경로와 일치하는 정규식입니다. 모든 플랫폼에서 디렉터리 구분자로 슬래시(`/`)를 사용하세요.

  ```ini
  [mypy]
  exclude = (?x)(
      ^one\.py$    # files named "one.py"
      | two\.pyi$  # or files ending with "two.pyi"
      | ^three\.   # or files starting with "three."
    )
  ```

  사람이 읽을 수 있으면서 여러 파일을 제외하는 단일 정규식을 만드는 것은 어려울 수 있습니다. 위 예제는 한 가지 접근법을 보여 줍니다. `(?x)`는 이어지는 정규식에 `VERBOSE` 플래그를 활성화하며, 이 플래그는 [`대부분의 공백을 무시하고 주석을 지원합니다`](../python/library/re.md#re.VERBOSE "(in Python v3.15)"). 위는 다음과 동등합니다: `(^one\.py$|two\.pyi$|^three\.)`.

  자세한 내용은 [`--exclude`](command_line.md#cmdoption-mypy-exclude)를 참고하세요.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

  참고

  동등한 TOML은 조금 다르다는 점에 유의하세요. 단일 정규식으로 취급되는 하나의 문자열(여러 줄 문자열 포함)이거나, 그런 문자열의 배열일 수 있습니다. 다음 TOML 예제는 위의 INI 예제와 동등합니다.

  문자열의 배열:

  ```toml
  [tool.mypy]
  exclude = [
      "^one\\.py$",  # TOML's double-quoted strings require escaping backslashes
      'two\.pyi$',  # but TOML's single-quoted strings do not
      '^three\.',
  ]
  ```

  여러 줄로 된 단일 문자열:

  ```toml
  [tool.mypy]
  exclude = '''(?x)(
      ^one\.py$    # files named "one.py"
      | two\.pyi$  # or files ending with "two.pyi"
      | ^three\.   # or files starting with "three."
  )'''  # TOML's single-quoted strings do not require escaping backslashes
  ```

  [pyproject.toml 파일 사용하기](#using-a-pyproject-toml)을 참고하세요.

**exclude_gitignore**
  **타입:**
    불리언

  **기본값:**
    False

  이 플래그는 `.gitignore` 파일과 일치하는 모든 것을 [`exclude`](#confval-exclude)에 추가합니다. 이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**namespace_packages**
  **타입:**
    불리언

  **기본값:**
    True

  [**PEP 420**](https://peps.python.org/pep-0420/) 스타일의 네임스페이스 패키지를 활성화합니다. 자세한 내용은 대응하는 플래그 [`--no-namespace-packages`](command_line.md#cmdoption-mypy-no-namespace-packages)를 참고하세요.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**explicit_package_bases**
  **타입:**
    불리언

  **기본값:**
    False

  이 플래그는 최상위 패키지의 기준이 현재 디렉터리이거나 `MYPYPATH` 환경 변수 또는 [`mypy_path`](#confval-mypy_path) 설정 옵션의 구성원이라고 mypy에 알립니다. 이 옵션은 __init__.py가 없을 때만 유용합니다. 자세한 내용은 [파일 경로를 모듈에 매핑하기](running_mypy.md#mapping-paths-to-modules)를 참고하세요.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**ignore_missing_imports**
  **타입:**
    불리언

  **기본값:**
    False

  해석할 수 없는 임포트에 대한 오류 메시지를 억제합니다.

  이 옵션을 모듈별 절에서 사용한다면, 모듈 이름은 import 문이 들어 있는 모듈이 아니라 *임포트되는* 모듈의 이름과 일치해야 합니다.

**follow_untyped_imports**
  **타입:**
    불리언

  **기본값:**
    False

  [py.typed 마커나 스텁](installed_packages.md#installed-packages)이 없더라도 mypy가 설치된 패키지에서 온 임포트를 분석하게 합니다.

  이 옵션을 모듈별 절에서 사용한다면, 모듈 이름은 import 문이 들어 있는 모듈이 아니라 *임포트되는* 모듈의 이름과 일치해야 합니다.

  경고

  어노테이션이 없는 모듈을 모두 분석하면, 타입 검사를 염두에 두지 않은 코드를 분석할 때 문제가 생길 수 있고 mypy 실행 시간이 크게 늘어날 수 있다는 점에 유의하세요.

**follow_imports**
  **타입:**
    문자열

  **기본값:**
    `normal`

  임포트된 모듈이 `.py` 파일로 발견되었지만 명령줄에서 제공한 파일, 모듈, 패키지에 속하지 않을 때 임포트를 어떻게 처리할지 지시합니다.

  가능한 값은 `normal`, `silent`, `skip`, `error` 네 가지입니다. 설명은 [`--follow-imports`](command_line.md#cmdoption-mypy-follow-imports) 명령줄 플래그에 대한 내용을 참고하세요.

  이 옵션을 모듈별 절에서(이 페이지 맨 위에서 설명한 대로 와일드카드와 함께) 사용하는 것은 mypy가 코드의 일부를 검사하지 않게 하는 좋은 방법입니다.

  이 옵션을 모듈별 절에서 사용한다면, 모듈 이름은 import 문이 들어 있는 모듈이 아니라 *임포트되는* 모듈의 이름과 일치해야 합니다.

**follow_imports_for_stubs**
  **타입:**
    불리언

  **기본값:**
    False

  스텁(`.pyi`) 파일에 대해서도 [`follow_imports`](#confval-follow_imports) 설정을 따를지 결정합니다.

  [`follow_imports=skip`](#confval-follow_imports)와 함께 사용하면 `typeshed`에서 온 모듈의 임포트를 억제하고 `Any`로 대체할 수 있습니다.

  [`follow_imports=error`](#confval-follow_imports)와 함께 사용하면 특정 `typeshed` 모듈의 모든 사용을 오류로 만들 수 있습니다.

  참고

  mypy 데몬에서는 지원하지 않습니다.

**python_executable**
  **타입:**
    문자열

  사용할 수 있는 [PEP 561 패키지](installed_packages.md#installed-packages)목록을 수집하기 위해 검사할 Python 실행 파일의 경로를 지정합니다. 사용자 홈 디렉터리와 환경 변수는 확장됩니다. 기본값은 mypy를 실행하는 데 사용한 실행 파일입니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**no_site_packages**
  **타입:**
    불리언

  **기본값:**
    False

  설치된 패키지의 타입 정보 사용을 비활성화합니다([**PEP 561**](https://peps.python.org/pep-0561/) 참고). 사용할 수 있는 Python 실행 파일을 검색하는 것도 비활성화합니다. [`--no-site-packages`](command_line.md#cmdoption-mypy-no-site-packages) 명령줄 플래그와 같은 역할을 합니다.

**no_silence_site_packages**
  **타입:**
    불리언

  **기본값:**
    False

  설치된 패키지 안에서 발생한 오류 메시지의 보고를 활성화합니다(타입 정보 배포에 대한 자세한 내용은 [**PEP 561**](https://peps.python.org/pep-0561/) 참고). 보통 서드 파티 코드의 오류는 제어할 수 없으므로 이런 오류 메시지는 기본적으로 억제됩니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

## 플랫폼 설정

**python_version**
  **타입:**
    문자열

  대상 프로그램을 구문 분석하고 검사하는 데 사용할 Python 버전을 지정합니다. 문자열은 `MAJOR.MINOR` 형식이어야 합니다(예: `3.10`). 기본값은 mypy를 실행하는 데 사용한 Python 인터프리터의 버전입니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**platform**
  **타입:**
    문자열

  대상 프로그램의 OS 플랫폼을 지정합니다. 예를 들어 `darwin`이나 `win32`입니다(각각 OS X와 Windows를 의미합니다). 기본값은 Python의 [`sys.platform`](../python/library/sys.md#sys.platform "(in Python v3.15)") 변수가 나타내는 현재 플랫폼입니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**always_true**
  **타입:**
    쉼표로 구분된 문자열 목록

  mypy가 항상 참인 컴파일 시점 상수로 취급할 변수의 목록을 지정합니다.

**always_false**
  **타입:**
    쉼표로 구분된 문자열 목록

  mypy가 항상 거짓인 컴파일 시점 상수로 취급할 변수의 목록을 지정합니다.

## 동적 타이핑 금지

자세한 내용은 명령줄 문서의 [동적 타이핑 금지](command_line.md#disallow-dynamic-typing) 절을 참고하세요.

**disallow_any_unimported**
  **타입:**
    불리언

  **기본값:**
    False

  따라가지 않은 임포트에서 온 타입의 사용을 금지합니다(따라가지 않은 임포트에서 임포트한 것에는 모두 자동으로 `Any` 타입이 주어집니다).

**disallow_any_expr**
  **타입:**
    불리언

  **기본값:**
    False

  모듈에서 `Any` 타입을 가진 모든 표현식을 금지합니다.

**disallow_any_decorated**
  **타입:**
    불리언

  **기본값:**
    False

  데코레이터 변환 후의 시그니처에 `Any`가 있는 함수를 금지합니다.

**disallow_any_explicit**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션과 제네릭 타입 매개변수 같은 타입 위치에서 명시적인 `Any`를 금지합니다.

**disallow_any_generics**
  **타입:**
    불리언

  **기본값:**
    False

  명시적인 타입 매개변수를 지정하지 않은 제네릭 타입의 사용을 금지합니다.

**disallow_subclassing_any**
  **타입:**
    불리언

  **기본값:**
    False

  `Any` 타입의 값을 서브클래싱하는 것을 금지합니다.

## 타입 없는 정의와 호출

자세한 내용은 명령줄 문서의 [타입 없는 정의와 호출](command_line.md#untyped-definitions-and-calls) 절을 참고하세요.

**disallow_untyped_calls**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션이 있는 함수에서 타입 어노테이션이 없는 함수를 호출하는 것을 금지합니다. 모듈별 옵션에서 사용하면, 지정한 모듈에서 온 함수가 아니라 지정한 모듈 **안에서** 이 검사를 활성화하거나 비활성화한다는 점에 유의하세요. 예를 들어 다음과 같은 설정은

  ```ini
  [mypy]
  disallow_untyped_calls = True

  [mypy-some.library.*]
  disallow_untyped_calls = False
  ```

  `some.library`를 임포트하는 코드가 아니라 `some.library` 안에서 이 검사를 비활성화합니다. `some.library`를 임포트하는 모든 코드에 대해 이 검사를 선택적으로 비활성화하려면 대신 [`untyped_calls_exclude`](#confval-untyped_calls_exclude)를 사용해야 합니다. 예를 들면 다음과 같습니다.

  ```ini
  [mypy]
  disallow_untyped_calls = True
  untyped_calls_exclude = some.library
  ```

**untyped_calls_exclude**
  **타입:**
    쉼표로 구분된 문자열 목록

  특정 패키지, 모듈, 클래스에 정의된 함수와 메서드를 [`disallow_untyped_calls`](#confval-disallow_untyped_calls)의 적용에서 선택적으로 제외합니다. 이는 패키지의 모든 하위 모듈(즉, 주어진 접두사 안의 모든 것)에도 적용됩니다. 이 옵션은 파일별 설정을 지원하지 않으며, 제외 목록은 모든 코드에 대해 전역으로 정의된다는 점에 유의하세요.

**disallow_untyped_defs**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션이 없거나 불완전한 함수를 정의하는 것을 금지합니다([`disallow_incomplete_defs`](#confval-disallow_incomplete_defs)를 포함하는 상위 집합입니다).

  예를 들어 `def f(a, b)`와 `def f(a: int, b)`에 대해 오류를 보고합니다.

**disallow_incomplete_defs**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션이 불완전한 함수를 정의하는 것을 금지하지만, 어노테이션이 전혀 없는 정의는 계속 허용합니다.

  예를 들어 `def f(a: int, b)`에 대해서는 오류를 보고하지만 `def f(a, b)`에 대해서는 보고하지 않습니다.

**check_untyped_defs**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션이 없는 함수의 내부를 타입 검사합니다.

**disallow_untyped_decorators**
  **타입:**
    불리언

  **기본값:**
    False

  타입 어노테이션이 있는 함수가 어노테이션 없는 데코레이터로 데코레이트될 때마다 오류를 보고합니다.

## None과 Optional 처리

자세한 내용은 명령줄 문서의 [None과 Optional 처리](command_line.md#none-and-optional-handling) 절을 참고하세요.

**implicit_optional**
  **타입:**
    불리언

  **기본값:**
    False

  기본값이 `None`인 매개변수를 암시적인 선택적 타입(`T | None`)으로 mypy가 취급하게 합니다.

  **참고:** mypy 0.980 이하 버전에서는 기본값이 True였습니다.

**strict_optional**
  **타입:**
    불리언

  **기본값:**
    True

  선택적 타입과 `None` 값의 검사를 사실상 비활성화합니다. 이 옵션을 사용하면 mypy는 일반적으로 `None` 값의 사용을 검사하지 않으며, 모든 타입과 호환되는 것으로 취급합니다.

  경고

  `strict_optional = false`는 해롭습니다. 사용을 피하고, 무엇을 하는지 이해하지 못한 채로는 절대 사용하지 마세요.

## 경고 설정

자세한 내용은 명령줄 문서의 [경고 설정](command_line.md#configuring-warnings) 절을 참고하세요.

**warn_redundant_casts**
  **타입:**
    불리언

  **기본값:**
    False

  표현식을 추론된 타입으로 캐스트하는 것에 대해 경고합니다.

  이 옵션은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**warn_unused_ignores**
  **타입:**
    불리언

  **기본값:**
    False

  불필요한 `# type: ignore` 주석에 대해 경고합니다.

**warn_no_return**
  **타입:**
    불리언

  **기본값:**
    True

  일부 실행 경로에 return 문이 없으면 오류를 표시합니다.

**warn_return_any**
  **타입:**
    불리언

  **기본값:**
    False

  `Any`가 아닌 반환 타입으로 선언된 함수에서 `Any` 타입의 값을 반환할 때 경고를 표시합니다.

**warn_unreachable**
  **타입:**
    불리언

  **기본값:**
    False

  타입 분석을 수행한 뒤 도달할 수 없거나 중복된다고 추론된 코드를 만나면 경고를 표시합니다.

**deprecated_calls_exclude**
  **타입:**
    쉼표로 구분된 문자열 목록

  특정 패키지, 모듈, 클래스에 정의된 함수와 메서드를 [deprecated](error_code_list2.md#code-deprecated) 오류 코드에서 선택적으로 제외합니다. 이는 패키지의 모든 하위 모듈(즉, 주어진 접두사 안의 모든 것)에도 적용됩니다. 이 옵션은 파일별 설정을 지원하지 않으며, 제외 목록은 모든 코드에 대해 전역으로 정의된다는 점에 유의하세요.

## 오류 억제

참고: 이 설정 옵션은 설정 파일에서만 사용할 수 있습니다. 명령줄 옵션에는 대응하는 것이 없습니다.

**ignore_errors**
  **타입:**
    불리언

  **기본값:**
    False

  치명적이지 않은 모든 오류를 무시합니다.

## 기타 엄격성 플래그

자세한 내용은 명령줄 문서의 [기타 엄격성 플래그](command_line.md#miscellaneous-strictness-flags) 절을 참고하세요.

**allow_untyped_globals**
  **타입:**
    불리언

  **기본값:**
    False

  전역 변수와 클래스 변수의 타입을 완전히 추론할 수 없어서 생기는 오류를 mypy가 억제하게 합니다.

**allow_redefinition**
  **타입:**
    불리언

  **기본값:**
    False

  기본적으로 mypy는 변수를 관련 없는 타입으로 다시 정의하는 것을 허용하지 않습니다. 이 플래그는 어노테이션이 없는 변수를 임의의 타입으로 다시 정의할 수 있게 합니다. 이를 위해서는 mypy 2.0부터 기본적으로 활성화되는 [`local_partial_types`](#confval-local_partial_types)도 필요합니다. 예는 다음과 같습니다.

  ```python
  def maybe_convert(n: int, b: bool) -> int | str:
      if b:
          x = str(n)  # Assign "str"
      else:
          x = n       # Assign "int"
      # Type of "x" is "int | str" here.
      return x
  ```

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

**allow_redefinition_new**
  **타입:**
    불리언

  **기본값:**
    False

  [`allow_redefinition`](#confval-allow_redefinition)의 사용 중단된 별칭입니다.

**allow_redefinition_old**
  **타입:**
    불리언

  **기본값:**
    False

  변수를 임의의 타입으로 다시 정의할 수 있게 합니다. 단, 원래 정의와 같은 블록과 중첩 수준에서 다시 정의해야 합니다. 유용할 수 있는 예는 다음과 같습니다.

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

**local_partial_types**
  **타입:**
    불리언

  **기본값:**
    True

  모듈 최상위나 클래스 본문에서 만들고 함수에서 갱신하는 빈 컨테이너(리스트나 딕셔너리 등)로부터 변수 타입을 추론하지 않게 합니다. [mypy 데몬](mypy_daemon.md#mypy-daemon)을 사용할 때는 활성화해야 합니다.

**disable_error_code**
  **타입:**
    쉼표로 구분된 문자열 목록

  하나 이상의 오류 코드를 전역에서 비활성화할 수 있게 합니다.

**enable_error_code**
  **타입:**
    쉼표로 구분된 문자열 목록

  하나 이상의 오류 코드를 전역에서 활성화할 수 있게 합니다.

  참고: 이 옵션은 disable_error_code 옵션으로 비활성화한 오류 코드를 재정의합니다.

**extra_checks**
  **타입:**
    불리언

  **기본값:**
    False

  이 플래그는 기술적으로는 올바르지만 비현실적일 수 있는 추가 검사를 활성화합니다. 자세한 내용은 [`mypy --extra-checks`](command_line.md#cmdoption-mypy-extra-checks)를 참고하세요.

**implicit_reexport**
  **타입:**
    불리언

  **기본값:**
    True

  기본적으로 모듈에 임포트된 값은 내보낸 것으로 취급되며, mypy는 다른 모듈이 그것을 임포트하도록 허용합니다. false이면 항목을 from-as로 임포트했거나 `__all__`에 포함하지 않은 한 mypy가 다시 내보내지 않습니다. mypy는 스텁 파일에서 이 옵션이 항상 비활성화된 것처럼 취급한다는 점에 유의하세요. 예를 들면 다음과 같습니다.

  ```python
  # This won't re-export the value
  from foo import bar
  # This will re-export it as bar and allow other modules to import it
  from foo import bar as bar
  # This will also re-export bar
  from foo import bar
  __all__ = ['bar']
  ```

**strict_equality**
  **타입:**
    불리언

  **기본값:**
    False

  겹치지 않는 타입 사이의 동등성 검사, 동일성 검사, 컨테이너 검사를 금지합니다(`None`은 제외).

**strict_equality_for_none**
  **타입:**
    불리언

  **기본값:**
    False

  엄격한 동등성 검사에 `None`을 포함합니다([`strict_equality`](#confval-strict_equality)가 활성화되어 있어야 합니다).

**strict_bytes**
  **타입:**
    불리언

  **기본값:**
    True

  비활성화하면 mypy가 `bytearray`와 `memoryview`를 `bytes`의 서브타입으로 취급합니다. mypy 2.0부터 기본적으로 활성화되어 있습니다.

**strict**
  **타입:**
    불리언

  **기본값:**
    False

  여러 선택적 오류 검사 플래그를 활성화합니다. 전체 [`mypy --help`](command_line.md#cmdoption-mypy-h) 출력에서 엄격 모드로 활성화되는 플래그 목록을 볼 수 있습니다.

  참고: [`strict`](#confval-strict)로 활성화되는 플래그의 정확한 목록은 시간이 지나면서 바뀔 수 있습니다.

## 오류 메시지 설정

자세한 내용은 명령줄 문서의 [오류 메시지 설정](command_line.md#configuring-error-messages) 절을 참고하세요.

이 옵션들은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**show_error_context**
  **타입:**
    불리언

  **기본값:**
    False

  각 오류 앞에 관련 문맥을 붙입니다.

**show_column_numbers**
  **타입:**
    불리언

  **기본값:**
    False

  오류 메시지에 열 번호를 표시합니다.

**show_error_code_links**
  **타입:**
    불리언

  **기본값:**
    False

  해당 오류 코드의 문서 링크를 표시합니다.

**hide_error_codes**
  **타입:**
    불리언

  **기본값:**
    False

  오류 메시지에서 오류 코드를 숨깁니다. 자세한 내용은 [오류 코드](error_codes.md#error-codes)를 참고하세요.

**pretty**
  **타입:**
    불리언

  **기본값:**
    False

  오류 메시지에 시각적으로 더 보기 좋은 출력을 사용합니다. 부드러운 단어 줄 바꿈을 사용하고, 소스 코드 조각과 오류 위치 표시를 보여 줍니다.

**color_output**
  **타입:**
    불리언

  **기본값:**
    True

  오류 메시지를 색상과 함께 표시합니다.

**error_summary**
  **타입:**
    불리언

  **기본값:**
    True

  오류 메시지 뒤에 짧은 요약 줄을 표시합니다.

**show_absolute_path**
  **타입:**
    불리언

  **기본값:**
    False

  파일의 절대 경로를 표시합니다.

## 증분 모드

이 옵션들은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**incremental**
  **타입:**
    불리언

  **기본값:**
    True

  [증분 모드](command_line.md#incremental)를 활성화합니다.

**cache_dir**
  **타입:**
    문자열

  **기본값:**
    `.mypy_cache`

  mypy가 증분 캐시 정보를 저장하는 위치를 지정합니다. 사용자 홈 디렉터리와 환경 변수는 확장됩니다. 이 설정은 `MYPY_CACHE_DIR` 환경 변수로 재정의됩니다.

  캐시는 증분 모드가 활성화되어 있을 때만 읽지만, 값을 `/dev/null`(UNIX)이나 `nul`(Windows)로 설정하지 않는 한 항상 쓴다는 점에 유의하세요.

**sqlite_cache**
  **타입:**
    불리언

  **기본값:**
    True

  캐시를 저장하는 데 [SQLite](https://www.sqlite.org/) 데이터베이스를 사용합니다.

**cache_fine_grained**
  **타입:**
    불리언

  **기본값:**
    False

  mypy 데몬을 위한 세밀한 의존성 정보를 캐시에 포함합니다.

**skip_version_check**
  **타입:**
    불리언

  **기본값:**
    False

  다른 버전의 mypy가 생성한 증분 캐시 데이터라도 mypy가 사용하게 합니다. (기본적으로 mypy는 버전 검사를 수행하고, 캐시가 이전 버전의 mypy로 작성되었으면 다시 생성합니다.)

**skip_cache_mtime_checks**
  **타입:**
    불리언

  **기본값:**
    False

  mtime을 기반으로 한 캐시 내부 일관성 검사를 건너뜁니다.

## 병렬 타입 검사 설정

이 옵션들은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**num_workers**
  **타입:**
    정수 또는 문자열

  **기본값:**
    0

  타입 검사에 특정 개수의 병렬 워커 프로세스를 사용하거나, 값 `auto`를 사용하여 mypy가 사용할 수 있는 CPU를 바탕으로 개수를 선택합니다. 자세한 내용은 [병렬 타입 검사](command_line.md#parallel)를 참고하세요. `MYPY_NUM_WORKERS` 환경 변수는 같은 값을 받으며 이 설정을 재정의합니다.

## 고급 옵션

이 옵션들은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**plugins**
  **타입:**
    쉼표로 구분된 문자열 목록

  mypy 플러그인의 쉼표로 구분된 목록입니다. [플러그인으로 mypy 확장하기](extending_mypy.md#extending-mypy-using-plugins)를 참고하세요.

**pdb**
  **타입:**
    불리언

  **기본값:**
    False

  치명적인 오류에서 [`pdb`](../python/library/pdb.md#module-pdb "(in Python v3.15)")를 호출합니다.

**show_traceback**
  **타입:**
    불리언

  **기본값:**
    False

  치명적인 오류에서 트레이스백을 표시합니다.

**raise_exceptions**
  **타입:**
    불리언

  **기본값:**
    False

  치명적인 오류에서 예외를 발생시킵니다.

**custom_typing_module**
  **타입:**
    문자열

  [`typing`](../python/library/typing.md#module-typing "(in Python v3.15)") 모듈의 대체물로 사용할 사용자 정의 모듈을 지정합니다.

**custom_typeshed_dir**
  **타입:**
    문자열

  mypy에 함께 들어 있는 typeshed 대신, mypy가 표준 라이브러리 typeshed 스텁을 찾을 디렉터리를 지정합니다. 주로 typeshed 변경 사항을 업스트림에 제출하기 전에 쉽게 테스트할 수 있도록 하기 위한 것이지만, 포크한 typeshed 버전을 사용할 수도 있게 해 줍니다.

  사용자 홈 디렉터리와 환경 변수는 확장됩니다.

  이는 서드 파티 라이브러리 스텁에는 영향을 주지 않는다는 점에 유의하세요. 서드 파티 스텁을 테스트하려면 예를 들어 `MYPYPATH=stubs/six mypy ...`를 시도해 보세요.

**warn_incomplete_stub**
  **타입:**
    불리언

  **기본값:**
    False

  typeshed에 타입 어노테이션이 없으면 경고합니다. [`disallow_untyped_defs`](#confval-disallow_untyped_defs)나 [`disallow_incomplete_defs`](#confval-disallow_incomplete_defs)와 함께 사용할 때만 의미가 있습니다.

**native_parser**
  **타입:**
    불리언

  **기본값:**
    True

  mypy AST로 직접 구문 분석하는 빠른 Rust 기반 네이티브 파서를 사용합니다. 대신 표준 라이브러리 [`ast`](../python/library/ast.md#module-ast "(in Python v3.15)") 모듈을 기반으로 한 레거시 파서를 사용하려면 `False`로 설정하세요. 자세한 내용은 [`--no-native-parser`](command_line.md#cmdoption-mypy-no-native-parser)를 참고하세요.

## 보고서 생성

이 옵션을 설정하면 mypy가 지정한 형식의 보고서를 지정한 디렉터리에 생성합니다.

경고

보고서를 생성하면 증분 모드가 비활성화되고 작업 흐름이 크게 느려질 수 있습니다. 특정 실행(예: CI)에서만 보고를 활성화하는 것을 권장합니다.

**any_exprs_report**
  **타입:**
    문자열

  코드 베이스에 `Any` 타입의 표현식이 얼마나 있는지 기록한 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**cobertura_xml_report**
  **타입:**
    문자열

  Cobertura XML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**html_report / xslt_html_report**
  **타입:**
    문자열

  HTML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**linecount_report**
  **타입:**
    문자열

  코드 베이스에서 타입이 있는 함수와 줄, 타입이 없는 함수와 줄을 기록한 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**linecoverage_report**
  **타입:**
    문자열

  각 소스 파일의 절대 파일 이름을, 그 파일에서 타입이 있는 함수에 속하는 줄 번호 목록에 매핑하는 JSON 파일을 mypy가 생성하게 합니다.

**lineprecision_report**
  **타입:**
    문자열

  타입 검사한 줄 수 등 모듈별 통계가 담긴 평문 텍스트 파일 보고서를 mypy가 생성하게 합니다.

**txt_report / xslt_txt_report**
  **타입:**
    문자열

  텍스트 파일 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

**xml_report**
  **타입:**
    문자열

  XML 타입 검사 커버리지 보고서를 mypy가 생성하게 합니다.

  이 보고서를 생성하려면 [lxml](https://pypi.org/project/lxml/) 라이브러리를 직접 설치하거나, setuptools 엑스트라를 사용하여 `mypy[reports]`로 mypy를 설치해야 합니다.

## 기타

이 옵션들은 전역 절(`[mypy]`)에서만 설정할 수 있습니다.

**junit_xml**
  **타입:**
    문자열

  타입 검사 결과가 담긴 JUnit XML 테스트 결과 문서를 mypy가 생성하게 합니다. 이를 통해 mypy를 지속적 통합(CI) 도구와 더 쉽게 통합할 수 있습니다.

**junit_format**
  **타입:**
    문자열

  **기본값:**
    `global`

  junit_xml을 설정한 경우 형식을 지정합니다. global(기본값): 모든 오류를 담은 단일 테스트, per_file: 실패가 있는 파일마다 테스트 항목 하나.

**scripts_are_modules**
  **타입:**
    불리언

  **기본값:**
    False

  스크립트 `x`가 `__main__` 대신 모듈 `x`가 되게 합니다. 한 번의 실행으로 여러 스크립트를 검사할 때 유용합니다.

**warn_unused_configs**
  **타입:**
    불리언

  **기본값:**
    False

  mypy를 호출할 때 처리한 어떤 파일과도 일치하지 않는 설정 파일의 모듈별 절에 대해 경고합니다.

**verbosity**
  **타입:**
    정수

  **기본값:**
    0

  디버그 출력을 얼마나 생성할지 제어합니다. 숫자가 클수록 더 자세합니다.

## pyproject.toml 파일 사용하기

`mypy.ini` 파일 대신 ([PEP 518](https://www.python.org/dev/peps/pep-0518/)에 명세된) `pyproject.toml` 파일을 사용할 수 있습니다. 이때 유의할 점은 다음과 같습니다.

- `[mypy]` 절은 이름 앞에 `tool.`을 붙여야 합니다.

  - 즉, `[mypy]`는 `[tool.mypy]`가 됩니다
- 모듈별 절은 `[[tool.mypy.overrides]]` 절로 옮겨야 합니다.

  - 예를 들어 `[mypy-packagename]`은 다음과 같이 됩니다.

```toml
[[tool.mypy.overrides]]
module = 'packagename'
...
```

- 여러 모듈에 대한 절은 module 속성을 모듈의 배열로 설정한 단일 `[[tool.mypy.overrides]]` 절로 옮길 수 있습니다.

  - 예를 들어 `[mypy-packagename,packagename2]`는 다음과 같이 됩니다.

```toml
[[tool.mypy.overrides]]
module = [
    'packagename',
    'packagename2'
]
...
```

- `ini` 파일과 비교하여 `pyproject.toml` 파일의 값에는 다음과 같은 주의가 필요합니다.

  - 문자열은 큰따옴표로 감싸야 하며, 문자열에 특수 문자가 있으면 작은따옴표로 감싸야 합니다
  - 불리언 값은 모두 소문자여야 합니다

`toml` 파일에서 허용되는 것에 대한 자세한 내용은 [TOML Documentation](https://toml.io/)을 참고하세요. `pyproject.toml` 파일의 레이아웃과 구조에 대한 자세한 내용은 [PEP 518](https://www.python.org/dev/peps/pep-0518/)을 참고하세요.

## `pyproject.toml` 예제

다음은 `pyproject.toml` 파일의 예입니다. 이 설정 파일을 사용하려면 저장소의 루트에 두고(또는 기존 `pyproject.toml` 파일 끝에 추가하고) mypy를 실행하세요.

```toml
# mypy global options:

[tool.mypy]
python_version = "3.10"
warn_return_any = true
warn_unused_configs = true
exclude = [
    '^file1\.py$',  # TOML literal string (single-quotes, no escaping necessary)
    "^file2\\.py$",  # TOML basic string (double-quotes, backslash and other characters need escaping)
]

# mypy per-module options:

[[tool.mypy.overrides]]
module = "mycode.foo.*"
disallow_untyped_defs = true

[[tool.mypy.overrides]]
module = "mycode.bar"
warn_return_any = false

[[tool.mypy.overrides]]
module = [
    "somelibrary",
    "some_other_library"
]
ignore_missing_imports = true
```
