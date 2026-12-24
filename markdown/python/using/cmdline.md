<!-- 원문: https://docs.python.org/3.15/using/cmdline.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 1. 명령 줄과 환경

CPython 인터프리터는 명령 줄과 환경에서 다양한 설정을 찾습니다.

다른 구현의 명령 줄 체계는 다를 수 있습니다. 자세한 내용은 [대안 구현들](../reference/introduction.md#implementations) 참조하십시오.

## 1.1. 명령 줄

파이썬을 호출할 때 다음 옵션들을 지정할 수 있습니다:

```sh
python [-bBdEhiIOPqRsSuvVWx?] [-c command | -m module-name | script | - ] [args]
```

물론, 가장 일반적인 사용 사례는 간단한 스크립트 호출입니다:

```sh
python myscript.py
```

### 1.1.1. 인터페이스 옵션

인터프리터 인터페이스는 유닉스 셸의 인터페이스와 비슷하지만, 몇 가지 추가 호출 방법을 제공합니다:

- tty 장치에 연결된 표준 입력으로 호출하면, 명령을 입력하라는 프롬프트를 준 후 EOF(파일 끝 문자, 유닉스에서는 `Ctrl`-`D`, 윈도우에서는 `Ctrl`-`Z,` `Enter`로 만들 수 있습니다)가 읽힐 때까지 실행합니다. 대화형 모드에 대한 자세한 내용은 [대화형 모드](../tutorial/appendix.md#tut-interac)를 참조하세요.
- 파일 이름 인자나 파일을 표준 입력으로 사용해서 호출하면, 해당 파일에서 스크립트를 읽고 실행합니다.
- 디렉터리 이름 인자로 호출되면, 해당 디렉터리에서 적절히 이름 붙은 스크립트를 읽고 실행합니다.
- `-c command`로 호출되면, *command*로 주어진 파이썬 문(들)을 실행합니다. 여기서 *command*는 줄 바꿈으로 구분된 여러 개의 문을 포함할 수 있습니다.
- `-m module-name`으로 호출되면, 표준 임포트 메커니즘을 사용하여 주어진 모듈을 찾아 스크립트로 실행합니다.

비대화형 모드에서는, 실행하기 전에 전체 입력을 구문 분석합니다.

인터페이스 옵션은 인터프리터에 의해 소비되는 옵션의 목록을 종료합니다, 뒤따르는 모든 인자는 [`sys.argv`](../library/sys.md#sys.argv "sys.argv") 로 들어갑니다 – 첫 번째 요소, 서브 스크립트 0(`sys.argv[0]`)은 프로그램 소스를 반영하는 문자열임에 유의하세요.

**-c <command>**
  *command* 의 파이썬 코드를 실행합니다. *command* 는 개행 문자로 구분된 하나 이상의 문장일 수 있는데, 일반 모듈 코드에서와같이 선행 공백은 의미가 있습니다.

  이 옵션을 주면, [`sys.argv`](../library/sys.md#sys.argv "sys.argv") 의 첫 번째 요소는 `"-c"` 가 되고, 현재 디렉터리를 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 시작 부분에 추가합니다 (그 디렉터리에 있는 모듈을 최상위 모듈로 임포트 할 수 있게 합니다).

  `command`를 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_command`를 발생시킵니다.

  버전 3.14에서 변경: *command*는 실행 전에 자동으로 들여쓰기가 제거됩니다.

**-m <module-name>**
  표준 임포트 메커니즘을 사용하여 모듈을 찾고 그 내용을 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈로 실행합니다.

  인자가 *모듈* 이름이기 때문에, 파일 확장자(`.py`)를 주지 않아야 합니다. 모듈 이름은 유효한 절대 파이썬 모듈 이름이어야 하지만, 구현이 항상 이를 강제하는 것은 아닙니다 (예를 들어, 하이픈을 포함하는 이름을 허락할 수도 있습니다).

  패키지 이름(이름 공간 패키지 포함)도 허용됩니다. 일반 모듈 대신 패키지 이름이 제공되면, 인터프리터는 `<pkg>.__main__` 을 메인 모듈로 실행합니다. 이 동작은 인터프리터에 스크립트 인자로 전달되는 디렉터리 및 zip 파일의 처리와 의도적으로 유사합니다.

  참고

  이 옵션은 내장 모듈이나 확장 모듈에는 사용될 수 없는데, 이것들은 파이썬 모듈 파일을 갖고 있지 않기 때문입니다. 그러나, 원래 소스 파일이 없는 사전 컴파일된 모듈에는 여전히 사용할 수 있습니다.

  이 옵션을 주면, [`sys.argv`](../library/sys.md#sys.argv "sys.argv") 의 첫 번째 요소는 모듈 파일의 전체 경로가 됩니다 (모듈 파일을 찾는 동안에는 첫 번째 요소를 `"-m"` 으로 설정합니다). [`-c`](#cmdoption-c) 옵션과 마찬가지로, 현재 디렉터리가 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 시작 부분에 추가됩니다.

  [`-I`](#cmdoption-I) 옵션을 사용하면 [`sys.path`](../library/sys.md#sys.path "sys.path")가 현재 디렉터리나 사용자의 site-packages 디렉터리를 포함하지 않는 격리 모드에서 스크립트를 실행할 수 있습니다. 모든 `PYTHON*` 환경 변수도 무시됩니다.

  많은 표준 라이브러리 모듈에는 스크립트로 실행할 때 호출되는 코드가 들어 있습니다. 한 예는 [`timeit`](../library/timeit.md#module-timeit "timeit: Measure the execution time of small code snippets.") 모듈입니다:

  ```sh
  python -m timeit -s "setup here" "benchmarked code here"
  python -m timeit -h # for details
  ```

  `module-name`을 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_module`을 발생시킵니다.

  더 보기

  **[`runpy.run_module()`](../library/runpy.md#runpy.run_module "runpy.run_module")**
    파이썬 코드에서 직접 사용할 수 있는 동등한 기능

  [**PEP 338**](https://peps.python.org/pep-0338/) – 모듈을 스크립트로 실행하기

  버전 3.1에서 변경: `__main__` 서브 모듈을 실행할 패키지 이름을 제공할 수 있습니다.

  버전 3.4에서 변경: 이름 공간 패키지도 지원됩니다.

**-**
  표준 입력([`sys.stdin`](../library/sys.md#sys.stdin "sys.stdin"))에서 명령을 읽습니다. 표준 입력이 터미널이면, [`-i`](#cmdoption-i) 가 묵시적으로 적용됩니다.

  이 옵션을 주면, [`sys.argv`](../library/sys.md#sys.argv "sys.argv") 의 첫 번째 요소는 `"-"` 이 되고, 현재 디렉터리가 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 처음에 추가됩니다.

  인자 없이 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_stdin`을 발생시킵니다.

**<script>**
  *script* 에 담긴 파이썬 코드를 실행합니다. *script* 는 파이썬 파일이나 `__main__.py` 파일이 들어있는 디렉터리나 `__main__.py` 파일을 포함하는 zip 파일을 가리키는 파일 시스템 경로(절대나 상대)여야 합니다.

  이 옵션을 주면, [`sys.argv`](../library/sys.md#sys.argv "sys.argv") 의 첫 번째 요소는 명령 줄에서 주어진 스크립트 이름이 됩니다.

  스크립트 이름이 파이썬 파일을 직접 가리키면, 해당 파일을 포함하는 디렉터리가 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 시작 부분에 추가되고, 파일은 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈로 실행됩니다.

  스크립트 이름이 디렉터리 나 zip 파일을 가리키면, 스크립트 이름이 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 시작 부분에 추가되고, 해당 위치의 `__main__.py` 파일을 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈로 실행합니다.

  [`-I`](#cmdoption-I) 옵션을 사용하면 [`sys.path`](../library/sys.md#sys.path "sys.path")가 스크립트 디렉터리나 사용자의 site-packages 디렉터리를 포함하지 않는 격리 모드에서 스크립트를 실행할 수 있습니다. 모든 `PYTHON*` 환경 변수도 무시됩니다.

  `filename`을 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_file`을 발생시킵니다.

  더 보기

  **[`runpy.run_path()`](../library/runpy.md#runpy.run_path "runpy.run_path")**
    파이썬 코드에서 직접 사용할 수 있는 동등한 기능

인터페이스 옵션을 주지 않으면, [`-i`](#cmdoption-i) 가 묵시적으로 적용되고, `sys.argv[0]` 는 빈 문자열(`""`)이 되고, 현재 디렉터리가 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 처음에 추가됩니다. 또한, 플랫폼에서 사용 가능한 경우 ([Readline 구성](../library/site.md#rlcompleter-config) 를 참조하세요), 탭 완성 및 히스토리 편집이 자동으로 활성화됩니다.

더 보기

[인터프리터 실행하기](../tutorial/interpreter.md#tut-invoking)

버전 3.4에서 변경: 탭 완성과 히스토리 편집의 자동 활성화.

### 1.1.2. 일반 옵션

**-?**

**-h**

**--help**
  모든 명령 줄 옵션과 해당 환경 변수에 대한 간단한 설명을 인쇄한 후 종료합니다.

**--help-env**
  파이썬 특정 환경 변수에 대한 간단한 설명을 인쇄한 후 종료합니다.

  버전 3.11에 추가.

**--help-xoptions**
  구현 특정 [`-X`](#cmdoption-X) 옵션에 대한 설명을 인쇄하고 종료합니다.

  버전 3.11에 추가.

**--help-all**
  전체 사용법 정보를 인쇄하고 종료합니다.

  버전 3.11에 추가.

**-V**

**--version**
  파이썬 버전 번호를 출력하고 종료합니다. 출력 예는 다음과 같습니다:

  ```text
  Python 3.8.0b2+
  ```

  두 번 지정하면, 다음과 같이 빌드에 관한 추가 정보를 인쇄합니다:

  ```text
  Python 3.8.0b2+ (3.8:0c076caaa8, Apr 20 2019, 21:55:00)
  [GCC 6.2.0 20161005]
  ```

  버전 3.6에 추가: `-VV` 옵션.

### 1.1.3. 기타 옵션

**-b**
  [`bytes`](../builtins/stdtypes.md#bytes "bytes")나 [`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")를 인코딩을 지정하지 않고 [`str`](../builtins/stdtypes.md#str "str")로 변환하거나, `bytes` 나 `bytearray` 를 `str`과, `bytes`를 [`int`](../builtins/functions.md#int "int")와 비교할 때 경고를 합니다. 옵션이 두 번 주어지면 (`-bb`) 에러를 줍니다.

  버전 3.5에서 변경: [`bytes`](../builtins/stdtypes.md#bytes "bytes") 와 [`int`](../builtins/functions.md#int "int") 비교에도 적용됩니다.

  버전 3.15부터 폐지됨: [`-b`](#cmdoption-b)와 `-bb` 명령 줄 옵션을 폐지하고, 파이썬 3.17에서 아무 작업도 하지 않게 될 예정입니다. 이들은 주로 파이썬 2에서 3으로의 전환을 돕기 위한 것이었습니다. 파이썬 3.17부터는 이러한 경우에 [`BytesWarning`](../builtins/exceptions.md#BytesWarning "BytesWarning")이 발생하지 않습니다. 대신 형 검사기를 사용하세요.

**-B**
  주어지면, 파이썬은 소스 모듈을 임포트 할 때 `.pyc` 파일을 쓰려고 하지 않습니다. [`PYTHONDONTWRITEBYTECODE`](#envvar-PYTHONDONTWRITEBYTECODE) 도 참조하십시오.

**--check-hash-based-pycs default|always|never**
  해시 기반 `.pyc` 파일의 검증 동작을 제어합니다. [캐시된 바이트 코드 무효화](../reference/import.md#pyc-invalidation)를 참조하세요. `default` 로 설정하면, 검사형과 비검사형 해시 기반 바이트 코드 캐시 파일은 기본 의미에 따라 유효성이 검사됩니다. `always` 로 설정하면, 모든 해시 기반 `.pyc` 파일들은, 검사형과 비검사형을 가리지 않고, 해당 소스 파일에 대해 유효성이 검사됩니다. `never` 로 설정되면, 해시 기반 `.pyc` 파일은 해당 소스 파일에 대해 유효성이 검사되지 않습니다.

  타임스탬프 기반 `.pyc` 파일의 의미는 이 옵션의 영향을 받지 않습니다.

**-d**
  파서 디버깅 출력을 켭니다 (전문가만을 위한 기능입니다). [`PYTHONDEBUG`](#envvar-PYTHONDEBUG) 환경 변수도 참조하십시오.

  이 옵션은 [파이썬의 디버그 빌드](configure.md#debug-build)가 필요하며, 그렇지 않으면 무시됩니다.

**-E**
  설정되었을 수 있는 모든 `PYTHON*` 환경 변수를 무시합니다, 예를 들어 [`PYTHONPATH`](#envvar-PYTHONPATH) 와 [`PYTHONHOME`](#envvar-PYTHONHOME).

  [`-P`](#cmdoption-P) 와 [`-I`](#cmdoption-I) (격리) 옵션도 참조하십시오.

**-i**
  실행 후에 대화형 모드로 진입합니다.

  [`-i`](#cmdoption-i) 옵션을 사용하면 다음 상황 중 어느 것에서나 대화형 모드로 진입합니다:

  - 스크립트가 첫 번째 인자로 전달될 때
  - [`-c`](#cmdoption-c) 옵션이 사용될 때
  - [`-m`](#cmdoption-m) 옵션이 사용될 때

  대화형 모드는 [`sys.stdin`](../library/sys.md#sys.stdin "sys.stdin") 가 터미널로 보이지 않을 때도 시작합니다. [`PYTHONSTARTUP`](#envvar-PYTHONSTARTUP) 파일은 읽지 않습니다.

  이것은 스크립트가 예외를 발생시킬 때 전역 변수나 스택 트레이스를 검사하는 데 유용할 수 있습니다. [`PYTHONINSPECT`](#envvar-PYTHONINSPECT) 도 참조하십시오.

**-I**
  격리된 모드로 파이썬을 실행합니다. 이것은 또한 [`-E`](#cmdoption-E), [`-P`](#cmdoption-P) 및 [`-s`](#cmdoption-s) 옵션을 묵시적으로 적용합니다.

  격리 모드에서, 파이썬은 잠재적으로 안전하지 않은 경로 [`sys._path0`](../library/sys.md#sys._path0 "sys._path0")을 [`sys.path`](../library/sys.md#sys.path "sys.path")의 앞에 추가하지 않으며, 설정되어 있을 수 있는 모든 `PYTHON*` 환경 변수, 예를 들어 [`PYTHONPATH`](#envvar-PYTHONPATH)와 [`PYTHONHOME`](#envvar-PYTHONHOME)을 무시합니다. 사용자가 악성 코드를 주입하는 것을 방지하기 위해 추가 제한이 부과될 수 있습니다.

  버전 3.4에 추가.

**-O**
  assert 문과 [`__debug__`](../builtins/constants.md#debug__ "__debug__") 의 값에 대한 조건부 코드를 제거합니다. `.pyc` 확장자 앞에 `.opt-1` 을 추가하여 컴파일된 ([바이트 코드](../glossary.md#term-bytecode)) 파일의 이름을 구분합니다 ([**PEP 488**](https://peps.python.org/pep-0488/)을 참조하세요). [`PYTHONOPTIMIZE`](#envvar-PYTHONOPTIMIZE) 도 참조하십시오.

  버전 3.5에서 변경: [**PEP 488**](https://peps.python.org/pep-0488/) 에 따라 `.pyc` 파일명을 수정합니다.

**-OO**
  [`-O`](#cmdoption-O)를 적용하고 독스트링도 버립니다. `.pyc` 확장자 앞에 `.opt-2` 를 추가하여 컴파일 된([바이트 코드](../glossary.md#term-bytecode)) 파일의 이름을 구분합니다 (참조 [**PEP 488**](https://peps.python.org/pep-0488/)을 참조하세요).

  버전 3.5에서 변경: [**PEP 488**](https://peps.python.org/pep-0488/) 에 따라 `.pyc` 파일명을 수정합니다.

**-P**
  잠재적으로 안전하지 않은 경로 [`sys._path0`](../library/sys.md#sys._path0 "sys._path0")을 [`sys.path`](../library/sys.md#sys.path "sys.path")의 앞에 추가하지 않습니다.

  [`PYTHONSAFEPATH`](#envvar-PYTHONSAFEPATH) 환경 변수와 [`-E`](#cmdoption-E) 및 [`-I`](#cmdoption-I) (격리) 옵션도 참조하세요.

  버전 3.11에 추가.

**-q**
  대화형 모드에서도 저작권과 버전 메시지를 표시하지 않습니다.

  버전 3.2에 추가.

**-R**
  해시 무작위화를 켭니다. 해시 무작위화는 기본적으로 활성화되므로, 이 옵션은 [`PYTHONHASHSEED`](#envvar-PYTHONHASHSEED) 환경 변수가 `random` 이외의 것으로 설정된 경우에만 효과가 있습니다.

  이전 버전의 파이썬에서는, 이 옵션이 해시 무작위화를 켜서, str과 bytes 객체의 [`__hash__()`](../reference/datamodel.md#object.__hash__ "object.__hash__") 값이 예측할 수 없는 난수로 “솔트(salt)” 됩니다. 개별 파이썬 프로세스 내에서 상수로 유지되지만, 반복되는 파이썬 실행 간에는 예측할 수 없습니다.

  해시 무작위화는 딕셔너리 생성의 최악의 경우 성능인 *O*(*n*2) 복잡도를 악용하도록 신중하게 선택된 입력으로 인한 서비스 거부에 대한 보호를 제공하기 위한 것입니다. 자세한 내용은 다음을 참조하세요: <https://ocert.org/advisories/ocert-2011-003.html>

  [`PYTHONHASHSEED`](#envvar-PYTHONHASHSEED) 는 해시 시드 시크릿에 고정값을 설정할 수 있게 합니다.

  버전 3.2.3에 추가.

  버전 3.7에서 변경: 이 옵션은 더는 무시되지 않습니다.

**-s**
  [`사용자 site-packages 디렉터리`](../library/site.md#site.USER_SITE "site.USER_SITE") 를 [`sys.path`](../library/sys.md#sys.path "sys.path") 에 추가하지 않습니다.

  [`PYTHONNOUSERSITE`](#envvar-PYTHONNOUSERSITE) 도 참조하세요.

  더 보기

  [**PEP 370**](https://peps.python.org/pep-0370/) – 사용자별 site-packages 디렉터리

**-S**
  [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈의 임포트와 이 모듈이 수반하는 [`sys.path`](../library/sys.md#sys.path "sys.path") 의 사이트 의존적 조작을 비활성화합니다. 또한 `site` 가 나중에 명시적으로 임포트될 때도 이 조작을 비활성화합니다 (조작하기를 원하면 [`site.main()`](../library/site.md#site.main "site.main") 을 호출하십시오).

**-u**
  stdout 과 stderr 스트림을 버퍼링하지 않도록 만듭니다. 이 옵션은 stdin 스트림에는 영향을 미치지 않습니다.

  [`PYTHONUNBUFFERED`](#envvar-PYTHONUNBUFFERED) 도 참조하세요.

  버전 3.7에서 변경: stdout 과 stderr 스트림의 텍스트 계층은 이제 버퍼링 되지 않습니다.

**-v**
  모듈이 초기화될 때마다 메시지를 인쇄하여, 로드된 위치(파일명이나 내장 모듈)를 표시합니다. 두 번 주어지면 (`-vv`), 모듈을 검색할 때 검사되는 각 파일에 대한 메시지를 인쇄합니다. 종료 시 모듈 정리에 대한 정보도 제공합니다.

  버전 3.10에서 변경: [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈이 처리 중인 사이트별 경로와 `.pth` 파일을 보고합니다.

  [`PYTHONVERBOSE`](#envvar-PYTHONVERBOSE) 도 참조하세요.

**-W arg**
  경고 제어. 파이썬의 경고 장치는 기본적으로 [`sys.stderr`](../library/sys.md#sys.stderr "sys.stderr") 로 경고 메시지를 인쇄합니다.

  가장 단순한 설정은 프로세스가 만드는 모든 경고에 무조건 특정 액션을 적용합니다 (그렇지 않으면 기본적으로 무시되는 경고조차도):

  ```sh
  -Wdefault  # 호출 위치마다 한 번 경고합니다
  -Werror    # 예외로 변환합니다
  -Walways   # 매번 경고합니다
  -Wall      # -Walways 와 같습니다
  -Wmodule   # 호출하는 모듈마다 한 번 경고합니다
  -Wonce     # 파이썬 프로세스마다 한 번 경고합니다
  -Wignore   # 경고하지 않습니다
  ```

  액션 이름은 원하면 줄일 수 있고, 인터프리터는 이를 적절한 액션 이름으로 해석합니다. 예를 들어, `-Wi`는 `-Wignore`와 같습니다.

  인자의 전체 형식은 다음과 같습니다:

  ```sh
  action:message:category:module:lineno
  ```

  빈 필드는 모든 값과 일치합니다. 뒤따르는 빈 필드는 생략할 수 있습니다. 예를 들어 `-W ignore::DeprecationWarning`은 모든 DeprecationWarning 경고를 무시합니다.

  *action* 필드는 위에서 설명한 것과 같지만 나머지 필드와 일치하는 경고에만 적용됩니다.

  *message* 필드는 경고 메시지의 시작 부분과 일치해야 합니다. 이 일치는 대소 문자를 구분하지 않습니다. 슬래시(`/`)로 시작하고 끝나면 정규식을 지정하고, 그렇지 않으면 리터럴 문자열을 지정합니다.

  *category* 필드는 경고 범주와 일치시킵니다 (예: `DeprecationWarning`). 이것은 클래스 이름이어야 합니다. 일치 검사는 메시지의 실제 경고 범주가 지정된 경고 범주의 서브 클래스인지를 검사합니다.

  *module* 필드는 (완전히 정규화된) 모듈 이름과 일치시킵니다. 이 일치는 대소 문자를 구분합니다. 슬래시(`/`)로 시작하고 끝나면 완전히 정규화된 모듈 이름의 시작 부분이 일치해야 하는 정규식을 지정하고, 그렇지 않으면 완전히 정규화된 모듈 이름과 같아야 하는 리터럴 문자열을 지정합니다.

  *lineno* 필드는 줄 번호와 일치시킵니다. 여기서 0은 모든 줄 번호와 일치하므로 줄 번호를 생략한 것과 동등합니다.

  다중 [`-W`](#cmdoption-W) 옵션이 주어질 수 있습니다; 경고가 두 개 이상의 옵션과 일치하면 마지막으로 일치하는 옵션의 액션이 수행됩니다. 유효하지 않은 `-W` 옵션은 무시됩니다 (하지만, 최초의 경고가 발생할 때 유효하지 않은 옵션에 관한 경고 메시지가 출력됩니다).

  경고는 [`PYTHONWARNINGS`](#envvar-PYTHONWARNINGS) 환경 변수와 파이썬 프로그램 내에서 [`warnings`](../library/warnings.md#module-warnings "warnings: Issue warning messages and control their disposition.") 모듈을 사용해서 제어할 수도 있습니다. 예를 들어, [`warnings.filterwarnings()`](../library/warnings.md#warnings.filterwarnings "warnings.filterwarnings") 함수는 경고 메시지에 정규식을 적용하는 데 사용할 수 있습니다.

  자세한 내용은 [경고 필터](../library/warnings.md#warning-filter)와 [경고 필터 설명](../library/warnings.md#describing-warning-filters)를 참조하십시오.

  버전 3.15에서 변경: *message*와 *module*에 대한 정규식 지원이 추가되었습니다.

**-x**
  소스의 첫 줄을 건너뛰어, 유닉스가 아닌 형식의 `#!cmd`를 사용할 수 있게 합니다.

  이것은 파이썬 스크립트를 윈도우 배치 파일로 바꾸는 데 사용할 수 있습니다. 유닉스에서 셔뱅 줄을 추가하고 실행 비트를 설정하는 것과 비슷하게, 파이썬 스크립트의 확장자를 `.bat`로 변경하고 스크립트의 시작 부분에 다음 줄을 추가할 수 있습니다:

  ```batch
  @py -x "%~f0" %* & exit /b
  ```

  또는, 파이썬 인터프리터의 경로를 명시적으로 지정하려면:

  ```batch
  @"C:\Path\to\python.exe" -x "%~f0" %* & exit /b
  ```

  파이썬 주석인 셔뱅 줄과 달리, 이 줄은 유효한 파이썬 문법이 아니므로 이를 건너뛰려면 [`-x`](#cmdoption-x) 옵션이 필요합니다.

**-X**
  다양한 구현 특정 옵션을 위해 예약되어 있습니다. CPython은 현재 다음과 같은 가능한 값을 정의합니다:

  - `-X faulthandler` 는 [`faulthandler`](../library/faulthandler.md#module-faulthandler "faulthandler: Dump the Python traceback.") 를 활성화합니다. [`PYTHONFAULTHANDLER`](#envvar-PYTHONFAULTHANDLER)도 참조하세요.

    버전 3.3에 추가.
  - `-X showrefcount` 는 프로그램이 끝나거나 대화형 인터프리터에서 각각의 문장 뒤에서, 총 참조 횟수와 사용된 메모리 블록의 수를 출력합니다. 이것은 [디버그 빌드](configure.md#debug-build)에서만 작동합니다.

    버전 3.4에 추가.
  - `-X tracemalloc` 은 [`tracemalloc`](../library/tracemalloc.md#module-tracemalloc "tracemalloc: Trace memory allocations.") 모듈을 사용하여 파이썬 메모리 할당 추적을 시작합니다. 기본적으로, 가장 최근 프레임만 추적의 트레이스백에 저장됩니다. *NFRAME* 프레임의 트레이스백 한도로 추적을 시작하려면 `-X tracemalloc=NFRAME` 을 사용하십시오. 자세한 정보는 [`tracemalloc.start()`](../library/tracemalloc.md#tracemalloc.start "tracemalloc.start")와 [`PYTHONTRACEMALLOC`](#envvar-PYTHONTRACEMALLOC)을 참조하십시오.

    버전 3.4에 추가.
  - `-X int_max_str_digits`는 [정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)을 구성합니다. [`PYTHONINTMAXSTRDIGITS`](#envvar-PYTHONINTMAXSTRDIGITS)도 참조하세요.

    버전 3.11에 추가.
  - `-X importtime`은 각 임포트가 얼마나 오래 걸리는지 보여줍니다. 모듈 이름, 누적 시간(중첩된 임포트 포함) 및 자체 시간(중첩된 임포트 제외)을 표시합니다. 다중 스레드 응용 프로그램에서는 출력이 깨질 수 있음에 유의하세요. 일반적인 사용법은 `python -X importtime -c 'import asyncio'`입니다.

    `-X importtime=2`는 임포트 된 모듈이 이미 로드되었을 때를 나타내는 추가 출력을 활성화합니다. 그런 경우, 두 시간 열 모두에 문자열 `cached`가 인쇄됩니다.

    [`PYTHONPROFILEIMPORTTIME`](#envvar-PYTHONPROFILEIMPORTTIME)도 참조하세요.

    버전 3.7에 추가.

    버전 3.14에서 변경: 로드된 모듈의 임포트도 추적하는 `-X importtime=2`가 추가되었고, `1`과 `2` 이외의 값이 향후 사용을 위해 예약되었습니다.
  - `-X dev`: [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화해서, 기본적으로 활성화하기에는 너무 비싼 추가적인 실행시간 검사를 도입합니다. [`PYTHONDEVMODE`](#envvar-PYTHONDEVMODE)도 참조하세요.

    버전 3.7에 추가.
  - `-X utf8` 은 [파이썬 UTF-8 모드](../library/os.md#utf8-mode)를 활성화합니다. `-X utf8=0` 은 명시적으로 [파이썬 UTF-8 모드](../library/os.md#utf8-mode)를 비활성화합니다 (그렇지 않으면 자동으로 활성화될 때조차). [`PYTHONUTF8`](#envvar-PYTHONUTF8)도 참조하십시오.

    버전 3.7에 추가.
  - `-X pycache_prefix=PATH`는 `.pyc` 파일을 코드 트리 대신에 지정된 디렉터리를 루트로 하는 병렬 트리에 쓰도록 합니다. [`PYTHONPYCACHEPREFIX`](#envvar-PYTHONPYCACHEPREFIX)도 참조하십시오.

    버전 3.8에 추가.
  - `-X warn_default_encoding`은 파일을 여는 데 로케일별 기본 인코딩이 사용될 때 [`EncodingWarning`](../builtins/exceptions.md#EncodingWarning "EncodingWarning")을 발생시킵니다. [`PYTHONWARNDEFAULTENCODING`](#envvar-PYTHONWARNDEFAULTENCODING)도 참조하세요.

    버전 3.10에 추가.
  - `-X no_debug_ranges`는 코드 객체의 모든 명령어에 추가 위치 정보(끝 줄, 시작 열 오프셋 및 끝 열 오프셋)를 매핑하는 표를 포함하는 것을 비활성화합니다. 이것은 더 작은 코드 객체와 pyc 파일을 원할 때뿐만 아니라, 인터프리터가 트레이스백을 표시할 때 추가적인 시각적 위치 표시기를 억제하려고 할 때도 유용합니다. [`PYTHONNODEBUGRANGES`](#envvar-PYTHONNODEBUGRANGES)도 참조하세요.

    버전 3.11에 추가.
  - `-X frozen_modules`는 임포트 장치가 고정(frozen) 모듈을 무시하는지를 결정합니다. `on` 값은 고정 모듈이 임포트 됨을 의미하고 `off`는 무시됨을 의미합니다. 설치된 파이썬이면 (일반적인 경우) 기본값은 `on`입니다. 개발 중이면 (소스 트리에서 실행되면) 기본값은 `off`입니다. `importlib_bootstrap`과 `importlib_bootstrap_external` 고정 모듈은 이 플래그가 `off`로 설정되어 있더라도 항상 사용됨에 유의하세요. [`PYTHON_FROZEN_MODULES`](#envvar-PYTHON_FROZEN_MODULES)도 참조하세요.

    버전 3.11에 추가.
  - `-X perf`는 리눅스 `perf` 프로파일러에 대한 지원을 활성화합니다. 이 옵션이 제공되면, `perf` 프로파일러가 파이썬 호출을 보고할 수 있습니다. 이 옵션은 일부 플랫폼에서만 사용할 수 있으며, 현재 시스템에서 지원되지 않으면 아무 작업도 하지 않습니다. 기본값은 “off”입니다. [`PYTHONPERFSUPPORT`](#envvar-PYTHONPERFSUPPORT)와 [perf map 호환 프로파일러에 대한 파이썬 지원](../howto/perf_profiling.md#perf-profiling)도 참조하세요.

    버전 3.12에 추가.
  - `-X perf_jit`는 DWARF를 지원하는 리눅스 `perf` 프로파일러에 대한 지원을 활성화합니다. 이 옵션이 제공되면, `perf` 프로파일러가 DWARF 정보를 사용하여 파이썬 호출을 보고할 수 있습니다. 이 옵션은 일부 플랫폼에서만 사용할 수 있으며, 현재 시스템에서 지원되지 않으면 아무 작업도 하지 않습니다. 기본값은 “off”입니다. [`PYTHON_PERF_JIT_SUPPORT`](#envvar-PYTHON_PERF_JIT_SUPPORT)와 [perf map 호환 프로파일러에 대한 파이썬 지원](../howto/perf_profiling.md#perf-profiling)도 참조하세요.

    버전 3.13에 추가.
  - `-X disable-remote-debug`는 [**PEP 768**](https://peps.python.org/pep-0768/)에 설명된 원격 디버깅 지원을 비활성화합니다. 여기에는 다른 프로세스에서 실행할 코드를 예약하는 기능과 현재 프로세스에서 실행할 코드를 수신하는 기능이 모두 포함됩니다.

    이 옵션은 일부 플랫폼에서만 사용할 수 있으며, 현재 시스템에서 지원되지 않으면 아무 작업도 하지 않습니다. [`PYTHON_DISABLE_REMOTE_DEBUG`](#envvar-PYTHON_DISABLE_REMOTE_DEBUG)와 [**PEP 768**](https://peps.python.org/pep-0768/)도 참조하세요.

    버전 3.14에 추가.
  - `-X cpu_count=n`은 [`os.cpu_count()`](../library/os.md#os.cpu_count "os.cpu_count"), [`os.process_cpu_count()`](../library/os.md#os.process_cpu_count "os.process_cpu_count") 및 [`multiprocessing.cpu_count()`](../library/multiprocessing.md#multiprocessing.cpu_count "multiprocessing.cpu_count")를 재정의합니다. *n*은 1 이상이어야 합니다. 이 옵션은 컨테이너 시스템의 CPU 자원을 제한해야 하는 사용자에게 유용할 수 있습니다. [`PYTHON_CPU_COUNT`](#envvar-PYTHON_CPU_COUNT)도 참조하세요. *n*이 `default`이면, 아무것도 재정의되지 않습니다.

    버전 3.13에 추가.
  - `-X presite=module`이나 `-X presite=module:func`는 [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈이 실행되기 전, 그리고 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈이 존재하기 전에 실행되어야 하는 진입점을 지정합니다. 따라서, 임포트 된 모듈은 `__main__`이 아닙니다. 이것은 파이썬 초기화 중에 코드를 일찍 실행하는 데 사용할 수 있습니다. 이 옵션이 존재하려면 파이썬이 [디버그 모드로 빌드](configure.md#debug-build)되어야 합니다. [`PYTHON_PRESITE`](#envvar-PYTHON_PRESITE)도 참조하세요.

    버전 3.15에서 변경: `module:func` 진입점 형식도 받아들입니다.

    버전 3.13에 추가.
  - `-X gil=0,1`은 각각 GIL을 비활성화하거나 활성화하도록 강제합니다. `0`으로 설정하는 것은 [`--disable-gil`](configure.md#cmdoption-disable-gil)로 구성된 빌드에서만 가능합니다. [`PYTHON_GIL`](#envvar-PYTHON_GIL)과 [자유 스레딩의 파이썬](https://docs.python.org/3.15/whatsnew/3.13.html#whatsnew313-free-threaded-cpython)도 참조하세요.

    버전 3.13에 추가.
  - `-X thread_inherit_context=0,1`은 [`Thread`](../library/threading.md#threading.Thread "threading.Thread")가 시작할 때 기본적으로 `Thread.start()` 호출자의 컨텍스트 복사본을 사용하도록 합니다. 그렇지 않으면, 스레드는 빈 컨텍스트로 시작합니다. 설정하지 않으면, 이 옵션의 값은 자유 스레드 빌드에서는 `1`로, 그렇지 않으면 `0`으로 기본 설정됩니다. [`PYTHON_THREAD_INHERIT_CONTEXT`](#envvar-PYTHON_THREAD_INHERIT_CONTEXT)도 참조하세요.

    버전 3.14에 추가.
  - `-X context_aware_warnings=0,1`은 [`warnings.catch_warnings`](../library/warnings.md#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자가 경고 필터 상태를 저장하는 데 [`ContextVar`](../library/contextvars.md#contextvars.ContextVar "contextvars.ContextVar")를 사용하도록 합니다. 설정하지 않으면, 이 옵션의 값은 자유 스레드 빌드에서는 `1`로, 그렇지 않으면 `0`으로 기본 설정됩니다. [`PYTHON_CONTEXT_AWARE_WARNINGS`](#envvar-PYTHON_CONTEXT_AWARE_WARNINGS)도 참조하세요.

    버전 3.14에 추가.
  - `-X pathconfig_warnings=0,1`이 참(`1`)이면 [sys.path 모듈 검색 경로의 초기화](../library/sys_path_init.md#sys-path-init)가 stderr에 경고를 기록하는 것이 허용됩니다. 거짓(`0`)이면 이러한 경고를 억제합니다. 기본적으로 참으로 설정됩니다. [`PYTHON_PATHCONFIG_WARNINGS`](#envvar-PYTHON_PATHCONFIG_WARNINGS)도 참조하세요.

    버전 3.15에 추가.
  - `-X tlbc=0,1`은 [`--disable-gil`](configure.md#cmdoption-disable-gil)로 구성된 빌드에서 스레드 로컬 바이트 코드를 활성화(1, 기본값)하거나 비활성화(0)합니다. 비활성화하면, 특수화 인터프리터도 비활성화됩니다. [`PYTHON_TLBC`](#envvar-PYTHON_TLBC)도 참조하세요.

    버전 3.14에 추가.
  - `-X lazy_imports=all,normal`은 지연 임포트 동작을 제어합니다. `all`은 대상이 될 수 있는 모듈 스코프 임포트를 기본적으로 지연시킵니다. `normal`(기본값)은 [`lazy`](../reference/simple_stmts.md#lazy)와 [`module.__lazy_modules__`](../reference/datamodel.md#module.__lazy_modules__ "module.__lazy_modules__")를 존중합니다. 두 모드 모두에서 [지연 임포트 제한 사항](../reference/simple_stmts.md#lazy-imports)이 적용됩니다. [`PYTHON_LAZY_IMPORTS`](#envvar-PYTHON_LAZY_IMPORTS)와 [`sys.set_lazy_imports()`](../library/sys.md#sys.set_lazy_imports "sys.set_lazy_imports")도 참조하세요.

    버전 3.15에 추가.

  또한 [`sys._xoptions`](../library/sys.md#sys._xoptions "sys._xoptions") 딕셔너리를 통해 임의의 값을 전달하고 조회할 수 있도록 합니다.

  버전 3.2에 추가.

  버전 3.9에서 변경: `-X showalloccount` 옵션을 제거했습니다.

  버전 3.10에서 변경: `-X oldparser` 옵션을 제거했습니다.

버전 3.14에서 제거: `-J`는 더는 [Jython](https://www.jython.org/) 이 사용하기 위해 예약되지 않으며, 이제 특별한 의미가 없습니다.

### 1.1.4. 색상 제어하기

파이썬 인터프리터는 트레이스백을 표시할 때와 같은 특정 상황에서 색상을 사용하여 출력을 강조하도록 기본적으로 구성되어 있습니다. 이 동작은 여러 환경 변수를 설정하여 제어할 수 있습니다.

환경 변수 `TERM`을 `dumb`로 설정하면 색상이 비활성화됩니다.

[`FORCE_COLOR`](https://force-color.org/) 환경 변수가 설정되면, TERM의 값과 관계없이 색상이 활성화됩니다. 이것은 터미널은 아니지만 ANSI 이스케이프 시퀀스를 표시할 수 있는 CI 시스템에서 유용합니다.

[`NO_COLOR`](https://no-color.org/) 환경 변수가 설정되면, 파이썬은 출력의 모든 색상을 비활성화합니다. 이것은 `FORCE_COLOR`보다 우선합니다.

이 모든 환경 변수는 다른 도구에서도 색상 출력을 제어하는 데 사용됩니다. 파이썬 인터프리터에서만 색상 출력을 제어하려면, [`PYTHON_COLORS`](#envvar-PYTHON_COLORS) 환경 변수를 사용할 수 있습니다. 이 변수는 `NO_COLOR`보다 우선하고, 후자는 다시 `FORCE_COLOR`보다 우선합니다.

## 1.2. 환경 변수

이 환경 변수들은 파이썬의 동작에 영향을 주며, -E와 -I 이외의 명령 줄 스위치보다 먼저 처리됩니다. 충돌하면 명령 줄 스위치가 환경 변수에 우선하는 것이 관례입니다.

**PYTHONHOME**
  표준 파이썬 라이브러리의 위치를 변경합니다. 기본적으로, 라이브러리는 `prefix/lib/pythonversion`과 `exec_prefix/lib/pythonversion`에서 검색되는데, `prefix` 와 `exec_prefix` 는 설치 의존적인 디렉터리이고, 둘 다 기본값은 `/usr/local` 입니다.

  [`PYTHONHOME`](#envvar-PYTHONHOME) 이 하나의 디렉터리로 설정되면, 그 값은 `prefix` 와 `exec_prefix` 를 모두 대체합니다. 이들에 대해 다른 값을 지정하려면, `PYTHONHOME` 을 `prefix:exec_prefix` 로 설정하십시오.

**PYTHONPATH**
  모듈 파일의 기본 검색 경로를 보강합니다. 형식은 셸의 `PATH` 와 같습니다: 하나 이상의 디렉터리 경로명이 [`os.pathsep`](../library/os.md#os.pathsep "os.pathsep") (예를 들어, 유닉스에서는 콜론, 윈도우에서는 세미콜론) 로 구분됩니다. 존재하지 않는 디렉터리는 조용히 무시됩니다.

  일반 디렉터리 외에도, 개별 [`PYTHONPATH`](#envvar-PYTHONPATH) 엔트리는 순수 파이썬 모듈(소스 또는 컴파일된 형식)을 포함하는 zip 파일을 가리킬 수 있습니다. 확장 모듈은 zip 파일에서 임포트될 수 없습니다.

  기본 검색 경로는 설치 의존적이지만, 일반적으로 `prefix/lib/pythonversion`으로 시작합니다 (위의 [`PYTHONHOME`](#envvar-PYTHONHOME) 을 참조하세요). *항상* [`PYTHONPATH`](#envvar-PYTHONPATH) 에 추가됩니다.

  위에서 설명한 대로 [인터페이스 옵션](#using-on-interface-options) 하에서는 [`PYTHONPATH`](#envvar-PYTHONPATH) 앞에 검색 경로에 추가 디렉터리가 삽입됩니다. 검색 경로는 파이썬 프로그램 내에서 [`sys.path`](../library/sys.md#sys.path "sys.path") 변수로 조작할 수 있습니다.

**PYTHONSAFEPATH**
  비어 있지 않은 문자열로 설정되면, 잠재적으로 안전하지 않은 경로 [`sys._path0`](../library/sys.md#sys._path0 "sys._path0")을 [`sys.path`](../library/sys.md#sys.path "sys.path")의 앞에 추가하지 않습니다.

  [`-P`](#cmdoption-P) 옵션도 참조하세요.

  버전 3.11에 추가.

**PYTHONPLATLIBDIR**
  이것을 비어 있지 않은 문자열로 설정하면, [`sys.platlibdir`](../library/sys.md#sys.platlibdir "sys.platlibdir") 값을 재정의합니다.

  버전 3.9에 추가.

**PYTHONSTARTUP**
  이것이 읽을 수 있는 파일의 이름이면, 첫 번째 프롬프트가 대화형 모드에 표시되기 전에, 해당 파일의 파이썬 명령이 실행됩니다. 이 파일은 대화형 명령이 실행되는 것과 같은 이름 공간에서 실행되므로, 여기에서 정의되거나 임포트 한 객체를 대화형 세션에서 그대로 사용할 수 있습니다. 이 파일에서 프롬프트 [`sys.ps1`](../library/sys.md#sys.ps1 "sys.ps1") 과 [`sys.ps2`](../library/sys.md#sys.ps2 "sys.ps2") 와 훅 [`sys.__interactivehook__`](../library/sys.md#sys.__interactivehook__ "sys.__interactivehook__") 도 바꿀 수 있습니다.

  시작 시 호출될 때 filename을 인자로 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_startup`을 발생시킵니다.

**PYTHONOPTIMIZE**
  비어 있지 않은 문자열로 설정하면 [`-O`](#cmdoption-O) 옵션을 지정하는 것과 같습니다. 정수로 설정하면, `-O`를 여러 번 지정하는 것과 같습니다.

**PYTHONBREAKPOINT**
  설정되면, 점으로 구분된 경로 표기법을 사용하여 콜러블의 이름을 지정합니다. 콜러블을 포함하는 모듈이 임포트 된 후에 콜러블은, 내장 [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint") 에 의해 호출되는 [`sys.breakpointhook()`](../library/sys.md#sys.breakpointhook "sys.breakpointhook") 의 기본 구현이 실행합니다. 설정되지 않았거나 빈 문자열로 설정하면, 값 “pdb.set_trace”와 동등합니다. 문자열 “0”으로 설정하면, `sys.breakpointhook()` 의 기본 구현은 아무것도 하지 않고 즉시 반환합니다.

  버전 3.7에 추가.

**PYTHONDEBUG**
  비어 있지 않은 문자열로 설정하면, [`-d`](#cmdoption-d) 옵션을 지정하는 것과 같습니다. 정수로 설정하면, `-d`를 여러 번 지정하는 것과 같습니다.

  이 환경 변수는 [파이썬의 디버그 빌드](configure.md#debug-build)가 필요하며, 그렇지 않으면 무시됩니다.

**PYTHONINSPECT**
  비어 있지 않은 문자열로 설정하면, [`-i`](#cmdoption-i) 옵션을 지정하는 것과 같습니다.

  이 변수는 프로그램 종료 시 검사 모드를 강제하기 위해, [`os.environ`](../library/os.md#os.environ "os.environ") 을 사용해서 파이썬 코드에 의해 수정될 수도 있습니다.

  인자 없이 [감사 이벤트(auditing event)](../library/sys.md#auditing) `cpython.run_stdin`을 발생시킵니다.

  버전 3.12.5에서 변경: (3.11.10, 3.10.15, 3.9.20 및 3.8.20에서도) 감사 이벤트를 발생시킵니다.

  버전 3.13에서 변경: 가능하면 PyREPL을 사용하며, 이 경우 [`PYTHONSTARTUP`](#envvar-PYTHONSTARTUP)도 실행됩니다. 감사 이벤트를 발생시킵니다.

**PYTHONUNBUFFERED**
  비어 있지 않은 문자열로 설정하면, [`-u`](#cmdoption-u) 옵션을 지정하는 것과 같습니다.

**PYTHONVERBOSE**
  비어 있지 않은 문자열로 설정하면, [`-v`](#cmdoption-v) 옵션을 지정하는 것과 같습니다. 정수로 설정하면 `-v`를 여러 번 지정하는 것과 같습니다.

**PYTHONCASEOK**
  설정되면, 파이썬은 [`import`](../reference/simple_stmts.md#import) 문에서 대소 문자를 무시합니다. 이것은 윈도우와 macOS에서만 작동합니다.

**PYTHONDONTWRITEBYTECODE**
  비어 있지 않은 문자열로 설정되면, 파이썬은 소스 모듈을 임포트 할 때 `.pyc` 파일을 쓰지 않습니다. 이는 [`-B`](#cmdoption-B) 옵션을 지정하는 것과 같습니다.

**PYTHONPYCACHEPREFIX**
  설정되면, 파이썬은 소스 트리 내의 `__pycache__` 디렉터리 대신에 이 경로에 있는 미러 디렉터리 트리에 `.pyc` 파일을 씁니다. 이것은 [`-X`](#cmdoption-X) `pycache_prefix=PATH` 옵션을 지정하는 것과 동등합니다.

  버전 3.8에 추가.

**PYTHONHASHSEED**
  이 변수가 설정되어 있지 않거나 `random` 으로 설정되면, str과 bytes 객체의 해시 시드에 난수가 사용됩니다.

  [`PYTHONHASHSEED`](#envvar-PYTHONHASHSEED) 가 정숫값으로 설정되면, 해시 무작위화가 적용되는 형의 hash()를 생성하기 위한 고정 시드로 사용됩니다.

  목적은 인터프리터 자체에 대한 셀프 테스트와 같은 이유로 반복 가능한 해싱을 허용하거나, 파이썬 프로세스 클러스터가 해시값을 공유하도록 허용하는 것입니다.

  정수는 [0,4294967295] 범위의 십진수여야 합니다. 값 0을 지정하면 해시 무작위화가 비활성화됩니다.

  버전 3.2.3에 추가.

**PYTHONINTMAXSTRDIGITS**
  이 변수가 정수로 설정되면, 인터프리터의 전역 [정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)을 구성하는 데 사용됩니다.

  버전 3.11에 추가.

**PYTHONIOENCODING**
  인터프리터를 실행하기 전에 이것이 설정되면, stdin/stdout/stderr에 사용되는 인코딩을 대체합니다. 문법은 `encodingname:errorhandler` 형식입니다. `encodingname` 과 `:errorhandler` 부분은 모두 선택 사항이며 [`str.encode()`](../builtins/stdtypes.md#str.encode "str.encode") 에서와 같은 의미입니다.

  stderr의 경우, `:errorhandler` 부분은 무시됩니다; 처리기는 항상 `'backslashreplace'` 입니다.

  버전 3.4에서 변경: `encodingname` 부분은 이제 선택적입니다.

  버전 3.6에서 변경: Windows에서, [`PYTHONLEGACYWINDOWSSTDIO`](#envvar-PYTHONLEGACYWINDOWSSTDIO) 도 지정하지 않는 한, 대화형 콘솔 버퍼에서 이 변수로 지정된 인코딩이 무시됩니다. 표준 스트림을 통해 리디렉션 된 파일과 파이프는 영향을 받지 않습니다.

**PYTHONNOUSERSITE**
  이것은 [`-s`](#cmdoption-s) 옵션과 동등합니다. 설정되면, 파이썬은 [`사용자 site-packages 디렉터리`](../library/site.md#site.USER_SITE "site.USER_SITE")를 [`sys.path`](../library/sys.md#sys.path "sys.path")에 추가하지 않습니다.

  더 보기

  [**PEP 370**](https://peps.python.org/pep-0370/) – 사용자별 site-packages 디렉터리

**PYTHONUSERBASE**
  [`사용자 베이스 디렉터리`](../library/site.md#site.USER_BASE "site.USER_BASE") 를 정의합니다. 이 디렉터리는 `python -m pip install --user` 에서 [`사용자 site-packages 디렉터리`](../library/site.md#site.USER_SITE "site.USER_SITE") 의 경로와 [설치 경로](../library/sysconfig.md#sysconfig-user-scheme) 를 계산하는 데 사용됩니다.

  사용자 site-packages를 비활성화하려면, [`PYTHONNOUSERSITE`](#envvar-PYTHONNOUSERSITE)나 [`-s`](#cmdoption-s) 옵션을 참조하세요.

  더 보기

  [**PEP 370**](https://peps.python.org/pep-0370/) – 사용자별 site-packages 디렉터리

**PYTHONEXECUTABLE**
  이 환경 변수가 설정되면, `sys.argv[0]` 는 C 런타임을 통해 얻은 값 대신에 이 값으로 설정됩니다. macOS에서만 작동합니다.

**PYTHONWARNINGS**
  [`-W`](#cmdoption-W) 옵션과 동등합니다. 쉼표로 구분된 문자열로 설정하면, `-W`를 여러 번 지정하는 것과 같습니다. 목록의 뒷부분에 있는 필터는 목록의 이전 필터보다 우선합니다.

  가장 단순한 설정은 프로세스가 만드는 모든 경고에 무조건 특정 액션을 적용합니다 (그렇지 않으면 기본적으로 무시되는 경고조차도):

  ```sh
  PYTHONWARNINGS=default  # 호출 위치마다 한 번 경고합니다
  PYTHONWARNINGS=error    # 예외로 변환합니다
  PYTHONWARNINGS=always   # 매번 경고합니다
  PYTHONWARNINGS=all      # PYTHONWARNINGS=always 와 같습니다
  PYTHONWARNINGS=module   # 호출하는 모듈마다 한 번 경고합니다
  PYTHONWARNINGS=once     # 파이썬 프로세스마다 한 번 경고합니다
  PYTHONWARNINGS=ignore   # 경고하지 않습니다
  ```

  자세한 내용은 [경고 필터](../library/warnings.md#warning-filter)와 [경고 필터 설명](../library/warnings.md#describing-warning-filters)를 참조하십시오.

  버전 3.15에서 변경: *message*와 *module*에 대한 정규식 지원이 추가되었습니다.

**PYTHONFAULTHANDLER**
  이 환경 변수가 비어 있지 않은 문자열로 설정되면, [`faulthandler.enable()`](../library/faulthandler.md#faulthandler.enable "faulthandler.enable") 이 시작 시에 호출됩니다: 파이썬 트레이스백을 덤프하는 [`SIGSEGV`](../library/signal.md#signal.SIGSEGV "signal.SIGSEGV"), [`SIGFPE`](../library/signal.md#signal.SIGFPE "signal.SIGFPE"), [`SIGABRT`](../library/signal.md#signal.SIGABRT "signal.SIGABRT"), [`SIGBUS`](../library/signal.md#signal.SIGBUS "signal.SIGBUS") 그리고 [`SIGILL`](../library/signal.md#signal.SIGILL "signal.SIGILL") 시그널 처리기를 설치합니다. 이는 [`-X`](#cmdoption-X) `faulthandler` 옵션과 동등합니다.

  버전 3.3에 추가.

**PYTHONTRACEMALLOC**
  이 환경 변수가 비어 있지 않은 문자열로 설정되면, [`tracemalloc`](../library/tracemalloc.md#module-tracemalloc "tracemalloc: Trace memory allocations.") 모듈을 사용하여 파이썬 메모리 할당 추적을 시작합니다. 변수의 값은 추적의 트레이스백에 저장되는 최대 프레임 수입니다. 예를 들어, `PYTHONTRACEMALLOC=1` 은 가장 최근의 프레임만을 저장합니다. 자세한 정보는 [`tracemalloc.start()`](../library/tracemalloc.md#tracemalloc.start "tracemalloc.start") 함수를 참조하십시오. 이는 [`-X`](#cmdoption-X) `tracemalloc` 옵션을 설정하는 것과 동등합니다.

  버전 3.4에 추가.

**PYTHONPROFILEIMPORTTIME**
  이 환경 변수가 `1`로 설정되면, 파이썬은 각 임포트에 걸리는 시간을 보여줍니다. `2`로 설정되면, 파이썬은 이미 로드된 임포트 된 모듈에 대한 출력도 포함합니다. 이는 [`-X`](#cmdoption-X) `importtime` 옵션을 설정하는 것과 동등합니다.

  버전 3.7에 추가.

  버전 3.14에서 변경: 로드된 모듈의 임포트도 추적하는 `PYTHONPROFILEIMPORTTIME=2`가 추가되었습니다.

**PYTHONASYNCIODEBUG**
  이 환경 변수가 비어 있지 않은 문자열로 설정되면, [`asyncio`](../library/asyncio.md#module-asyncio "asyncio: Asynchronous I/O.") 모듈의 [디버그 모드](../library/asyncio-dev.md#asyncio-debug-mode) 를 활성화합니다.

  버전 3.4에 추가.

**PYTHONMALLOC**
  파이썬 메모리 할당자를 설정하거나 디버그 훅을 설치합니다.

  파이썬이 사용하는 메모리 할당자를 설정합니다:

  - `default`: [기본 메모리 할당자](https://docs.python.org/3.15/c-api/memory.html#default-memory-allocators) 를 사용합니다.
  - `malloc`: 모든 영역([`PYMEM_DOMAIN_RAW`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_RAW "PYMEM_DOMAIN_RAW"), [`PYMEM_DOMAIN_MEM`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_MEM "PYMEM_DOMAIN_MEM"), [`PYMEM_DOMAIN_OBJ`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_OBJ "PYMEM_DOMAIN_OBJ"))에서 C 라이브러리의 `malloc()` 함수를 사용합니다.
  - `pymalloc`: [`PYMEM_DOMAIN_MEM`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_MEM "PYMEM_DOMAIN_MEM")과 [`PYMEM_DOMAIN_OBJ`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_OBJ "PYMEM_DOMAIN_OBJ") 영역에서 [pymalloc 할당자](https://docs.python.org/3.15/c-api/memory.html#pymalloc) 를 사용하고, [`PYMEM_DOMAIN_RAW`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_RAW "PYMEM_DOMAIN_RAW") 영역에서 `malloc()` 함수를 사용합니다.
  - `mimalloc`: [`PYMEM_DOMAIN_MEM`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_MEM "PYMEM_DOMAIN_MEM")과 [`PYMEM_DOMAIN_OBJ`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_OBJ "PYMEM_DOMAIN_OBJ") 영역에서 [mimalloc 할당자](https://docs.python.org/3.15/c-api/memory.html#mimalloc) 를 사용하고, [`PYMEM_DOMAIN_RAW`](https://docs.python.org/3.15/c-api/memory.html#c.PYMEM_DOMAIN_RAW "PYMEM_DOMAIN_RAW") 영역에서 `malloc()` 함수를 사용합니다.

  [디버그 훅](https://docs.python.org/3.15/c-api/memory.html#pymem-debug-hooks)을 설치합니다:

  - `debug`: [기본 메모리 할당자](https://docs.python.org/3.15/c-api/memory.html#default-memory-allocators) 위에 디버그 훅을 설치합니다.
  - `malloc_debug`: `malloc` 과 같지만, 디버그 훅도 설치합니다.
  - `pymalloc_debug`: `pymalloc` 과 같지만, 디버그 훅도 설치합니다.
  - `mimalloc_debug`: `mimalloc` 과 같지만, 디버그 훅도 설치합니다.

  참고

  [자유 스레드](../glossary.md#term-free-threading) 빌드에서, `malloc`, `malloc_debug`, `pymalloc` 및 `pymalloc_debug` 값은 지원되지 않습니다. `default`, `debug`, `mimalloc` 및 `mimalloc_debug`만 허용됩니다.

  버전 3.6에 추가.

  버전 3.7에서 변경: `"default"` 할당자를 추가했습니다.

**PYTHONMALLOCSTATS**
  비어 있지 않은 문자열로 설정되면, 파이썬은 새로운 객체 아레나가 생성될 때마다, 그리고 종료할 때 [pymalloc 메모리 할당자](https://docs.python.org/3.15/c-api/memory.html#pymalloc)나 [mimalloc 메모리 할당자](https://docs.python.org/3.15/c-api/memory.html#mimalloc)(둘 중 사용 중인 것)의 통계를 인쇄합니다.

  [`PYTHONMALLOC`](#envvar-PYTHONMALLOC) 환경 변수를 사용하여 C 라이브러리의 `malloc()` 할당자를 강제로 사용하거나, 파이썬이 `pymalloc`과 `mimalloc` 지원 둘 다 없이 구성되면, 이 변수는 무시됩니다.

  버전 3.6에서 변경: 이 변수는 이제 배포 모드로 컴파일된 파이썬에서도 사용할 수 있습니다. 이제 빈 문자열로 설정하면 효과가 없습니다.

**PYTHON_PYMALLOC_HUGEPAGES**
  0이 아닌 정수로 설정되면, [pymalloc](https://docs.python.org/3.15/c-api/memory.html#pymalloc) 아레나에 대한 거대 페이지 지원을 활성화합니다. 비활성화하려면 `0`으로 설정하거나 설정을 해제하세요. 이 변수가 효과를 가지려면 파이썬이 [`--with-pymalloc-hugepages`](configure.md#cmdoption-with-pymalloc-hugepages)로 컴파일되어야 합니다.

  활성화되면, 아레나 할당은 `MAP_HUGETLB`(리눅스)나 `MEM_LARGE_PAGES`(윈도우)를 사용하며, 거대 페이지를 사용할 수 없으면 자동으로 일반 페이지로 대체합니다.

  경고

  리눅스에서, 거대 페이지 풀이 소진되면, [`os.fork()`](../library/os.md#os.fork "os.fork")가 유발하는 쓰기 시 복사(copy-on-write) 폴트를 포함한 페이지 폴트가 `SIGBUS`를 전달하고 프로세스를 죽입니다. 거대 페이지 풀의 크기가 적절하고 포크 안전성이 문제가 되지 않는 환경에서만 이것을 활성화하세요.

  윈도우에서는 특별한 권한이 필요합니다. 자세한 내용은 [큰 페이지에 대한 윈도우 설명서](https://learn.microsoft.com/windows/win32/memory/large-page-support)를 참조하세요. 필요한 권한 [SeLockMemoryPrivilege](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/lock-pages-in-memory)를 사용자가 가지고 있지 않으면 파이썬은 시작할 때 실패합니다.

  버전 3.15에 추가.

**PYTHONLEGACYWINDOWSFSENCODING**
  비어 있지 않은 문자열로 설정하면, 기본 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler) 모드를 3.6 이전의 값인 ‘mbcs’와 ‘replace’로 각각 되돌립니다. 그렇지 않으면, 새 기본값 ‘utf-8’과 ‘surrogatepass’가 사용됩니다.

  이것은 또한 실행 시간에 [`sys._enablelegacywindowsfsencoding()`](../library/sys.md#sys._enablelegacywindowsfsencoding "sys._enablelegacywindowsfsencoding") 으로 활성화 될 수 있습니다.

  [가용성](../library/intro.md#availability): Windows.

  버전 3.6에 추가: 자세한 내용은 [**PEP 529**](https://peps.python.org/pep-0529/)를 참조하십시오.

**PYTHONLEGACYWINDOWSSTDIO**
  비어 있지 않은 문자열로 설정하면, 새 콘솔 입력기와 출력기를 사용하지 않습니다. 이것은 유니코드 문자가 utf-8을 사용하는 대신 활성 콘솔 코드 페이지에 따라 인코딩됨을 의미합니다.

  이 변수는 표준 스트림이 콘솔 버퍼를 참조하는 대신 리디렉트 된 (파일 또는 파이프로) 경우 무시됩니다.

  [가용성](../library/intro.md#availability): Windows.

  버전 3.6에 추가.

**PYTHONCOERCECLOCALE**
  값 `0` 으로 설정하면, 주 파이썬 명령 줄 응용 프로그램이 레거시 ASCII 기반 C와 POSIX 로케일을 보다 유능한 UTF-8 기반 대안으로 강제 변환하지 않습니다.

  이 변수가 설정되지 *않고* (또는 `0` 이외의 값으로 설정되고), 환경 변수에 우선하는 `LC_ALL` 로케일도 설정되지 않고, `LC_CTYPE` 범주에 대해 보고되는 현재 로케일이 기본 `C` 로케일이거나 명시적인 ASCII 기반의 `POSIX` 로케일이면, 파이썬 CLI는 인터프리터 런타임을 로드하기 전에 `LC_CTYPE` 범주에 대해 다음 로케일을 나열된 순서대로 구성하려고 시도합니다:

  - `C.UTF-8`
  - `C.utf8`
  - `UTF-8`

  이러한 로케일 범주 중 하나를 설정하는 데 성공하면, 파이썬 런타임이 초기화되기 전에 `LC_CTYPE` 환경 변수도 현재 프로세스 환경에서 적절히 설정됩니다. 이렇게 하면 인터프리터 자신과 같은 프로세스에서 실행되는 다른 로케일 인식 구성 요소(가령 GNU `readline` 라이브러리)가 볼 수 있는 것에 더해, 갱신된 설정을 현재 C 로케일이 아닌 환경을 조회하는 연산(가령 파이썬 자체의 [`locale.getdefaultlocale()`](../library/locale.md#locale.getdefaultlocale "locale.getdefaultlocale"))뿐만 아니라, 자식 프로세스에서도 (이 프로세스가 파이썬 인터프리터를 실행하는지에 관계없이) 볼 수 있습니다.

  이러한 로케일 중 하나를 구성하면 (명시적으로나 위의 묵시적 로케일 강제 변경을 통해) [`sys.stdin`](../library/sys.md#sys.stdin "sys.stdin") 과 [`sys.stdout`](../library/sys.md#sys.stdout "sys.stdout") 에 대해 `surrogateescape` [에러 처리기](../library/codecs.md#error-handlers) 를 자동으로 활성화합니다 ([`sys.stderr`](../library/sys.md#sys.stderr "sys.stderr") 는 다른 로케일에서처럼 `backslashreplace` 를 계속 사용합니다). 이 스트림 처리 동작은 평소처럼 [`PYTHONIOENCODING`](#envvar-PYTHONIOENCODING)을 사용하여 대체할 수 있습니다.

  디버깅을 위해, `PYTHONCOERCECLOCALE=warn` 을 설정하면, 로케일 강제 변경이 일어나거나, 그렇지 않고 강제 변경을 *유발할* 로케일이 파이썬 런타임이 초기화될 때 여전히 활성 상태면 파이썬은 `stderr` 로 경고 메시지를 보냅니다.

  또한, 로케일 강제 변환이 비활성화되거나 적절한 대상 로케일을 찾지 못할 때도, 레거시 ASCII 기반 로케일에서 [`PYTHONUTF8`](#envvar-PYTHONUTF8) 은 기본적으로 활성화됨에 유의하십시오. 인터프리터가 시스템 인터페이스에 대해 `UTF-8` 대신에 `ASCII` 를 사용하게 하려면, 두 가지 기능을 모두 비활성화시켜야 합니다.

  [가용성](../library/intro.md#availability): Unix.

  버전 3.7에 추가: 자세한 내용은 [**PEP 538**](https://peps.python.org/pep-0538/)을 참조하십시오.

**PYTHONDEVMODE**
  이 환경 변수가 비어 있지 않은 문자열로 설정되면, [파이썬 개발 모드](../library/devmode.md#devmode)를 활성화하여, 기본적으로 활성화하기에는 너무 비싼 추가 실행 시간 검사를 도입합니다. 이는 [`-X`](#cmdoption-X) `dev` 옵션을 설정하는 것과 동등합니다.

  버전 3.7에 추가.

**PYTHONUTF8**
  `1`로 설정되면, [파이썬 UTF-8 모드](../library/os.md#utf8-mode)를 활성화합니다.

  `0`으로 설정되면, [파이썬 UTF-8 모드](../library/os.md#utf8-mode)를 비활성화합니다.

  다른 모든 비어 있지 않은 문자열로 설정하면, 인터프리터를 초기화하는 동안 에러가 발생합니다.

  버전 3.7에 추가.

**PYTHONWARNDEFAULTENCODING**
  이 환경 변수가 비어 있지 않은 문자열로 설정되면, 로케일별 기본 인코딩이 사용될 때 [`EncodingWarning`](../builtins/exceptions.md#EncodingWarning "EncodingWarning")을 발생시킵니다.

  자세한 내용은 [선택적 EncodingWarning](../library/io.md#io-encoding-warning)을 참조하세요.

  버전 3.10에 추가.

**PYTHONNODEBUGRANGES**
  이 변수가 설정되면, 코드 객체의 모든 명령어에 추가 위치 정보(끝 줄, 시작 열 오프셋 및 끝 열 오프셋)를 매핑하는 표를 포함하는 것을 비활성화합니다. 이것은 더 작은 코드 객체와 pyc 파일을 원할 때뿐만 아니라, 인터프리터가 트레이스백을 표시할 때 추가적인 시각적 위치 표시기를 억제하려고 할 때도 유용합니다.

  버전 3.11에 추가.

**PYTHONPERFSUPPORT**
  이 변수가 0이 아닌 값으로 설정되면, 리눅스 `perf` 프로파일러에 대한 지원을 활성화하여 프로파일러가 파이썬 호출을 감지할 수 있게 합니다.

  `0`으로 설정되면, 리눅스 `perf` 프로파일러 지원을 비활성화합니다.

  [`-X perf`](#cmdoption-X) 명령줄 옵션과 [perf map 호환 프로파일러에 대한 파이썬 지원](../howto/perf_profiling.md#perf-profiling)도 참조하십시오.

  버전 3.12에 추가.

**PYTHON_PERF_JIT_SUPPORT**
  이 변수가 0이 아닌 값으로 설정되면, 리눅스 `perf` 프로파일러에 대한 지원을 활성화하여 프로파일러가 DWARF 정보를 사용하여 파이썬 호출을 감지할 수 있게 합니다.

  `0`으로 설정되면, 리눅스 `perf` 프로파일러 지원을 비활성화합니다.

  [`-X perf_jit`](#cmdoption-X) 명령줄 옵션과 [perf map 호환 프로파일러에 대한 파이썬 지원](../howto/perf_profiling.md#perf-profiling)도 참조하십시오.

  버전 3.13에 추가.

**PYTHON_DISABLE_REMOTE_DEBUG**
  이 변수가 비어 있지 않은 문자열로 설정되면, [**PEP 768**](https://peps.python.org/pep-0768/)에 설명된 원격 디버깅 기능을 비활성화합니다. 여기에는 다른 프로세스에서 실행할 코드를 예약하는 기능과 현재 프로세스에서 실행할 코드를 수신하는 기능이 모두 포함됩니다.

  [`-X disable-remote-debug`](#cmdoption-X) 명령 줄 옵션도 참조하세요.

  버전 3.14에 추가.

**PYTHON_CPU_COUNT**
  이 변수가 양의 정수로 설정되면, [`os.cpu_count()`](../library/os.md#os.cpu_count "os.cpu_count")와 [`os.process_cpu_count()`](../library/os.md#os.process_cpu_count "os.process_cpu_count")의 반환 값을 재정의합니다.

  [`-X cpu_count`](#cmdoption-X) 명령줄 옵션도 참조하십시오.

  버전 3.13에 추가.

**PYTHON_FROZEN_MODULES**
  이 변수가 `on`이나 `off`로 설정되면, 임포트 장치가 고정(frozen) 모듈을 무시하는지를 결정합니다. `on` 값은 고정 모듈이 임포트 됨을 의미하고 `off`는 무시됨을 의미합니다. 디버그가 아닌 빌드(일반적인 경우)에서는 기본값이 `on`이고 디버그 빌드에서는 `off`입니다. `importlib_bootstrap`과 `importlib_bootstrap_external` 고정 모듈은 이 플래그가 `off`로 설정되어 있더라도 항상 사용됨에 유의하세요.

  [`-X frozen_modules`](#cmdoption-X) 명령줄 옵션도 참조하십시오.

  버전 3.13에 추가.

**PYTHON_COLORS**
  이 변수가 `1`로 설정되면, 인터프리터는 다양한 종류의 출력에 색상을 입힙니다. `0`으로 설정하면 이 동작이 비활성화됩니다. [색상 제어하기](#using-on-controlling-color)도 참조하세요.

  버전 3.13에 추가.

**PYTHON_BASIC_REPL**
  이 변수가 임의의 값으로 설정되면, 인터프리터는 [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.")이 필요한 파이썬 기반 [REPL](../glossary.md#term-REPL)을 로드하려고 시도하지 않고, 대신 전통적인 구문 분석기 기반 REPL을 사용합니다.

  버전 3.13에 추가.

**PYTHON_BASIC_COMPLETER**
  이 변수가 임의의 값으로 설정되면, PyREPL은 색상을 사용하는 기본 구현 대신 [`rlcompleter`](../library/rlcompleter.md#module-rlcompleter "rlcompleter: Python identifier completion, suitable for the GNU readline library.")를 사용하여 탭 완성을 구현합니다.

  버전 3.15에 추가.

**PYTHON_HISTORY**
  이 환경 변수는 `.python_history` 파일의 위치를 설정하는 데 사용할 수 있습니다 (기본적으로 사용자의 홈 디렉터리에 있는 `.python_history`입니다).

  버전 3.13에 추가.

**PYTHON_GIL**
  이 변수가 `1`로 설정되면, 전역 인터프리터 록(GIL)이 강제로 켜집니다. `0`으로 설정하면 GIL이 강제로 꺼집니다 ([`--disable-gil`](configure.md#cmdoption-disable-gil) 빌드 옵션으로 구성된 파이썬이 필요합니다).

  이 변수보다 우선하는 [`-X gil`](#cmdoption-X) 명령 줄 옵션과 [자유 스레딩의 파이썬](https://docs.python.org/3.15/whatsnew/3.13.html#whatsnew313-free-threaded-cpython)도 참조하세요.

  버전 3.13에 추가.

**PYTHON_THREAD_INHERIT_CONTEXT**
  이 변수가 `1`로 설정되면 [`Thread`](../library/threading.md#threading.Thread "threading.Thread")는 시작할 때 기본적으로 `Thread.start()` 호출자의 컨텍스트 복사본을 사용합니다. 그렇지 않으면, 새 스레드는 빈 컨텍스트로 시작합니다. 설정하지 않으면, 이 변수는 자유 스레드 빌드에서는 `1`로, 그렇지 않으면 `0`으로 기본 설정됩니다. [`-X thread_inherit_context`](#cmdoption-X)도 참조하세요.

  버전 3.14에 추가.

**PYTHON_CONTEXT_AWARE_WARNINGS**
  `1`로 설정되면 [`warnings.catch_warnings`](../library/warnings.md#warnings.catch_warnings "warnings.catch_warnings") 컨텍스트 관리자가 경고 필터 상태를 저장하는 데 [`ContextVar`](../library/contextvars.md#contextvars.ContextVar "contextvars.ContextVar")를 사용합니다. 설정하지 않으면, 이 변수는 자유 스레드 빌드에서는 `1`로, 그렇지 않으면 `0`으로 기본 설정됩니다. [`-X context_aware_warnings`](#cmdoption-X)를 참조하세요.

  버전 3.14에 추가.

**PYTHON_PATHCONFIG_WARNINGS**
  참(`1`)이면 [sys.path 모듈 검색 경로의 초기화](../library/sys_path_init.md#sys-path-init)가 stderr에 경고를 기록하는 것이 허용됩니다. 거짓(`0`)이면 이러한 경고를 억제합니다. 기본적으로 참으로 설정됩니다. [`-X pathconfig_warnings`](#cmdoption-X)도 참조하세요.

  버전 3.15에 추가.

**PYTHON_JIT**
  실험적인 JIT(just-in-time) 컴파일을 사용할 수 있는 빌드에서, 이 변수는 인터프리터 시작 시 JIT를 강제로 비활성화(`0`)하거나 활성화(`1`)할 수 있습니다.

  버전 3.13에 추가.

**PYTHON_TLBC**
  `1`로 설정하면 스레드 로컬 바이트 코드를 활성화합니다. `0`으로 설정하면 스레드 로컬 바이트 코드와 특수화 인터프리터가 비활성화됩니다. [`--disable-gil`](configure.md#cmdoption-disable-gil)로 구성된 빌드에만 적용됩니다.

  [`-X tlbc`](#cmdoption-X) 명령 줄 옵션도 참조하세요.

  버전 3.14에 추가.

**PYTHON_LAZY_IMPORTS**
  지연 임포트 동작을 제어합니다. 이 변수는 두 가지 값을 받아들입니다. `all`은 대상이 될 수 있는 모듈 스코프 임포트를 기본적으로 지연시킵니다. `normal`(기본값)은 [`lazy`](../reference/simple_stmts.md#lazy)와 [`module.__lazy_modules__`](../reference/datamodel.md#module.__lazy_modules__ "module.__lazy_modules__")를 존중합니다. 두 모드 모두에서 [지연 임포트 제한 사항](../reference/simple_stmts.md#lazy-imports)이 적용됩니다.

  [`-X lazy_imports`](#cmdoption-X) 명령 줄 옵션도 참조하세요.

  버전 3.15에 추가.

### 1.2.1. 디버그 모드 변수

**PYTHONDUMPREFS**
  설정되면, 파이썬은 인터프리터를 종료한 후에도 살아있는 객체와 참조 횟수를 덤프합니다.

  파이썬이 [`--with-trace-refs`](configure.md#cmdoption-with-trace-refs) 빌드 옵션으로 구성되었어야 합니다.

**PYTHONDUMPREFSFILE**
  설정되면, 파이썬은 인터프리터를 종료한 후에도 살아있는 객체와 참조 횟수를 이 환경 변수의 값으로 주어진 경로에 파일로 덤프합니다.

  파이썬이 [`--with-trace-refs`](configure.md#cmdoption-with-trace-refs) 빌드 옵션으로 구성되었어야 합니다.

  버전 3.11에 추가.

**PYTHON_PRESITE**
  이 변수가 모듈로 설정되면, 그 모듈은 인터프리터 수명 주기의 초기에, [`site`](../library/site.md#module-site "site: Module responsible for site-specific configuration.") 모듈이 실행되기 전과 [`__main__`](../library/__main__.md#module-__main__ "__main__: The environment where top-level code is run. Covers command-line interfaces, import-time behavior, and ``__name__ == '__main__'``.") 모듈이 만들어지기 전에 임포트 됩니다. 따라서, 임포트 된 모듈은 `__main__`으로 취급되지 않습니다.

  이것은 파이썬 초기화 중에 코드를 일찍 실행하는 데 사용할 수 있습니다.

  서브 모듈을 임포트 하려면, 임포트 문에서처럼 `package.module`을 값으로 사용하세요.

  이 변수보다 우선하는 [`-X presite`](#cmdoption-X) 명령 줄 옵션도 참조하세요.

  파이썬이 [`--with-pydebug`](configure.md#cmdoption-with-pydebug) 빌드 옵션으로 구성되었어야 합니다.

  버전 3.15에서 변경: `module:func` 진입점 형식도 받아들입니다.

  버전 3.13에 추가.
