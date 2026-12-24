<!-- 원문: https://docs.python.org/3.15/library/sysconfig.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `sysconfig` — 파이썬의 구성 정보에 접근하기

버전 3.2에 추가.

**소스 코드:** [Lib/sysconfig](https://github.com/python/cpython/tree/3.15/Lib/sysconfig)

---

`sysconfig` 모듈은 설치 경로 목록과 현재 플랫폼에 관련된 구성 변수 같은 파이썬의 구성 정보에 대한 접근을 제공합니다.

## 구성 변수

Python 배포판에는 `Makefile` 과 `pyconfig.h` 헤더 파일이 들어 있습니다. 이 파일은 파이썬 바이너리 자체와 `setuptools` 를 사용하여 컴파일된 타사 C 확장을 빌드하는 데 필요합니다.

`sysconfig`는 이 파일들에서 발견되는 모든 변수를 [`get_config_vars()`](#sysconfig.get_config_vars "sysconfig.get_config_vars")나 [`get_config_var()`](#sysconfig.get_config_var "sysconfig.get_config_var")를 사용해서 접근할 수 있는 딕셔너리에 넣습니다.

윈도우에서는 훨씬 작은 세트입니다.

**sysconfig.get_config_vars(args*)**
  인자가 없으면, 현재 플랫폼과 관련된 모든 구성 변수의 딕셔너리를 반환합니다.

  인자가 있으면, 인자를 사용하여 구성 변수 딕셔너리에서 각 인자를 조회한 결괏값 리스트를 돌려줍니다.

  인자별로, 값이 없으면 `None` 을 반환합니다.

**sysconfig.get_config_var(*name*)**
  하나의 변수 *name* 의 값을 반환합니다. `get_config_vars().get(name)` 과 같습니다.

  *name* 을 찾지 못하면 `None` 을 반환합니다.

사용 예:

```python
>>> import sysconfig
>>> sysconfig.get_config_var('Py_ENABLE_SHARED')
0
>>> sysconfig.get_config_var('LIBDIR')
'/usr/local/lib'
>>> sysconfig.get_config_vars('AR', 'CXX')
['ar', 'g++']
```

## 설치 경로

파이썬은 플랫폼과 설치 옵션에 따라 달라지는 설치 스킴을 사용합니다. 이 스킴들은 [`os.name`](os.md#os.name "os.name")이 반환하는 값에 기반한 고유한 식별자로 `sysconfig`에 저장됩니다. 이 스킴들은 패키지 설치 프로그램이 파일을 어디로 복사할지 결정하는 데 사용됩니다.

파이썬은 현재 9가지 스킴을 지원합니다:

- *posix_prefix*: 리눅스나 맥 OS 같은 포직스(POSIX) 플랫폼용 스킴. 이것은 파이썬이나 컴포넌트가 설치될 때 사용되는 기본 스킴입니다.
- *posix_home*: *home* 옵션이 사용될 때, 포직스 플랫폼용 스킴. 이 스킴은 특정 홈 접두어 아래에 있는 경로를 정의합니다.
- *posix_user*: *user* 옵션이 사용될 때, 포직스 플랫폼용 스킴. 이 스킴은 사용자 홈 디렉터리 아래에 있는 경로를 정의합니다 ([`site.USER_BASE`](site.md#site.USER_BASE "site.USER_BASE")).
- *posix_venv*: POSIX 플랫폼의 [`파이썬 가상 환경`](venv.md#module-venv "venv: Creation of virtual environments.")을 위한 스킴. 기본적으로 *posix_prefix*와 같습니다.
- *nt*: 윈도우용 스킴. 이것은 파이썬이나 컴포넌트가 설치될 때 사용되는 기본 스킴입니다.
- *nt_user*: *user* 옵션이 사용될 때, 윈도우용 스킴.
- *nt_venv*: 윈도우의 [`파이썬 가상 환경`](venv.md#module-venv "venv: Creation of virtual environments.")을 위한 스킴. 기본적으로 *nt*와 같습니다.
- *venv*: 파이썬이 실행되는 플랫폼에 따라 *posix_venv*나 *nt_venv*의 값을 갖는 스킴.
- *osx_framework_user*: *user* 옵션이 사용될, 맥 OS용 스킴.

각 스킴은 일련의 경로로 구성되며 각 경로는 고유한 식별자를 가집니다. 파이썬은 현재 8개의 경로를 사용합니다:

- *stdlib*: 플랫폼마다 다르지 않은 표준 파이썬 라이브러리 파일이 들어있는 디렉터리.
- *platstdlib*: 플랫폼마다 다른 표준 파이썬 라이브러리 파일이 들어있는 디렉터리.
- *platlib*: 사이트마다, 플랫폼마다 다른 파일용 디렉터리.
- *purelib*: 사이트마다 다르지만, 플랫폼마다 다르지 않은 파일이 들어있는 디렉터리 (‘순수한’ 파이썬’).
- *include*: 파이썬 C-API 를 위한 플랫폼마다 다르지 않은 헤더 파일용 디렉터리.
- *platinclude*: 파이썬 C-API 를 위한 플랫폼마다 다른 헤더 파일용 디렉터리.
- *scripts*: 스크립트 파일용 디렉터리.
- *data*: 데이터 파일용 디렉터리.

## 사용자 스킴

이 스킴은 전역 site-packages 디렉터리에 쓰기 권한이 없거나 거기에 설치하고 싶지 않은 사용자에게 가장 편리한 해결책이 되도록 설계되었습니다.

파일은 [`site.USER_BASE`](site.md#site.USER_BASE "site.USER_BASE")(이후로는 `userbase`로 표기합니다)의 하위 디렉터리에 설치됩니다. 이 스킴은 순수 파이썬 모듈과 확장 모듈을 같은 위치([`site.USER_SITE`](site.md#site.USER_SITE "site.USER_SITE")라고도 합니다)에 설치합니다.

### `posix_user`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `userbase/lib/pythonX.Y` |
| *platstdlib* | `userbase/lib/pythonX.Y` |
| *platlib* | `userbase/lib/pythonX.Y/site-packages` |
| *purelib* | `userbase/lib/pythonX.Y/site-packages` |
| *include* | `userbase/include/pythonX.Y` |
| *scripts* | `userbase/bin` |
| *data* | `userbase` |

### `nt_user`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `userbase\PythonXY` |
| *platstdlib* | `userbase\PythonXY` |
| *platlib* | `userbase\PythonXY\site-packages` |
| *purelib* | `userbase\PythonXY\site-packages` |
| *include* | `userbase\PythonXY\Include` |
| *scripts* | `userbase\PythonXY\Scripts` |
| *data* | `userbase` |

### `osx_framework_user`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `userbase/lib/python` |
| *platstdlib* | `userbase/lib/python` |
| *platlib* | `userbase/lib/python/site-packages` |
| *purelib* | `userbase/lib/python/site-packages` |
| *include* | `userbase/include/pythonX.Y` |
| *scripts* | `userbase/bin` |
| *data* | `userbase` |

## 홈 스킴

“홈 스킴”의 배경이 되는 아이디어는 여러분이 파이썬 모듈의 개인 저장소를 만들고 유지한다는 것입니다. 이 스킴의 이름은 유닉스의 “홈” 디렉터리 개념에서 파생되었습니다. 유닉스 사용자가 홈 디렉터리의 배치를 `/usr/`이나 `/usr/local/`과 비슷하게 만드는 것이 드문 일이 아니기 때문입니다. 이 스킴은 설치 대상 운영 체제와 관계없이 누구나 사용할 수 있습니다.

### `posix_home`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `home/lib/python` |
| *platstdlib* | `home/lib/python` |
| *platlib* | `home/lib/python` |
| *purelib* | `home/lib/python` |
| *include* | `home/include/python` |
| *platinclude* | `home/include/python` |
| *scripts* | `home/bin` |
| *data* | `home` |

## 접두사 스킴

“접두사 스킴”은 하나의 파이썬 설치를 사용해서 빌드/설치를 수행하지만(즉, 설치 스크립트를 실행하지만), 다른 파이썬 설치(또는 다른 파이썬 설치처럼 보이는 것)의 제삼자 모듈 디렉터리에 모듈을 설치하려는 경우에 유용합니다. 이것이 조금 특이하게 들린다면, 실제로 그렇습니다. 그래서 사용자 스킴과 홈 스킴이 먼저 나옵니다. 하지만 접두사 스킴이 유용한 알려진 경우가 적어도 두 가지 있습니다.

첫째, 많은 리눅스 배포판이 파이썬을 더 전통적인 `/usr/local`이 아니라 `/usr`에 둔다는 점을 고려하세요. 이런 경우 파이썬은 로컬 애드온이 아니라 “시스템”의 일부이므로 이는 전적으로 적절합니다. 하지만 소스에서 파이썬 모듈을 설치한다면, `/usr/lib/python2.X`보다는 `/usr/local/lib/python2.X`에 넣고 싶을 것입니다.

또 다른 가능성은 원격 디렉터리에 쓰는 데 사용되는 이름이 읽는 데 사용되는 이름과 다른 네트워크 파일 시스템입니다. 예를 들어, `/usr/local/bin/python`으로 접근하는 파이썬 인터프리터는 `/usr/local/lib/python2.X`에서 모듈을 검색할 수 있지만, 이 모듈들은 가령 `/mnt/@server/export/lib/python2.X`에 설치해야 할 수 있습니다.

### `posix_prefix`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `prefix/lib/pythonX.Y` |
| *platstdlib* | `prefix/lib/pythonX.Y` |
| *platlib* | `prefix/lib/pythonX.Y/site-packages` |
| *purelib* | `prefix/lib/pythonX.Y/site-packages` |
| *include* | `prefix/include/pythonX.Y` |
| *platinclude* | `prefix/include/pythonX.Y` |
| *scripts* | `prefix/bin` |
| *data* | `prefix` |

### `nt`

| 경로 | 설치 디렉터리 |
| --- | --- |
| *stdlib* | `prefix\Lib` |
| *platstdlib* | `prefix\Lib` |
| *platlib* | `prefix\Lib\site-packages` |
| *purelib* | `prefix\Lib\site-packages` |
| *include* | `prefix\Include` |
| *platinclude* | `prefix\Include` |
| *scripts* | `prefix\Scripts` |
| *data* | `prefix` |

## 설치 경로 함수

`sysconfig`는 이 설치 경로들을 결정하는 몇 가지 함수를 제공합니다.

**sysconfig.get_scheme_names()**
  `sysconfig`에서 현재 지원되는 모든 스킴을 담은 튜플을 반환합니다.

**sysconfig.get_default_scheme()**
  현재 플랫폼에 대한 기본 스킴 이름을 반환합니다.

  버전 3.10에 추가: 이 함수의 이전 이름은 `_get_default_scheme()`이었으며 구현 세부 사항으로 간주되었습니다.

  버전 3.11에서 변경: 파이썬이 가상 환경에서 실행되면, *venv* 스킴이 반환됩니다.

**sysconfig.get_preferred_scheme(*key*)**
  *key*로 지정된 설치 배치에 대해 선호되는 스킴 이름을 반환합니다.

  *key*는 `"prefix"`, `"home"`, `"user"` 중 하나여야 합니다.

  반환 값은 [`get_scheme_names()`](#sysconfig.get_scheme_names "sysconfig.get_scheme_names")에 나열된 스킴 이름입니다. 이는 [`get_paths()`](#sysconfig.get_paths "sysconfig.get_paths")처럼 *scheme* 인자를 받아들이는 `sysconfig` 함수에 전달할 수 있습니다.

  버전 3.10에 추가.

  버전 3.11에서 변경: 파이썬이 가상 환경에서 실행되고 `key="prefix"`이면, *venv* 스킴이 반환됩니다.

**sysconfig._get_preferred_schemes()**
  현재 플랫폼에서 선호되는 스킴 이름을 담은 딕셔너리를 반환합니다. 파이썬 구현자와 재배포자는 선호하는 스킴을 모듈 수준의 전역 값 `_INSTALL_SCHEMES`에 추가하고, 이 함수가 그 스킴 이름들을 반환하도록 수정할 수 있습니다. 예를 들어 시스템 패키지 관리자와 언어 패키지 관리자가 사용할 서로 다른 스킴을 제공해서, 한쪽이 설치한 패키지가 다른 쪽이 설치한 패키지와 섞이지 않게 할 수 있습니다.

  최종 사용자는 이 함수를 사용하지 말고, 대신 [`get_default_scheme()`](#sysconfig.get_default_scheme "sysconfig.get_default_scheme")과 [`get_preferred_scheme()`](#sysconfig.get_preferred_scheme "sysconfig.get_preferred_scheme")을 사용해야 합니다.

  버전 3.10에 추가.

**sysconfig.get_path_names()**
  `sysconfig`에서 현재 지원되는 모든 경로 이름을 담은 튜플을 반환합니다.

**sysconfig.get_path(*name*[, *scheme*[, *vars*[, *expand*]]])**
  *scheme* 이라는 설치 스킴에서, 경로 *name* 에 해당하는 설치 경로를 돌려줍니다.

  *name* 은 [`get_path_names()`](#sysconfig.get_path_names "sysconfig.get_path_names") 가 돌려주는 리스트에 있는 값이어야 합니다.

  `sysconfig`는 플랫폼별로 각 경로 이름에 해당하는 설치 경로를 확장할 변수와 함께 저장합니다. 예를 들어 *nt* 스킴의 *stdlib* 경로는 다음과 같습니다: `{base}/Lib`.

  [`get_path()`](#sysconfig.get_path "sysconfig.get_path") 는 [`get_config_vars()`](#sysconfig.get_config_vars "sysconfig.get_config_vars") 에 의해 반환된 변수를 사용하여 경로를 확장합니다. 모든 변수는 각 플랫폼에 대한 기본값을 가지므로 이 함수를 호출하고 기본값을 가져올 수 있습니다.

  *scheme* 이 제공되면, 그것은 [`get_scheme_names()`](#sysconfig.get_scheme_names "sysconfig.get_scheme_names") 에 의해 반환된 리스트에 있는 값이어야 합니다. 그렇지 않으면, 현재 플랫폼의 기본 스킴이 사용됩니다.

  *vars* 가 제공되면, [`get_config_vars()`](#sysconfig.get_config_vars "sysconfig.get_config_vars") 에 의해 반환된 딕셔너리를 갱신할 변수의 딕셔너리여야 합니다.

  *expand* 가 `False` 로 설정되면, 경로는 변수를 사용하여 확장되지 않습니다.

  *name* 을 찾지 못하면, [`KeyError`](../builtins/exceptions.md#KeyError "KeyError")를 발생시킵니다.

**sysconfig.get_paths([*scheme*[, *vars*[, *expand*]]])**
  설치 스킴에 해당하는 모든 설치 경로를 포함하는 딕셔너리를 돌려줍니다. 자세한 정보는 [`get_path()`](#sysconfig.get_path "sysconfig.get_path") 를 보십시오.

  *scheme* 을 제공하지 않으면, 현재 플랫폼에 대한 기본 스킴을 사용합니다.

  *vars* 가 제공되면, 경로를 확장하는 데 사용되는 딕셔너리를 갱신하는 변수의 딕셔너리여야 합니다.

  *expand* 를 거짓으로 설정하면 경로가 확장되지 않습니다.

  *scheme* 이 존재하는 스킴이 아니면, [`get_paths()`](#sysconfig.get_paths "sysconfig.get_paths") 는 [`KeyError`](../builtins/exceptions.md#KeyError "KeyError") 를 발생시킵니다.

## 기타 함수

**sysconfig.get_python_version()**
  `MAJOR.MINOR` 파이썬 버전 번호를 문자열로 반환합니다. `'%d.%d' % sys.version_info[:2]` 와 유사합니다.

**sysconfig.get_platform()**
  현재의 플랫폼을 식별하는 문자열을 돌려줍니다.

  이는 주로 플랫폼별 빌드 디렉터리와 플랫폼별로 빌드 된 배포판을 구별하기 위해 사용됩니다. 포함된 정확한 정보는 OS에 따라 다르지만, 일반적으로 OS 이름과 버전 및 아키텍처를 포함합니다 ([`os.uname()`](os.md#os.uname "os.uname") 에서 제공됩니다); 예를 들어, 리눅스에서 커널 버전은 특별히 중요하지 않습니다.

  반환 값의 예:

  - linux-x86_64
  - linux-aarch64
  - solaris-2.6-sun4u

  윈도우:

  - win-amd64 (AMD64의 64비트 윈도우, 일명 x86_64, Intel64, EM64T 등)
  - win-arm64 (ARM64의 64비트 윈도우, 일명 AArch64)
  - win32 (기타 모든 것 - 구체적으로, sys.platform이 반환됩니다)

  POSIX 기반 OS:

  - linux-x86_64
  - macosx-15.5-arm64
  - macosx-26.0-universal2 (Apple Silicon이나 Intel의 macOS)
  - android-24-arm64_v8a

  다른 포직스 이외의 플랫폼의 경우, 현재는 [`sys.platform`](sys.md#sys.platform "sys.platform") 만 반환합니다.

**sysconfig.is_python_build()**
  실행 중인 파이썬 인터프리터가 소스에서 빌드되어 빌드 된 위치에서 실행되고, `make install` 을 실행하거나 바이너리 설치 프로그램을 통해 설치 한 결과가 아닌 위치에서 실행되는 것이 아니라면 `True` 를 반환합니다.

**sysconfig.parse_config_h(*fp*[, *vars*])**
  `config.h`-스타일 파일을 해석합니다.

  *fp* 는 `config.h`-류 파일을 가리키는 파일류 객체입니다.

  이름/값 쌍을 포함하는 딕셔너리가 반환됩니다. 선택적 딕셔너리가 두 번째 인자로 전달되면, 새 사전 대신 사용되며 파일에서 읽은 값으로 갱신됩니다.

**sysconfig.get_config_h_filename()**
  `pyconfig.h` 의 경로를 반환합니다.

**sysconfig.get_makefile_filename()**
  `Makefile` 의 경로를 반환합니다.

## 명령줄 사용법

파이썬의 *-m* 옵션으로 `sysconfig`를 스크립트로 사용할 수 있습니다:

```shell-session
$ python -m sysconfig
Platform: "macosx-10.4-i386"
Python version: "3.2"
Current installation scheme: "posix_prefix"

Paths:
        data = "/usr/local"
        include = "/Users/tarek/Dev/svn.python.org/py3k/Include"
        platinclude = "."
        platlib = "/usr/local/lib/python3.2/site-packages"
        platstdlib = "/usr/local/lib/python3.2"
        purelib = "/usr/local/lib/python3.2/site-packages"
        scripts = "/usr/local/bin"
        stdlib = "/usr/local/lib/python3.2"

Variables:
        AC_APPLE_UNIVERSAL_BUILD = "0"
        AIX_GENUINE_CPLUSPLUS = "0"
        AR = "ar"
        ARFLAGS = "rc"
        ...
```

이 호출은 [`get_platform()`](#sysconfig.get_platform "sysconfig.get_platform"), [`get_python_version()`](#sysconfig.get_python_version "sysconfig.get_python_version"), [`get_path()`](#sysconfig.get_path "sysconfig.get_path") 및 [`get_config_vars()`](#sysconfig.get_config_vars "sysconfig.get_config_vars") 에 의해 반환된 정보를 표준 출력에 인쇄합니다.
