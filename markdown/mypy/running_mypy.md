<!-- 원문: https://mypy.readthedocs.io/en/stable/running_mypy.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# mypy 실행과 임포트 관리

[시작하기](getting_started.md#getting-started) 페이지에서 mypy를 실행하는 기본 방법을 이미 소개했습니다. 타입 검사할 파일과 디렉터리를 명령줄로 넘기면 됩니다.

```python
$ mypy foo.py bar.py some_directory
```

이 페이지에서는 mypy가 타입 검사할 파일을 정확히 어떻게 지정하는지, mypy가 임포트된 모듈을 어떻게 발견하는지 더 자세히 설명하고, 그 과정에서 마주칠 수 있는 문제를 처리하는 방법을 권장합니다.

mypy가 코드를 타입 검사하는 방식 자체를 설정하는 방법을 알고 싶다면 [mypy 명령줄](command_line.md#command-line) 안내서를 참고하세요.

## 검사할 코드 지정하기

Mypy에서는 타입 검사할 파일을 여러 가지 방법으로 지정할 수 있습니다.

1. 첫째, 타입 검사할 Python 파일과 디렉터리의 경로를 넘길 수 있습니다. 예를 들면 다음과 같습니다.

   ```python
   $ mypy file_1.py foo/file_2.py file_3.pyi some/directory
   ```

   위 명령은 제공된 모든 파일을 함께 타입 검사하라고 mypy에 지시합니다. 또한 mypy는 제공된 디렉터리의 전체 내용을 재귀적으로 타입 검사합니다.

   이 과정이 정확히 어떻게 이루어지는지에 대한 자세한 내용은 [파일 경로를 모듈에 매핑하기](#mapping-paths-to-modules)를 참고하세요.
2. 둘째, [`-m`](command_line.md#cmdoption-mypy-m) 플래그(긴 형식: [`--module`](command_line.md#cmdoption-mypy-m))를 사용하여 타입 검사할 모듈 이름을 지정할 수 있습니다. 모듈 이름은 Python 프로그램 안에서 그 모듈을 임포트할 때 사용하는 이름과 같습니다. 예를 들어 다음을 실행하면

   ```python
   $ mypy -m html.parser
   ```

   …``html.parser`` 모듈을 타입 검사합니다(이 모듈은 라이브러리 스텁입니다).

   Mypy는 Python이 파일 시스템에서 모듈과 임포트의 위치를 찾는 데 사용하는 것과 매우 비슷한 알고리즘을 사용합니다. 자세한 내용은 [임포트를 찾는 방법](#finding-imports)를 참고하세요.
3. 셋째, [`-p`](command_line.md#cmdoption-mypy-p)(긴 형식: [`--package`](command_line.md#cmdoption-mypy-p)) 플래그를 사용하여 (재귀적으로) 타입 검사할 패키지를 지정할 수 있습니다. 이 플래그는 [`-m`](command_line.md#cmdoption-mypy-m) 플래그와 거의 같지만, 패키지 이름을 주면 mypy가 그 패키지의 모든 하위 모듈과 하위 패키지를 재귀적으로 타입 검사한다는 점이 다릅니다. 예를 들어 다음을 실행하면

   ```python
   $ mypy -p html
   ```

   …``html`` 패키지(라이브러리 스텁) 전체를 타입 검사합니다. 반면 [`-m`](command_line.md#cmdoption-mypy-m) 플래그를 사용했다면 mypy는 `html`의 `__init__.py` 파일과 거기에서 임포트한 것만 타입 검사했을 것입니다.

   명령줄에서 여러 패키지와 모듈을 지정할 수 있습니다. 예를 들면 다음과 같습니다.

   ```python
   $ mypy --package p.a --package p.b --module c
   ```
4. 넷째, [`-c`](command_line.md#cmdoption-mypy-c)(긴 형식: [`--command`](command_line.md#cmdoption-mypy-c)) 플래그를 사용하여 짧은 문자열을 프로그램으로 간주하고 직접 타입 검사하라고 mypy에 지시할 수도 있습니다. 예를 들어

   ```python
   $ mypy -c 'x = [1, 2]; print(x())'
   ```

   …위 문자열을 작은 프로그램으로 타입 검사합니다(이 경우에는 `list[int]`가 콜러블이 아니라고 보고합니다).

`mypy.ini` 파일의 [`files`](config_file.md#confval-files) 옵션으로 검사할 파일을 지정할 수도 있습니다. 이 경우 인자 없이 `mypy`만 실행하면 됩니다.

## 파일에서 파일 목록 읽기

마지막으로, `@`로 시작하는 명령줄 인자는 `@` 문자 뒤에 오는 파일에서 추가 명령줄 인자를 읽습니다. 이 기능은 주로 타입 검사할 파일 목록이 담긴 파일이 있을 때 유용합니다. 다음과 같은 셸 구문을 사용하는 대신

```python
$ mypy $(cat file_of_files.txt)
```

다음과 같이 사용할 수 있습니다.

```python
$ mypy @file_of_files.txt
```

엄밀히 말하면 이 파일에는 파일 경로뿐 아니라 모든 명령줄 플래그를 넣을 수 있습니다. 그러나 여러 가지 플래그를 설정하려면 대신 [설정 파일](config_file.md#config-file)을 사용하는 방법을 권장합니다.

## 파일 경로를 모듈에 매핑하기

mypy에 무엇을 타입 검사할지 알려 주는 주된 방법 중 하나는 경로 목록을 제공하는 것입니다. 예를 들면 다음과 같습니다.

```python
$ mypy file_1.py foo/file_2.py file_3.pyi some/directory
```

이 절에서는 mypy가 제공된 경로를 타입 검사할 모듈에 정확히 어떻게 매핑하는지 설명합니다.

- Mypy는 제공된 경로 중 파일에 해당하는 것을 모두 검사합니다.
- Mypy는 제공된 디렉터리 경로에서 `.py`나 `.pyi`로 끝나는 모든 파일을 재귀적으로 발견하여 검사합니다. 이때 [`--exclude`](command_line.md#cmdoption-mypy-exclude)를 반영합니다.
- 검사할 각 파일에 대해 mypy는 파일(예: `project/foo/bar/baz.py`)을 정규화된 모듈 이름(예: `foo.bar.baz`)과 연결하려고 시도합니다. 그런 다음 패키지가 들어 있는 디렉터리(`project`)를 mypy의 모듈 검색 경로에 추가합니다.

mypy가 정규화된 모듈 이름을 결정하는 방식은 [`--no-namespace-packages`](command_line.md#cmdoption-mypy-no-namespace-packages)와 [`--explicit-package-bases`](command_line.md#cmdoption-mypy-explicit-package-bases) 옵션의 설정 여부에 따라 달라집니다.

1. [`--no-namespace-packages`](command_line.md#cmdoption-mypy-no-namespace-packages)가 설정되어 있으면 mypy는 오로지 `__init__.py[i]` 파일의 존재 여부에만 의존하여 정규화된 모듈 이름을 결정합니다. 즉, mypy는 `__init__.py`(또는 `__init__.pyi`) 파일이 계속 발견되는 한 디렉터리 트리를 거슬러 올라갑니다.

   예를 들어 디렉터리 트리가 `pkg/subpkg/mod.py`로 이루어져 있다면, mypy가 `mod.py`를 `pkg.subpkg.mod`와 올바르게 연결하려면 `pkg/__init__.py`와 `pkg/subpkg/__init__.py`가 있어야 합니다.
2. 기본값인 경우입니다. [`--namespace-packages`](command_line.md#cmdoption-mypy-no-namespace-packages)가 켜져 있고 [`--explicit-package-bases`](command_line.md#cmdoption-mypy-explicit-package-bases)가 꺼져 있으면, mypy는 `__init__.py[i]`가 없는 디렉터리도 패키지일 가능성을 허용합니다. 구체적으로 mypy는 파일의 모든 상위 디렉터리를 살펴보고, 디렉터리 트리에서 가장 위에 있는 `__init__.py[i]`의 위치를 사용하여 최상위 패키지를 결정합니다.

   예를 들어 디렉터리 트리가 `pkg/__init__.py`와 `pkg/a/b/c/d/mod.py`만으로 이루어져 있다고 합시다. `mod.py`의 정규화된 모듈 이름을 결정할 때 mypy는 `pkg/__init__.py`를 보고 연결된 모듈 이름이 `pkg.a.b.c.d.mod`라고 결론짓습니다.
3. 위 경우도 여전히 `__init__.py`에 의존한다는 것을 알 수 있습니다. 최상위 패키지에 `__init__.py`를 둘 수 없지만 (`-p`나 `-m` 플래그로 패키지나 모듈을 넘기는 대신) 경로를 넘기고 싶다면, [`--explicit-package-bases`](command_line.md#cmdoption-mypy-explicit-package-bases)가 해결책입니다.

   [`--explicit-package-bases`](command_line.md#cmdoption-mypy-explicit-package-bases)를 사용하면 mypy는 `MYPYPATH` 환경 변수나 [`mypy_path`](config_file.md#confval-mypy_path) 설정에 들어 있거나 현재 작업 디렉터리인 가장 가까운 상위 디렉터리를 찾습니다. 그런 다음 상대 경로를 사용하여 정규화된 모듈 이름을 결정합니다.

   예를 들어 디렉터리 트리가 `src/namespace_pkg/mod.py`만으로 이루어져 있다고 합시다. 다음 명령을 실행하면 mypy가 `mod.py`를 `namespace_pkg.mod`와 올바르게 연결합니다.

   ```python
   $ MYPYPATH=src mypy --namespace-packages --explicit-package-bases .
   ```

`.py[i]`로 끝나지 않는 파일을 넘기면, [`--scripts-are-modules`](command_line.md#cmdoption-mypy-scripts-are-modules)를 넘기지 않는 한 모듈 이름을 `__main__`으로 간주합니다(Python 인터프리터의 동작과 일치합니다).

[`-v`](command_line.md#cmdoption-mypy-v)를 넘기면 mypy가 검사할 파일과 그에 연결된 모듈 이름을 볼 수 있습니다.

## mypy가 임포트를 처리하는 방법

`import` 문을 만나면 mypy는 먼저 파일 시스템에서 그 모듈이나 그 모듈의 타입 스텁의 [위치를 찾으려고 시도](#finding-imports)합니다. 그런 다음 임포트된 모듈을 타입 검사합니다. 이 과정의 결과는 세 가지입니다.

1. Mypy가 임포트를 따라가지 못합니다. 모듈이 존재하지 않거나, 타입 힌트를 사용하지 않는 서드 파티 라이브러리입니다.
2. Mypy가 임포트를 따라가 타입 검사할 수 있지만, 사용자는 mypy가 그 모듈을 타입 검사하기를 전혀 원하지 않았습니다.
3. Mypy가 모듈을 성공적으로 따라가 타입 검사할 수 있고, 사용자도 mypy가 그 모듈을 타입 검사하기를 원합니다.

세 번째 결과가 이상적인 경우의 mypy 동작입니다. 다음 절에서는 나머지 두 경우에 무엇을 해야 하는지 설명합니다.

## 누락된 임포트

모듈을 임포트할 때 mypy가 임포트를 따라갈 수 없다고 보고할 수 있습니다. 이때 다음과 같은 오류가 나올 수 있습니다.

```text
main.py:1: error: Skipping analyzing 'django': module is installed, but missing library stubs or py.typed marker
main.py:2: error: Library stubs not installed for "requests"
main.py:3: error: Cannot find implementation or library stub for module named "this_module_does_not_exist"
```

임포트에서 이런 오류가 나오면 mypy는 그 모듈의 타입을 동적 타입인 `Any`로 간주합니다. 즉, 모듈의 어떤 어트리뷰트에 접근하더라도 자동으로 성공합니다.

```python
# Error: Cannot find implementation or library stub for module named 'does_not_exist'
import does_not_exist

# But this type checks, and x will have type 'Any'
x = does_not_exist.foobar()
```

그 결과 mypy가 코드의 오류를 경고하지 못할 수 있습니다. `Any`에 대한 연산은 `Any`가 되므로, 이 동적 타입이 코드 전체로 전파되어 타입 검사의 효과를 떨어뜨릴 수 있습니다. 자세한 내용은 [동적 타입 코드](dynamic_typing.md#dynamic-typing)을 참고하세요.

다음 절에서는 각 오류의 의미와 권장하는 다음 단계를 설명합니다. 해당하는 오류의 절로 이동하세요.

### 라이브러리 스텁이나 py.typed 마커 누락

`Skipping analyzing X: module is installed, but missing library stubs or py.typed marker` 오류가 나온다면, mypy가 임포트하려는 모듈은 찾았지만 대응하는 타입 힌트는 찾지 못했다는 뜻입니다.

설치된 서드 파티 라이브러리가 (예를 들어 `py.typed` 파일로) 자신을 [PEP 561을 준수하는 스텁 패키지](installed_packages.md#installed-packages)로 선언했거나, 표준 라이브러리와 일부 서드 파티 라이브러리의 타입 저장소인 [typeshed](https://github.com/python/typeshed) 에 등록되어 있지 않으면, mypy는 그 라이브러리의 타입을 추론하려고 하지 않습니다.

이 오류가 나온다면 사용하는 라이브러리의 타입 힌트를 구해 보세요.

1. 더 새로운 버전에 타입 힌트가 포함되기 시작했을 수 있으므로, 사용하는 라이브러리의 버전을 업그레이드합니다.
2. 서드 파티 라이브러리에 대응하는 [PEP 561을 준수하는 스텁 패키지](installed_packages.md#installed-packages)가 있는지 검색합니다. 스텁 패키지를 사용하면 라이브러리와 독립적으로 타입 힌트를 설치할 수 있습니다.

   예를 들어 `django` 라이브러리의 타입 힌트를 원한다면 [django-stubs](https://pypi.org/project/django-stubs/) 패키지를 설치할 수 있습니다.
3. 라이브러리의 타입 힌트를 담은 [스텁 파일을 직접 작성](stubs.md#stub-files)합니다. 타입 힌트를 명령줄로 넘기거나, [`files`](config_file.md#confval-files) 또는 [`mypy_path`](config_file.md#confval-mypy_path) 설정 파일 옵션을 사용하거나, `MYPYPATH` 환경 변수에 위치를 추가하여 mypy가 타입 힌트를 찾게 할 수 있습니다.

   이 스텁 파일은 완전할 필요가 없습니다! mypy에 함께 들어 있는 프로그램인 [stubgen](stubgen.md#stubgen)을 사용하여 스텁의 대략적인 초안을 생성하는 것이 좋은 전략입니다. 그런 다음 라이브러리에서 필요한 부분만 반복해서 다듬으면 됩니다.

   작업을 공유하고 싶다면 스텁을 라이브러리에 기여해 볼 수 있습니다. [PEP 561을 준수하는 패키지](installed_packages.md#installed-packages)를 만드는 방법에 대한 문서를 참고하세요.
4. 라이브러리에 타입 어노테이션이 없을 가능성이 크더라도 (라이브러리가 `py.typed` 파일을 제공한 것처럼) mypy가 가능한 만큼 라이브러리를 분석하도록 강제합니다. 일반적으로 타입 검사의 품질이 낮고, 타입 검사를 염두에 두지 않은 코드를 분석할 때 mypy에 문제가 생길 수 있습니다.

   [`--follow-untyped-imports`](command_line.md#cmdoption-mypy-follow-untyped-imports) 명령줄 플래그나 [`follow_untyped_imports`](config_file.md#confval-follow_untyped_imports) 설정 파일 옵션을 True로 설정하면 됩니다. 이 옵션은 모듈별로도 지정할 수 있습니다.

   mypy.inipyproject.toml

   ```ini
   [mypy-untyped_package.*]
   follow_untyped_imports = True
   ```

   ```toml
   [[tool.mypy.overrides]]
   module = ["untyped_package.*"]
   follow_untyped_imports = true
   ```

기존 타입 힌트를 찾을 수 없고 직접 작성할 시간도 없다면, 대신 오류를 *억제*할 수 있습니다.

이렇게 하면 임포트가 있는 줄의 오류를 mypy가 보고하지 않게 될 뿐입니다. 임포트된 모듈은 여전히 `Any` 타입이며, mypy가 그 사용에서 오류를 잡아내지 못할 수 있습니다.

1. 누락된 임포트 오류를 *하나만* 억제하려면 임포트가 있는 줄 끝에 `# type: ignore`를 추가하세요.
2. 한 라이브러리의 누락된 임포트 오류를 *모두* 억제하려면 [mypy 설정 파일](config_file.md#config-file)에 모듈별 절을 추가하고, 그 라이브러리에 대해 [`ignore_missing_imports`](config_file.md#confval-ignore_missing_imports)를 True로 설정하세요. 예를 들어 코드 베이스가 `foobar`라는 (타입이 없는) 라이브러리를 많이 사용한다고 합시다. 설정 파일에 다음 절을 추가하면 그 라이브러리와 관련된 모든 임포트 오류를, 그리고 그 라이브러리의 오류만 잠재울 수 있습니다.

   mypy.inipyproject.toml

   ```ini
   [mypy-foobar.*]
   ignore_missing_imports = True
   ```

   ```toml
   [[tool.mypy.overrides]]
   module = ["foobar.*"]
   ignore_missing_imports = true
   ```

   참고: 이 옵션은 코드 베이스에서 `foobar`를 임포트하는 모든 곳에 `# type: ignore`를 추가하는 것과 동등합니다. 자세한 내용은 설정 파일의 [임포트 발견](config_file.md#config-file-import-discovery) 설정에 대한 문서를 참고하세요. `foobar` 뒤의 `.*`는 최상위 `foobar` 패키지 네임스페이스뿐 아니라 `foobar`의 모듈과 하위 패키지 임포트도 무시합니다.
3. 코드 베이스에서 타입이 없는 *모든* 라이브러리의 누락된 임포트 오류를 *모두* 억제하려면 [`--disable-error-code=import-untyped`](command_line.md#cmdoption-mypy-ignore-missing-imports)를 사용하세요. 이 오류 코드에 대한 자세한 내용은 [임포트 대상을 찾을 수 있는지 검사 [import-untyped]](error_code_list.md#code-import-untyped)를 참고하세요.

   다음과 같이 [`disable_error_code`](config_file.md#confval-disable_error_code)를 설정할 수도 있습니다.

   mypy.inipyproject.toml

   ```ini
   [mypy]
   disable_error_code = import-untyped
   ```

   ```ini
   [tool.mypy]
   disable_error_code = ["import-untyped"]
   ```

   [`--ignore-missing-imports`](command_line.md#cmdoption-mypy-ignore-missing-imports) 명령줄 플래그를 설정하거나, mypy 설정 파일의 *전역* 절에서 [`ignore_missing_imports`](config_file.md#confval-ignore_missing_imports) 설정 파일 옵션을 True로 설정할 수도 있습니다. 가능하면 `--ignore-missing-imports`는 피하는 것을 권장합니다. 코드 베이스에서 해석되지 않은 모든 임포트에 `# type: ignore`를 추가하는 것과 동등하기 때문입니다.

### 라이브러리 스텁이 설치되지 않음

mypy가 서드 파티 라이브러리의 스텁을 찾을 수 없지만 그 라이브러리의 스텁이 존재한다는 것을 알고 있으면, 다음과 같은 메시지가 나옵니다.

```text
main.py:1: error: Library stubs not installed for "yaml"
main.py:1: note: Hint: "python3 -m pip install types-PyYAML"
main.py:1: note: (or run "mypy --install-types" to install all missing stub packages)
```

제안된 pip 명령을 실행하면 문제를 해결할 수 있습니다. CI에서 mypy를 실행한다면 다른 테스트 의존성과 마찬가지로, 예를 들어 알맞은 `requirements.txt` 파일에 추가하여 필요한 스텁 패키지가 있도록 보장할 수 있습니다.

또는 mypy 명령에 [`--install-types`](command_line.md#cmdoption-mypy-install-types)를 추가하여 누락된 것으로 알려진 스텁을 모두 설치할 수 있습니다.

```text
mypy --install-types
```

이 방법은 스텁을 명시적으로 설치하는 것보다 느립니다. 사실상 mypy를 두 번 실행하기 때문입니다. 첫 번째는 누락된 스텁을 찾기 위해, 두 번째는 mypy가 스텁을 설치한 뒤 코드를 제대로 타입 검사하기 위해 실행합니다. 또한 스텁 버전을 제어하기 어려워져 타입 검사의 재현성이 떨어질 수 있습니다.

기본적으로 [`--install-types`](command_line.md#cmdoption-mypy-install-types)는 확인 프롬프트를 표시합니다. 확인을 묻지 않고 제안된 스텁 패키지를 모두 설치하고 *동시에* 코드를 타입 검사하려면 [`--non-interactive`](command_line.md#cmdoption-mypy-non-interactive)를 사용하세요.

관련 서드 파티 라이브러리를 mypy가 실행되는 환경이 아닌 다른 환경에 이미 설치했다면, [`--python-executable`](command_line.md#cmdoption-mypy-python-executable) 플래그로 그 환경의 Python 실행 파일을 가리킬 수 있습니다. 그러면 mypy가 그 Python 실행 파일용으로 설치된 패키지를 찾습니다.

관련 스텁 패키지를 설치했는데도 이 오류가 계속 나온다면 [아래 절](#missing-type-hints-for-third-party-library)을 참고하세요.

### 구현이나 라이브러리 스텁을 찾을 수 없음

`Cannot find implementation or library stub for module` 오류가 나온다면, 타입 힌트가 함께 들어 있는지와 관계없이 mypy가 임포트하려는 모듈을 찾지 못했다는 뜻입니다. 이 오류가 나온다면 다음을 시도해 보세요.

1. 임포트에 오타가 없는지 확인합니다.
2. 모듈이 서드 파티 라이브러리라면, 설치된 라이브러리가 들어 있는 인터프리터를 mypy가 찾을 수 있는지 확인합니다.

   예를 들어 virtualenv에서 코드를 실행한다면 mypy도 그 virtualenv 안에 설치하여 사용하세요. 또는 전역에 설치된 mypy를 사용하고 싶다면 [`--python-executable`](command_line.md#cmdoption-mypy-python-executable) 명령줄 플래그를 설정하여 서드 파티 패키지가 설치된 Python 인터프리터를 가리키게 하세요.

   `python -m mypy ...`처럼 실행하면 예상한 환경에서 mypy를 실행하고 있는지 확인할 수 있습니다. `python -m pip ...`처럼 pip를 실행하면 예상한 환경에 설치하고 있는지 확인할 수 있습니다.
3. 아래의 [임포트를 찾는 방법](#finding-imports) 절을 읽고 mypy가 모듈을 정확히 어떻게 검색하고 찾는지 이해한 다음, 그에 맞게 mypy 호출 방식을 수정합니다.
4. 명령줄에서 지정하거나, [`mypy_path`](config_file.md#confval-mypy_path) 또는 [`files`](config_file.md#confval-files) 설정 파일 옵션을 사용하거나, `MYPYPATH` 환경 변수를 사용하여 타입 검사할 모듈이 들어 있는 디렉터리를 직접 지정합니다.

   참고: 임포트하려는 모듈이 실제로는 어떤 패키지의 *하위 모듈*이라면, 패키지 *전체*가 들어 있는 디렉터리를 지정해야 합니다. 예를 들어 `~/foo-project/src/foo/bar/baz.py`에 있는 `foo.bar.baz` 모듈을 추가하려 한다고 합시다. 이 경우 `mypy ~/foo-project/src`를 실행하거나 `MYPYPATH`를 `~/foo-project/src`로 설정해야 합니다.

## 임포트를 찾는 방법

`import` 문을 만나거나 명령줄에서 [`--module`](command_line.md#cmdoption-mypy-m) 또는 [`--package`](command_line.md#cmdoption-mypy-p) 플래그로 모듈 이름을 받으면, mypy는 Python이 모듈을 찾는 것과 비슷한 방식으로 파일 시스템에서 모듈을 찾으려고 합니다. 그러나 몇 가지 차이가 있습니다.

첫째, mypy에는 자체 검색 경로가 있습니다. 이 경로는 다음 항목으로 계산합니다.

- `MYPYPATH` 환경 변수(디렉터리 목록이며, UNIX 시스템에서는 콜론으로, Windows에서는 세미콜론으로 구분합니다).
- [`mypy_path`](config_file.md#confval-mypy_path) 설정 파일 옵션.
- 명령줄에서 주어진 소스가 들어 있는 디렉터리([파일 경로를 모듈에 매핑하기](#mapping-paths-to-modules) 참고).
- 타입 검사해도 안전하다고 표시된 설치된 패키지([PEP 561 지원](installed_packages.md#installed-packages) 참고)
- [typeshed](https://github.com/python/typeshed) 저장소의 관련 디렉터리.

참고

`MYPYPATH`로 스텁 전용 패키지([**PEP 561**](https://peps.python.org/pep-0561/))를 가리킬 수는 없으며, 반드시 설치해야 합니다([PEP 561 지원](installed_packages.md#installed-packages) 참고)

둘째, mypy는 일반 Python 파일과 패키지 외에 스텁 파일도 검색합니다. `foo` 모듈을 검색하는 규칙은 다음과 같습니다.

- 일치하는 것을 찾을 때까지 검색 경로(위 참고)의 각 디렉터리를 살펴봅니다.
- `foo`라는 패키지(즉, `__init__.py`나 `__init__.pyi` 파일이 들어 있는 `foo` 디렉터리)를 찾으면 일치합니다.
- `foo.pyi`라는 스텁 파일을 찾으면 일치합니다.
- `foo.py`라는 Python 모듈을 찾으면 일치합니다.

이 일치 항목은 순서대로 시도합니다. 따라서 검색 경로의 같은 디렉터리에서 일치하는 것이 여러 개 발견되면(예: 패키지와 Python 파일, 또는 스텁 파일과 Python 파일) 위 목록에서 먼저 나오는 것이 선택됩니다.

특히 검색 경로의 같은 디렉터리에 Python 파일과 스텁 파일이 모두 있으면 스텁 파일만 사용합니다. (단, 파일이 서로 다른 디렉터리에 있으면 먼저 나오는 디렉터리에서 찾은 것을 사용합니다.)

[`mypy_path`](config_file.md#confval-mypy_path)/`MYPYPATH` 설정은 주로 공통 의존성을 공유하는 서로 다른 여러 파일 집합에 대해 mypy를 실행해 보고 싶을 때 유용합니다.

예를 들어 작업 중인 스텁 집합을 함께 사용하는 프로젝트가 여러 개 있다면, 스텁이 들어 있는 단일 디렉터리를 `MYPYPATH`가 가리키게 하는 것이 편리할 수 있습니다.

## 임포트 따라가기

Mypy는 임포트된 모듈이 명시적으로 검사하도록 지정한 파일이 아니더라도 [모든 임포트를 끈질기게 따라가도록](#finding-imports) 설계되었습니다.

예를 들어 `mycode.foo`와 `mycode.bar` 두 모듈이 있는데, 전자에는 타입 힌트가 있고 후자에는 없다고 합시다. [`mypy -m mycode.foo`](command_line.md#cmdoption-mypy-m)를 실행하면 mypy는 `mycode.foo`가 `mycode.bar`를 임포트한다는 것을 발견합니다.

mypy가 `mycode.bar`를 어떻게 타입 검사하기를 원하나요? 여기서 mypy의 동작은 [`--follow-imports`](command_line.md#cmdoption-mypy-follow-imports) 플래그로 설정할 수 있습니다. 다만 기본값을 사용할 것을 **강력히 권장**합니다. 이 플래그는 다음 네 가지 문자열 값 중 하나를 받습니다.

- `normal`(기본값, 권장)은 모든 임포트를 정상적으로 따라가며, 모든 최상위 코드와 시그니처에 타입 어노테이션이 하나 이상 있는 모든 함수와 메서드의 본문을 타입 검사합니다.
- `silent`는 `normal`과 같은 방식으로 동작하지만 추가로 모든 오류 메시지를 *억제*합니다.
- `skip`은 임포트를 따라가지 *않고*, 대신 모듈을(그리고 *그 모듈에서 임포트한 모든 것을*) `Any` 타입의 객체로 조용히 대체합니다.
- `error`는 `skip`과 같은 방식으로 동작하지만 그만큼 조용하지는 않습니다. 다음과 같이 임포트를 오류로 표시합니다.

  ```python
  main.py:1: note: Import of "mycode.bar" ignored
  main.py:1: note: (Using --follow-imports=error, module not passed on command line)
  ```

새 코드 베이스를 시작하면서 처음부터 타입 힌트를 사용할 계획이라면, [`--follow-imports=normal`](command_line.md#cmdoption-mypy-follow-imports)(기본값)이나 [`--follow-imports=error`](command_line.md#cmdoption-mypy-follow-imports)를 사용하기를 **권장**합니다. 어느 옵션을 쓰든 코드 베이스의 일부를 실수로 검사하지 않고 넘어가는 일을 막는 데 도움이 됩니다.

크고 오래된 코드 베이스에 타입 힌트를 추가할 계획이라면, 먼저 (타입 힌트를 사용하지 않는 파일을 포함한) 코드 베이스 전체가 [`--follow-imports=normal`](command_line.md#cmdoption-mypy-follow-imports)에서 통과하도록 해 보기를 권장합니다. 보통 그리 어렵지 않습니다. mypy는 어노테이션이 없는 코드를 볼 때 가능한 한 적은 오류 메시지를 보고하도록 설계되었기 때문입니다.

이것이 도저히 불가능한 경우에만, 타입 검사하려는 파일만 mypy에 넘기고 [`--follow-imports=silent`](command_line.md#cmdoption-mypy-follow-imports)를 사용해 보세요. 파일을 완벽하게 타입 검사할 수 없더라도 mypy는 파일을 구문 분석하여 유용한 정보를 얻을 수 있습니다(예를 들어 주어진 객체에 어떤 메서드가 있는지 이해할 수 있습니다). 더 많은 권장 사항은 [기존 코드 베이스에서 mypy 사용하기](existing_code.md#existing-code)를 참고하세요.

임포트를 따라가는 동작은 특정 모듈로 한정하여 조정할 때 가장 유용한 경우가 많습니다. 모듈별 [`follow_imports`](config_file.md#confval-follow_imports) 설정 옵션을 설정하면 됩니다.

경고

무엇을 하는지 정말로 확실히 알고 있지 않다면 `follow_imports=skip`은 사용하지 않기를 권장합니다. 이 옵션은 mypy가 수행할 수 있는 분석을 크게 제한하며, 타입 검사의 이점을 많이 잃게 됩니다.

전역 수준에서는 특히 그렇습니다. 문제가 있는 특정 모듈에 모듈별 `follow_imports=skip`을 설정하는 것은 큰 해를 끼치지 않으면서 유용할 수 있습니다.

참고

라이브러리와 관련된 임포트 오류를 해결하려는 것이라면, `follow_imports`를 건드리기 전에 [누락된 임포트](#fix-missing-imports)의 조언을 따라 보세요.
