<!-- 원문: https://docs.python.org/3.15/library/site.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `site` — 사이트별 구성 훅

**소스 코드:** [Lib/site.py](https://github.com/python/cpython/tree/3.15/Lib/site.py)

---

**이 모듈은 초기화 중에 자동으로 임포트 됩니다.** 인터프리터의 [`-S`](../using/cmdline.md#cmdoption-S) 옵션을 사용하여 자동 임포트를 억제할 수 있습니다.

이 모듈을 임포트하면 일반적으로 사이트별 경로를 모듈 검색 경로에 추가하고, [`help()`](../builtins/functions.md#help "help")를 포함한 [콜러블](../builtins/constants.md#site-consts)을 내장 이름 공간에 추가합니다. 그러나 파이썬 시작 옵션 [`-S`](../using/cmdline.md#cmdoption-S)는 이를 차단하며, 이 경우 모듈 검색 경로를 자동으로 수정하거나 내장 객체에 추가하지 않고 이 모듈을 안전하게 임포트할 수 있습니다. 일반적인 사이트별 추가를 명시적으로 일으키려면, [`main()`](#site.main "site.main") 함수를 호출하세요.

버전 3.3에서 변경: [`-S`](../using/cmdline.md#cmdoption-S)를 사용하는 경우에도 모듈을 임포트 하면 경로 조작을 트리거 했습니다.

먼저 앞부분과 뒷부분으로 최대 4개의 디렉터리를 구성합니다. 앞부분에는 `sys.prefix`와 `sys.exec_prefix`를 사용합니다; 빈 앞부분은 건너뜁니다. 뒷부분에는 빈 문자열을 사용한 다음, `lib/site-packages`(윈도우의 경우)나 `lib/pythonX.Y[t]/site-packages`(유닉스와 macOS의 경우)를 사용합니다. (선택적 접미사 “t”는 [자유 스레드 빌드](../glossary.md#term-free-threaded-build)를 나타내며, [`sys.abiflags`](sys.md#sys.abiflags "sys.abiflags") 상수에 `"t"`가 있으면 추가됩니다.) 서로 다른 각 앞부분-뒷부분 조합에 대해, 기존 디렉터리를 가리키는지 확인하고, 그렇다면 `sys.path`에 추가하고 새로 추가된 경로에서 구성 파일도 검사합니다.

버전 3.5에서 변경: “site-python” 디렉터리에 대한 지원이 제거되었습니다.

버전 3.13에서 변경: 유닉스에서, [자유 스레딩](../glossary.md#term-free-threading) 파이썬 설치는 `lib/python3.13t/`처럼 버전별 디렉터리 이름의 “t” 접미사로 식별됩니다.

버전 3.14에서 변경: `site`는 더는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)에서 [`sys.prefix`](sys.md#sys.prefix "sys.prefix")와 [`sys.exec_prefix`](sys.md#sys.exec_prefix "sys.exec_prefix")를 갱신하는 책임을 지지 않습니다. 이는 이제 [경로 초기화](sys_path_init.md#sys-path-init) 중에 수행됩니다. 그 결과, [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)에서 `sys.prefix`와 `sys.exec_prefix`는 더는 `site` 초기화에 의존하지 않으며, 따라서 [`-S`](../using/cmdline.md#cmdoption-S)의 영향을 받지 않습니다.

[가상 환경](sys_path_init.md#sys-path-init-virtual-environments)에서 실행할 때, [`sys.prefix`](sys.md#sys.prefix "sys.prefix")에 있는 `pyvenv.cfg` 파일에서 사이트별 구성을 검사합니다. `include-system-site-packages` 키가 존재하고 `true`로 설정되어 있으면(대소 문자를 구분하지 않습니다), 시스템 수준 접두사에서 site-packages를 검색하고, 그렇지 않으면 검색하지 않습니다. 시스템 수준 접두사를 검색하지 않으면, 사용자 사이트 접두사에서도 암묵적으로 site-packages를 검색하지 않습니다.

`site` 모듈은 두 가지 시작 구성 파일을 인식합니다. 경로 구성을 위한 `name.pth` 형식의 파일과, 첫 줄이 실행되기 전의 코드 실행을 위한 `name.start` 형식의 파일입니다. 두 파일 모두 위에서 언급한 네 디렉터리 중 하나에 존재할 수 있습니다. 각 디렉터리 안에서, 이 파일들은 파일 이름의 알파벳순으로 정렬된 다음, 정렬된 순서로 구문 분석됩니다.

## 경로 확장 (`.pth` 파일)

`name.pth`에는 `sys.path`에 추가할 항목이 (한 줄에 하나씩) 들어 있습니다. 존재하지 않는 디렉터리를 지정하는 항목은 절대 `sys.path`에 추가되지 않으며, 항목이 파일이 아니라 디렉터리를 가리키는지는 검사하지 않습니다. 어떤 항목도 `sys.path`에 두 번 이상 추가되지 않습니다. 빈 줄과 `#`으로 시작하는 줄은 건너뜁니다.

이전 버전과의 호환성을 위해, `import`로 시작하는 줄(뒤에 스페이스나 탭이 옵니다)은 [`exec()`](../builtins/functions.md#exec "exec")로 실행됩니다.

버전 3.13에서 변경: 이제 `.pth` 파일은 먼저 UTF-8로 디코딩되고, 실패하면 [로케일 인코딩](../glossary.md#term-locale-encoding)으로 디코딩됩니다.

버전 3.15에서 변경: `import`로 시작하는 `.pth` 파일의 줄은 폐지되었습니다. 폐지 기간 동안 그러한 줄은 (아래의 경우를 제외하고) 여전히 실행되지만, 진단 메시지는 [`-v`](../using/cmdline.md#cmdoption-v) 플래그가 제공될 때만 출력됩니다.

[일치하는](#site-start-files) `name.start` 파일이 존재하면 `name.pth`의 `import` 줄은 조용히 무시됩니다.

개별 줄의 에러가 더는 파일의 나머지 부분에 대한 처리를 중단시키지 않습니다. 각 에러가 보고되고 나머지 줄은 계속 처리됩니다.

Deprecated since version 3.15, will be removed in version 3.20: `utf-8-sig` 이외의 인코딩으로 `name.pth` 파일을 디코딩하는 것은 파이썬 3.15에서 폐지되었으며, 로케일 인코딩으로 디코딩하는 지원은 파이썬 3.20에서 제거될 것입니다.

`name.pth` 파일의 `import` 줄은 폐지되었으며 파이썬 3.18과 3.19에서 조용히 무시될 것입니다. 파이썬 3.20에서는 `name.pth` 파일의 `import` 줄에 대해 경고가 발생할 것입니다.

## 시작 진입점 (`.start` 파일)

버전 3.15에 추가.

시작 진입점 파일은 이름이 `name.start` 형식이고 위에서 설명한 site-packages 디렉터리 중 하나에 존재하는 파일입니다. 각 파일은 [`pkgutil.resolve_name()`](pkgutil.md#pkgutil.resolve_name "pkgutil.resolve_name")이 이해하는 `pkg.mod:callable` 문법을 사용하여, 인터프리터 시작 중에 호출될 진입점을 지정합니다.

`#`으로 시작하지 않는 비어 있지 않은 각 줄은 `pkg.mod:callable` 형식의 진입점 참조를 포함해야 합니다. 콜론과 콜러블 부분은 필수입니다. 각 콜러블은 인자 없이 호출되며, 반환 값은 버려집니다.

`.start` 파일은 모든 `.pth` 경로 확장이 [`sys.path`](sys.md#sys.path "sys.path")에 적용된 후에 처리되므로, 시작 코드가 실행되기 전에 경로를 사용할 수 있도록 보장됩니다.

`.pth` 파일의 [`sys.path`](sys.md#sys.path "sys.path") 확장과 달리, 중복된 진입점은 중복 제거되지 **않습니다**. 진입점이 두 번 이상 나타나면, 두 번 이상 호출됩니다.

진입점을 결정하거나 호출하는 동안 예외가 발생하면, 트레이스백이 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")로 인쇄되고 나머지 진입점에 대해 처리가 계속됩니다.

`.start` 파일은 UTF-8로 인코딩되어야 합니다.

[**PEP 829**](https://peps.python.org/pep-0829/)가 이 기능들의 원래 명세를 정의했습니다.

참고

기본 이름이 같은 `name.pth` 파일과 함께 `name.start` 파일이 존재하면, `.pth` 파일의 모든 `import` 줄은 무시되고 `.start` 파일의 진입점이 사용됩니다.

참고

실행 가능한 줄(`name.pth` 파일의 `import` 줄과 `name.start` 파일의 진입점)은, 특정 모듈이 실제로 사용될지와 관계없이, 파이썬이 시작될 때 항상 실행됩니다(`site.py` 모듈을 완전히 비활성화하는 [`-S`](../using/cmdline.md#cmdoption-S)가 제공되지 않는 한).

참고

`name.start` 파일은 완전한 `pkg.mod:callable` 형식을 요구하는 `strict=True`로 [`pkgutil.resolve_name()`](pkgutil.md#pkgutil.resolve_name "pkgutil.resolve_name")을 호출합니다.

## 시작 파일 예제

예를 들어, `sys.prefix`와 `sys.exec_prefix`가 `/usr/local`로 설정되었다고 가정합시다. 그러면 파이썬 X.Y 라이브러리는 `/usr/local/lib/pythonX.Y`에 설치됩니다. 여기에 세 개의 하위 디렉터리 `foo`, `bar`, `spam`과 두 개의 경로 구성 파일 `foo.pth`와 `bar.pth`가 있는 하위 디렉터리 `/usr/local/lib/pythonX.Y/site-packages`가 있다고 가정합시다. `foo.pth`의 내용이 다음과 같다고 가정합시다:

```text
# foo package configuration

foo
bar
bletch
```

`bar.pth`는 다음을 포함한다고 가정하십시오:

```text
# bar package configuration

bar
```

그러면 다음과 같은 버전 별 디렉터리가 이 순서대로 `sys.path`에 추가됩니다:

```text
/usr/local/lib/pythonX.Y/site-packages/bar
/usr/local/lib/pythonX.Y/site-packages/foo
```

`bletch`가 존재하지 않기 때문에 생략되었음에 유의하십시오; `bar.pth`가 알파벳순으로 `foo.pth` 앞에 오기 때문에 `bar` 디렉터리가 `foo` 디렉터리보다 앞에 옵니다; `spam`은 경로 구성 파일에 언급되어 있지 않기 때문에 생략되었습니다.

다음 내용을 담은 `foo.start` 파일도 있다고 합시다:

```text
# foo package startup code

foo.submod:initialize
```

이제, `sys.path`가 위와 같이 확장된 후, 그리고 파이썬이 사용자 코드로 제어를 넘기기 전에, `foo.submod` 모듈이 임포트되고 그 모듈의 `initialize()` 함수가 호출됩니다.

## `.pth` 파일의 `import` 줄에서 `.start` 파일로 이전하기

여러분의 패키지가 현재 `name.pth` 파일을 제공한다면, 모든 `sys.path` 확장 줄은 그대로 유지할 수 있습니다. `import` 줄만 이전하면 됩니다.

이전하려면, 패키지 안의 임포트할 수 있는 모듈에 (인자를 받지 않는) 콜러블을 만드세요. 일치하는 `name.start` 파일에서 `pkg.mod:callable` 진입점으로 이를 참조하세요. `import` 줄에서 첫 번째 세미콜론 뒤에 있는 모든 것을 `callable()` 함수로 옮기세요.

패키지가 [**PEP 829**](https://peps.python.org/pep-0829/)를 지원하지 않는 이전 파이썬과 지원하는 새 파이썬을 모두 아울러야 한다면, `name.pth`의 `import` 줄을 다음 형식을 사용하도록 변경하세요:

```python
import pkg.mod; pkg.mod.callable()
```

이전 파이썬은 이 `import` 줄을 실행하지만, 새 파이썬은 이를 무시하고 `name.start` 파일을 사용합니다. 두 버전을 아우르는 기간이 끝나면, `.pth` 파일에서 모든 `import` 줄을 제거하세요.

## `sitecustomize`

이러한 경로 조작 후에, 임의의 사이트별 사용자 정의를 수행할 수 있는 `sitecustomize`라는 이름의 모듈을 임포트하려고 시도합니다. 일반적으로 시스템 관리자가 site-packages 디렉터리에 만듭니다. 이 임포트가 [`ImportError`](../builtins/exceptions.md#ImportError "ImportError")나 그 서브 클래스 예외로 실패하고, 예외의 [`name`](../builtins/exceptions.md#ImportError.name "ImportError.name") 어트리뷰트가 `'sitecustomize'`와 같으면, 조용히 무시됩니다. 윈도우의 `pythonw.exe`(기본적으로 IDLE을 시작하는 데 사용됩니다)처럼 출력 스트림을 사용할 수 없는 상태로 파이썬이 시작되면, `sitecustomize`에서 시도한 출력은 무시됩니다. 다른 모든 예외는 조용하고 때로는 불가사의한 프로세스 실패를 일으킵니다.

## `usercustomize`

그런 다음, [`ENABLE_USER_SITE`](#site.ENABLE_USER_SITE "site.ENABLE_USER_SITE")가 참이면, 임의의 사용자별 사용자 정의를 수행할 수 있는 `usercustomize`라는 이름의 모듈을 임포트하려고 시도합니다. 이 파일은 사용자 site-packages 디렉터리(아래를 참조하세요)에 만들도록 의도되었으며, 이 디렉터리는 [`-s`](../using/cmdline.md#cmdoption-s)로 비활성화하지 않는 한 `sys.path`의 일부입니다. 이 임포트가 [`ImportError`](../builtins/exceptions.md#ImportError "ImportError")나 그 서브 클래스 예외로 실패하고, 예외의 [`name`](../builtins/exceptions.md#ImportError.name "ImportError.name") 어트리뷰트가 `'usercustomize'`와 같으면, 조용히 무시됩니다.

일부 비 유닉스 시스템의 경우, `sys.prefix`와 `sys.exec_prefix`가 비어 있고, 경로 조작을 건너뜀에 유의하세요; 그러나 [`sitecustomize`](#module-sitecustomize "sitecustomize")와 `usercustomize`의 임포트는 여전히 시도됩니다.

## Readline 구성

[`readline`](readline.md#module-readline "readline: GNU readline support for Python.")을 지원하는 시스템에서, 파이썬이 [대화형 모드](../tutorial/interpreter.md#tut-interactive)로 [`-S`](../using/cmdline.md#cmdoption-S) 옵션 없이 시작되면, 이 모듈은 [`rlcompleter`](rlcompleter.md#module-rlcompleter "rlcompleter: Python identifier completion, suitable for the GNU readline library.") 모듈도 임포트하고 구성합니다. 기본 동작은 탭 완성을 활성화하고 `~/.python_history`를 히스토리 저장 파일로 사용하는 것입니다. 비활성화하려면, [`sitecustomize`](#module-sitecustomize "sitecustomize")나 [`usercustomize`](#module-usercustomize "usercustomize") 모듈 또는 [`PYTHONSTARTUP`](../using/cmdline.md#envvar-PYTHONSTARTUP) 파일에서 [`sys.__interactivehook__`](sys.md#sys.__interactivehook__ "sys.__interactivehook__") 어트리뷰트를 삭제하세요(또는 재정의하세요).

버전 3.4에서 변경: rlcompleter와 히스토리 활성화가 자동으로 이루어졌습니다.

## 모듈 내용

**site.PREFIXES**
  site-packages 디렉터리의 접두사 리스트.

**site.ENABLE_USER_SITE**
  사용자 site-packages 디렉터리의 상태를 나타내는 플래그. `True`는 활성화되어 `sys.path`에 추가되었음을 의미합니다. `False`는 사용자 요청([`-s`](../using/cmdline.md#cmdoption-s)나 [`PYTHONNOUSERSITE`](../using/cmdline.md#envvar-PYTHONNOUSERSITE)로)에 의해 비활성화되었음을 의미합니다. `None`은 보안상의 이유(사용자나 그룹 id와 유효(effective) id가 일치하지 않음)로 또는 관리자에 의해 비활성화되었음을 의미합니다.

**site.USER_SITE**
  실행 중인 파이썬의 사용자 site-packages 경로. [`getusersitepackages()`](#site.getusersitepackages "site.getusersitepackages")가 아직 호출되지 않았으면 `None`일 수 있습니다. 기본값은 유닉스와 비 프레임워크 맥 OS 빌드의 경우 `~/.local/lib/pythonX.Y[t]/site-packages`, 맥 OS 프레임워크 빌드의 경우 `~/Library/Python/X.Y/lib/python/site-packages`, 윈도우의 경우 `%APPDATA%\Python\PythonXY\site-packages`입니다. 선택적 “t” 는 자유 스레딩 빌드를 나타냅니다. 이 디렉터리는 사이트 디렉터리이며, 이는 그 안에 있는 `.pth` 파일이 처리됨을 의미합니다.

**site.USER_BASE**
  사용자 site-packages의 베이스 디렉터리에 대한 경로. [`getuserbase()`](#site.getuserbase "site.getuserbase")가 아직 호출되지 않았으면 `None`일 수 있습니다. 기본값은 유닉스와 맥 OS 비 프레임워크 빌드의 경우 `~/.local`, 맥 OS 프레임워크 빌드의 경우 `~/Library/Python/X.Y`, 윈도우의 경우 `%APPDATA%\Python`입니다. 이 값은 [사용자 설치 스킴](sysconfig.md#sysconfig-user-scheme)의 스크립트, 데이터 파일, 파이썬 모듈 등의 설치 디렉터리를 계산하는 데 사용됩니다. [`PYTHONUSERBASE`](../using/cmdline.md#envvar-PYTHONUSERBASE) 도 참조하십시오.

**site.main()**
  모든 표준 사이트별 디렉터리를 모듈 검색 경로에 추가합니다. 파이썬 인터프리터가 [`-S`](../using/cmdline.md#cmdoption-S) 플래그로 시작되지 않았으면, 이 모듈이 임포트 될 때 이 함수가 자동으로 호출됩니다.

  버전 3.3에서 변경: 이 함수는 무조건 호출되었습니다.

**site.makepath(paths*)**
  [`os.path.join()`](os.path.md#os.path.join "os.path.join")으로 *paths*를 결합하고, [`os.path.abspath()`](os.path.md#os.path.abspath "os.path.abspath")로 결과를 절대 경로로 만들려고 시도한 다음, 절대 경로와 [`os.path.normcase()`](os.path.md#os.path.normcase "os.path.normcase")가 만드는 대소 문자 정규화된 형식을 담은 2-튜플을 반환합니다. `os.path.abspath()`가 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시키면, 결합된 경로가 대소 문자 정규화 단계에 그대로 사용됩니다.

  반환된 튜플의 두 번째 요소는 대소 문자를 구분하지 않는 파일 시스템에서 경로를 비교하기 위해 `site` 모듈 전체에서 사용되는 형식이며, 이 모듈의 여러 API에서 중복된 [`sys.path`](sys.md#sys.path "sys.path") 항목을 방지하는 `known_paths` 집합을 채우는 것입니다.

**class site.StartupState(*known_paths=None*)**
  이 클래스의 인스턴스는 하나 이상의 사이트 디렉터리에서 인터프리터 시작 구성 데이터를 누적합니다. 시작 코드가 실행되기 전에 모든 [`sys.path`](sys.md#sys.path "sys.path") 확장이 보이도록, 여러 사이트 디렉터리에 걸친 `.pth`와 `.start` 파일의 처리를 일괄로 묶는 데 권장되는 인터페이스입니다.

  선택적 *known_paths* 인자는 중복된 [`sys.path`](sys.md#sys.path "sys.path") 항목을 방지하는 데 사용되는 대소 문자 정규화된 경로의 집합입니다([`makepath()`](#site.makepath "site.makepath")로 만들 수 있습니다). `None`(기본값)이면, 집합은 현재 `sys.path`로 만들어집니다. [`main()`](#site.main "site.main")은 암묵적으로 이 클래스의 인스턴스를 사용합니다.

  일반적인 사용법:

  ```python
  state = site.StartupState()
  for sitedir in site_dirs:
      state.addsitedir(sitedir)
  state.process()
  ```

  버전 3.15에 추가.

  **addsitedir(*sitedir*)**
    *sitedir*에 있는 `.pth`와 `.start` 파일을 읽고, 그 [`sys.path`](sys.md#sys.path "sys.path") 확장, 폐지된 `.pth` `import` 줄, `.start` 진입점을 이 상태에 기록합니다. 기록된 데이터는 [`process()`](#site.StartupState.process "site.StartupState.process")가 호출될 때까지 적용되지 않습니다.

  **addusersitepackages()**
    활성화되어 있고 존재하는 경우, 사용자별 site-packages 디렉터리를 추가합니다. 디렉터리의 시작 데이터는 나중에 [`process()`](#site.StartupState.process "site.StartupState.process")가 처리하도록 누적됩니다.

  **addsitepackages(*prefixes=None*)**
    *prefixes*로부터, 또는 *prefixes*가 `None`이면 전역 [`PREFIXES`](#site.PREFIXES "site.PREFIXES")로부터 계산된 전역 site-packages 디렉터리들을 추가합니다. 각 디렉터리의 시작 데이터는 나중에 [`process()`](#site.StartupState.process "site.StartupState.process")가 처리하도록 누적됩니다.

  **process()**
    누적된 상태를 적용합니다. 먼저 경로 확장을 [`sys.path`](sys.md#sys.path "sys.path")에 추가한 다음, `.start` 파일의 진입점과 `.pth` 파일의 `import` 줄([폐지됨](#site-pth-files))을 실행합니다.

    이 메서드는 멱등적이지 않으며 같은 인스턴스에서 두 번 이상 호출해서는 안 됩니다. 그렇게 하면 누적된 상태가 두 번 이상 적용되어, 진입점과 `import` 줄이 다시 실행됩니다.

**site.addsitedir(*sitedir*, *known_paths=None*)**
  sys.path에 디렉터리를 추가하고 그 디렉터리에 있는 `.pth`와 `.start` 파일을 구문 분석합니다. 일반적으로 [`sitecustomize`](#module-sitecustomize "sitecustomize")나 [`usercustomize`](#module-usercustomize "usercustomize")에서 사용됩니다(위를 참조하세요).

  *known_paths* 인자는 중복된 [`sys.path`](sys.md#sys.path "sys.path") 항목을 방지하는 데 사용되는 대소 문자 정규화된 경로의 선택적 집합입니다. `None`(기본값)이면, 집합은 현재 `sys.path`로 만들어집니다.

  여러 사이트 디렉터리에 걸친 일괄 처리를 위해서는, 명시적으로 [`StartupState`](#site.StartupState "site.StartupState")를 만들고 그에 대해 [`StartupState.addsitedir()`](#site.StartupState.addsitedir "site.StartupState.addsitedir")을 호출하세요; 그러면 `.pth`와 `.start` 처리가 단일 [`StartupState.process()`](#site.StartupState.process "site.StartupState.process") 호출까지 미뤄져, 시작 코드가 실행되기 전에 모든 [`sys.path`](sys.md#sys.path "sys.path") 확장이 보이도록 보장됩니다.

  버전 3.15에서 변경: `.start` 파일도 처리합니다. [시작 진입점 (.start 파일)](#site-start-files)를 참조하세요.

**site.getsitepackages(*prefixes=None*)**
  모든 전역 site-packages 디렉터리를 포함하는 리스트를 반환합니다.

  *prefixes*(또는 *prefixes*가 `None`이면 [`PREFIXES`](#site.PREFIXES "site.PREFIXES"))로 제공된 각 디렉터리에 대해, 이 함수는 시스템 환경에 따라 site-packages 하위 디렉터리를 계산하고 전체 경로의 리스트를 반환합니다. 이 경로들이 존재하는지는 검사하지 않습니다.

  버전 3.2에 추가.

  버전 3.3에서 변경: 선택적 *prefixes* 매개변수가 추가되었습니다.

**site.getuserbase()**
  사용자 베이스 디렉터리 [`USER_BASE`](#site.USER_BASE "site.USER_BASE")의 경로를 반환합니다. 아직 초기화되지 않았으면, 이 함수는 [`PYTHONUSERBASE`](../using/cmdline.md#envvar-PYTHONUSERBASE)를 따라 설정합니다.

  버전 3.2에 추가.

**site.getusersitepackages()**
  사용자별 site-packages 디렉터리 [`USER_SITE`](#site.USER_SITE "site.USER_SITE")의 경로를 반환합니다. 아직 초기화되지 않았으면, 이 함수는 [`USER_BASE`](#site.USER_BASE "site.USER_BASE")를 따라 설정합니다. 사용자별 site-packages가 `sys.path`에 추가되었는지 확인하려면 [`ENABLE_USER_SITE`](#site.ENABLE_USER_SITE "site.ENABLE_USER_SITE")를 사용해야 합니다.

  버전 3.2에 추가.

## 명령 줄 인터페이스

`site` 모듈은 명령 줄에서 사용자 디렉터리를 얻는 방법도 제공합니다:

```shell-session
$ python -m site --user-site
/home/user/.local/lib/python3.11/site-packages
```

인자 없이 호출되면, 표준 출력에 [`sys.path`](sys.md#sys.path "sys.path")의 내용을 인쇄한 다음, [`USER_BASE`](#site.USER_BASE "site.USER_BASE")의 값과 디렉터리가 존재하는지를 인쇄하고, [`USER_SITE`](#site.USER_SITE "site.USER_SITE")에 대해 같은 것을 인쇄하고, 마지막으로 [`ENABLE_USER_SITE`](#site.ENABLE_USER_SITE "site.ENABLE_USER_SITE")의 값을 인쇄합니다.

**--user-base**
  사용자 베이스 디렉터리의 경로를 인쇄합니다.

**--user-site**
  사용자 site-packages 디렉터리의 경로를 인쇄합니다.

두 옵션이 모두 제공되면, [`os.pathsep`](os.md#os.pathsep "os.pathsep")으로 구분하여, 사용자 베이스와 사용자 사이트를 (항상 이 순서대로) 인쇄합니다.

어떤 옵션이건 제공되면, 스크립트는 다음 값 중 하나로 종료됩니다: 사용자 site-packages 디렉터리가 활성화되었으면 `0`, 사용자에 의해 비활성화되었으면 `1`, 보안상의 이유나 관리자에 의해 비활성화되었으면 `2`, 그리고 에러가 있으면 2보다 큰 값.

더 보기

- [**PEP 370**](https://peps.python.org/pep-0370/) – 사용자별 site-packages 디렉터리
- [**PEP 829**](https://peps.python.org/pep-0829/): 시작 진입점과 `.pth` 파일의 import 줄 폐지
- [sys.path 모듈 검색 경로의 초기화](sys_path_init.md#sys-path-init): [`sys.path`](sys.md#sys.path "sys.path")의 초기화.
