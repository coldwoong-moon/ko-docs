<!-- 원문: https://docs.python.org/3.15/library/os.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `os` — 기타 운영 체제 인터페이스

**소스 코드:** [Lib/os.py](https://github.com/python/cpython/tree/3.15/Lib/os.py)

---

이 모듈은 운영 체제 종속 기능을 사용하는 이식성 있는 방법을 제공합니다. 파일을 읽거나 쓰고 싶으면 [`open()`](../builtins/functions.md#open "open")을 보세요, 경로를 조작하려면 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈을 보시고, 명령 줄에서 주어진 모든 파일의 모든 줄을 읽으려면 [`fileinput`](fileinput.md#module-fileinput "fileinput: Loop over standard input or a list of files.") 모듈을 보십시오. 임시 파일과 디렉터리를 만들려면 [`tempfile`](tempfile.md#module-tempfile "tempfile: Generate temporary files and directories.") 모듈을 보시고, 고수준의 파일과 디렉터리 처리는 [`shutil`](shutil.md#module-shutil "shutil: High-level file operations, including copying.") 모듈을 보십시오.

이러한 기능의 가용성에 대한 참고 사항:

- 내장된 모든 운영 체제 종속적인 파이썬 모듈의 설계는, 같은 기능을 사용할 수 있는 한, 같은 인터페이스를 사용합니다; 예를 들어, 함수 `os.stat(path)`는 *path* 에 대한 stat 정보를 같은 (POSIX 인터페이스에서 기원한) 형식으로 반환합니다.
- 특정 운영 체제에 고유한 확장도 `os` 모듈을 통해 사용할 수 있지만, 이를 사용하면 당연히 이식성이 위협받습니다.
- 경로 또는 파일명을 받아들이는 모든 함수는 바이트열과 문자열 객체를 모두 허용하며, 경로나 파일명이 반환되면 같은 형의 객체를 반환합니다.
- VxWorks에서는 os.popen, os.fork, os.execv 및 os.spawn*p*가 지원되지 않습니다.
- WebAssembly 플랫폼, 안드로이드 및 iOS에서는 `os` 모듈의 많은 부분을 사용할 수 없거나 다르게 동작합니다. 프로세스(예를 들어 [`fork()`](#os.fork "os.fork"), [`execve()`](#os.execve "os.execve"))와 자원(예를 들어 [`nice()`](#os.nice "os.nice"))에 관련된 API는 사용할 수 없습니다. [`getuid()`](#os.getuid "os.getuid")와 [`getpid()`](#os.getpid "os.getpid") 같은 다른 것들은 에뮬레이트되거나 스텁입니다. WebAssembly 플랫폼에는 시그널 지원(예를 들어 [`kill()`](#os.kill "os.kill"), [`wait()`](#os.wait "os.wait"))도 없습니다.

참고

이 모듈의 모든 함수는, 올바르지 않거나 액세스할 수 없는 파일명과 경로일 때, 또는 올바른 형의 인자이지만, 운영 체제에서 허용하지 않으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")(또는 이것의 서브 클래스)를 발생시킵니다.

**exception os.error**
  내장 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외의 별칭.

**os.name**
  임포트 된 운영 체제 종속 모듈의 이름. 다음과 같은 이름이 현재 등록되어있습니다: `'posix'`, `'nt'`, `'java'`.

  더 보기

  [`sys.platform`](sys.md#sys.platform "sys.platform")은 더 세분되어 있습니다. [`os.uname()`](#os.uname "os.uname")은 시스템 종속적인 버전 정보를 제공합니다.

  [`platform`](platform.md#module-platform "platform: Retrieves as much platform identifying data as possible.") 모듈은 시스템의 아이덴티티에 대한 자세한 검사를 제공합니다.

## 파일명, 명령 줄 인자 및 환경 변수

파이썬에서 파일 이름, 명령 줄 인자 및 환경 변수는 문자열형을 사용하여 표현됩니다. 일부 시스템에서는 이러한 문자열을 운영 체제로 전달하기 전에 바이트열로 인코딩하거나 바이트열에서 디코딩해야 합니다. 파이썬은 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)를 사용하여 이 변환을 수행합니다 ([`sys.getfilesystemencoding()`](sys.md#sys.getfilesystemencoding "sys.getfilesystemencoding")을 참조하세요).

[파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)는 파이썬이 시작할 때 [`PyConfig_Read()`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig_Read "PyConfig_Read") 함수가 구성합니다. [`PyConfig`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig "PyConfig")의 [`filesystem_encoding`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_encoding "PyConfig.filesystem_encoding")과 [`filesystem_errors`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_errors "PyConfig.filesystem_errors") 멤버를 참조하세요.

버전 3.1에서 변경: 일부 시스템에서는 파일 시스템 인코딩을 사용한 변환이 실패할 수 있습니다. 이 경우 파이썬은 [surrogateescape 인코딩 에러 처리기](codecs.md#surrogateescape)를 사용하는데, 디코딩할 때 디코딩할 수 없는 바이트를 유니코드 문자 U+DC*xx*로 바꾸고, 인코딩할 때 이를 다시 원래 바이트로 변환한다는 뜻입니다.

[파일 시스템 인코딩](../glossary.md#term-filesystem-encoding-and-error-handler)은 128 미만의 모든 바이트를 성공적으로 디코딩할 수 있도록 보장해야 합니다. 파일 시스템 인코딩이 이를 보장하지 못하면 API 함수가 [`UnicodeError`](../builtins/exceptions.md#UnicodeError "UnicodeError")를 발생시킬 수 있습니다.

[로케일 인코딩](../glossary.md#term-locale-encoding) 도 보세요.

## 파이썬 UTF-8 모드

버전 3.7에 추가: 자세한 내용은 [**PEP 540**](https://peps.python.org/pep-0540/)을 참조하십시오.

버전 3.15에서 변경: 이제 파이썬 UTF-8 모드가 기본적으로 활성화됩니다 ([**PEP 686**](https://peps.python.org/pep-0686/)). 환경 변수로 [`PYTHONUTF8=0`](../using/cmdline.md#envvar-PYTHONUTF8)을 설정하거나 [`-X utf8=0`](../using/cmdline.md#cmdoption-X) 명령 줄 옵션을 사용하여 비활성화할 수 있습니다.

파이썬 UTF-8 모드는 [로케일 인코딩](../glossary.md#term-locale-encoding)을 무시하고 UTF-8 인코딩을 사용하도록 강제합니다:

- UTF-8을 [파일 시스템 인코딩](../glossary.md#term-filesystem-encoding-and-error-handler)으로 사용합니다.
- [`sys.getfilesystemencoding()`](sys.md#sys.getfilesystemencoding "sys.getfilesystemencoding")은 `'utf-8'`을 반환합니다.
- [`locale.getpreferredencoding()`](locale.md#locale.getpreferredencoding "locale.getpreferredencoding")은 `'utf-8'`을 반환합니다 (*do_setlocale* 인자는 효과가 없습니다).
- [`sys.stdin`](sys.md#sys.stdin "sys.stdin"), [`sys.stdout`](sys.md#sys.stdout "sys.stdout"), [`sys.stderr`](sys.md#sys.stderr "sys.stderr") 모두 텍스트 인코딩으로 UTF-8을 사용하고, `sys.stdin` 과 `sys.stdout` 은 `surrogateescape` [에러 처리기](codecs.md#error-handlers) 가 활성화됩니다 (`sys.stderr` 은 기본 로케일 인식 모드와 같이 `backslashreplace` 를 계속 사용합니다)
- 유닉스에서 [`os.device_encoding()`](#os.device_encoding "os.device_encoding")은 장치 인코딩 대신 `'utf-8'`을 반환합니다.

UTF-8 모드에서 표준 스트림 설정은 [`PYTHONIOENCODING`](../using/cmdline.md#envvar-PYTHONIOENCODING) 의해 대체될 수 있습니다 (기본 로케일 인식 모드에서와 마찬가지로).

이러한 하위 수준 API의 변경으로 인해, 다른 상위 수준 API도 다른 기본 동작을 수행합니다:

- 명령 줄 인자, 환경 변수 및 파일명은 UTF-8 인코딩을 사용하여 텍스트로 디코딩됩니다.
- [`os.fsdecode()`](#os.fsdecode "os.fsdecode")와 [`os.fsencode()`](#os.fsencode "os.fsencode")는 UTF-8 인코딩을 사용합니다.
- [`open()`](../builtins/functions.md#open "open"), [`io.open()`](io.md#io.open "io.open") 및 [`codecs.open()`](codecs.md#codecs.open "codecs.open")은 기본적으로 UTF-8 인코딩을 사용합니다. 그러나 여전히 기본적으로 strict 에러 처리기를 사용하므로, 바이너리 파일을 텍스트 모드로 열려고 하면 의미 없는 데이터를 생성하기보다 예외를 발생시킬 가능성이 높습니다.

[파이썬 UTF-8 모드](#utf8-mode)는 기본적으로 활성화됩니다. [`-X utf8=0`](../using/cmdline.md#cmdoption-X) 명령 줄 옵션이나 [`PYTHONUTF8=0`](../using/cmdline.md#envvar-PYTHONUTF8) 환경 변수를 사용하여 비활성화할 수 있습니다. 파이썬 UTF-8 모드는 파이썬을 시작할 때만 비활성화할 수 있습니다. 그 값은 [`sys.flags.utf8_mode`](sys.md#sys.flags "sys.flags")에서 읽을 수 있습니다.

UTF-8 모드가 비활성화되면 인터프리터는 기본적으로 현재 로케일 설정을 사용합니다. *단*, 현재 로케일이 ([`PYTHONCOERCECLOCALE`](../using/cmdline.md#envvar-PYTHONCOERCECLOCALE)에 설명된 대로) 레거시 ASCII 기반 로케일로 식별되고 로케일 강제 변환이 비활성화되었거나 실패한 경우는 예외입니다. 이러한 레거시 로케일에서 인터프리터는 명시적으로 그러지 말라는 지시가 없는 한 기본적으로 UTF-8 모드를 활성화합니다.

[윈도우에서의 UTF-8 모드](../using/windows.md#win-utf8-mode)와 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)도 참조하세요.

## 프로세스 매개 변수

이 함수들과 데이터 항목은 현재 프로세스와 사용자에 관한 정보와 관련 연산을 제공합니다.

**os.ctermid()**
  프로세스의 제어 터미널에 해당하는 파일명을 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.environ**
  키와 값이 프로세스 환경을 나타내는 문자열인 [매핑](../glossary.md#term-mapping) 객체입니다. 예를 들어, `environ['HOME']`은 (일부 플랫폼에서) 홈 디렉터리의 경로명이며, C의 `getenv("HOME")`과 동등합니다.

  이 매핑은 `os` 모듈을 처음 임포트할 때 캡처되며, 일반적으로 파이썬 시작 중 `site.py`를 처리하는 과정에서 이루어집니다. 이 시점 이후에 환경을 변경해도 [`os.environ`](#os.environ "os.environ")을 직접 수정한 변경을 제외하고는 `os.environ`에 반영되지 않습니다.

  이 매핑은 환경을 조회하는 것뿐 아니라 환경을 수정하는 데도 사용될 수 있습니다. 매핑이 수정될 때 [`putenv()`](#os.putenv "os.putenv")가 자동으로 호출됩니다.

  유닉스에서, 키와 값은 [`sys.getfilesystemencoding()`](sys.md#sys.getfilesystemencoding "sys.getfilesystemencoding") 과 `'surrogateescape'` 에러 처리기를 사용합니다. 다른 인코딩을 사용하려면 [`environb`](#os.environb "os.environb")를 사용하십시오.

  윈도우에서는 키가 대문자로 변환됩니다. 이는 항목을 가져오거나 설정하거나 삭제할 때도 적용됩니다. 예를 들어, `environ['monty'] = 'python'`은 키 `'MONTY'`를 값 `'python'`에 매핑합니다.

  참고

  [`putenv()`](#os.putenv "os.putenv")를 직접 호출해도 [`os.environ`](#os.environ "os.environ")은 변경되지 않으므로, `os.environ`을 수정하는 것이 더 좋습니다.

  참고

  FreeBSD와 macOS를 포함한 일부 플랫폼에서는 `environ`을 설정하면 메모리 누수가 발생할 수 있습니다. `putenv()`에 관한 시스템 설명서를 참조하세요.

  이 매핑에서 항목을 삭제하여 환경 변수를 해제할 수 있습니다. [`os.environ`](#os.environ "os.environ")에서 항목이 삭제될 때와 [`pop()`](../builtins/stdtypes.md#dict.pop "dict.pop")이나 [`clear()`](../builtins/stdtypes.md#dict.clear "dict.clear") 메서드 중 하나가 호출될 때 [`unsetenv()`](#os.unsetenv "os.unsetenv")가 자동으로 호출됩니다.

  *[clearenv(3)](https://manpages.debian.org/clearenv(3))* 함수를 사용할 수 있으면, [`clear()`](../builtins/stdtypes.md#dict.clear "dict.clear") 메서드는 이를 사용하고 하나의 `os._clearenv` 감사 이벤트를 발생시킵니다. 그렇지 않으면, 삭제된 변수마다 `os.unsetenv` 이벤트를 발생시킵니다.

  `key`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.unsetenv`를 발생시킵니다.

  인자 없이 [감사 이벤트](sys.md#auditing) `os._clearenv`를 발생시킵니다.

  더 보기

  [`os.reload_environ()`](#os.reload_environ "os.reload_environ") 함수.

  버전 3.9에서 변경: [**PEP 584**](https://peps.python.org/pep-0584/)의 병합(`|`)과 업데이트(`|=`) 연산자를 지원하도록 갱신되었습니다.

  버전 3.15에서 변경: 이제 [`clear()`](../builtins/stdtypes.md#dict.clear "dict.clear") 메서드가 `os._clearenv` 감사 이벤트를 발생시킬 수 있습니다.

**os.environb**
  [`environ`](#os.environ "os.environ")의 바이트열 버전: 키와 값이 모두 프로세스 환경을 나타내는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체인 [매핑](../glossary.md#term-mapping) 객체입니다. `environ`과 [`environb`](#os.environb "os.environb")는 동기화됩니다 (`environb`를 수정하면 `environ`이 갱신되고, 그 반대도 마찬가지입니다).

  [`environb`](#os.environb "os.environb")는 [`supports_bytes_environ`](#os.supports_bytes_environ "os.supports_bytes_environ")이 `True`인 경우에만 사용할 수 있습니다.

  버전 3.2에 추가.

  버전 3.9에서 변경: [**PEP 584**](https://peps.python.org/pep-0584/)의 병합(`|`)과 업데이트(`|=`) 연산자를 지원하도록 갱신되었습니다.

**os.reload_environ()**
  [`os.environ`](#os.environ "os.environ")과 [`os.environb`](#os.environb "os.environb") 매핑은 파이썬이 시작된 시점의 환경 변수에 대한 캐시입니다. 따라서 파이썬 외부에서, 또는 [`os.putenv()`](#os.putenv "os.putenv")나 [`os.unsetenv()`](#os.unsetenv "os.unsetenv")로 현재 프로세스 환경을 변경하면 반영되지 않습니다. 현재 프로세스 환경에 대한 이러한 변경으로 `os.environ`과 `os.environb`를 갱신하려면 `os.reload_environ()`을 사용하세요.

  경고

  이 함수는 스레드 안전하지 않습니다. 다른 스레드에서 환경을 수정하는 동안 이 함수를 호출하는 것은 정의되지 않은 동작입니다. 다시 로드하는 동안 [`os.environ`](#os.environ "os.environ")이나 [`os.environb`](#os.environb "os.environb")에서 읽거나 [`os.getenv()`](#os.getenv "os.getenv")를 호출하면 빈 결과가 반환될 수 있습니다.

  버전 3.14에 추가.

**os.chdir(*path*)**

**os.fchdir(*fd*)**

**os.getcwd()**
  이 함수는 [파일과 디렉터리](#os-file-dir)에 설명되어 있습니다.

**os.fsencode(*filename*)**
  [경로류](../glossary.md#term-path-like-object) *filename*을 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 인코딩합니다; [`bytes`](../builtins/stdtypes.md#bytes "bytes")는 변경하지 않고 반환합니다.

  [`fsdecode()`](#os.fsdecode "os.fsdecode")는 역 함수입니다.

  버전 3.2에 추가.

  버전 3.6에서 변경: [`os.PathLike`](#os.PathLike "os.PathLike") 인터페이스를 구현하는 객체를 받아들이도록 지원이 추가되었습니다.

**os.fsdecode(*filename*)**
  [경로류](../glossary.md#term-path-like-object) *filename*을 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 디코딩합니다; [`str`](../builtins/stdtypes.md#str "str")은 변경하지 않고 반환합니다.

  [`fsencode()`](#os.fsencode "os.fsencode")는 역 함수입니다.

  버전 3.2에 추가.

  버전 3.6에서 변경: [`os.PathLike`](#os.PathLike "os.PathLike") 인터페이스를 구현하는 객체를 받아들이도록 지원이 추가되었습니다.

**os.fspath(*path*)**
  경로의 파일 시스템 표현을 돌려줍니다.

  [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes")가 전달되면, 변경되지 않은 상태로 반환됩니다. 그렇지 않으면 [`__fspath__()`](#os.PathLike.__fspath__ "os.PathLike.__fspath__")가 호출되고, 해당 값이 `str`이나 `bytes` 객체인 한 그 값이 반환됩니다. 다른 모든 경우에는 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  버전 3.6에 추가.

**class os.PathLike**
  파일 시스템 경로를 나타내는 객체(예를 들어 [`pathlib.PurePath`](pathlib.md#pathlib.PurePath "pathlib.PurePath"))의 [추상 베이스 클래스](../glossary.md#term-abstract-base-class)입니다.

  버전 3.6에 추가.

  **abstractmethod __fspath__()**
    객체의 파일 시스템 경로 표현을 돌려줍니다.

    이 메서드는 [`str`](../builtins/stdtypes.md#str "str")이나 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체만 반환해야 하며, `str`을 선호합니다.

**os.getenv(*key*, *default=None*)**
  환경 변수 *key*가 존재하면 그 값을 문자열로 반환하고, 그렇지 않으면 *default*를 반환합니다. *key*는 문자열입니다. [`getenv()`](#os.getenv "os.getenv")는 [`os.environ`](#os.environ "os.environ")을 사용하므로, `getenv()`의 매핑도 마찬가지로 임포트할 때 캡처되며, 이 함수는 이후의 환경 변경을 반영하지 않을 수 있다는 점에 유의하세요.

  유닉스에서, 키와 값은 [`sys.getfilesystemencoding()`](sys.md#sys.getfilesystemencoding "sys.getfilesystemencoding") 과 `'surrogateescape'` 에러 처리기로 디코딩됩니다. 다른 인코딩을 사용하려면 [`os.getenvb()`](#os.getenvb "os.getenvb")를 사용하십시오.

  [가용성](intro.md#availability): Unix, Windows.

**os.getenvb(*key*, *default=None*)**
  환경 변수 *key*가 존재하면 그 값을 바이트열로 반환하고, 그렇지 않으면 *default*를 반환합니다. *key*는 바이트열이어야 합니다. [`getenvb()`](#os.getenvb "os.getenvb")는 [`os.environb`](#os.environb "os.environb")를 사용하므로, `getenvb()`의 매핑도 마찬가지로 임포트할 때 캡처되며, 이 함수는 이후의 환경 변경을 반영하지 않을 수 있다는 점에 유의하세요.

  [`getenvb()`](#os.getenvb "os.getenvb")는 [`supports_bytes_environ`](#os.supports_bytes_environ "os.supports_bytes_environ")이 `True`인 경우에만 사용할 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.2에 추가.

**os.get_exec_path(*env=None*)**
  셸과 비슷하게, 프로세스를 시작할 때 지정된 이름의 실행 파일을 검색할 디렉터리 리스트를 반환합니다. (지정된다면) *env* 는 PATH를 조회할 환경 변수 딕셔너리 여야 합니다. 기본적으로, *env* 가 `None`이면, [`environ`](#os.environ "os.environ")이 사용됩니다.

  버전 3.2에 추가.

**os.getegid()**
  현재 프로세스의 유효(effective) 그룹 ID를 반환합니다. 이것은 현재 프로세스에서 실행 중인 파일의 “set id” 비트에 해당합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.geteuid()**
  현재 프로세스의 유효(effective) 사용자 ID를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.getgid()**
  현재 프로세스의 실제(real) 그룹 ID를 반환합니다.

  [가용성](intro.md#availability): Unix.

  이 함수는 WASI에서 스텁입니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

**os.getgrouplist(*user*, *group*, */*)**
  *user*가 속한 그룹 ID의 리스트를 반환합니다. *group*이 리스트에 없으면 포함됩니다; 일반적으로 *group*은 *user*의 패스워드 레코드에 있는 그룹 ID 필드로 지정하는데, 그렇게 하지 않으면 해당 그룹 ID가 누락될 수 있기 때문입니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에 추가.

**os.getgroups()**
  현재 프로세스와 관련된 보충(supplemental) 그룹 ID 목록을 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

  참고

  macOS에서 [`getgroups()`](#os.getgroups "os.getgroups") 동작은 다른 유닉스 플랫폼과 다소 다릅니다. 파이썬 인터프리터가 `10.5` 이하의 배포 대상으로 빌드된 경우, `getgroups()`는 현재 사용자 프로세스와 연관된 유효 그룹 ID의 리스트를 반환합니다; 이 리스트는 시스템이 정의한 항목 수(일반적으로 16개)로 제한되며, 적절한 권한이 있으면 [`setgroups()`](#os.setgroups "os.setgroups") 호출로 수정될 수 있습니다. `10.5`보다 큰 배포 대상으로 빌드된 경우, `getgroups()`는 프로세스의 유효 사용자 ID와 연관된 사용자의 현재 그룹 액세스 리스트를 반환합니다; 그룹 액세스 리스트는 프로세스의 수명 동안 변경될 수 있고, `setgroups()` 호출의 영향을 받지 않으며, 길이가 16으로 제한되지 않습니다. 배포 대상 값은 [`sysconfig.get_config_var('MACOSX_DEPLOYMENT_TARGET')`](sysconfig.md#sysconfig.get_config_var "sysconfig.get_config_var")으로 얻을 수 있습니다.

**os.getlogin()**
  프로세스의 제어 터미널에 로그인한 사용자의 이름을 반환합니다. 대부분 목적에서, [`getpass.getuser()`](getpass.md#getpass.getuser "getpass.getuser")를 사용하는 것이 더 유용한데, 이 함수는 환경 변수 `LOGNAME` 이나 `USERNAME`을 검사하여 사용자가 누구인지 알아내고, 현재 실제 사용자 ID의 로그인 이름을 얻기 위해 `pwd.getpwuid(os.getuid())[0]`로 폴백 하기 때문입니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI.

**os.getpgid(*pid*)**
  프로세스 ID *pid* 를 갖는 프로세스의 프로세스 그룹 ID를 반환합니다. *pid* 가 0이면, 현재 프로세스의 프로세스 그룹 id가 반환됩니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.getpgrp()**
  현재 프로세스 그룹의 ID를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.getpid()**
  현재의 프로세스 ID를 반환합니다.

  이 함수는 WASI에서 스텁입니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

**os.getppid()**
  부모의 프로세스 ID를 반환합니다. 부모 프로세스가 종료했으면, 유닉스에서 반환된 id는 init 프로세스 (1) 중 하나이며, 윈도우에서는 여전히 같은 id인데, 다른 프로세스에서 이미 재사용했을 수 있습니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI.

  버전 3.2에서 변경: 윈도우에 대한 지원이 추가되었습니다.

**os.getpriority(*which*, *who*)**
  프로그램 스케줄 우선순위를 얻습니다. *which* 값은 [`PRIO_PROCESS`](#os.PRIO_PROCESS "os.PRIO_PROCESS"), [`PRIO_PGRP`](#os.PRIO_PGRP "os.PRIO_PGRP") 또는 [`PRIO_USER`](#os.PRIO_USER "os.PRIO_USER") 중 하나이고, *who*는 *which* 에 상대적으로 해석됩니다 (`PRIO_PROCESS` 면 프로세스 식별자, `PRIO_PGRP` 면 프로세스 그룹 식별자, `PRIO_USER` 면 사용자 ID). 0 값의 *who*는 (각각) 호출하는 프로세스, 호출하는 프로세스의 프로세스 그룹, 호출하는 프로세스의 실제 사용자 ID를 나타냅니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에 추가.

**os.PRIO_PROCESS**

**os.PRIO_PGRP**

**os.PRIO_USER**
  [`getpriority()`](#os.getpriority "os.getpriority") 와 [`setpriority()`](#os.setpriority "os.setpriority") 함수의 매개 변숫값

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에 추가.

**os.PRIO_DARWIN_THREAD**

**os.PRIO_DARWIN_PROCESS**

**os.PRIO_DARWIN_BG**

**os.PRIO_DARWIN_NONUI**
  [`getpriority()`](#os.getpriority "os.getpriority") 와 [`setpriority()`](#os.setpriority "os.setpriority") 함수의 매개 변숫값

  [가용성](intro.md#availability): macOS

  버전 3.12에 추가.

**os.getresuid()**
  현재 프로세스의 실제(real), 유효(effective) 및 저장된(saved) 사용자 ID를 나타내는 튜플 (ruid, euid, suid)를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI, not macOS, not iOS.

  버전 3.2에 추가.

**os.getresgid()**
  현재 프로세스의 실제(real), 유효(effective) 및 저장된(saved) 그룹 ID를 나타내는 튜플 (rgid, egid, sgid)를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI, not macOS, not iOS.

  버전 3.2에 추가.

**os.getuid()**
  현재 프로세스의 실제(real) 사용자 ID를 반환합니다.

  [가용성](intro.md#availability): Unix.

  이 함수는 WASI에서 스텁입니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

**os.initgroups(*username*, *gid*, */*)**
  시스템 `initgroups()`를 호출하여, 지정된 사용자 이름이 구성원으로 속한 모든 그룹과 지정된 그룹 ID로 그룹 액세스 리스트를 초기화합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

  버전 3.2에 추가.

**os.putenv(*key*, *value*, */*)**
  *key* 라는 환경 변수를 문자열 *value* 로 설정합니다. 이러한 환경의 변화는 [`os.system()`](#os.system "os.system"), [`popen()`](#os.popen "os.popen") 또는 [`fork()`](#os.fork "os.fork") 및 [`execv()`](#os.execv "os.execv")로 시작된 자식 프로세스에 영향을 줍니다.

  [`os.environ`](#os.environ "os.environ")의 항목에 대한 대입은 자동으로 대응하는 [`putenv()`](#os.putenv "os.putenv") 호출로 변환됩니다; 그러나 `putenv()` 호출은 `os.environ`을 갱신하지 않으므로, 실제로는 `os.environ`의 항목에 대입하는 것이 더 좋습니다. 이는 구현에서 각각 `os.environ`과 [`os.environb`](#os.environb "os.environb")를 사용하는 [`getenv()`](#os.getenv "os.getenv")와 [`getenvb()`](#os.getenvb "os.getenvb")에도 적용됩니다.

  [`os.reload_environ()`](#os.reload_environ "os.reload_environ") 함수도 참조하세요.

  참고

  FreeBSD와 macOS를 포함한 일부 플랫폼에서는 `environ`을 설정하면 메모리 누수가 발생할 수 있습니다. `putenv()`에 관한 시스템 설명서를 참조하세요.

  `key`, `value`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.putenv`를 발생시킵니다.

  버전 3.9에서 변경: 이 함수는 이제 항상 사용할 수 있습니다.

**os.setegid(*egid*, */*)**
  현재 프로세스의 유효 그룹 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.seteuid(*euid*, */*)**
  현재 프로세스의 유효 사용자 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.setgid(*gid*, */*)**
  현재 프로세스의 그룹 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.setgroups(*groups*, */*)**
  현재 프로세스와 연관된 보충(supplemental) 그룹 ID의 목록을 *groups*로 설정합니다. *groups* 는 시퀀스 여야 하며, 각 요소는 그룹을 식별하는 정수여야 합니다. 이 연산은 대개 슈퍼 유저만 사용할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI.

  참고

  macOS에서 *groups*의 길이는 시스템이 정의한 유효 그룹 ID의 최대 개수(일반적으로 16)를 초과할 수 없습니다. setgroups()를 호출하여 설정한 것과 같은 그룹 리스트를 반환하지 않을 수 있는 경우는 [`getgroups()`](#os.getgroups "os.getgroups") 설명서를 참조하세요.

**os.setns(*fd*, *nstype=0*)**
  현재 스레드를 리눅스 이름 공간과 다시 연관시킵니다. 자세한 내용은 *[setns(2)](https://manpages.debian.org/setns(2))*와 *[namespaces(7)](https://manpages.debian.org/namespaces(7))* 매뉴얼 페이지를 참조하세요.

  *fd*가 `/proc/pid/ns/` 링크를 가리키면, `setns()`는 호출하는 스레드를 해당 링크와 연관된 이름 공간과 다시 연관시키며, *nstype*을 [CLONE_NEW* 상수](#os-unshare-clone-flags) 중 하나로 설정하여 연산에 제약을 부과할 수 있습니다 (`0`은 제약이 없음을 뜻합니다).

  리눅스 5.8부터 *fd*는 [`pidfd_open()`](#os.pidfd_open "os.pidfd_open")에서 얻은 PID 파일 기술자를 가리킬 수 있습니다. 이 경우 `setns()`는 호출하는 스레드를 *fd*가 가리키는 스레드와 같은 하나 이상의 이름 공간에 다시 연관시킵니다. 이는 *nstype*이 부과하는 제약의 적용을 받는데, *nstype*은 하나 이상의 [CLONE_NEW* 상수](#os-unshare-clone-flags)를 결합한 비트 마스크입니다. 예를 들어 `setns(fd, os.CLONE_NEWUTS | os.CLONE_NEWPID)`. 지정되지 않은 이름 공간에 대한 호출자의 소속은 변경되지 않습니다.

  *fd*는 [`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드가 있는 모든 객체이거나 원시 파일 기술자일 수 있습니다.

  이 예는 스레드를 `init` 프로세스의 네트워크 이름 공간과 다시 연관시킵니다:

  ```python
  fd = os.open("/proc/1/ns/net", os.O_RDONLY)
  os.setns(fd, os.CLONE_NEWNET)
  os.close(fd)
  ```

  [가용성](intro.md#availability): Linux >= 3.0 with glibc >= 2.14.

  버전 3.12에 추가.

  더 보기

  [`unshare()`](#os.unshare "os.unshare") 함수.

**os.setpgrp()**
  구현된 버전에 따라 (구현된 것이 있다면) 시스템 호출 `setpgrp()`이나 `setpgrp(0, 0)`을 호출합니다. 의미는 유닉스 매뉴얼을 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

**os.setpgid(*pid*, *pgrp*, */*)**
  시스템 호출 `setpgid()`를 호출하여 ID가 *pid*인 프로세스의 프로세스 그룹 ID를 ID가 *pgrp*인 프로세스 그룹으로 설정합니다. 의미는 유닉스 매뉴얼을 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

**os.setpriority(*which*, *who*, *priority*)**
  프로그램 스케줄 우선순위를 설정합니다. *which* 값은 [`PRIO_PROCESS`](#os.PRIO_PROCESS "os.PRIO_PROCESS"), [`PRIO_PGRP`](#os.PRIO_PGRP "os.PRIO_PGRP") 또는 [`PRIO_USER`](#os.PRIO_USER "os.PRIO_USER") 중 하나이고, *who*는 *which* 에 상대적으로 해석됩니다 (`PRIO_PROCESS` 면 프로세스 식별자, `PRIO_PGRP` 면 프로세스 그룹 식별자, `PRIO_USER` 면 사용자 ID). 0 값의 *who*는 (각각) 호출하는 프로세스, 호출하는 프로세스의 프로세스 그룹, 호출하는 프로세스의 실제 사용자 ID를 나타냅니다. *priority* 는 -20에서 19 사이의 값입니다. 기본 우선순위는 0입니다; 우선순위가 낮으면 더 유리하게 스케줄 됩니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에 추가.

**os.setregid(*rgid*, *egid*, */*)**
  현재 프로세스의 실제(real) 및 유효한(effective) 그룹 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.setresgid(*rgid*, *egid*, *sgid*, */*)**
  현재 프로세스의 실제(real), 유효(effective) 및 저장된(saved) 그룹 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not macOS, not iOS.

  버전 3.2에 추가.

**os.setresuid(*ruid*, *euid*, *suid*, */*)**
  현재 프로세스의 실제(real), 유효(effective) 및 저장된(saved) 사용자 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not macOS, not iOS.

  버전 3.2에 추가.

**os.setreuid(*ruid*, *euid*, */*)**
  현재 프로세스의 실제(real) 및 유효(effective) 사용자 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.getsid(*pid*, */*)**
  시스템 호출 `getsid()`를 호출합니다. 의미는 유닉스 매뉴얼을 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

**os.setsid()**
  시스템 호출 `setsid()`를 호출합니다. 의미는 유닉스 매뉴얼을 참조하세요.

  [가용성](intro.md#availability): Unix, not WASI.

**os.setuid(*uid*, */*)**
  현재 프로세스의 사용자 ID를 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

**os.strerror(*code*, */*)**
  *code*에 있는 에러 코드에 해당하는 에러 메시지를 반환합니다. 알 수 없는 에러 번호가 주어졌을 때 `strerror()`가 `NULL`을 반환하는 플랫폼에서는 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

**os.supports_bytes_environ**
  환경의 원시 OS 형이 바이트열이면 `True` (예를 들어, 윈도우에서는 `False`).

  버전 3.2에 추가.

**os.umask(*mask*, */*)**
  현재 숫자 umask를 설정하고 이전 umask를 반환합니다.

  이 함수는 WASI에서 스텁입니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

**os.uname()**
  현재 운영 체제를 식별하는 정보를 반환합니다. 반환 값은 [`uname_result`](#os.uname_result "os.uname_result")입니다.

  macOS, iOS 및 안드로이드에서 이 함수는 *커널* 이름과 릴리스를 반환합니다 (즉, macOS와 iOS에서는 `'Darwin'`; 안드로이드에서는 `'Linux'`). iOS와 안드로이드에서 사용자에게 표시되는 운영 체제 이름과 릴리스를 얻으려면 [`platform.uname()`](platform.md#platform.uname "platform.uname")을 사용할 수 있습니다.

  더 보기

  더 세분된 [`sys.platform`](sys.md#sys.platform "sys.platform").

  [`platform`](platform.md#module-platform "platform: Retrieves as much platform identifying data as possible.") 모듈은 시스템의 아이덴티티에 대한 자세한 검사를 제공합니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에서 변경: 반환형이 튜플에서 이름이 지정된 어트리뷰트를 가진 튜플류 객체로 변경되었습니다.

**class os.uname_result**
  [`os.uname()`](#os.uname "os.uname")이 반환하는 시스템의 이름과 정보. 이 어트리뷰트들은 *[uname(2)](https://manpages.debian.org/uname(2))*에 설명된 멤버에 해당합니다.

  하위 호환성을 위해 이 객체는 이터러블이기도 하며, [`sysname`](#os.uname_result.sysname "os.uname_result.sysname"), [`nodename`](#os.uname_result.nodename "os.uname_result.nodename"), [`release`](#os.uname_result.release "os.uname_result.release"), [`version`](#os.uname_result.version "os.uname_result.version") 및 [`machine`](#os.uname_result.machine "os.uname_result.machine")을 이 순서로 포함하는 5-튜플처럼 동작합니다.

  **sysname**
    운영 체제 이름.

  **nodename**
    네트워크에서의 기계 이름. 일부 시스템은 [`nodename`](#os.uname_result.nodename "os.uname_result.nodename")을 8자나 맨 앞 구성 요소로 자릅니다; 호스트 이름을 얻는 더 좋은 방법은 [`socket.gethostname()`](socket.md#socket.gethostname "socket.gethostname")이나 `socket.gethostbyaddr(socket.gethostname())`입니다.

  **release**
    운영 체제 릴리스.

  **version**
    운영 체제 버전.

  **machine**
    하드웨어 식별자.

**os.unsetenv(*key*, */*)**
  *key* 라는 이름의 환경 변수를 삭제합니다. 이러한 환경 변화는 [`os.system()`](#os.system "os.system"), [`popen()`](#os.popen "os.popen") 또는 [`fork()`](#os.fork "os.fork") 및 [`execv()`](#os.execv "os.execv")로 시작된 자식 프로세스에 영향을 줍니다.

  [`os.environ`](#os.environ "os.environ")의 항목 삭제는 자동으로 대응하는 [`unsetenv()`](#os.unsetenv "os.unsetenv") 호출로 변환됩니다; 그러나 `unsetenv()` 호출은 `os.environ`을 갱신하지 않으므로, 실제로는 `os.environ`의 항목을 삭제하는 것이 더 좋습니다.

  [`os.reload_environ()`](#os.reload_environ "os.reload_environ") 함수도 참조하세요.

  `key`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.unsetenv`를 발생시킵니다.

  버전 3.9에서 변경: 이 함수는 이제 항상 사용할 수 있고 윈도우에서도 사용할 수 있습니다.

**os.unshare(*flags*)**
  프로세스 실행 컨텍스트의 일부를 분리하여 새로 만든 이름 공간으로 옮깁니다. 자세한 내용은 *[unshare(2)](https://manpages.debian.org/unshare(2))* 매뉴얼 페이지를 참조하세요. *flags* 인자는 0개 이상의 [CLONE_* 상수](#os-unshare-clone-flags)를 결합한 비트 마스크로, 실행 컨텍스트의 어떤 부분을 기존 연관에서 공유 해제하여 새 이름 공간으로 옮길지 지정합니다. *flags* 인자가 `0`이면 호출하는 프로세스의 실행 컨텍스트가 변경되지 않습니다.

  [가용성](intro.md#availability): Linux >= 2.6.16.

  버전 3.12에 추가.

  더 보기

  [`setns()`](#os.setns "os.setns") 함수.

구현에서 지원하는 경우, [`unshare()`](#os.unshare "os.unshare") 함수에 대한 플래그. 정확한 효과와 가용성은 리눅스 매뉴얼의 *[unshare(2)](https://manpages.debian.org/unshare(2))*를 참조하세요.

**os.CLONE_FILES**

**os.CLONE_FS**

**os.CLONE_NEWCGROUP**

**os.CLONE_NEWIPC**

**os.CLONE_NEWNET**

**os.CLONE_NEWNS**

**os.CLONE_NEWPID**

**os.CLONE_NEWTIME**

**os.CLONE_NEWUSER**

**os.CLONE_NEWUTS**

**os.CLONE_SIGHAND**

**os.CLONE_SYSVSEM**

**os.CLONE_THREAD**

**os.CLONE_VM**

## 파일 객체 생성

이 함수들은 새로운 [파일 객체](../glossary.md#term-file-object)를 만듭니다. (파일 기술자를 여는 것에 관해서는 [`open()`](#os.open "os.open")를 참조하십시오.)

**os.fdopen(*fd*, args*, *kwargs*)**
  파일 기술자 *fd에* 연결된 열린 파일 객체를 반환합니다. 이것은 [`open()`](../builtins/functions.md#open "open") 내장 함수의 별칭이며 같은 인자를 받아들입니다. 유일한 차이점은 [`fdopen()`](#os.fdopen "os.fdopen")의 첫 번째 인자는 항상 정수여야 한다는 것입니다.

## 파일 기술자 연산

이 함수들은 파일 기술자를 사용하여 참조된 I/O 스트림에 작용합니다.

파일 기술자는 현재 프로세스에 의해 열린 파일에 대응하는 작은 정수입니다. 예를 들어, 표준 입력은 보통 파일 기술자 0이고, 표준 출력은 1이며, 표준 에러는 2입니다. 프로세스에 의해 열린 추가 파일은 3, 4, 5 등으로 지정됩니다. “파일 기술자”라는 이름은 약간 기만적입니다; 유닉스 플랫폼에서, 소켓과 파이프도 파일 기술자에 의해 참조됩니다.

[`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드는 필요할 때 [파일 객체](../glossary.md#term-file-object)와 연관된 파일 기술자를 얻는 데 사용될 수 있습니다. 파일 기술자를 직접 사용하면 파일 객체 메서드를 거치지 않아서, 데이터의 내부 버퍼링과 같은 측면을 무시하게 되는 것에 유의하십시오.

**os.close(*fd*)**
  파일 기술자 *fd*를 닫습니다.

  참고

  이 함수는 저수준 I/O를 위한 것이며, [`os.open()`](#os.open "os.open") 또는 [`pipe()`](#os.pipe "os.pipe")에 의해 반환된 파일 기술자에 적용되어야 합니다. 내장 함수 [`open()`](../builtins/functions.md#open "open") 나 [`popen()`](#os.popen "os.popen") 또는 [`fdopen()`](#os.fdopen "os.fdopen")에 의해 반환된 “파일 객체”를 닫으려면, [`close()`](io.md#io.IOBase.close "io.IOBase.close") 메서드를 사용하십시오.

**os.closerange(*fd_low*, *fd_high*, */*)**
  에러는 무시하면서, *fd_low*(포함)부터 *fd_high*(제외)까지 모든 파일 기술자를 닫습니다. 다음과 동등합니다 (하지만 훨씬 빠릅니다):

  ```python
  for fd in range(fd_low, fd_high):
      try:
          os.close(fd)
      except OSError:
          pass
  ```

**os.copy_file_range(*src*, *dst*, *count*, *offset_src=None*, *offset_dst=None*)**
  오프셋 *offset_src*에서 시작하여 파일 기술자 *src*에서, 오프셋 *offset_dst*에서 시작하는 파일 기술자 *dst*로 *count* 바이트를 복사합니다. *offset_src*가 `None`이면 *src*를 현재 위치에서 읽습니다; *offset_dst*도 마찬가지입니다.

  5.3 이전의 리눅스 커널에서는 *src*와 *dst*가 가리키는 파일이 같은 파일 시스템에 있어야 합니다. 그렇지 않으면 [`errno`](../builtins/exceptions.md#OSError.errno "OSError.errno")가 [`errno.EXDEV`](errno.md#errno.EXDEV "errno.EXDEV")로 설정된 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  이 복사는 커널에서 사용자 공간으로 데이터를 전송한 다음 다시 커널로 전송하는 추가 비용 없이 수행됩니다. 또한 일부 파일 시스템은 리플링크(즉, 같은 쓰기 시 복사 디스크 블록에 대한 포인터를 공유하는 두 개 이상의 아이노드; 지원되는 파일 시스템에는 btrfs와 XFS가 있습니다)와 서버 측 복사(NFS의 경우)의 사용과 같은 추가 최적화를 구현할 수 있습니다.

  이 함수는 두 파일 기술자 사이에 바이트를 복사합니다. 인코딩과 줄 끝 같은 텍스트 옵션은 무시됩니다.

  반환 값은 복사된 바이트의 양입니다. 이것은 요구된 양보다 적을 수 있습니다.

  참고

  리눅스에서 procfs나 sysfs 같은 특수 파일 시스템의 의사 파일 범위를 복사하는 데 [`os.copy_file_range()`](#os.copy_file_range "os.copy_file_range")를 사용해서는 안 됩니다. 알려진 리눅스 커널 문제 때문에, 파일이 비어 있는 것처럼 항상 아무 바이트도 복사하지 않고 0을 반환합니다.

  [가용성](intro.md#availability): Linux >= 4.5 with glibc >= 2.27.

  버전 3.8에 추가.

**os.device_encoding(*fd*)**
  *fd* 와 연관된 장치가 터미널에 연결되어 있을 때 인코딩을 설명하는 문자열을 반환합니다; 그렇지 않으면 [`None`](../builtins/constants.md#None "None")을 반환합니다.

  유닉스에서 [파이썬 UTF-8 모드](#utf8-mode)가 활성화되면, 장치 인코딩 대신 `'UTF-8'`을 반환합니다.

  버전 3.10에서 변경: 유닉스에서 이 함수가 이제 파이썬 UTF-8 모드를 구현합니다.

**os.dup(*fd*, */*)**
  파일 기술자 *fd* 의 복사본을 반환합니다. 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다.

  윈도우에서는, 표준 스트림(0: stdin, 1: stdout, 2: stderr)을 복제할 때, 새 파일 기술자가 [상속 가능](#fd-inheritance)합니다.

  [가용성](intro.md#availability): not WASI.

  버전 3.4에서 변경: 새로운 파일 기술자는 이제 상속 불가능합니다.

**os.dup2(*fd*, *fd2*, *inheritable=True*)**
  파일 기술자 *fd* 를 *fd2*에 복제하고, 필요하면 먼저 후자를 닫습니다. *fd2*를 반환합니다. 새로운 파일 기술자는 기본적으로 [상속 가능](#fd-inheritance)하고, *inheritable* 이 `False`면 상속 불가능합니다.

  [가용성](intro.md#availability): not WASI.

  버전 3.4에서 변경: 선택적 *inheritable* 매개 변수를 추가했습니다.

  버전 3.7에서 변경: 성공하면 *fd2* 를 반환합니다. 이전에는 항상 `None`을 반환했습니다.

**os.fchmod(*fd*, *mode*)**
  *fd* 에 의해 주어진 파일의 모드를 숫자 *mode* 로 변경합니다. *mode*의 가능한 값은 [`chmod()`](#os.chmod "os.chmod") 문서를 참조하십시오. 파이썬 3.3부터는, `os.chmod(fd, mode)`와 같습니다.

  `path`, `mode`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chmod`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  버전 3.13에서 변경: 윈도우 지원이 추가되었습니다.

**os.fchown(*fd*, *uid*, *gid*)**
  *fd* 에 의해 주어진 파일의 소유자와 그룹 id를 숫자 *uid* 와 *gid*로 변경합니다. ID 중 하나를 변경하지 않으려면, 그것을 -1로 설정하십시오. [`chown()`](#os.chown "os.chown")를 참조하십시오. 파이썬 3.3부터는, `os.chown(fd, uid, gid)`와 같습니다.

  `path`, `uid`, `gid`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chown`을 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

**os.fdatasync(*fd*)**
  파일 기술자 *fd* 로 주어진 파일을 디스크에 쓰도록 강제합니다. 메타 데이터를 갱신하도록 강제하지 않습니다.

  [가용성](intro.md#availability): Unix, not macOS, not iOS.

**os.fpathconf(*fd*, *name*, */*)**
  열린 파일과 관련된 시스템 구성 정보를 반환합니다. *name* 은 조회할 구성 값을 지정합니다; 정의된 시스템 값의 이름인 문자열일 수 있습니다; 이 이름은 여러 표준(POSIX.1, 유닉스 95, 유닉스 98 및 기타)에서 지정됩니다. 일부 플랫폼은 추가 이름도 정의합니다. 호스트 운영 체제에 알려진 이름은 `pathconf_names` 딕셔너리에서 제공됩니다. 이 매핑에 포함되지 않은 구성 변수의 경우, *name*에 정수를 전달하는 것도 허용됩니다.

  *name* 이 문자열이고 알 수 없으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. *name*에 대한 특정 값이 호스트 시스템에서 지원되지 않으면, `pathconf_names`에 포함되어 있어도, 에러 번호가 [`errno.EINVAL`](errno.md#errno.EINVAL "errno.EINVAL")인 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  파이썬 3.3부터, `os.pathconf(fd, name)`과 같습니다.

  [가용성](intro.md#availability): Unix.

**os.fstat(*fd*)**
  파일 기술자 *fd* 의 상태를 가져옵니다. [`stat_result`](#os.stat_result "os.stat_result") 객체를 반환합니다.

  파이썬 3.3부터는, `os.stat(fd)`와 같습니다.

  더 보기

  [`stat()`](#os.stat "os.stat") 함수.

**os.fstatvfs(*fd*, */*)**
  [`statvfs()`](#os.statvfs "os.statvfs")처럼, 파일 기술자 *fd*와 연관된 파일을 포함하는 파일 시스템에 대한 정보를 [`statvfs_result`](#os.statvfs_result "os.statvfs_result")로 반환합니다. 파이썬 3.3부터 이는 `os.statvfs(fd)`와 동등합니다.

  [가용성](intro.md#availability): Unix.

**os.fsync(*fd*)**
  파일 기술자 *fd*를 가진 파일을 디스크에 강제로 씁니다. 유닉스에서는 네이티브 `fsync()` 함수를 호출합니다; 윈도우에서는 MS `_commit()` 함수를 호출합니다.

  버퍼링 된 파이썬 [파일 객체](../glossary.md#term-file-object) *f*로 시작하는 경우, *f* 와 연관된 모든 내부 버퍼가 디스크에 기록되게 하려면, 먼저 `f.flush()`를 수행한 다음 `os.fsync(f.fileno())`를 하십시오.

  [가용성](intro.md#availability): Unix, Windows.

**os.ftruncate(*fd*, *length*, */*)**
  파일 기술자 *fd*에 해당하는 파일을 잘라내어 최대 *length* 바이트가 되도록 만듭니다. 파이썬 3.3부터는, `os.truncate(fd, length)`와 같습니다.

  `fd`, `length`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.truncate`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.5에서 변경: 윈도우 지원 추가

**os.get_blocking(*fd*, */*)**
  파일 기술자의 블로킹 모드를 얻어옵니다: [`O_NONBLOCK`](#os.O_NONBLOCK "os.O_NONBLOCK") 플래그가 설정되었으면 `False`, 플래그가 지워졌으면 `True`.

  [`set_blocking()`](#os.set_blocking "os.set_blocking") 및 [`socket.socket.setblocking()`](socket.md#socket.socket.setblocking "socket.socket.setblocking")도 참조하십시오.

  [가용성](intro.md#availability): Unix, Windows.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  윈도우에서 이 함수는 파이프로 제한됩니다.

  버전 3.5에 추가.

  버전 3.12에서 변경: 윈도우에서 파이프 지원이 추가되었습니다.

**os.grantpt(*fd*, */*)**
  파일 기술자 *fd*가 가리키는 마스터 의사 터미널 장치와 연관된 슬레이브 의사 터미널 장치에 대한 액세스를 허용합니다. 실패해도 파일 기술자 *fd*는 닫히지 않습니다.

  C 표준 라이브러리 함수 `grantpt()`를 호출합니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.13에 추가.

**os.isatty(*fd*, */*)**
  파일 기술자 *fd* 가 열려 있고 tty(류의) 장치에 연결되어 있으면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

**os.lockf(*fd*, *cmd*, *len*, */*)**
  열린 파일 기술자에 POSIX 록을 적용, 검사 또는 제거합니다. *fd* 는 열린 파일 기술자입니다. *cmd* 는 사용할 명령을 지정합니다 - [`F_LOCK`](#os.F_LOCK "os.F_LOCK"), [`F_TLOCK`](#os.F_TLOCK "os.F_TLOCK"), [`F_ULOCK`](#os.F_ULOCK "os.F_ULOCK") 또는 [`F_TEST`](#os.F_TEST "os.F_TEST") 중 하나. *len* 은 잠글 파일의 영역을 지정합니다.

  `fd`, `cmd`, `len`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.lockf`를 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.F_LOCK**

**os.F_TLOCK**

**os.F_ULOCK**

**os.F_TEST**
  [`lockf()`](#os.lockf "os.lockf")가 취할 조치를 지정하는 플래그.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.login_tty(*fd*, */*)**
  fd가 파일 기술자인 tty를 새 로그인 세션을 위해 준비합니다. 호출하는 프로세스를 세션 리더로 만들고, tty를 호출하는 프로세스의 제어 tty, 표준 입력, 표준 출력 및 표준 에러로 만든 다음 fd를 닫습니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.11에 추가.

**os.lseek(*fd*, *pos*, *whence*, */*)**
  파일 기술자 *fd*의 현재 위치를 *whence*에 따라 수정된 위치 *pos*로 설정하고, 파일 시작을 기준으로 한 바이트 단위의 새 위치를 반환합니다. *whence*의 유효한 값은 다음과 같습니다:

  - [`SEEK_SET`](#os.SEEK_SET "os.SEEK_SET") 또는 `0`: 파일의 시작을 기준으로 *pos*를 설정합니다
  - [`SEEK_CUR`](#os.SEEK_CUR "os.SEEK_CUR") 또는 `1`: 현재 파일 위치를 기준으로 *pos*를 설정합니다
  - [`SEEK_END`](#os.SEEK_END "os.SEEK_END") 또는 `2`: 파일의 끝을 기준으로 *pos*를 설정합니다
  - [`SEEK_DATA`](#os.SEEK_DATA "os.SEEK_DATA"): *pos*를 기준으로 다음 데이터 위치로 *pos*를 설정합니다
  - [`SEEK_HOLE`](#os.SEEK_HOLE "os.SEEK_HOLE"): *pos*를 기준으로 다음 데이터 구멍으로 *pos*를 설정합니다

  버전 3.3에서 변경: `SEEK_HOLE`과 `SEEK_DATA` 지원이 추가되었습니다.

**os.SEEK_SET**

**os.SEEK_CUR**

**os.SEEK_END**
  [`lseek()`](#os.lseek "os.lseek") 함수와 [파일류 객체](../glossary.md#term-file-object)의 [`seek()`](io.md#io.IOBase.seek "io.IOBase.seek") 메서드에 대한 매개변수로, whence에 사용하여 파일 위치 표시자를 조정합니다.

  **[`SEEK_SET`](#os.SEEK_SET "os.SEEK_SET")**
    파일의 시작을 기준으로 파일 위치를 조정합니다.

  **[`SEEK_CUR`](#os.SEEK_CUR "os.SEEK_CUR")**
    현재 파일 위치를 기준으로 파일 위치를 조정합니다.

  **[`SEEK_END`](#os.SEEK_END "os.SEEK_END")**
    파일의 끝을 기준으로 파일 위치를 조정합니다.

  이들의 값은 각각 0, 1 및 2입니다.

**os.SEEK_HOLE**

**os.SEEK_DATA**
  [`lseek()`](#os.lseek "os.lseek") 함수와 [파일류 객체](../glossary.md#term-file-object)의 [`seek()`](io.md#io.IOBase.seek "io.IOBase.seek") 메서드에 대한 매개변수로, 희소하게 할당된 파일에서 파일 데이터와 구멍을 찾는 데 사용합니다.

  **`SEEK_DATA`**
    탐색 위치를 기준으로, 데이터가 있는 다음 위치로 파일 오프셋을 조정합니다.

  **`SEEK_HOLE`**
    탐색 위치를 기준으로, 구멍이 있는 다음 위치로 파일 오프셋을 조정합니다. 구멍은 0의 시퀀스로 정의됩니다.

  참고

  이러한 연산은 이를 지원하는 파일 시스템에서만 의미가 있습니다.

  [가용성](intro.md#availability): Linux >= 3.1, macOS, Unix

  버전 3.3에 추가.

**os.open(*path*, *flags*, *mode=0o777*, *, *dir_fd=None*)**
  파일 *path*를 열고 *flags* 에 따른 다양한 플래그와 때로 *mode* 따른 모드를 설정합니다. *mode*를 계산할 때, 현재 umask 값으로 먼저 마스킹합니다. 새롭게 열린 파일의 파일 기술자를 돌려줍니다. 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다.

  플래그와 모드 값에 대한 설명은 C 런타임 설명서를 참조하세요; 플래그 상수([`O_RDONLY`](#os.O_RDONLY "os.O_RDONLY")와 [`O_WRONLY`](#os.O_WRONLY "os.O_WRONLY") 등)는 `os` 모듈에 정의되어 있습니다. 특히 윈도우에서 파일을 바이너리 모드로 열려면 [`O_BINARY`](#os.O_BINARY "os.O_BINARY")를 추가해야 합니다.

  이 함수는 *dir_fd* 매개 변수로 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 지원할 수 있습니다.

  `path`, `mode`, `flags`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `open`을 발생시킵니다.

  버전 3.4에서 변경: 새로운 파일 기술자는 이제 상속 불가능합니다.

  참고

  이 함수는 저수준 I/O를 위한 것입니다. 일반적인 용도로는 [`read()`](io.md#io.BufferedIOBase.read "io.BufferedIOBase.read")와 [`write()`](io.md#io.BufferedIOBase.write "io.BufferedIOBase.write") 메서드가 있는 [파일 객체](../glossary.md#term-file-object)를 반환하는 내장 함수 [`open()`](../builtins/functions.md#open "open")을 사용하세요. 파일 기술자를 파일 객체로 감싸려면 [`fdopen()`](#os.fdopen "os.fdopen")을 사용하세요.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 함수는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 일으키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요).

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

다음 상수는 [`open()`](#os.open "os.open") 함수에 대한 *flags* 매개 변수의 옵션입니다. 비트별 OR 연산자 `|`를 사용하여 결합할 수 있습니다. 일부는 모든 플랫폼에서 사용할 수는 없습니다. 가용성과 사용에 대한 설명은 유닉스의 *[open(2)](https://manpages.debian.org/open(2))* 매뉴얼 페이지 또는 윈도우의 [MSDN](https://msdn.microsoft.com/en-us/library/z0kc8e3z.aspx)을 참조하십시오.

**os.O_RDONLY**

**os.O_WRONLY**

**os.O_RDWR**

**os.O_APPEND**

**os.O_CREAT**

**os.O_EXCL**

**os.O_TRUNC**
  위의 상수는 유닉스 및 윈도우에서 사용할 수 있습니다.

**os.O_DSYNC**

**os.O_RSYNC**

**os.O_SYNC**

**os.O_NDELAY**

**os.O_NONBLOCK**

**os.O_NOCTTY**

**os.O_CLOEXEC**
  위의 상수는 유닉스에서만 사용할 수 있습니다.

  버전 3.3에서 변경: [`O_CLOEXEC`](#os.O_CLOEXEC "os.O_CLOEXEC") 상수를 추가합니다.

**os.O_BINARY**

**os.O_NOINHERIT**

**os.O_SHORT_LIVED**

**os.O_TEMPORARY**

**os.O_RANDOM**

**os.O_SEQUENTIAL**

**os.O_TEXT**
  위의 상수는 윈도우에서만 사용할 수 있습니다.

**os.O_EVTONLY**

**os.O_FSYNC**

**os.O_SYMLINK**

**os.O_NOFOLLOW_ANY**
  위의 상수는 macOS에서만 사용할 수 있습니다.

  버전 3.10에서 변경: [`O_EVTONLY`](#os.O_EVTONLY "os.O_EVTONLY"), [`O_FSYNC`](#os.O_FSYNC "os.O_FSYNC"), [`O_SYMLINK`](#os.O_SYMLINK "os.O_SYMLINK") 및 [`O_NOFOLLOW_ANY`](#os.O_NOFOLLOW_ANY "os.O_NOFOLLOW_ANY") 상수가 추가되었습니다.

**os.O_ASYNC**

**os.O_DIRECT**

**os.O_DIRECTORY**

**os.O_NOFOLLOW**

**os.O_NOATIME**

**os.O_PATH**

**os.O_TMPFILE**

**os.O_SHLOCK**

**os.O_EXLOCK**
  위의 상수는 확장이며 C 라이브러리에서 정의하지 않으면 존재하지 않습니다.

  버전 3.4에서 변경: 지원하는 시스템에 [`O_PATH`](#os.O_PATH "os.O_PATH")를 추가합니다. 리눅스 커널 3.11 이상에서만 사용 가능한 [`O_TMPFILE`](#os.O_TMPFILE "os.O_TMPFILE")를 추가합니다.

**os.openpty()**
  새로운 의사 터미널 쌍을 엽니다. 파일 기술자의 쌍 `(master, slave)` 를 반환하는데, 각각 pty와 tty 입니다. 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다. (약간) 더 이식성 있는 접근 방식을 사용하려면, [`pty`](pty.md#module-pty "pty: Pseudo-Terminal Handling for Unix.") 모듈을 사용하십시오.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.4에서 변경: 새로운 파일 기술자는 이제 상속 불가능합니다.

**os.pipe()**
  파이프를 만듭니다. 파일 기술자 쌍 `(r, w)` 를 반환하는데, 각각 읽기와 쓰기에 사용할 수 있습니다. 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.4에서 변경: 새로운 파일 기술자는 이제 상속 불가능합니다.

**os.pipe2(*flags*, */*)**
  *flags* 가 원자적으로 설정된 파이프를 만듭니다. *flags* 는 다음과 같은 값들을 하나 이상 OR 해서 만들 수 있습니다: [`O_NONBLOCK`](#os.O_NONBLOCK "os.O_NONBLOCK"), [`O_CLOEXEC`](#os.O_CLOEXEC "os.O_CLOEXEC"). 파일 기술자 쌍 `(r, w)` 를 반환하는데, 각각 읽기와 쓰기에 사용할 수 있습니다.

  [가용성](intro.md#availability): Unix, macOS >= 27.0, not WASI, not iOS.

  버전 3.3에 추가.

**os.posix_fallocate(*fd*, *offset*, *len*, */*)**
  *fd*로 지정된 파일이 *offset* 에서 시작하여 *len* 바이트 동안 계속되도록 충분한 디스크 공간을 할당합니다.

  [가용성](intro.md#availability): Unix, not macOS, not iOS.

  버전 3.3에 추가.

**os.posix_fadvise(*fd*, *offset*, *len*, *advice*, */*)**
  특정 패턴으로 데이터에 액세스하려는 의도를 알려 커널이 최적화할 수 있도록 합니다. 조언(advice)은 *fd에* 의해 지정된 파일의 *offset* 에서 시작하여 *len* 바이트 동안 계속되는 영역에 적용됩니다. *advice*는 [`POSIX_FADV_NORMAL`](#os.POSIX_FADV_NORMAL "os.POSIX_FADV_NORMAL"), [`POSIX_FADV_SEQUENTIAL`](#os.POSIX_FADV_SEQUENTIAL "os.POSIX_FADV_SEQUENTIAL"), [`POSIX_FADV_RANDOM`](#os.POSIX_FADV_RANDOM "os.POSIX_FADV_RANDOM"), [`POSIX_FADV_NOREUSE`](#os.POSIX_FADV_NOREUSE "os.POSIX_FADV_NOREUSE"), [`POSIX_FADV_WILLNEED`](#os.POSIX_FADV_WILLNEED "os.POSIX_FADV_WILLNEED") 또는 [`POSIX_FADV_DONTNEED`](#os.POSIX_FADV_DONTNEED "os.POSIX_FADV_DONTNEED") 중 하나입니다.

  [가용성](intro.md#availability): Unix, not macOS, not iOS.

  버전 3.3에 추가.

**os.POSIX_FADV_NORMAL**

**os.POSIX_FADV_SEQUENTIAL**

**os.POSIX_FADV_RANDOM**

**os.POSIX_FADV_NOREUSE**

**os.POSIX_FADV_WILLNEED**

**os.POSIX_FADV_DONTNEED**
  사용 가능성이 큰 액세스 패턴을 지정하는 [`posix_fadvise()`](#os.posix_fadvise "os.posix_fadvise")의 *advice* 에 사용될 수 있는 플래그.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.pread(*fd*, *n*, *offset*, */*)**
  파일 기술자 *fd*에서 *offset* 의 위치부터 최대 *n* 바이트를 읽어 들이고, 파일 오프셋은 변경되지 않은 채로 남겨 둡니다.

  읽어 들인 바이트를 포함하는 바이트열을 돌려줍니다. *fd* 에 의해 참조된 파일의 끝에 도달하면, 빈 바이트열 객체가 반환됩니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.posix_openpt(*oflag*, */*)**
  마스터 의사 터미널 장치의 파일 기술자를 열고 반환합니다.

  C 표준 라이브러리 함수 `posix_openpt()`를 호출합니다. *oflag* 인자는 시스템의 `posix_openpt()` 매뉴얼 페이지에 지정된 대로 파일 상태 플래그와 파일 액세스 모드를 설정하는 데 사용됩니다.

  반환된 파일 기술자는 [상속 불가능](#fd-inheritance)합니다. 시스템에서 값 [`O_CLOEXEC`](#os.O_CLOEXEC "os.O_CLOEXEC")를 사용할 수 있으면 *oflag*에 추가됩니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.13에 추가.

**os.preadv(*fd*, *buffers*, *offset*, *flags=0*, */*)**
  파일 기술자 *fd*에서 *offset* 위치부터 가변 [바이트열류 객체들](../glossary.md#term-bytes-like-object) *buffers* 로 읽어 들이고, 파일 오프셋은 변경되지 않은 채로 남겨 둡니다. 데이터가 가득 찰 때까지 각 버퍼로 데이터를 전송한 다음 나머지 데이터를 보관하기 위해 시퀀스의 다음 버퍼로 이동합니다.

  flags 인자는 다음 플래그 중 0개 이상의 비트별 OR를 포함합니다:

  - [`RWF_HIPRI`](#os.RWF_HIPRI "os.RWF_HIPRI")
  - [`RWF_NOWAIT`](#os.RWF_NOWAIT "os.RWF_NOWAIT")
  - [`RWF_DONTCACHE`](#os.RWF_DONTCACHE "os.RWF_DONTCACHE")

  실제로 읽힌 총 바이트 수를 반환합니다. 이 값은 모든 객체의 총 용량보다 작을 수 있습니다.

  운영 체제는 사용할 수 있는 버퍼 수에 한계([`sysconf()`](#os.sysconf "os.sysconf") 값 `'SC_IOV_MAX'`)를 설정할 수 있습니다.

  [`os.readv()`](#os.readv "os.readv") 와 [`os.pread()`](#os.pread "os.pread")의 기능을 결합합니다.

  [가용성](intro.md#availability): Unix.

  플래그를 사용하려면 리눅스 >= 4.6이 필요합니다.

  버전 3.7에 추가.

**os.RWF_NOWAIT**
  즉시 사용할 수 없는 데이터를 기다리지 않습니다. 이 플래그를 지정하면, 하부 저장 장치에서 데이터를 읽어야 하거나 록을 기다려야 할 때 즉시 시스템 호출이 반환됩니다.

  일부 데이터를 성공적으로 읽었으면 읽은 바이트 수를 반환합니다. 아무 바이트도 읽지 못했으면 `-1`을 반환하고 errno를 [`errno.EAGAIN`](errno.md#errno.EAGAIN "errno.EAGAIN")으로 설정합니다.

  [가용성](intro.md#availability): Linux >= 4.14.

  버전 3.7에 추가.

**os.RWF_HIPRI**
  우선순위가 높은 읽기/쓰기. 블록 기반 파일 시스템이 장치의 폴링을 사용할 수 있게 하여, 지연은 짧아 지지만, 추가 자원을 사용할 수 있습니다.

  현재, 리눅스에서, 이 기능은 [`O_DIRECT`](#os.O_DIRECT "os.O_DIRECT") 플래그를 사용하여 열린 파일 기술자에만 사용할 수 있습니다.

  [가용성](intro.md#availability): Linux >= 4.6.

  버전 3.7에 추가.

**os.RWF_DONTCACHE**
  캐시되지 않는 버퍼링된 IO를 사용합니다.

  [가용성](intro.md#availability): Linux >= 6.14

  버전 3.15에 추가.

**os.RWF_ATOMIC**
  데이터를 원자적으로 씁니다. 장치의 원자적 쓰기 단위에 맞춘 정렬이 필요합니다.

  [가용성](intro.md#availability): Linux >= 6.11

  버전 3.15에 추가.

**os.ptsname(*fd*, */*)**
  파일 기술자 *fd*가 가리키는 마스터 의사 터미널 장치와 연관된 슬레이브 의사 터미널 장치의 이름을 반환합니다. 실패해도 파일 기술자 *fd*는 닫히지 않습니다.

  사용할 수 있으면 재진입 가능한 C 표준 라이브러리 함수 `ptsname_r()`을 호출합니다; 그렇지 않으면 스레드 안전이 보장되지 않는 C 표준 라이브러리 함수 `ptsname()`을 호출합니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.13에 추가.

**os.pwrite(*fd*, *str*, *offset*, */*)**
  파일 기술자 *fd*의 *offset* 위치에 *str* 바이트열을 쓰고, 파일 오프셋은 변경되지 않은 채로 남겨 둡니다.

  실제로 쓴 바이트 수를 반환합니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.pwritev(*fd*, *buffers*, *offset*, *flags=0*, */*)**
  파일 오프셋을 변경하지 않고, *buffers*의 내용을 파일 기술자 *fd*의 오프셋 *offset*에 씁니다. *buffers*는 [바이트열류 객체](../glossary.md#term-bytes-like-object)의 시퀀스여야 합니다. 버퍼는 배열 순서대로 처리됩니다. 첫 번째 버퍼의 전체 내용을 쓴 다음 두 번째로 진행하는 식입니다.

  flags 인자는 다음 플래그 중 0개 이상의 비트별 OR를 포함합니다:

  - [`RWF_DSYNC`](#os.RWF_DSYNC "os.RWF_DSYNC")
  - [`RWF_SYNC`](#os.RWF_SYNC "os.RWF_SYNC")
  - [`RWF_APPEND`](#os.RWF_APPEND "os.RWF_APPEND")
  - [`RWF_DONTCACHE`](#os.RWF_DONTCACHE "os.RWF_DONTCACHE")
  - [`RWF_ATOMIC`](#os.RWF_ATOMIC "os.RWF_ATOMIC")

  실제로 쓴 총 바이트 수를 반환합니다.

  운영 체제는 사용할 수 있는 버퍼 수에 한계([`sysconf()`](#os.sysconf "os.sysconf") 값 `'SC_IOV_MAX'`)를 설정할 수 있습니다.

  [`os.writev()`](#os.writev "os.writev") 와 [`os.pwrite()`](#os.pwrite "os.pwrite")의 기능을 결합합니다.

  [가용성](intro.md#availability): Unix.

  플래그를 사용하려면 리눅스 >= 4.6이 필요합니다.

  버전 3.7에 추가.

**os.RWF_DSYNC**
  [`O_DSYNC`](#os.O_DSYNC "os.O_DSYNC") [`os.open()`](#os.open "os.open") 플래그의 쓰기별 등가물을 제공합니다. 이 플래그의 효과는 시스템 호출이 쓴 데이터 범위에만 적용됩니다.

  [가용성](intro.md#availability): Linux >= 4.7.

  버전 3.7에 추가.

**os.RWF_SYNC**
  [`O_SYNC`](#os.O_SYNC "os.O_SYNC") [`os.open()`](#os.open "os.open") 플래그의 쓰기별 등가물을 제공합니다. 이 플래그의 효과는 시스템 호출이 쓴 데이터 범위에만 적용됩니다.

  [가용성](intro.md#availability): Linux >= 4.7.

  버전 3.7에 추가.

**os.RWF_APPEND**
  [`O_APPEND`](#os.O_APPEND "os.O_APPEND") [`os.open()`](#os.open "os.open") 플래그의 쓰기별 등가물을 제공합니다. 이 플래그는 [`os.pwritev()`](#os.pwritev "os.pwritev")에만 의미가 있으며, 그 효과는 시스템 호출이 쓴 데이터 범위에만 적용됩니다. *offset* 인자는 쓰기 연산에 영향을 주지 않습니다; 데이터는 항상 파일 끝에 추가됩니다. 그러나 *offset* 인자가 `-1`이면 현재 파일 *offset*이 갱신됩니다.

  [가용성](intro.md#availability): Linux >= 4.16.

  버전 3.10에 추가.

**os.read(*fd*, *n*, */*)**
  파일 기술자 *fd*에서 최대 *n* 바이트를 읽습니다.

  읽어 들인 바이트를 포함하는 바이트열을 돌려줍니다. *fd* 에 의해 참조된 파일의 끝에 도달하면, 빈 바이트열 객체가 반환됩니다.

  참고

  이 함수는 저수준 I/O를 위한 것이며 [`os.open()`](#os.open "os.open")이나 [`pipe()`](#os.pipe "os.pipe")가 반환한 파일 기술자에 적용되어야 합니다. 내장 함수 [`open()`](../builtins/functions.md#open "open")이나 [`popen()`](#os.popen "os.popen") 또는 [`fdopen()`](#os.fdopen "os.fdopen")이 반환한 “파일 객체”나 [`sys.stdin`](sys.md#sys.stdin "sys.stdin")을 읽으려면, 그것의 [`read()`](io.md#io.TextIOBase.read "io.TextIOBase.read")나 [`readline()`](io.md#io.IOBase.readline "io.IOBase.readline") 메서드를 사용하세요.

  버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 함수는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 일으키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요).

**os.readinto(*fd*, *buffer*, */*)**
  파일 기술자 *fd*에서 가변 [버퍼 객체](https://docs.python.org/3.15/c-api/buffer.html#bufferobjects) *buffer*로 읽습니다.

  *buffer*는 가변인 [바이트열류](../glossary.md#term-bytes-like-object) 객체여야 합니다. 성공하면 읽은 바이트 수를 반환합니다. 버퍼 크기보다 적은 바이트를 읽을 수 있습니다. 하부 시스템 호출이 시그널에 의해 중단되면, 시그널 처리기가 예외를 발생시키지 않는 한 재시도됩니다. 다른 에러는 재시도되지 않고 에러가 발생합니다.

  *fd*가 파일의 끝에 있거나 제공된 *buffer*의 길이가 0이면(데이터를 읽지 않고 에러를 확인하는 데 사용할 수 있습니다) 0을 반환합니다. 음수는 절대 반환하지 않습니다.

  참고

  이 함수는 저수준 I/O를 위한 것이며 [`os.open()`](#os.open "os.open")이나 [`os.pipe()`](#os.pipe "os.pipe")가 반환한 파일 기술자에 적용되어야 합니다. 내장 함수 [`open()`](../builtins/functions.md#open "open")이 반환한 “파일 객체”나 [`sys.stdin`](sys.md#sys.stdin "sys.stdin")을 읽으려면, 그것의 멤버 함수를 사용하세요. 예를 들어 [`io.BufferedIOBase.readinto()`](io.md#io.BufferedIOBase.readinto "io.BufferedIOBase.readinto"), [`io.BufferedIOBase.read()`](io.md#io.BufferedIOBase.read "io.BufferedIOBase.read") 또는 [`io.TextIOBase.read()`](io.md#io.TextIOBase.read "io.TextIOBase.read")

  버전 3.14에 추가.

**os.sendfile(*out_fd*, *in_fd*, *offset*, *count*)**

**os.sendfile(*out_fd*, *in_fd*, *offset*, *count*, *headers=()*, *trailers=()*, *flags=0*)**
  파일 기술자 *in_fd*에서 파일 기술자 *out_fd* 로 *offset*에서 시작하여 *count* 바이트를 복사합니다. 전송된 바이트 수를 반환합니다. EOF에 도달하면 `0`을 반환합니다.

  첫 번째 함수 서명은 [`sendfile()`](#os.sendfile "os.sendfile")를 정의하는 모든 플랫폼에서 지원됩니다.

  리눅스에서, *offset*이 `None`으로 주어지면, *in_fd*의 현재 위치에서 바이트를 읽고 *in_fd*의 위치가 갱신됩니다.

  두 번째 경우는 macOS와 FreeBSD에서 사용할 수 있으며, *headers*와 *trailers*는 *in_fd*의 데이터를 쓰기 전과 후에 기록되는 임의의 버퍼 시퀀스입니다. 첫 번째 경우와 같은 것을 반환합니다.

  macOS와 FreeBSD에서 *count*에 `0` 값을 사용하면 *in_fd*의 끝에 도달할 때까지 보내도록 지정합니다.

  모든 플랫폼은 *out_fd* 파일 기술자로 소켓을 지원하고, 일부 플랫폼은 다른 유형(예를 들어 일반 파일, 파이프)들도 허락합니다.

  이기종 플랫폼 응용 프로그램은 *headers*, *trailers* 및 *flags* 인자를 사용해서는 안 됩니다.

  [가용성](intro.md#availability): Unix, not WASI.

  참고

  [`sendfile()`](#os.sendfile "os.sendfile")의 고수준 래퍼는, [`socket.socket.sendfile()`](socket.md#socket.socket.sendfile "socket.socket.sendfile")을 보십시오.

  버전 3.3에 추가.

  버전 3.9에서 변경: 매개 변수 *out*과 *in*의 이름이 *out_fd*와 *in_fd*로 변경되었습니다.

**os.SF_NODISKIO**

**os.SF_MNOWAIT**

**os.SF_SYNC**
  구현이 지원하는 경우, [`sendfile()`](#os.sendfile "os.sendfile") 함수에 대한 매개 변수입니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에 추가.

**os.SF_NOCACHE**
  구현에서 지원하는 경우, [`sendfile()`](#os.sendfile "os.sendfile") 함수에 대한 매개변수. 데이터는 가상 메모리에 캐시되지 않으며 이후에 해제됩니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.11에 추가.

**os.set_blocking(*fd*, *blocking*, */*)**
  지정된 파일 기술자의 블로킹 모드를 설정합니다. blocking이 `False`면 [`O_NONBLOCK`](#os.O_NONBLOCK "os.O_NONBLOCK") 플래그를 설정하고, 그렇지 않으면 플래그를 지웁니다.

  [`get_blocking()`](#os.get_blocking "os.get_blocking")과 [`socket.socket.setblocking()`](socket.md#socket.socket.setblocking "socket.socket.setblocking")도 참조하십시오.

  [가용성](intro.md#availability): Unix, Windows.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  윈도우에서 이 함수는 파이프로 제한됩니다.

  버전 3.5에 추가.

  버전 3.12에서 변경: 윈도우에서 파이프 지원이 추가되었습니다.

**os.splice(*src*, *dst*, *count*, *offset_src=None*, *offset_dst=None*, *flags=0*)**
  오프셋 *offset_src*에서 시작하여 파일 기술자 *src*에서, 오프셋 *offset_dst*에서 시작하는 파일 기술자 *dst*로 *count* 바이트를 전송합니다.

  *flags* 값을 지정하여 스플라이싱 동작을 수정할 수 있습니다. 다음 변수 중 어느 것이든 비트별 OR(`|` 연산자)로 결합하여 사용할 수 있습니다:

  - [`SPLICE_F_MOVE`](#os.SPLICE_F_MOVE "os.SPLICE_F_MOVE")가 지정되면 커널에 페이지를 복사하는 대신 이동하도록 요청하지만, 커널이 파이프에서 페이지를 이동할 수 없으면 여전히 페이지가 복사될 수 있습니다.
  - [`SPLICE_F_NONBLOCK`](#os.SPLICE_F_NONBLOCK "os.SPLICE_F_NONBLOCK")이 지정되면 커널에 I/O에서 블록하지 않도록 요청합니다. 이렇게 하면 splice 파이프 연산이 비 블로킹이 되지만, 스플라이스된 파일 기술자가 블록할 수 있으므로 splice가 여전히 블록할 수 있습니다.
  - [`SPLICE_F_MORE`](#os.SPLICE_F_MORE "os.SPLICE_F_MORE")가 지정되면, 후속 splice에서 더 많은 데이터가 올 것이라고 커널에 힌트를 줍니다.

  파일 기술자 중 적어도 하나는 파이프를 가리켜야 합니다. *offset_src*가 `None`이면 *src*를 현재 위치에서 읽습니다; *offset_dst*도 마찬가지입니다. 파이프를 가리키는 파일 기술자와 연관된 오프셋은 `None`이어야 합니다. *src*와 *dst*가 가리키는 파일은 같은 파일 시스템에 있어야 합니다. 그렇지 않으면 [`errno`](../builtins/exceptions.md#OSError.errno "OSError.errno")가 [`errno.EXDEV`](errno.md#errno.EXDEV "errno.EXDEV")로 설정된 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  이 복사는 커널에서 사용자 공간으로 데이터를 전송한 다음 다시 커널로 전송하는 추가 비용 없이 수행됩니다. 또한, 일부 파일 시스템은 추가 최적화를 구현할 수 있습니다. 두 파일이 바이너리로 열린 것처럼 복사가 수행됩니다.

  성공적으로 완료되면 파이프로 또는 파이프에서 스플라이스된 바이트 수를 반환합니다. 반환 값 0은 입력의 끝을 의미합니다. *src*가 파이프를 가리키면 이는 전송할 데이터가 없었으며, 파이프의 쓰기 끝에 연결된 기록자가 없으므로 블록하는 것이 의미가 없음을 뜻합니다.

  더 보기

  *[splice(2)](https://manpages.debian.org/splice(2))* 매뉴얼 페이지.

  [가용성](intro.md#availability): Linux >= 2.6.17 with glibc >= 2.5

  버전 3.10에 추가.

**os.SPLICE_F_MOVE**

**os.SPLICE_F_NONBLOCK**

**os.SPLICE_F_MORE**
  버전 3.10에 추가.

**os.readv(*fd*, *buffers*, */*)**
  파일 기술자 *fd*에서 여러 가변 [바이트열류 객체](../glossary.md#term-bytes-like-object) *buffers*로 읽어 들입니다. 데이터가 가득 찰 때까지 각 버퍼로 데이터를 전송한 다음 나머지 데이터를 보관하기 위해 시퀀스의 다음 버퍼로 이동합니다.

  실제로 읽힌 총 바이트 수를 반환합니다. 이 값은 모든 객체의 총 용량보다 작을 수 있습니다.

  운영 체제는 사용할 수 있는 버퍼 수에 한계([`sysconf()`](#os.sysconf "os.sysconf") 값 `'SC_IOV_MAX'`)를 설정할 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.tcgetpgrp(*fd*, */*)**
  *fd*([`os.open()`](#os.open "os.open")에 의해 반환된 것과 같은 열린 파일 기술자)에 의해 주어진 터미널과 관련된 프로세스 그룹을 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.tcsetpgrp(*fd*, *pg*, */*)**
  *fd*([`os.open()`](#os.open "os.open")에 의해 반환된 것과 같은 열린 파일 기술자)에 의해 주어진 터미널과 관련된 프로세스 그룹을 *pg*로 설정합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.ttyname(*fd*, */*)**
  파일 기술자 *fd*와 관련된 터미널 장치를 나타내는 문자열을 돌려줍니다. *fd* 가 터미널 장치와 연관되어 있지 않으면, 예외가 발생합니다.

  [가용성](intro.md#availability): Unix.

**os.unlockpt(*fd*, */*)**
  파일 기술자 *fd*가 가리키는 마스터 의사 터미널 장치와 연관된 슬레이브 의사 터미널 장치의 잠금을 해제합니다. 실패해도 파일 기술자 *fd*는 닫히지 않습니다.

  C 표준 라이브러리 함수 `unlockpt()`를 호출합니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.13에 추가.

**os.write(*fd*, *str*, */*)**
  *str* 바이트열을 파일 기술자 *fd* 에 씁니다.

  실제로 쓴 바이트 수를 반환합니다.

  참고

  이 함수는 저수준 I/O를 위한 것이며 [`os.open()`](#os.open "os.open")이나 [`pipe()`](#os.pipe "os.pipe")가 반환한 파일 기술자에 적용되어야 합니다. 내장 함수 [`open()`](../builtins/functions.md#open "open")이나 [`popen()`](#os.popen "os.popen") 또는 [`fdopen()`](#os.fdopen "os.fdopen")이 반환한 “파일 객체”나 [`sys.stdout`](sys.md#sys.stdout "sys.stdout") 또는 [`sys.stderr`](sys.md#sys.stderr "sys.stderr")에 쓰려면, 그것의 [`write()`](io.md#io.TextIOBase.write "io.TextIOBase.write") 메서드를 사용하세요.

  버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 함수는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 일으키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요).

**os.writev(*fd*, *buffers*, */*)**
  *buffers* 내용을 파일 기술자 *fd*에 씁니다. *buffers* 는 [바이트열류 객체](../glossary.md#term-bytes-like-object)의 시퀀스 여야 합니다. 버퍼는 배열 순서로 처리됩니다. 첫 번째 버퍼의 전체 내용은 두 번째 버퍼로 진행하기 전에 기록되고, 같은 식으로 계속 진행합니다.

  실제로 쓴 총 바이트 수를 반환합니다.

  운영 체제는 사용할 수 있는 버퍼 수에 한계([`sysconf()`](#os.sysconf "os.sysconf") 값 `'SC_IOV_MAX'`)를 설정할 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

### 터미널의 크기 조회하기

버전 3.3에 추가.

**os.get_terminal_size(*fd=STDOUT_FILENO*, */*)**
  터미널 창의 크기를 `(columns, lines)` 로 반환하는데, [`terminal_size`](#os.terminal_size "os.terminal_size") 형의 튜플입니다.

  선택적 인자 `fd`(기본값 `STDOUT_FILENO`, 즉 표준 출력)는 조회할 파일 기술자를 지정합니다.

  파일 기술자가 터미널에 연결되어 있지 않으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  [`shutil.get_terminal_size()`](shutil.md#shutil.get_terminal_size "shutil.get_terminal_size")가 일반적으로 사용해야 하는 고수준 함수이며, `os.get_terminal_size`는 저수준 구현입니다.

  [가용성](intro.md#availability): Unix, Windows.

**class os.terminal_size**
  터미널 창 크기 `(columns, lines)`를 저장하는 튜플의 서브 클래스.

  **columns**
    문자 단위의 터미널 창의 너비.

  **lines**
    문자 단위의 터미널 창의 높이.

### 파일 기술자의 상속

버전 3.4에 추가.

파일 기술자는 자식 프로세스가 파일 기술자를 상속받을 수 있는지를 나타내는 “상속 가능” 플래그를 가지고 있습니다. 파이썬 3.4부터, 파이썬에 의해 생성된 파일 기술자는 기본적으로 상속 불가능합니다.

유닉스에서 상속 불가능한 파일 기술자는 새 프로그램을 실행할 때 자식 프로세스에서 닫히고, 다른 파일 기술자는 상속됩니다. 상속 불가능한 파일 기술자도 [`os.fork()`](#os.fork "os.fork") 시에는 여전히 자식 프로세스에 *상속*된다는 점에 유의하세요.

윈도우에서는, 항상 상속되는 표준 스트림(파일 기술자 0, 1, 2: stdin, stdout, stderr)을 제외하고, 상속 불가능한 핸들 및 파일 기술자는 자식 프로세스에서 닫힙니다. [`spawn*`](#os.spawnl "os.spawnl") 함수를 사용하면, 상속 가능한 모든 핸들과 상속 가능한 모든 파일 기술자가 상속됩니다. [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈을 사용하면, 표준 스트림을 제외한 모든 파일 기술자가 닫히고, 상속 가능한 핸들은 *close_fds* 매개 변수가 `False` 일 때만 상속됩니다.

WebAssembly 플랫폼에서는 파일 기술자를 수정할 수 없습니다.

**os.get_inheritable(*fd*, */*)**
  지정된 파일 기술자의 “상속 가능” 플래그를 가져옵니다 (논릿값).

**os.set_inheritable(*fd*, *inheritable*, */*)**
  지정된 파일 기술자의 “상속 가능(inheritable)” 플래그를 설정합니다.

**os.get_handle_inheritable(*handle*, */*)**
  지정된 핸들의 “상속 가능” 플래그를 가져옵니다 (논릿값).

  [가용성](intro.md#availability): Windows.

**os.set_handle_inheritable(*handle*, *inheritable*, */*)**
  지정된 핸들의 “상속 가능(inheritable)” 플래그를 설정합니다.

  [가용성](intro.md#availability): Windows.

## 파일과 디렉터리

일부 유닉스 플랫폼에서, 이 함수 중 많은 것들이 다음 기능 중 하나 이상을 지원합니다:

- **파일 기술자 지정하기:** 일반적으로 `os` 모듈의 함수에 제공되는 *path* 인자는 파일 경로를 지정하는 문자열이어야 합니다. 그러나 일부 함수는 이제 *path* 인자로 열린 파일 기술자를 대신 받아들입니다. 그러면 함수는 기술자가 가리키는 파일에 대해 작동합니다. POSIX 시스템에서 파이썬은 `f` 접두사가 붙은 함수 변형을 호출합니다 (예를 들어 `chdir` 대신 `fchdir`을 호출합니다).

  [`os.supports_fd`](#os.supports_fd "os.supports_fd")를 사용하여, 여러분의 플랫폼에서 특정 함수에 파일 기술자로 *path*를 지정할 수 있는지를 확인할 수 있습니다. 사용할 수 없을 때, 사용하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  함수가 *dir_fd* 나 *follow_symlinks* 인자도 지원하면, *path* 에 파일 기술자를 제공할 때, 이 중 하나를 지정하는 것은 에러입니다.

- **디렉터리 기술자에 상대적인 경로:** *dir_fd*가 `None`이 아니면 디렉터리를 가리키는 파일 기술자여야 하고, 작업할 경로는 상대 경로여야 합니다; 그러면 경로는 해당 디렉터리에 상대적입니다. 경로가 절대 경로이면 *dir_fd*는 무시됩니다. POSIX 시스템에서 파이썬은 `at` 접미사가 붙고 경우에 따라 `f` 접두사가 붙은 함수 변형을 호출합니다 (예를 들어 `access` 대신 `faccessat`을 호출합니다).

  [`os.supports_dir_fd`](#os.supports_dir_fd "os.supports_dir_fd")를 사용하여, 여러분의 플랫폼에서 특정 함수에 *dir_fd*가 지원되는지를 확인할 수 있습니다. 사용할 수 없을 때, 사용하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

- **심볼릭 링크를 따르지 않음:** *follow_symlinks*가 `False`이고 작업할 경로의 마지막 요소가 심볼릭 링크이면, 함수는 링크가 가리키는 파일이 아니라 심볼릭 링크 자체에 대해 작동합니다. POSIX 시스템에서 파이썬은 함수의 `l...` 변형을 호출합니다.

  [`os.supports_follow_symlinks`](#os.supports_follow_symlinks "os.supports_follow_symlinks")를 사용하여, 여러분의 플랫폼에서 특정 함수에 *follow_symlinks*가 지원되는지를 확인할 수 있습니다. 사용할 수 없을 때, 사용하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

**os.access(*path*, *mode*, *, *dir_fd=None*, *effective_ids=False*, *follow_symlinks=True*)**
  실제(real) uid/gid를 사용해서 *path*를 액세스할 수 있는지 검사합니다. 대부분의 연산은 유효한(effective) uid/gid를 사용할 것이므로, 이 함수는 suid/sgid 환경에서 호출하는 사용자가 지정된 *path* 에 대한 액세스 권한이 있는지 검사하는데 사용할 수 있습니다. *path*가 존재하는지를 검사하려면 *mode* 는 [`F_OK`](#os.F_OK "os.F_OK") 여야 하며, 권한을 검사하려면 하나 이상의 [`R_OK`](#os.R_OK "os.R_OK"), [`W_OK`](#os.W_OK "os.W_OK") 및 [`X_OK`](#os.X_OK "os.X_OK")를 OR 값일 수 있습니다. 액세스가 허용되면 [`True`](../builtins/constants.md#True "True")를 반환하고, 그렇지 않으면 [`False`](../builtins/constants.md#False "False")를 반환합니다. 더 자세한 정보는 유닉스 매뉴얼 페이지 *[access(2)](https://manpages.debian.org/access(2))*를 참조하십시오.

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd) 와 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  *effective_ids* 가 `True`면, [`access()`](#os.access "os.access")는 실제(real) uid/gid 대신 유효한(effective) uid/gid를 사용하여 액세스 검사를 수행합니다. *effective_ids* 는 플랫폼에서 지원되지 않을 수 있습니다; [`os.supports_effective_ids`](#os.supports_effective_ids "os.supports_effective_ids")를 사용하여, 사용할 수 있는지를 확인할 수 있습니다. 사용할 수 없을 때, 사용하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")를 발생시킵니다.

  참고

  예를 들어, 실제로 [`open()`](../builtins/functions.md#open "open")를 사용하여 파일을 열기 전에, [`access()`](#os.access "os.access")를 사용하여 파일을 여는 권한이 있는지 확인하는 것은 보안 구멍을 만듭니다. 사용자가 파일을 확인하고 조작을 위해 열기 사이의 짧은 시간 간격을 악용할 수 있기 때문입니다. [EAFP](../glossary.md#term-EAFP) 기법을 사용하는 것이 좋습니다. 예를 들면:

  ```python
  if os.access("myfile", os.R_OK):
      with open("myfile") as fp:
          return fp.read()
  return "some default data"
  ```

  는 다음과 같이 쓰는 것이 더 좋습니다:

  ```python
  try:
      fp = open("myfile")
  except PermissionError:
      return "some default data"
  else:
      with fp:
          return fp.read()
  ```

  참고

  [`access()`](#os.access "os.access")가 성공할 것임을 알릴 때도, I/O 연산이 실패할 수 있습니다. 특히 일반적인 POSIX 권한 비트 모델을 넘어서는 권한 의미가 있을 수 있는 네트워크 파일 시스템에 대한 연산에서 그럴 수 있습니다.

  버전 3.3에서 변경: *dir_fd*, *effective_ids* 및 *follow_symlinks* 매개 변수를 추가했습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.F_OK**

**os.R_OK**

**os.W_OK**

**os.X_OK**
  *path* 의 존재 여부, 읽기 가능성, 쓰기 가능성 및 실행 가능성을 검사하기 위해, [`access()`](#os.access "os.access")의 *mode* 매개 변수로 전달할 값입니다.

**os.chdir(*path*)**
  현재 작업 디렉터리를 *path*로 변경합니다.

  이 함수는 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다. 기술자는 열려있는 파일이 아니라, 열려있는 디렉터리를 참조해야 합니다.

  이 함수는 [`OSError`](../builtins/exceptions.md#OSError "OSError")와 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError"), [`PermissionError`](../builtins/exceptions.md#PermissionError "PermissionError") 및 [`NotADirectoryError`](../builtins/exceptions.md#NotADirectoryError "NotADirectoryError")와 같은 서브 클래스를 발생시킬 수 있습니다.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chdir`을 발생시킵니다.

  더 보기

  진입할 때 현재 작업 디렉터리를 변경하고 빠져나갈 때 이전 디렉터리를 복원하는 [`contextlib.chdir()`](contextlib.md#contextlib.chdir "contextlib.chdir") 컨텍스트 관리자.

  버전 3.3에서 변경: 일부 플랫폼에서 *path* 를 파일 기술자로 지정하는 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.chflags(*path*, *flags*, *, *follow_symlinks=True*)**
  *path* 의 플래그를 숫자 *flags*로 설정합니다. *flags*는 다음 값들([`stat`](stat.md#module-stat "stat: Utilities for interpreting the results of os.stat(), os.lstat() and os.fstat().") 모듈에 정의된 대로)의 조합(비트별 OR)을 취할 수 있습니다:

  - [`stat.UF_NODUMP`](stat.md#stat.UF_NODUMP "stat.UF_NODUMP")
  - [`stat.UF_IMMUTABLE`](stat.md#stat.UF_IMMUTABLE "stat.UF_IMMUTABLE")
  - [`stat.UF_APPEND`](stat.md#stat.UF_APPEND "stat.UF_APPEND")
  - [`stat.UF_OPAQUE`](stat.md#stat.UF_OPAQUE "stat.UF_OPAQUE")
  - [`stat.UF_NOUNLINK`](stat.md#stat.UF_NOUNLINK "stat.UF_NOUNLINK")
  - [`stat.UF_COMPRESSED`](stat.md#stat.UF_COMPRESSED "stat.UF_COMPRESSED")
  - [`stat.UF_HIDDEN`](stat.md#stat.UF_HIDDEN "stat.UF_HIDDEN")
  - [`stat.SF_ARCHIVED`](stat.md#stat.SF_ARCHIVED "stat.SF_ARCHIVED")
  - [`stat.SF_IMMUTABLE`](stat.md#stat.SF_IMMUTABLE "stat.SF_IMMUTABLE")
  - [`stat.SF_APPEND`](stat.md#stat.SF_APPEND "stat.SF_APPEND")
  - [`stat.SF_NOUNLINK`](stat.md#stat.SF_NOUNLINK "stat.SF_NOUNLINK")
  - [`stat.SF_SNAPSHOT`](stat.md#stat.SF_SNAPSHOT "stat.SF_SNAPSHOT")

  이 함수는 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  `path`, `flags`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chflags`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에서 변경: *follow_symlinks* 매개변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.chmod(*path*, *mode*, *, *dir_fd=None*, *follow_symlinks=True*)**
  *path*의 모드를 숫자 *mode*로 변경합니다. *mode* 는 다음 값들([`stat`](stat.md#module-stat "stat: Utilities for interpreting the results of os.stat(), os.lstat() and os.fstat().") 모듈에 정의된 대로)이나 이들의 비트별 OR 조합을 취할 수 있습니다:

  - [`stat.S_ISUID`](stat.md#stat.S_ISUID "stat.S_ISUID")
  - [`stat.S_ISGID`](stat.md#stat.S_ISGID "stat.S_ISGID")
  - [`stat.S_ENFMT`](stat.md#stat.S_ENFMT "stat.S_ENFMT")
  - [`stat.S_ISVTX`](stat.md#stat.S_ISVTX "stat.S_ISVTX")
  - [`stat.S_IREAD`](stat.md#stat.S_IREAD "stat.S_IREAD")
  - [`stat.S_IWRITE`](stat.md#stat.S_IWRITE "stat.S_IWRITE")
  - [`stat.S_IEXEC`](stat.md#stat.S_IEXEC "stat.S_IEXEC")
  - [`stat.S_IRWXU`](stat.md#stat.S_IRWXU "stat.S_IRWXU")
  - [`stat.S_IRUSR`](stat.md#stat.S_IRUSR "stat.S_IRUSR")
  - [`stat.S_IWUSR`](stat.md#stat.S_IWUSR "stat.S_IWUSR")
  - [`stat.S_IXUSR`](stat.md#stat.S_IXUSR "stat.S_IXUSR")
  - [`stat.S_IRWXG`](stat.md#stat.S_IRWXG "stat.S_IRWXG")
  - [`stat.S_IRGRP`](stat.md#stat.S_IRGRP "stat.S_IRGRP")
  - [`stat.S_IWGRP`](stat.md#stat.S_IWGRP "stat.S_IWGRP")
  - [`stat.S_IXGRP`](stat.md#stat.S_IXGRP "stat.S_IXGRP")
  - [`stat.S_IRWXO`](stat.md#stat.S_IRWXO "stat.S_IRWXO")
  - [`stat.S_IROTH`](stat.md#stat.S_IROTH "stat.S_IROTH")
  - [`stat.S_IWOTH`](stat.md#stat.S_IWOTH "stat.S_IWOTH")
  - [`stat.S_IXOTH`](stat.md#stat.S_IXOTH "stat.S_IXOTH")

  이 함수는 [파일 기술자 지정](#path-fd), [디렉터리 기술자에 상대적인 경로](#dir-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  참고

  윈도우는 [`chmod()`](#os.chmod "os.chmod")를 지원하지만, 이를 통해 (`stat.S_IWRITE`와 `stat.S_IREAD` 상수나 해당 정숫값을 통해) 파일의 읽기 전용 플래그만 설정할 수 있습니다. 다른 모든 비트는 무시됩니다. 윈도우에서 *follow_symlinks*의 기본값은 `False`입니다.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  `path`, `mode`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chmod`를 발생시킵니다.

  버전 3.3에서 변경: *path*를 열린 파일 기술자로 지정하는 지원과 *dir_fd* 및 *follow_symlinks* 인자가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.13에서 변경: 윈도우에서 파일 기술자와 *follow_symlinks* 인자에 대한 지원이 추가되었습니다.

**os.chown(*path*, *uid*, *gid*, *, *dir_fd=None*, *follow_symlinks=True*)**
  *path* 의 소유자와 그룹 ID를 숫자 *uid* 와 *gid*로 변경합니다. ID 중 하나를 변경하지 않으려면, 그것을 -1로 설정하십시오.

  이 함수는 [파일 기술자 지정](#path-fd), [디렉터리 기술자에 상대적인 경로](#dir-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  숫자 ID 이외에 이름을 허용하는 고수준 함수는 [`shutil.chown()`](shutil.md#shutil.chown "shutil.chown")를 참조하십시오.

  `path`, `uid`, `gid`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chown`을 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  버전 3.3에서 변경: *path*를 열린 파일 기술자로 지정하는 지원과 *dir_fd* 및 *follow_symlinks* 인자가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 지원합니다.

**os.chroot(*path*)**
  현재 프로세스의 루트 디렉터리를 *path*로 변경합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.fchdir(*fd*)**
  현재 작업 디렉터리를 파일 기술자 *fd*가 나타내는 디렉터리로 변경합니다. 기술자는 열려있는 파일이 아니라 열려있는 디렉터리를 참조해야 합니다. 파이썬 3.3부터는, `os.chdir(fd)`와 같습니다.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chdir`을 발생시킵니다.

  [가용성](intro.md#availability): Unix.

**os.getcwd()**
  현재 작업 디렉터리를 나타내는 문자열을 반환합니다.

**os.getcwdb()**
  현재 작업 디렉터리를 나타내는 바이트열을 반환합니다.

  버전 3.8에서 변경: 이 함수는 이제 윈도우에서 ANSI 코드 페이지가 아닌 UTF-8 인코딩을 사용합니다: 이유는 [**PEP 529**](https://peps.python.org/pep-0529/)를 참조하십시오. 이 함수는 윈도우에서 더는 폐지되지 않습니다.

**os.lchflags(*path*, *flags*)**
  *path* 의 플래그를, [`chflags()`](#os.chflags "os.chflags") 처럼, 숫자 *flags*로 설정하지만, 심볼릭 링크를 따르지 않습니다. 파이썬 3.3부터는, `os.chflags(path, flags, follow_symlinks=False)`와 같습니다.

  `path`, `flags`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chflags`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.lchmod(*path*, *mode*)**
  *path* 모드를 숫자 *mode*로 변경합니다. path가 심볼릭 링크면, 이 함수는 타깃이 아닌 심볼릭 링크에 영향을 미칩니다. *mode*의 가능한 값은 [`chmod()`](#os.chmod "os.chmod") 문서를 참조하십시오. 파이썬 3.3부터는, `os.chmod(path, mode, follow_symlinks=False)`와 같습니다.

  `lchmod()`는 POSIX의 일부가 아니지만, 심볼릭 링크의 모드 변경이 지원되는 유닉스 구현에는 있을 수 있습니다.

  `path`, `mode`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chmod`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows, not Linux, FreeBSD >= 1.3, NetBSD >= 1.3, not OpenBSD

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.13에서 변경: 윈도우 지원이 추가되었습니다.

**os.lchown(*path*, *uid*, *gid*)**
  *path* 의 소유자와 그룹 ID를 숫자 *uid* 와 *gid*로 변경합니다. 이 함수는 심볼릭 링크를 따르지 않습니다. 파이썬 3.3부터는, `os.chown(path, uid, gid, follow_symlinks=False)`와 같습니다.

  `path`, `uid`, `gid`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.chown`을 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.link(*src*, *dst*, *, *src_dir_fd=None*, *dst_dir_fd=None*, *follow_symlinks=True*)**
  *src*를 가리키는 *dst* 라는 이름의 하드 링크를 만듭니다.

  이 함수는 *src_dir_fd* 및/또는 *dst_dir_fd*를 지정하여 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 제공하는 것과 [심볼릭 링크를 따르지 않는 것](#follow-symlinks)을 지원할 수 있습니다. 윈도우에서 *follow_symlinks*의 기본값은 `False`입니다.

  `src`, `dst`, `src_dir_fd`, `dst_dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.link`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.2에서 변경: 윈도우 지원이 추가되었습니다.

  버전 3.3에서 변경: *src_dir_fd*, *dst_dir_fd* 및 *follow_symlinks* 매개변수가 추가되었습니다.

  버전 3.6에서 변경: *src* 및 *dst*로 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.listdir(*path='.'*)**
  *path*에 의해 주어진 디렉터리에 있는 항목들의 이름을 담고 있는 리스트를 반환합니다. 리스트는 임의의 순서로 나열되며, 디렉터리에 존재하더라도 특수 항목 `'.'` 과 `'..'`는 포함하지 않습니다. 이 함수 호출 중에 디렉터리에서 파일이 제거되거나 추가되면, 해당 파일의 이름이 포함되는지는 지정되지 않습니다.

  *path*는 [경로류 객체](../glossary.md#term-path-like-object) 일 수 있습니다. *path* 가 `bytes` 형이면 (직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로), 반환되는 파일명도 `bytes` 형입니다; 다른 모든 상황에서는 형 `str`이 됩니다.

  이 함수는 또한 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다; 파일 기술자는 디렉터리를 참조해야 합니다.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.listdir`을 발생시킵니다.

  참고

  `str` 파일명을 `bytes`로 인코딩하려면, [`fsencode()`](#os.fsencode "os.fsencode")를 사용하십시오.

  더 보기

  [`scandir()`](#os.scandir "os.scandir") 함수는 파일 어트리뷰트 정보와 함께 디렉터리 항목을 반환하므로, 많은 일반적인 사용 사례에서 더 나은 성능을 제공합니다.

  버전 3.2에서 변경: *path* 매개 변수는 선택 사항이 되었습니다.

  버전 3.3에서 변경: *path*에 열린 파일 기술자를 지정하는 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.15에서 변경: `os.listdir(-1)`은 이제 현재 디렉터리를 나열하는 대신 `OSError(errno.EBADF)`로 실패합니다.

**os.listdrives()**
  윈도우 시스템의 드라이브 이름을 포함하는 리스트를 반환합니다.

  드라이브 이름은 일반적으로 `'C:\\'`와 같습니다. 모든 드라이브 이름이 볼륨과 연관되는 것은 아니며, 일부는 권한, 네트워크 연결 또는 미디어 누락을 포함한 다양한 이유로 액세스하지 못할 수 있습니다. 이 함수는 액세스 가능 여부를 검사하지 않습니다.

  드라이브 이름을 수집하는 동안 에러가 발생하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다.

  인자 없이 [감사 이벤트](sys.md#auditing) `os.listdrives`를 발생시킵니다.

  [가용성](intro.md#availability): Windows

  버전 3.12에 추가.

**os.listmounts(*volume*)**
  윈도우 시스템에 있는 볼륨의 마운트 지점을 포함하는 리스트를 반환합니다.

  *volume*은 [`os.listvolumes()`](#os.listvolumes "os.listvolumes")가 반환하는 것과 같은 GUID 경로로 표현되어야 합니다. 볼륨은 여러 위치에 마운트될 수도 있고 전혀 마운트되지 않을 수도 있습니다. 후자의 경우 리스트는 비어 있습니다. 볼륨과 연관되지 않은 마운트 지점은 이 함수가 반환하지 않습니다.

  이 함수가 반환하는 마운트 지점은 절대 경로이며 드라이브 이름보다 길 수 있습니다.

  볼륨을 인식할 수 없거나 경로를 수집하는 동안 에러가 발생하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  `volume`을 인자로 [감사 이벤트](sys.md#auditing) `os.listmounts`를 발생시킵니다.

  [가용성](intro.md#availability): Windows

  버전 3.12에 추가.

**os.listvolumes()**
  시스템에 있는 볼륨을 포함하는 리스트를 반환합니다.

  볼륨은 일반적으로 `\\?\Volume{xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx}\`와 같은 GUID 경로로 표현됩니다. 권한이 허용하면 보통 GUID 경로를 통해 파일에 액세스할 수 있습니다. 그러나 사용자는 일반적으로 GUID 경로에 익숙하지 않으므로, 이 함수의 권장되는 용도는 [`os.listmounts()`](#os.listmounts "os.listmounts")를 사용하여 마운트 지점을 조회하는 것입니다.

  볼륨을 수집하는 동안 에러가 발생하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있습니다.

  인자 없이 [감사 이벤트](sys.md#auditing) `os.listvolumes`를 발생시킵니다.

  [가용성](intro.md#availability): Windows

  버전 3.12에 추가.

**os.lstat(*path*, *, *dir_fd=None*)**
  주어진 경로에 대해 `lstat()` 시스템 호출과 동등한 작업을 수행합니다. [`stat()`](#os.stat "os.stat")과 유사하지만 심볼릭 링크를 따르지 않습니다. [`stat_result`](#os.stat_result "os.stat_result") 객체를 반환합니다.

  심볼릭 링크를 지원하지 않는 플랫폼에서, 이 함수는 [`stat()`](#os.stat "os.stat")의 별칭입니다.

  파이썬 3.3부터는, `os.stat(path, dir_fd=dir_fd, follow_symlinks=False)`와 같습니다.

  이 기능은 [디렉터리 기술자에 상대적인 경로](#dir-fd)도 지원할 수 있습니다.

  더 보기

  [`stat()`](#os.stat "os.stat") 함수.

  버전 3.2에서 변경: 윈도우 6.0 (Vista) 심볼릭 링크에 대한 지원이 추가되었습니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 윈도우에서, 이제 심볼릭 링크와 디렉터리 정션(directory junction)을 포함하는 다른 경로를 나타내는 재해석 지점(reparse point, 이름 서로게이트)을 엽니다. 다른 유형의 재해석 지점은 운영 체제에서 [`stat()`](#os.stat "os.stat")에서 처럼 결정됩니다.

**os.mkdir(*path*, *mode=0o777*, *, *dir_fd=None*)**
  숫자 모드 *mode*로 *path* 라는 디렉터리를 만듭니다.

  디렉터리가 이미 존재하면 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다. 경로의 부모 디렉터리가 존재하지 않으면 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")가 발생합니다.

  일부 시스템에서는, *mode*가 무시됩니다. 모드가 사용될 때, 현재 umask 값으로 먼저 마스킹합니다. 마지막 9비트 (즉, *mode* 의 8진 표현의 마지막 3자리 수) 이외의 비트가 설정되면, 그 의미는 플랫폼에 따라 다릅니다. 일부 플랫폼에서는, 이것들이 무시되며, 설정하려면 명시적으로 [`chmod()`](#os.chmod "os.chmod")를 호출해야 합니다.

  윈도우에서 `0o700` *mode*는 특별히 처리되어, 현재 사용자와 관리자만 액세스할 수 있도록 새 디렉터리에 액세스 제어를 적용합니다. *mode*의 다른 값은 무시됩니다.

  이 기능은 [디렉터리 기술자에 상대적인 경로](#dir-fd)도 지원할 수 있습니다.

  임시 디렉터리를 만들 수도 있습니다; [`tempfile`](tempfile.md#module-tempfile "tempfile: Generate temporary files and directories.") 모듈의 [`tempfile.mkdtemp()`](tempfile.md#tempfile.mkdtemp "tempfile.mkdtemp") 함수를 참조하십시오.

  `path`, `mode`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.mkdir`을 발생시킵니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.13에서 변경: 윈도우가 이제 `0o700` *mode*를 처리합니다.

**os.makedirs(*name*, *mode=0o777*, *exist_ok=False*, *, *parent_mode=None*)**
  재귀적 디렉터리 생성 함수. [`mkdir()`](#os.mkdir "os.mkdir")와 비슷하지만, 말단 디렉터리를 포함하는 데 필요한 모든 중간 수준 디렉터리들을 만듭니다.

  *mode* 매개변수는 마지막 디렉터리를 만들기 위해 [`mkdir()`](#os.mkdir "os.mkdir")로 전달됩니다; 어떻게 해석되는지는 [mkdir() 설명](#mkdir-modebits)을 참조하세요. 새로 만들어지는 부모 디렉터리의 파일 권한 비트를 설정하려면 [`makedirs()`](#os.makedirs "os.makedirs")를 호출하기 전에 umask를 설정할 수 있습니다. 기존 부모 디렉터리의 파일 권한 비트는 변경되지 않습니다.

  *exist_ok*가 `False`(기본값)이면, 대상 디렉터리가 이미 존재할 때 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다.

  *parent_mode*가 `None`이 아니면, 새로 만들어지는 중간 수준 디렉터리의 모드로 사용됩니다. *mode*와 마찬가지로 프로세스의 umask 값과 결합됩니다; [mkdir() 설명](#mkdir-modebits)을 참조하세요. 그렇지 않으면 중간 디렉터리는 기본 모드로 만들어지며, 이 역시 umask의 적용을 받습니다.

  참고

  [`makedirs()`](#os.makedirs "os.makedirs")는 생성할 경로 요소에 [`pardir`](#os.pardir "os.pardir")(예를 들어, 유닉스 시스템의 경우 “..”)이 포함되어 있으면 혼란해 할 수 있습니다.

  이 함수는 UNC 경로를 올바르게 처리합니다.

  `path`, `mode`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.mkdir`을 발생시킵니다.

  버전 3.2에서 변경: *exist_ok* 매개변수가 추가되었습니다.

  버전 3.4.1에서 변경: 파이썬 3.4.1 이전에는, *exist_ok* 가 `True`이고 디렉터리가 존재한다면, *mode* 가 기존 디렉터리의 모드와 일치하지 않을 때, [`makedirs()`](#os.makedirs "os.makedirs")는 여전히 에러를 발생시킵니다. 이 동작은 안전하게 구현할 수 없으므로, 파이썬 3.4.1에서 제거되었습니다. [bpo-21082](https://bugs.python.org/issue?@action=redirect&bpo=21082)를 참조하십시오.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.7에서 변경: *mode* 인자는 더는 새로 만들어지는 중간 수준 디렉터리의 파일 권한 비트에 영향을 주지 않습니다.

  버전 3.15에 추가: *parent_mode* 매개변수. (*mode*가 만들어지는 모든 디렉터리에 적용되던) 파이썬 3.6 및 이전 버전의 동작과 일치시키려면 `parent_mode=mode`를 전달하세요.

**os.mkfifo(*path*, *mode=0o666*, *, *dir_fd=None*)**
  숫자 모드 *mode*로 *path* 라는 이름의 FIFO(이름있는 파이프)를 만듭니다. 현재 umask 값으로 먼저 모드를 마스킹합니다.

  이 기능은 [디렉터리 기술자에 상대적인 경로](#dir-fd)도 지원할 수 있습니다.

  FIFO는 일반 파일처럼 액세스할 수 있는 파이프입니다. FIFO는 삭제될 때까지 존재합니다 (예를 들어 [`os.unlink()`](#os.unlink "os.unlink")로). 일반적으로, FIFO는 “클라이언트”와 “서버” 유형 프로세스 사이에서 랑데부로 사용됩니다: 서버는 FIFO를 읽기 용도로 열고, 클라이언트는 쓰기 용도로 엽니다. [`mkfifo()`](#os.mkfifo "os.mkfifo")가 FIFO를 열지는 않는다는 점에 유의하십시오 — 단지 랑데부 포인트를 생성합니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.mknod(*path*, *mode=0o600*, *device=0*, *, *dir_fd=None*)**
  *path*라는 이름의 파일 시스템 노드(파일, 장치 특수 파일 또는 이름 있는 파이프)를 만듭니다. *mode*는 사용할 권한과 만들 노드의 유형을 모두 지정하며, [`stat.S_IFREG`](stat.md#stat.S_IFREG "stat.S_IFREG"), [`stat.S_IFCHR`](stat.md#stat.S_IFCHR "stat.S_IFCHR"), [`stat.S_IFBLK`](stat.md#stat.S_IFBLK "stat.S_IFBLK") 및 [`stat.S_IFIFO`](stat.md#stat.S_IFIFO "stat.S_IFIFO") 중 하나와 결합(비트별 OR)됩니다. `stat.S_IFCHR`과 `stat.S_IFBLK`의 경우 *device*는 새로 만들어지는 장치 특수 파일을 정의하며(아마도 [`os.makedev()`](#os.makedev "os.makedev")를 사용하여), 그 외에는 무시됩니다.

  이 기능은 [디렉터리 기술자에 상대적인 경로](#dir-fd)도 지원할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.major(*device*, */*)**
  원시 장치 번호(보통 `stat`의 [`st_dev`](#os.stat_result.st_dev "os.stat_result.st_dev")나 [`st_rdev`](#os.stat_result.st_rdev "os.stat_result.st_rdev") 필드)에서 장치 주 번호를 추출합니다.

**os.minor(*device*, */*)**
  원시 장치 번호(보통 `stat`의 [`st_dev`](#os.stat_result.st_dev "os.stat_result.st_dev")나 [`st_rdev`](#os.stat_result.st_rdev "os.stat_result.st_rdev") 필드)에서 장치 부 번호를 추출합니다.

**os.makedev(*major*, *minor*, */*)**
  주 장치 번호와 부 장치 번호로 원시 장치 번호를 조립합니다.

**os.NODEV**
  존재하지 않는 장치.

  버전 3.15에 추가.

**os.pathconf(*path*, *name*)**
  이름있는 파일과 관련된 시스템 구성 정보를 반환합니다. *name* 은 조회할 구성 값을 지정합니다; 정의된 시스템 값의 이름인 문자열일 수 있습니다; 이 이름은 여러 표준(POSIX.1, 유닉스 95, 유닉스 98 및 기타)에서 지정됩니다. 일부 플랫폼은 추가적인 이름도 정의합니다. 호스트 운영 체제에 알려진 이름은 `pathconf_names` 딕셔너리에서 제공됩니다. 이 매핑에 포함되지 않은 구성 변수를 위해, *name*에 정수를 전달하는 것도 허용됩니다.

  *name* 이 문자열이고 알 수 없으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. *name*에 대한 특정 값이 호스트 시스템에서 지원되지 않으면, `pathconf_names`에 포함되어 있어도, 에러 번호가 [`errno.EINVAL`](errno.md#errno.EINVAL "errno.EINVAL")인 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  이 함수는 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.pathconf_names**
  [`pathconf()`](#os.pathconf "os.pathconf")와 [`fpathconf()`](#os.fpathconf "os.fpathconf")가 받아들이는 이름을 호스트 운영 체제에서 해당 이름에 대해 정의된 정숫값으로 매핑하는 딕셔너리. 이것은 시스템에 알려진 이름 집합을 판별하는 데 사용될 수 있습니다.

  [가용성](intro.md#availability): Unix.

**os.readlink(*path*, *, *dir_fd=None*)**
  심볼릭 링크가 가리키는 경로를 나타내는 문자열을 반환합니다. 결과는 절대 또는 상대 경로명일 수 있습니다; 상대 경로이면 `os.path.join(os.path.dirname(path), result)`를 사용하여 절대 경로명으로 변환할 수 있습니다.

  *path* 가 (직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로) 문자열 객체면, 결과도 문자열 객체가 되고, 호출은 UnicodeDecodeError를 발생시킬 수 있습니다. *path* 가 (직접 또는 간접적으로) 바이트열 객체면, 결과는 바이트열 객체가 됩니다.

  이 기능은 [디렉터리 기술자에 상대적인 경로](#dir-fd)도 지원할 수 있습니다.

  링크를 포함할 수 있는 경로를 결정(resolve)하려고 할 때, [`realpath()`](os.path.md#os.path.realpath "os.path.realpath")를 사용하여 재귀와 플랫폼 차이를 올바르게 처리하십시오.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.2에서 변경: 윈도우 6.0 (Vista) 심볼릭 링크에 대한 지원이 추가되었습니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: 유닉스에서 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 윈도우에서 [경로류 객체](../glossary.md#term-path-like-object)와 바이트열 객체를 받아들입니다.

  디렉터리 정션(directory junction)에 대한 지원이 추가되었고, 이전에 반환되던 선택적 “print name” 필드 대신 치환 경로(일반적으로 `\\?\` 접두사를 포함합니다)를 반환하도록 변경되었습니다.

**os.remove(*path*, *, *dir_fd=None*)**
  파일 *path*를 제거(삭제)합니다. *path*가 디렉터리이면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 디렉터리를 제거하려면 [`rmdir()`](#os.rmdir "os.rmdir")을 사용하세요. 파일이 존재하지 않으면 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")가 발생합니다.

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 지원할 수 있습니다.

  윈도우에서, 사용 중인 파일을 제거하려고 시도하면 예외가 발생합니다; 유닉스에서는 디렉터리 항목이 제거되지만, 원본 파일이 더는 사용되지 않을 때까지 파일에 할당된 저장 공간을 사용할 수 없습니다.

  이 함수는 의미 적으로 [`unlink()`](#os.unlink "os.unlink")와 같습니다.

  `path`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.remove`를 발생시킵니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.removedirs(*name*)**
  재귀적으로 디렉터리를 제거합니다. [`rmdir()`](#os.rmdir "os.rmdir") 처럼 동작하는데 다음과 같은 차이가 있습니다. 말단 디렉터리가 성공적으로 제거되면, [`removedirs()`](#os.removedirs "os.removedirs")는 에러가 발생할 때까지 *path*에 언급된 모든 상위 디렉터리를 연속적으로 제거하려고 합니다 (에러는 무시되는데, 이는 일반적으로 부모 디렉터리가 비어 있음을 뜻하기 때문입니다). 예를 들어, `os.removedirs('foo/bar/baz')`는 먼저 `'foo/bar/baz'` 디렉터리를 제거한 다음, `'foo/bar'` 및 `'foo'`가 비어 있으면 제거합니다. 말단 디렉터리를 성공적으로 제거할 수 없으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  `path`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.remove`를 발생시킵니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.rename(*src*, *dst*, *, *src_dir_fd=None*, *dst_dir_fd=None*)**
  파일 또는 디렉터리 *src*의 이름을 *dst*로 바꿉니다. *dst*가 존재하면, 많은 경우에 [`OSError`](../builtins/exceptions.md#OSError "OSError") 서브 클래스로 연산이 실패합니다:

  윈도우에서 *dst*가 존재하면 항상 [`FileExistsError`](../builtins/exceptions.md#FileExistsError "FileExistsError")가 발생합니다. *src*와 *dst*가 서로 다른 파일 시스템에 있으면 연산이 실패할 수 있습니다. 다른 파일 시스템으로의 이동을 지원하려면 [`shutil.move()`](shutil.md#shutil.move "shutil.move")를 사용하세요.

  유닉스에서 *src*가 파일이고 *dst*가 디렉터리이거나 그 반대이면, 각각 [`IsADirectoryError`](../builtins/exceptions.md#IsADirectoryError "IsADirectoryError")나 [`NotADirectoryError`](../builtins/exceptions.md#NotADirectoryError "NotADirectoryError")가 발생합니다. 둘 다 디렉터리이고 *dst*가 비어 있으면 *dst*는 조용히 대체됩니다. *dst*가 비어 있지 않은 디렉터리이면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 둘 다 파일이면, 사용자에게 권한이 있을 때 *dst*는 조용히 대체됩니다. *src*와 *dst*가 서로 다른 파일 시스템에 있으면 일부 유닉스 버전에서 연산이 실패할 수 있습니다. 성공하면 이름 변경은 원자적 연산입니다 (이는 POSIX 요구 사항입니다).

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 제공하도록 *src_dir_fd* 와/나 *dst_dir_fd* 를 지정하는 것을 지원할 수 있습니다.

  플랫폼에 무관하게 대상을 덮어쓰길 원하면, [`replace()`](#os.replace "os.replace")를 사용하십시오.

  `src`, `dst`, `src_dir_fd`, `dst_dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.rename`을 발생시킵니다.

  버전 3.3에서 변경: *src_dir_fd*와 *dst_dir_fd* 매개변수가 추가되었습니다.

  버전 3.6에서 변경: *src* 및 *dst*로 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.renames(*old*, *new*)**
  재귀적 디렉터리 또는 파일 이름 바꾸기 함수. [`rename()`](#os.rename "os.rename")처럼 작동하지만, 새 경로명이 유효하도록 만들기 위해 먼저 필요한 중간 디렉터리를 만드는 점이 다릅니다. 이름을 변경한 후에는, 이전 이름의 가장 오른쪽 경로 세그먼트에 해당하는 디렉터리를 [`removedirs()`](#os.removedirs "os.removedirs")를 사용하여 제거합니다.

  참고

  이 함수는 말단 디렉터리나 파일을 제거하는 데 필요한 권한이 없을 때, 새 디렉터리 구조를 만든 상태에서 실패할 수 있습니다.

  `src`, `dst`, `src_dir_fd`, `dst_dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.rename`을 발생시킵니다.

  버전 3.6에서 변경: *old* 와 *new* 에 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.replace(*src*, *dst*, *, *src_dir_fd=None*, *dst_dir_fd=None*)**
  파일이나 디렉터리 *src*의 이름을 *dst*로 바꿉니다. *dst*가 비어 있지 않은 디렉터리이면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. *dst*가 존재하고 파일이면, 사용자에게 권한이 있을 때 조용히 대체됩니다. *src*와 *dst*가 서로 다른 파일 시스템에 있으면 연산이 실패할 수 있습니다. 성공하면 이름 변경은 원자적 연산입니다 (이는 POSIX 요구 사항입니다).

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 제공하도록 *src_dir_fd* 와/나 *dst_dir_fd* 를 지정하는 것을 지원할 수 있습니다.

  `src`, `dst`, `src_dir_fd`, `dst_dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.rename`을 발생시킵니다.

  버전 3.3에 추가.

  버전 3.6에서 변경: *src* 및 *dst*로 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.rmdir(*path*, *, *dir_fd=None*)**
  디렉터리 *path*를 제거(삭제)합니다. 디렉터리가 존재하지 않거나 비어 있지 않으면 각각 [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")나 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다. 전체 디렉터리 트리를 제거하려면 [`shutil.rmtree()`](shutil.md#shutil.rmtree "shutil.rmtree")를 사용할 수 있습니다.

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 지원할 수 있습니다.

  `path`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.rmdir`을 발생시킵니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.scandir(*path='.'*)**
  *path*로 지정된 디렉터리 내의 항목에 대응하는 [`os.DirEntry`](#os.DirEntry "os.DirEntry") 객체의 이터레이터를 돌려줍니다. 항목은 임의의 순서로 제공되며, 특수 항목 `'.'` 및 `'..'`는 포함되지 않습니다. 이터레이터를 만든 후에 디렉터리에서 파일이 제거되거나 추가되면, 해당 파일의 항목이 포함되는지는 지정되지 않습니다.

  [`listdir()`](#os.listdir "os.listdir") 대신 [`scandir()`](#os.scandir "os.scandir")를 사용하면, 디렉터리를 검색할 때 운영 체제가 제공한다면 [`os.DirEntry`](#os.DirEntry "os.DirEntry") 객체가 파일 유형과 파일 어트리뷰트 정보를 제공하기 때문에, 이것들이 필요한 코드의 성능을 크게 개선할 수 있습니다. 모든 `os.DirEntry` 메서드가 시스템 호출을 수행할 수 있지만, 일반적으로 [`is_dir()`](#os.DirEntry.is_dir "os.DirEntry.is_dir") 및 [`is_file()`](#os.DirEntry.is_file "os.DirEntry.is_file")는 심볼릭 링크에 대해서만 시스템 호출을 요구합니다; [`os.DirEntry.stat()`](#os.DirEntry.stat "os.DirEntry.stat")는 유닉스에서 항상 시스템 호출을 요구하지만 윈도우에서는 심볼릭 링크에 대해서만 시스템 호출을 요구합니다.

  *path* 는 [경로류 객체](../glossary.md#term-path-like-object) 일 수 있습니다. *path* 가 (직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로) `bytes` 형이면, 각 [`os.DirEntry`](#os.DirEntry "os.DirEntry")의 [`name`](#os.DirEntry.name "os.DirEntry.name") 및 [`path`](#os.DirEntry.path "os.DirEntry.path") 어트리뷰트의 형은 `bytes`입니다. 다른 모든 상황에서는 형 `str`이 됩니다.

  이 함수는 또한 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다; 파일 기술자는 디렉터리를 참조해야 합니다.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.scandir`을 발생시킵니다.

  스레드 간에 [`scandir()`](#os.scandir "os.scandir") 이터레이터를 공유해도 이터레이터가 손상되지는 않지만, [경쟁 조건](../glossary.md#term-race-condition)의 영향을 받습니다. 각 스레드가 어떤 항목을 받는지는 지정되지 않으며, 다른 스레드가 이터레이션하는 동안 이터레이터를 닫으면 그 이터레이션이 일찍 끝납니다.

  [`scandir()`](#os.scandir "os.scandir") 이터레이터는 [컨텍스트 관리자](../glossary.md#term-context-manager) 프로토콜을 지원하고 다음과 같은 메서드를 제공합니다:

  **scandir.close()**
    이터레이터를 닫고 확보한 자원을 반납합니다.

    이터레이터가 [소진](../glossary.md#term-exhausted)되거나 가비지 수거될 때, 또는 이터레이션 중에 에러가 발생할 때 자동으로 호출됩니다. 그러나 명시적으로 호출하거나 [`with`](../reference/compound_stmts.md#with) 문을 사용하는 것이 좋습니다.

    버전 3.6에 추가.

  다음 예제는 주어진 *path*의 `'.'`로 시작하지 않는 모든 파일(디렉터리 제외)을 표시하기 위한 [`scandir()`](#os.scandir "os.scandir")의 간단한 사용을 보여줍니다. `entry.is_file()` 호출은 일반적으로 추가 시스템 호출을 하지 않습니다:

  ```python
  with os.scandir(path) as it:
      for entry in it:
          if not entry.name.startswith('.') and entry.is_file():
              print(entry.name)
  ```

  참고

  유닉스 기반 시스템에서 [`scandir()`](#os.scandir "os.scandir")은 시스템의 [opendir()](https://pubs.opengroup.org/onlinepubs/009695399/functions/opendir.html) 및 [readdir()](https://pubs.opengroup.org/onlinepubs/009695399/functions/readdir_r.html) 함수를 사용합니다. 윈도우에서는 Win32 [FindFirstFileW](https://msdn.microsoft.com/en-us/library/windows/desktop/aa364418(v=vs.85).aspx) 및 [FindNextFileW](https://msdn.microsoft.com/en-us/library/windows/desktop/aa364428(v=vs.85).aspx) 함수를 사용합니다.

  버전 3.5에 추가.

  버전 3.6에서 변경: [컨텍스트 관리자](../glossary.md#term-context-manager) 프로토콜과 [`close()`](#os.scandir.close "os.scandir.close") 메서드에 대한 지원이 추가되었습니다. [`scandir()`](#os.scandir "os.scandir") 이터레이터가 소진되지도 않고 명시적으로 닫히지도 않으면 파괴자에서 [`ResourceWarning`](../builtins/exceptions.md#ResourceWarning "ResourceWarning")이 발생합니다.

  이 함수는 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.7에서 변경: 유닉스에서 [파일 기술자](#path-fd)에 대한 지원이 추가되었습니다.

  버전 3.15에서 변경: `os.scandir(-1)`은 이제 현재 디렉터리를 나열하는 대신 `OSError(errno.EBADF)`로 실패합니다.

**class os.DirEntry**
  디렉터리 항목의 파일 경로와 다른 파일 어트리뷰트를 노출하기 위해 [`scandir()`](#os.scandir "os.scandir")에 의해 산출되는 객체.

  [`scandir()`](#os.scandir "os.scandir")는 추가 시스템 호출 없이 가능한 많은 정보를 제공합니다. `stat()` 또는 `lstat()` 시스템 호출이 이루어지면, `os.DirEntry` 객체는 결과를 캐시 합니다.

  `os.DirEntry` 인스턴스는 수명이 긴 데이터 구조에 저장하는 용도가 아닙니다; 파일 메타 데이터가 변경되었거나 [`scandir()`](#os.scandir "os.scandir")를 호출한 후 오랜 시간이 지났음을 안다면, `os.stat(entry.path)`를 호출하여 최신 정보를 가져오십시오.

  `os.DirEntry` 메서드는 운영 체제 시스템 호출을 할 수 있으므로, [`OSError`](../builtins/exceptions.md#OSError "OSError")를 일으킬 수도 있습니다. 에러에 대해 매우 세부적인 제어가 필요하면, `os.DirEntry` 메서드 중 하나를 호출할 때 `OSError`를 잡은 후 적절하게 처리할 수 있습니다.

  [경로류 객체](../glossary.md#term-path-like-object)로 직접 사용할 수 있도록, `os.DirEntry`는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 구현합니다.

  `DirEntry` 객체는 경로의 형([`str`](../builtins/stdtypes.md#str "str") 또는 [`bytes`](../builtins/stdtypes.md#bytes "bytes"))에 대해 [제네릭](typing.md#generics)입니다.

  `os.DirEntry` 인스턴스의 어트리뷰트 및 메서드는 다음과 같습니다:

  **name**
    [`scandir()`](#os.scandir "os.scandir") *path* 인자에 상대적인, 항목의 기본(base) 파일명.

    [`name`](#os.name "os.name") 어트리뷰트는 [`scandir()`](#os.scandir "os.scandir") *path* 인자가 `bytes` 형이면 `bytes` 고, 그렇지 않으면 `str` 입니다. 바이트열 파일명을 디코딩하려면 [`fsdecode()`](#os.fsdecode "os.fsdecode")를 사용하십시오.

  **path**
    항목의 경로 이름: `os.path.join(scandir_path, entry.name)`과 동등하며, 여기서 *scandir_path*는 원래 [`scandir()`](#os.scandir "os.scandir") *path* 인자입니다. 파일 이름을 제외하면 경로는 원래 `scandir()` 인자를 유지합니다. `scandir()` *path* 인자가 상대 경로였으면 [`path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 어트리뷰트도 상대 경로입니다. `scandir()` 이터레이터를 만든 후 현재 작업 디렉터리를 변경하면 이후 `path`를 사용할 때 다르게 해석될 수 있습니다. 일부 플랫폼에서는 원래 `scandir()` 인자가 열거에는 사용할 수 있지만 항목 이름과 결합하는 데는 사용할 수 없는 경우, 구성된 경로가 유효하지 않을 수 있습니다. `scandir()` *path* 인자가 [파일 기술자](#path-fd)였으면 `path` 어트리뷰트는 [`name`](#os.name "os.name") 어트리뷰트와 같습니다.

    [`path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 어트리뷰트는 [`scandir()`](#os.scandir "os.scandir") *path* 인자가 `bytes` 형이면 `bytes`고, 그렇지 않으면 `str` 입니다. 바이트열 파일명을 디코딩하려면 [`fsdecode()`](#os.fsdecode "os.fsdecode")를 사용하십시오.

  **inode()**
    항목의 아이노드(inode) 번호를 반환합니다.

    결과는 `os.DirEntry` 객체에 캐시 됩니다. 최신 정보를 가져오려면 `os.stat(entry.path, follow_symlinks=False).st_ino`를 사용하십시오.

    최초의 캐시 되지 않은 호출에서, 윈도우 에서는 시스템 호출이 필요하지만, 유닉스에서는 그렇지 않습니다.

  **is_dir(*, *follow_symlinks=True*)**
    이 항목이 디렉터리 또는 디렉터리를 가리키는 심볼릭 링크면 `True`를 반환합니다; 항목이 다른 종류의 파일이거나 다른 종류의 파일을 가리키면, 또는 더는 존재하지 않으면 `False`를 반환합니다.

    *follow_symlinks* 가 `False`면, 이 항목이 디렉터리일 때만 (심볼릭 링크를 따르지 않고) `True`를 반환합니다; 항목이 다른 종류의 파일이거나 더는 존재하지 않으면 `False`를 반환합니다.

    결과는 *follow_symlinks* 가 `True` 및 `False`일 때에 대해 별도로 `os.DirEntry` 객체에 캐시 됩니다. 최신 정보를 가져오려면, [`stat.S_ISDIR()`](stat.md#stat.S_ISDIR "stat.S_ISDIR")로 [`os.stat()`](#os.stat "os.stat")을 호출하십시오.

    최초의 캐시 되지 않은 호출에서, 대부분 시스템 호출이 필요하지 않습니다. 특히, 심볼릭 링크가 아니면, 윈도우나 유닉스 모두 시스템 호출이 필요하지 않은데, 네트워크 파일 시스템과 같이 `dirent.d_type == DT_UNKNOWN`를 반환하는 특정 유닉스 파일 시스템은 예외입니다. 항목이 심볼릭 링크면, *follow_symlinks* 가 `False`가 아닌 이상, 심볼릭 링크를 따르기 위해 시스템 호출이 필요합니다.

    이 메서드는, [`PermissionError`](../builtins/exceptions.md#PermissionError "PermissionError")와 같은, [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있지만, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")는 잡혀서 발생하지 않습니다.

  **is_file(*, *follow_symlinks=True*)**
    이 항목이 파일이나 파일을 가리키는 심볼릭 링크면 `True`를 반환합니다; 항목이 디렉터리 또는 다른 비 파일 항목이거나, 그런 것을 가리키거나, 더는 존재하지 않으면 `False`를 반환합니다.

    *follow_symlinks* 가 `False`면, 이 항목이 파일일 때만 (심볼릭 링크를 따르지 않고) `True`를 반환합니다; 항목이 디렉터리 나 다른 비 파일 항목이거나 더는 존재하지 않으면 `False`를 반환합니다.

    결과는 `os.DirEntry` 객체에 캐시 됩니다. 캐싱, 시스템 호출, 예외 발생은 [`is_dir()`](#os.DirEntry.is_dir "os.DirEntry.is_dir")과 같습니다.

  **is_symlink()**
    이 항목이 심볼릭 링크면 (망가졌다 하더라도) `True`를 반환합니다; 항목이 디렉터리 나 어떤 종류의 파일이거나 더는 존재하지 않으면 `False`를 반환합니다.

    결과는 `os.DirEntry` 객체에 캐시 됩니다. 최신 정보를 가져오려면 [`os.path.islink()`](os.path.md#os.path.islink "os.path.islink")를 호출하십시오.

    첫 번째, 캐시 되지 않은 호출에서는 시스템 호출이 필요하지 않습니다. 특히 윈도우 나 유닉스는 `dirent.d_type == DT_UNKNOWN`를 반환하는 특정 유닉스 파일 시스템 (예 : 네트워크 파일 시스템)을 제외하고는 시스템 호출이 필요하지 않습니다.

    이 메서드는, [`PermissionError`](../builtins/exceptions.md#PermissionError "PermissionError")와 같은, [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킬 수 있지만, [`FileNotFoundError`](../builtins/exceptions.md#FileNotFoundError "FileNotFoundError")는 잡혀서 발생하지 않습니다.

  **is_junction()**
    이 항목이 (깨졌더라도) 정션이면 `True`를 반환합니다; 항목이 일반 디렉터리, 모든 종류의 파일, 심볼릭 링크를 가리키거나 더는 존재하지 않으면 `False`를 반환합니다.

    결과는 `os.DirEntry` 객체에 캐시됩니다. 최신 정보를 가져오려면 [`os.path.isjunction()`](os.path.md#os.path.isjunction "os.path.isjunction")을 호출하세요.

    버전 3.12에 추가.

  **stat(*, *follow_symlinks=True*)**
    이 항목의 [`stat_result`](#os.stat_result "os.stat_result") 객체를 돌려줍니다. 이 메서드는 기본적으로 심볼릭 링크를 따릅니다; 심볼릭 링크를 stat 하려면, `follow_symlinks=False` 인자를 추가하십시오.

    유닉스에서, 이 메서드는 항상 시스템 호출을 요구합니다. 윈도우에서, *follow_symlinks* 가 `True`이고 항목이 재해석 지점(reparse point, 예를 들어, 심볼릭 링크나 디렉터리 정션(directory junction))일 때만 시스템 호출이 필요합니다.

    윈도우에서, [`stat_result`](#os.stat_result "os.stat_result")의 `st_ino`, `st_dev` 및 `st_nlink` 어트리뷰트는 항상 0으로 설정됩니다. 이러한 어트리뷰트를 얻으려면 [`os.stat()`](#os.stat "os.stat")을 호출하십시오.

    결과는 *follow_symlinks* 가 `True` 및 `False`일 때에 대해 별도로 `os.DirEntry` 객체에 캐시 됩니다. 최신 정보를 가져오려면, [`os.stat()`](#os.stat "os.stat")을 호출하십시오.

  `os.DirEntry`와 [`pathlib.Path`](pathlib.md#pathlib.Path "pathlib.Path")의 여러 어트리뷰트와 메서드 사이에는 좋은 대응 관계가 있음에 유의하세요. 특히 `name` 어트리뷰트는 같은 의미이며, `is_dir()`, `is_file()`, `is_symlink()`, `is_junction()` 및 `stat()` 메서드도 마찬가지입니다.

  버전 3.5에 추가.

  버전 3.6에서 변경: [`PathLike`](#os.PathLike "os.PathLike") 인터페이스에 대한 지원이 추가되었습니다. 윈도우에서 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 경로에 대한 지원이 추가되었습니다.

  버전 3.12에서 변경: stat 결과의 `st_ctime` 어트리뷰트는 윈도우에서 폐지되었습니다. 파일 생성 시간은 `st_birthtime`으로 적절하게 사용할 수 있으며, 향후 `st_ctime`은 0이나 (사용할 수 있으면) 메타 데이터 변경 시간을 반환하도록 변경될 수 있습니다.

**os.stat(*path*, *, *dir_fd=None*, *follow_symlinks=True*)**
  파일 또는 파일 기술자의 상태를 가져옵니다. 주어진 경로에 대해 `stat()` 시스템 호출과 같은 작업을 수행합니다. *path* 는 문자열이나 바이트열 – 직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로 – 또는 열린 파일 기술자로 지정될 수 있습니다. [`stat_result`](#os.stat_result "os.stat_result") 객체를 반환합니다.

  이 함수는 일반적으로 심볼릭 링크를 따릅니다; 심볼릭 링크를 stat 하려면, 인자 `follow_symlinks=False`를 추가하거나 [`lstat()`](#os.lstat "os.lstat")를 사용하십시오.

  이 함수는 [파일 기술자 지정](#path-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  윈도우에서, `follow_symlinks=False`를 전달하면 심볼릭 링크와 디렉터리 정션(directory junction)을 포함하는 모든 이름 서로게이트(name-surrogate) 재해석 지점(reparse point)을 따라가지 않습니다. 링크처럼 보이지 않거나 운영 체제에서 따라갈 수 없는 다른 유형의 재해석 지점은 직접 열립니다. 여러 링크 체인을 따라갈 때, 전체 탐색을 방해하는 비 링크 대신 원래 링크가 반환될 수 있습니다. 이 경우 최종 경로에 대한 stat 결과를 얻으려면, [`os.path.realpath()`](os.path.md#os.path.realpath "os.path.realpath") 함수를 사용하여 가능한 한 멀리 간 경로 이름을 확인한 다음 드 결과에 대해 [`lstat()`](#os.lstat "os.lstat")을 호출하십시오. 매달린(dangling) 심볼릭 링크나 정션 지점에는 적용되지 않고, 일반적인 예외가 발생합니다.

  예:

  ```python
  >>> import os
  >>> statinfo = os.stat('somefile.txt')
  >>> statinfo
  os.stat_result(st_mode=33188, st_ino=7876932, st_dev=234881026,
  st_nlink=1, st_uid=501, st_gid=501, st_size=264, st_atime=1297230295,
  st_mtime=1297230027, st_ctime=1297230027)
  >>> statinfo.st_size
  264
  ```

  더 보기

  [`fstat()`](#os.fstat "os.fstat") 및 [`lstat()`](#os.lstat "os.lstat") 함수.

  버전 3.3에서 변경: *dir_fd*와 *follow_symlinks* 매개변수와, 경로 대신 파일 기술자를 지정하는 기능이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 윈도우에서, 이제 운영 체제가 결정할 수 있는 모든 재해석 지점을 따라가고, `follow_symlinks=False`를 전달하면 모든 이름 서로게이트 재해석 지점을 따라가지 않습니다. 운영 체제가 따라갈 수 없는 재해석 지점에 도달하면, *stat*은 이제 에러를 발생시키는 대신 `follow_symlinks=False`가 지정된 것처럼 원래 경로에 대한 정보를 반환합니다.

**class os.stat_result**
  어트리뷰트가 대략 `stat` 구조체의 멤버에 해당하는 객체. [`os.stat()`](#os.stat "os.stat"), [`os.fstat()`](#os.fstat "os.fstat") 및 [`os.lstat()`](#os.lstat "os.lstat")의 결과에 사용됩니다.

  어트리뷰트:

  **st_mode**
    파일 모드: 파일 유형 및 파일 모드 비트 (사용 권한).

  **st_ino**
    플랫폼에 따라 다르지만, 0이 아니면, 지정된 값의 `st_dev`은 파일을 고유하게 식별합니다. 일반적으로:

    - 유닉스의 아이노드 번호,
    - 윈도우의 [파일 인덱스](https://msdn.microsoft.com/en-us/library/aa363788)

  **st_dev**
    이 파일이 있는 장치의 식별자.

  **st_nlink**
    하드 링크 수.

  **st_uid**
    파일 소유자의 사용자 식별자.

  **st_gid**
    파일 소유자의 그룹 식별자.

  **st_size**
    일반 파일 또는 심볼릭 링크면, 바이트 단위의 파일의 크기. 심볼릭 링크의 크기는 포함하고 있는 경로명의 길이이며, 끝나는 널 바이트는 포함하지 않습니다.

  타임스탬프:

  **st_atime**
    초 단위의 가장 최근의 액세스 시간.

  **st_mtime**
    초 단위의 가장 최근의 내용 수정 시간.

  **st_ctime**
    초 단위로 표현된 가장 최근의 메타 데이터 변경 시간.

    버전 3.12에서 변경: `st_ctime`은 윈도우에서 폐지되었습니다. 파일 생성 시간에는 `st_birthtime`을 사용하세요. 향후 `st_ctime`은 다른 플랫폼처럼 가장 최근의 메타 데이터 변경 시간을 포함하게 됩니다.

  **st_atime_ns**
    나노초 정수 단위의 가장 최근의 액세스 시간.

    버전 3.3에 추가.

  **st_mtime_ns**
    나노초 정수 단위의 가장 최근의 내용 수정 시간.

    버전 3.3에 추가.

  **st_ctime_ns**
    정수로 나노초 단위로 표현된 가장 최근의 메타 데이터 변경 시간.

    버전 3.3에 추가.

    버전 3.12에서 변경: `st_ctime_ns`는 윈도우에서 폐지되었습니다. 파일 생성 시간에는 `st_birthtime_ns`를 사용하세요. 향후 `st_ctime_ns`는 다른 플랫폼처럼 가장 최근의 메타 데이터 변경 시간을 포함하게 됩니다.

  **st_birthtime**
    초 단위로 표현된 파일 생성 시간. 이 어트리뷰트는 항상 사용할 수 있는 것은 아니며 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 발생시킬 수 있습니다.

    버전 3.12에서 변경: 이제 윈도우에서 `st_birthtime`을 사용할 수 있습니다.

  **st_birthtime_ns**
    정수로 나노초 단위로 표현된 파일 생성 시간. 이 어트리뷰트는 항상 사용할 수 있는 것은 아니며 [`AttributeError`](../builtins/exceptions.md#AttributeError "AttributeError")를 발생시킬 수 있습니다.

    버전 3.12에 추가.

  참고

  [`st_atime`](#os.stat_result.st_atime "os.stat_result.st_atime"), [`st_mtime`](#os.stat_result.st_mtime "os.stat_result.st_mtime"), [`st_ctime`](#os.stat_result.st_ctime "os.stat_result.st_ctime") 및 [`st_birthtime`](#os.stat_result.st_birthtime "os.stat_result.st_birthtime") 어트리뷰트의 정확한 의미와 해상도는 운영 체제와 파일 시스템에 따라 다릅니다. 예를 들어 FAT32 파일 시스템을 사용하는 윈도우 시스템에서 `st_mtime`은 2초 해상도이고, `st_atime`은 1일 해상도에 불과합니다. 자세한 내용은 운영 체제 설명서를 참조하세요.

  마찬가지로 [`st_atime_ns`](#os.stat_result.st_atime_ns "os.stat_result.st_atime_ns"), [`st_mtime_ns`](#os.stat_result.st_mtime_ns "os.stat_result.st_mtime_ns"), [`st_ctime_ns`](#os.stat_result.st_ctime_ns "os.stat_result.st_ctime_ns") 및 [`st_birthtime_ns`](#os.stat_result.st_birthtime_ns "os.stat_result.st_birthtime_ns")는 항상 나노초 단위로 표현되지만, 많은 시스템이 나노초 정밀도를 제공하지 않습니다. 나노초 정밀도를 제공하는 시스템에서도 [`st_atime`](#os.stat_result.st_atime "os.stat_result.st_atime"), [`st_mtime`](#os.stat_result.st_mtime "os.stat_result.st_mtime"), [`st_ctime`](#os.stat_result.st_ctime "os.stat_result.st_ctime") 및 [`st_birthtime`](#os.stat_result.st_birthtime "os.stat_result.st_birthtime")을 저장하는 데 사용되는 부동 소수점 객체는 그 전부를 보존할 수 없으므로 약간 부정확합니다. 정확한 타임스탬프가 필요하면 항상 `st_atime_ns`, `st_mtime_ns`, `st_ctime_ns` 및 `st_birthtime_ns`를 사용해야 합니다.

  (리눅스와 같은) 일부 유닉스 시스템에서는, 다음 어트리뷰트도 사용할 수 있습니다:

  **st_blocks**
    파일에 할당된 512-바이트 블록 수. 파일에 구멍이 있으면 [`st_size`](#os.stat_result.st_size "os.stat_result.st_size")/512보다 작을 수 있습니다.

  **st_blksize**
    효율적인 파일 시스템 I/O를 위해 “선호되는” 블록 크기. 더 작은 크기로 파일에 기록하면 비효율적인 읽기-수정-다시 쓰기가 발생할 수 있습니다.

  **st_rdev**
    아이노드 장치면 장치 유형.

  **st_flags**
    파일에 대한 사용자 정의 플래그.

  (FreeBSD와 같은) 다른 유닉스 시스템에서는, 다음 어트리뷰트를 사용할 수 있습니다 (그러나 root가 사용하려고 할 때만 채워질 수 있습니다):

  **st_gen**
    파일 생성 번호.

  Solaris 및 파생 상품에서, 다음 어트리뷰트도 사용할 수 있습니다:

  **st_fstype**
    파일을 포함하는 파일 시스템의 유형을 고유하게 식별하는 문자열.

  윈도우 시스템에서는, 다음 어트리뷰트도 사용할 수 있습니다:

  **st_file_attributes**
    윈도우 파일 속성: `GetFileInformationByHandle()`이 반환한 `BY_HANDLE_FILE_INFORMATION` 구조체의 `dwFileAttributes` 멤버. [`stat`](stat.md#module-stat "stat: Utilities for interpreting the results of os.stat(), os.lstat() and os.fstat().") 모듈의 `FILE_ATTRIBUTE_* <stat.FILE_ATTRIBUTE_ARCHIVE>` 상수를 참조하세요.

    버전 3.5에 추가.

  **st_reparse_tag**
    [`st_file_attributes`](#os.stat_result.st_file_attributes "os.stat_result.st_file_attributes")에 [`FILE_ATTRIBUTE_REPARSE_POINT`](stat.md#stat.FILE_ATTRIBUTE_REPARSE_POINT "stat.FILE_ATTRIBUTE_REPARSE_POINT")가 설정된 경우, 이 필드는 재해석 지점(reparse point)의 유형을 식별하는 태그를 포함합니다. [`stat`](stat.md#module-stat "stat: Utilities for interpreting the results of os.stat(), os.lstat() and os.fstat().") 모듈의 [`IO_REPARSE_TAG_*`](stat.md#stat.IO_REPARSE_TAG_SYMLINK "stat.IO_REPARSE_TAG_SYMLINK") 상수를 참조하세요.

  표준 모듈 [`stat`](stat.md#module-stat "stat: Utilities for interpreting the results of os.stat(), os.lstat() and os.fstat().")은 `stat` 구조체에서 정보를 추출하는 데 유용한 함수와 상수를 정의합니다. (윈도우에서는 일부 항목이 더미 값으로 채워집니다.)

  하위 호환성을 위해 [`stat_result`](#os.stat_result "os.stat_result") 인스턴스는 `stat` 구조체의 가장 중요한 (그리고 이식성 있는) 멤버를 제공하는 최소 10개 정수의 튜플로도 액세스할 수 있습니다. 순서는 [`st_mode`](#os.stat_result.st_mode "os.stat_result.st_mode"), [`st_ino`](#os.stat_result.st_ino "os.stat_result.st_ino"), [`st_dev`](#os.stat_result.st_dev "os.stat_result.st_dev"), [`st_nlink`](#os.stat_result.st_nlink "os.stat_result.st_nlink"), [`st_uid`](#os.stat_result.st_uid "os.stat_result.st_uid"), [`st_gid`](#os.stat_result.st_gid "os.stat_result.st_gid"), [`st_size`](#os.stat_result.st_size "os.stat_result.st_size"), [`st_atime`](#os.stat_result.st_atime "os.stat_result.st_atime"), [`st_mtime`](#os.stat_result.st_mtime "os.stat_result.st_mtime"), [`st_ctime`](#os.stat_result.st_ctime "os.stat_result.st_ctime")입니다. 일부 구현에서는 끝에 더 많은 항목이 추가될 수 있습니다. 이전 파이썬 버전과의 호환성을 위해 `stat_result`를 튜플로 액세스하면 항상 정수를 반환합니다.

  버전 3.5에서 변경: 윈도우는 이제 사용 가능할 때 파일 인덱스를 [`st_ino`](#os.stat_result.st_ino "os.stat_result.st_ino")로 반환합니다.

  버전 3.7에서 변경: Solaris/파생 제품에 [`st_fstype`](#os.stat_result.st_fstype "os.stat_result.st_fstype") 멤버를 추가했습니다.

  버전 3.8에서 변경: 윈도우에서 [`st_reparse_tag`](#os.stat_result.st_reparse_tag "os.stat_result.st_reparse_tag") 멤버를 추가했습니다.

  버전 3.8에서 변경: 윈도우에서 [`st_mode`](#os.stat_result.st_mode "os.stat_result.st_mode") 멤버는 이제 특수 파일을 적절하게 [`S_IFCHR`](stat.md#stat.S_IFCHR "stat.S_IFCHR"), [`S_IFIFO`](stat.md#stat.S_IFIFO "stat.S_IFIFO") 또는 [`S_IFBLK`](stat.md#stat.S_IFBLK "stat.S_IFBLK")로 식별합니다.

  버전 3.12에서 변경: 윈도우에서 [`st_ctime`](#os.stat_result.st_ctime "os.stat_result.st_ctime")은 폐지되었습니다. 결국에는 다른 플랫폼과의 일관성을 위해 마지막 메타 데이터 변경 시간을 포함하게 되지만, 지금은 여전히 생성 시간을 포함합니다. 생성 시간에는 [`st_birthtime`](#os.stat_result.st_birthtime "os.stat_result.st_birthtime")을 사용하세요.

  윈도우에서 [`st_ino`](#os.stat_result.st_ino "os.stat_result.st_ino")는 이제 파일 시스템에 따라 최대 128비트일 수 있습니다. 이전에는 64비트를 넘지 않았으며, 더 큰 파일 식별자는 임의로 압축되었습니다.

  윈도우에서 [`st_rdev`](#os.stat_result.st_rdev "os.stat_result.st_rdev")는 더는 값을 반환하지 않습니다. 이전에는 [`st_dev`](#os.stat_result.st_dev "os.stat_result.st_dev")와 같은 값을 포함했는데, 이는 잘못된 것이었습니다.

  윈도우에서 [`st_birthtime`](#os.stat_result.st_birthtime "os.stat_result.st_birthtime") 멤버가 추가되었습니다.

**os.statx(*path*, *mask*, *, *flags=0*, *dir_fd=None*, *follow_symlinks=True*)**
  주어진 경로에 `statx()` 시스템 호출을 수행하여 파일이나 파일 기술자의 상태를 가져옵니다.

  *path*는 [경로류 객체](../glossary.md#term-path-like-object)이거나 열린 파일 기술자입니다. *mask*는 조회할 정보를 지정하는 모듈 수준 [`STATX_*`](#os.STATX_TYPE "os.STATX_TYPE") 상수의 조합입니다. *flags*는 모듈 수준 [`AT_STATX_*`](#os.AT_STATX_FORCE_SYNC "os.AT_STATX_FORCE_SYNC") 상수 및/또는 [`AT_NO_AUTOMOUNT`](#os.AT_NO_AUTOMOUNT "os.AT_NO_AUTOMOUNT")의 조합입니다. [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask") 어트리뷰트가 실제로 조회된 정보(*mask*와 다를 수 있습니다)를 지정하는 [`statx_result`](#os.statx_result "os.statx_result") 객체를 반환합니다.

  이 함수는 [파일 기술자 지정하기](#path-fd), [디렉터리 기술자에 상대적인 경로](#dir-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원합니다.

  더 보기

  *[statx(2)](https://manpages.debian.org/statx(2))* 매뉴얼 페이지.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**class os.statx_result**
  [`os.statx()`](#os.statx "os.statx")가 반환하는 파일에 대한 정보.

  `statx_result`에는 다음 어트리뷰트가 있습니다:

  **stx_atime**
    초 단위의 가장 최근의 액세스 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_ATIME`](#os.STATX_ATIME "os.STATX_ATIME")이 없으면 `None`과 같습니다.

  **stx_atime_ns**
    나노초 정수 단위의 가장 최근의 액세스 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_ATIME`](#os.STATX_ATIME "os.STATX_ATIME")이 없으면 `None`과 같습니다.

  **stx_atomic_write_segments_max**
    찢어진 쓰기(torn write) 보호가 있는 직접 I/O의 최대 iovec 수.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_WRITE_ATOMIC`](#os.STATX_WRITE_ATOMIC "os.STATX_WRITE_ATOMIC")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.11.

  **stx_atomic_write_unit_max**
    찢어진 쓰기(torn write) 보호가 있는 직접 I/O의 최대 크기.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_WRITE_ATOMIC`](#os.STATX_WRITE_ATOMIC "os.STATX_WRITE_ATOMIC")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.11.

  **stx_atomic_write_unit_max_opt**
    찢어진 쓰기(torn write) 보호가 있는 직접 I/O의 최적화된 최대 크기.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_WRITE_ATOMIC`](#os.STATX_WRITE_ATOMIC "os.STATX_WRITE_ATOMIC")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.16.

  **stx_atomic_write_unit_min**
    찢어진 쓰기(torn write) 보호가 있는 직접 I/O의 최소 크기.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_WRITE_ATOMIC`](#os.STATX_WRITE_ATOMIC "os.STATX_WRITE_ATOMIC")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.11.

  **stx_attributes**
    이 파일의 속성을 지정하는 [`STATX_ATTR_*`](stat.md#stat.STATX_ATTR_COMPRESSED "stat.STATX_ATTR_COMPRESSED") 상수의 비트 마스크.

  **stx_attributes_mask**
    [`stx_attributes`](#os.statx_result.stx_attributes "os.statx_result.stx_attributes")의 어떤 비트가 VFS와 파일 시스템에서 지원되는지 나타내는 마스크.

  **stx_blksize**
    효율적인 파일 시스템 I/O를 위해 “선호되는” 블록 크기. 더 작은 크기로 파일에 기록하면 비효율적인 읽기-수정-다시 쓰기가 발생할 수 있습니다.

  **stx_blocks**
    파일에 할당된 512바이트 블록의 수. 파일에 구멍이 있으면 [`stx_size`](#os.statx_result.stx_size "os.statx_result.stx_size")/512보다 작을 수 있습니다.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_BLOCKS`](#os.STATX_BLOCKS "os.STATX_BLOCKS")가 없으면 `None`과 같습니다.

  **stx_btime**
    초 단위로 표현된 파일 생성 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_BTIME`](#os.STATX_BTIME "os.STATX_BTIME")이 없으면 `None`과 같습니다.

  **stx_btime_ns**
    정수로 나노초 단위로 표현된 파일 생성 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_BTIME`](#os.STATX_BTIME "os.STATX_BTIME")이 없으면 `None`과 같습니다.

  **stx_ctime**
    초 단위로 표현된 가장 최근의 메타 데이터 변경 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_CTIME`](#os.STATX_CTIME "os.STATX_CTIME")이 없으면 `None`과 같습니다.

  **stx_ctime_ns**
    정수로 나노초 단위로 표현된 가장 최근의 메타 데이터 변경 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_CTIME`](#os.STATX_CTIME "os.STATX_CTIME")이 없으면 `None`과 같습니다.

  **stx_dev**
    이 파일이 있는 장치의 식별자.

  **stx_dev_major**
    이 파일이 있는 장치의 주 번호.

  **stx_dev_minor**
    이 파일이 있는 장치의 부 번호.

  **stx_dio_mem_align**
    직접 I/O 메모리 버퍼 정렬 요구 사항.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_DIOALIGN`](#os.STATX_DIOALIGN "os.STATX_DIOALIGN")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.1.

  **stx_dio_offset_align**
    직접 I/O 파일 오프셋 정렬 요구 사항.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_DIOALIGN`](#os.STATX_DIOALIGN "os.STATX_DIOALIGN")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.1.

  **stx_dio_read_offset_align**
    읽기를 위한 직접 I/O 파일 오프셋 정렬 요구 사항.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_DIO_READ_ALIGN`](#os.STATX_DIO_READ_ALIGN "os.STATX_DIO_READ_ALIGN")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.14.

  **stx_gid**
    파일 소유자의 그룹 식별자.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_GID`](#os.STATX_GID "os.STATX_GID")가 없으면 `None`과 같습니다.

  **stx_ino**
    아이 노드(inode) 번호.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_INO`](#os.STATX_INO "os.STATX_INO")가 없으면 `None`과 같습니다.

  **stx_mask**
    조회된 정보를 지정하는 [`STATX_*`](#os.STATX_TYPE "os.STATX_TYPE") 상수의 비트 마스크로, 요청한 것과 다를 수 있습니다.

  **stx_mnt_id**
    마운트 식별자.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_MNT_ID`](#os.STATX_MNT_ID "os.STATX_MNT_ID")가 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 5.8.

  **stx_mode**
    파일 모드: 파일 유형 및 파일 모드 비트 (사용 권한).

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_TYPE | STATX_MODE`](#os.STATX_TYPE "os.STATX_TYPE")가 없으면 `None`과 같습니다.

  **stx_mtime**
    초 단위의 가장 최근의 내용 수정 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_MTIME`](#os.STATX_MTIME "os.STATX_MTIME")이 없으면 `None`과 같습니다.

  **stx_mtime_ns**
    나노초 정수 단위의 가장 최근의 내용 수정 시간.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_MTIME`](#os.STATX_MTIME "os.STATX_MTIME")이 없으면 `None`과 같습니다.

  **stx_nlink**
    하드 링크 수.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_NLINK`](#os.STATX_NLINK "os.STATX_NLINK")가 없으면 `None`과 같습니다.

  **stx_rdev**
    아이노드 장치면 장치 유형.

  **stx_rdev_major**
    이 파일이 나타내는 장치의 주 번호.

  **stx_rdev_minor**
    이 파일이 나타내는 장치의 부 번호.

  **stx_size**
    일반 파일 또는 심볼릭 링크면, 바이트 단위의 파일의 크기. 심볼릭 링크의 크기는 포함하고 있는 경로명의 길이이며, 끝나는 널 바이트는 포함하지 않습니다.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_SIZE`](#os.STATX_SIZE "os.STATX_SIZE")가 없으면 `None`과 같습니다.

  **stx_subvol**
    하위 볼륨 식별자.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_SUBVOL`](#os.STATX_SUBVOL "os.STATX_SUBVOL")이 없으면 `None`과 같습니다.

    [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28 and build-time kernel
    userspace API headers >= 6.10.

  **stx_uid**
    파일 소유자의 사용자 식별자.

    [`stx_mask`](#os.statx_result.stx_mask "os.statx_result.stx_mask")에 [`STATX_UID`](#os.STATX_UID "os.STATX_UID")가 없으면 `None`과 같습니다.

  더 보기

  *[statx(2)](https://manpages.debian.org/statx(2))* 매뉴얼 페이지.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**os.STATX_TYPE**

**os.STATX_MODE**

**os.STATX_NLINK**

**os.STATX_UID**

**os.STATX_GID**

**os.STATX_ATIME**

**os.STATX_MTIME**

**os.STATX_CTIME**

**os.STATX_INO**

**os.STATX_SIZE**

**os.STATX_BLOCKS**

**os.STATX_BASIC_STATS**

**os.STATX_BTIME**

**os.STATX_MNT_ID**

**os.STATX_DIOALIGN**

**os.STATX_MNT_ID_UNIQUE**

**os.STATX_SUBVOL**

**os.STATX_WRITE_ATOMIC**

**os.STATX_DIO_READ_ALIGN**
  [`os.statx()`](#os.statx "os.statx")의 *mask* 매개변수에 사용하는 비트 플래그. 이 플래그 중 일부는 [`statx_result`](#os.statx_result "os.statx_result")의 해당 멤버를 사용할 수 없는 경우에도 사용할 수 있습니다.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**os.AT_STATX_FORCE_SYNC**
  [`os.statx()`](#os.statx "os.statx") 함수에 대한 플래그. 비용이 많이 들더라도(예를 들어, 네트워크 파일 시스템에 있는 파일에 대해 서버와의 왕복이 필요한 경우) 커널이 최신 정보를 반환하도록 요청합니다.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**os.AT_STATX_DONT_SYNC**
  [`os.statx()`](#os.statx "os.statx") 함수에 대한 플래그. 가능하면 커널이 캐시된 정보를 반환하도록 요청합니다.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**os.AT_STATX_SYNC_AS_STAT**
  [`os.statx()`](#os.statx "os.statx") 함수에 대한 플래그. 이 플래그는 `0`으로 정의되어 있어서 아무런 효과가 없지만, [`AT_STATX_FORCE_SYNC`](#os.AT_STATX_FORCE_SYNC "os.AT_STATX_FORCE_SYNC")와 [`AT_STATX_DONT_SYNC`](#os.AT_STATX_DONT_SYNC "os.AT_STATX_DONT_SYNC") 중 어느 것도 전달하지 않음을 명시적으로 나타내는 데 사용할 수 있습니다. 다른 두 플래그가 없으면 커널은 일반적으로 [`os.stat()`](#os.stat "os.stat")이 반환하는 것만큼 최신인 정보를 반환합니다.

  [가용성](intro.md#availability): Linux >= 4.11 with glibc >= 2.28.

  버전 3.15에 추가.

**os.AT_NO_AUTOMOUNT**
  경로의 마지막 구성 요소가 자동 마운트 지점이면, 자동 마운트를 수행하는 대신 자동 마운트 지점에 대해 작동합니다. 리눅스에서 [`os.stat()`](#os.stat "os.stat"), [`os.fstat()`](#os.fstat "os.fstat") 및 [`os.lstat()`](#os.lstat "os.lstat")은 항상 이렇게 동작합니다.

  [가용성](intro.md#availability): Linux.

  버전 3.15에 추가.

**os.statvfs(*path*)**
  주어진 경로에 대해 *[statvfs(3)](https://manpages.debian.org/statvfs(3))* 시스템 호출을 수행합니다. 반환 값은 [`statvfs_result`](#os.statvfs_result "os.statvfs_result")이며, 그 어트리뷰트는 주어진 경로의 파일 시스템을 설명하고 `statvfs` 구조체의 멤버에 해당합니다.

  이 함수는 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에서 변경: *path*에 열린 파일 기술자를 지정하는 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**class os.statvfs_result**
  [`os.statvfs()`](#os.statvfs "os.statvfs")와 [`os.fstatvfs()`](#os.fstatvfs "os.fstatvfs")가 반환하는 파일 시스템 통계. 자세한 내용은 *[statvfs(3)](https://manpages.debian.org/statvfs(3))*을 참조하세요.

  **f_bsize**
    블록 크기.

  **f_frsize**
    프래그먼트 크기.

  **f_blocks**
    파일 시스템이 포함할 수 있는 [`f_frsize`](#os.statvfs_result.f_frsize "os.statvfs_result.f_frsize") 크기 블록의 수.

  **f_bfree**
    여유 블록의 수.

  **f_bavail**
    권한이 없는 사용자를 위한 여유 블록의 수.

  **f_files**
    파일 시스템이 포함할 수 있는 파일 항목(아이노드)의 수.

  **f_ffree**
    여유 파일 항목의 수.

  **f_favail**
    권한이 없는 사용자를 위한 여유 파일 항목의 수.

  **f_flag**
    마운트 플래그의 비트 마스크. 다음 플래그가 정의되어 있습니다: [`ST_RDONLY`](#os.ST_RDONLY "os.ST_RDONLY"), [`ST_NOSUID`](#os.ST_NOSUID "os.ST_NOSUID"), [`ST_NODEV`](#os.ST_NODEV "os.ST_NODEV"), [`ST_NOEXEC`](#os.ST_NOEXEC "os.ST_NOEXEC"), [`ST_SYNCHRONOUS`](#os.ST_SYNCHRONOUS "os.ST_SYNCHRONOUS"), [`ST_MANDLOCK`](#os.ST_MANDLOCK "os.ST_MANDLOCK"), [`ST_WRITE`](#os.ST_WRITE "os.ST_WRITE"), [`ST_APPEND`](#os.ST_APPEND "os.ST_APPEND"), [`ST_IMMUTABLE`](#os.ST_IMMUTABLE "os.ST_IMMUTABLE"), [`ST_NOATIME`](#os.ST_NOATIME "os.ST_NOATIME"), [`ST_NODIRATIME`](#os.ST_NODIRATIME "os.ST_NODIRATIME") 및 [`ST_RELATIME`](#os.ST_RELATIME "os.ST_RELATIME").

  **f_namemax**
    파일 시스템의 최대 파일 이름 길이. [윈도우 MAX_PATH](../using/windows.md#max-path)와 리눅스 *[pathname(7)](https://manpages.debian.org/pathname(7))*에 설명된 것 같은 OS별 제한이 있을 수 있습니다.

  **f_fsid**
    파일 시스템 ID.

    버전 3.7에 추가.

[`statvfs_result.f_flag`](#os.statvfs_result.f_flag "os.statvfs_result.f_flag")에서는 다음 플래그가 사용됩니다.

**os.ST_RDONLY**
  읽기 전용 파일 시스템.

  버전 3.2에 추가.

**os.ST_NOSUID**
  setuid/setgid 비트가 비활성화되었거나 지원되지 않습니다.

  버전 3.2에 추가.

**os.ST_NODEV**
  장치 특수 파일에 대한 액세스를 허용하지 않습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_NOEXEC**
  프로그램 실행을 허용하지 않습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_SYNCHRONOUS**
  쓰기가 즉시 동기화됩니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_MANDLOCK**
  파일 시스템에서 강제 록을 허용합니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_WRITE**
  파일/디렉터리/심볼릭 링크에 씁니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_APPEND**
  추가 전용 파일.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_IMMUTABLE**
  불변 파일.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_NOATIME**
  액세스 시간을 갱신하지 않습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_NODIRATIME**
  디렉터리 액세스 시간을 갱신하지 않습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.ST_RELATIME**
  mtime/ctime을 기준으로 atime을 갱신합니다.

  [가용성](intro.md#availability): Linux.

  버전 3.4에 추가.

**os.supports_dir_fd**
  `os` 모듈의 어떤 함수가 *dir_fd* 매개변수에 열린 파일 기술자를 받아들이는지 나타내는 [`set`](../builtins/stdtypes.md#set "set") 객체. 플랫폼마다 제공하는 기능이 다르며, 파이썬이 *dir_fd* 매개변수를 구현하는 데 사용하는 하부 기능을 파이썬이 지원하는 모든 플랫폼에서 사용할 수 있는 것은 아닙니다. 일관성을 위해, *dir_fd*를 지원할 수 있는 함수는 항상 이 매개변수를 지정할 수 있도록 허용하지만, 로컬에서 사용할 수 없을 때 이 기능을 사용하면 예외를 발생시킵니다. (*dir_fd*에 `None`을 지정하는 것은 모든 플랫폼에서 항상 지원됩니다.)

  특정 함수가 *dir_fd* 매개 변수로 열린 파일 기술자를 받아들이는지 확인하려면, `supports_dir_fd`에 `in` 연산자를 사용하십시오. 예를 들어, 이 표현식은 로컬 플랫폼에서 [`os.stat()`](#os.stat "os.stat")이 *dir_fd* 매개 변수로 열린 파일 기술자를 받아들이면 `True`로 평가됩니다:

  ```python
  os.stat in os.supports_dir_fd
  ```

  현재 *dir_fd* 매개 변수는 유닉스 플랫폼에서만 작동합니다; 어느 것도 윈도우에서 작동하지 않습니다.

  버전 3.3에 추가.

**os.supports_effective_ids**
  [`os.access()`](#os.access "os.access")가 로컬 플랫폼에서 *effective_ids* 매개 변수에 `True`를 지정하는 것을 허용하는지를 나타내는 [`set`](../builtins/stdtypes.md#set "set") 객체. (*effective_ids*에 `False`를 지정하는 것은 모든 플랫폼에서 항상 지원됩니다.) 로컬 플랫폼이 지원하면, 컬렉션에 `os.access()`가 포함됩니다; 그렇지 않으면 비어있게 됩니다.

  이 표현식은 로컬 플랫폼에서 [`os.access()`](#os.access "os.access")가 `effective_ids=True`를 지원하면 `True`로 평가됩니다:

  ```python
  os.access in os.supports_effective_ids
  ```

  현재 *effective_ids* 는 유닉스 플랫폼에서만 지원됩니다; 윈도우에서는 작동하지 않습니다.

  버전 3.3에 추가.

**os.supports_fd**
  `os` 모듈의 어떤 함수가 로컬 플랫폼에서 *path* 매개변수를 열린 파일 기술자로 지정하도록 허용하는지 나타내는 [`set`](../builtins/stdtypes.md#set "set") 객체. 플랫폼마다 제공하는 기능이 다르며, 파이썬이 열린 파일 기술자를 *path* 인자로 받아들이는 데 사용하는 하부 기능을 파이썬이 지원하는 모든 플랫폼에서 사용할 수 있는 것은 아닙니다.

  특정 함수가 *path* 매개 변수에 열린 파일 기술자를 지정할 수 있도록 허용하는지를 판단하려면, `supports_fd`에 `in` 연산자를 사용하십시오. 예를 들어, 이 표현식은 로컬 플랫폼에서 [`os.chdir()`](#os.chdir "os.chdir")가 *path*로 열린 파일 기술자를 받아들이면 `True`로 평가됩니다:

  ```python
  os.chdir in os.supports_fd
  ```

  버전 3.3에 추가.

**os.supports_follow_symlinks**
  `os` 모듈의 어떤 함수가 로컬 플랫폼에서 *follow_symlinks* 매개변수로 `False`를 받아들이는지 나타내는 [`set`](../builtins/stdtypes.md#set "set") 객체. 플랫폼마다 제공하는 기능이 다르며, 파이썬이 *follow_symlinks*를 구현하는 데 사용하는 하부 기능을 파이썬이 지원하는 모든 플랫폼에서 사용할 수 있는 것은 아닙니다. 일관성을 위해, *follow_symlinks*를 지원할 수 있는 함수는 항상 이 매개변수를 지정할 수 있도록 허용하지만, 로컬에서 사용할 수 없을 때 이 기능을 사용하면 예외를 발생시킵니다. (*follow_symlinks*에 `True`를 지정하는 것은 모든 플랫폼에서 항상 지원됩니다.)

  특정 함수가 *follow_symlinks* 매개 변수로 `False`를 받아들이는지 확인하려면, `supports_follow_symlinks`에 `in` 연산자를 사용하십시오. 예를 들어, 이 표현식은 로컬 플랫폼에서 [`os.stat()`](#os.stat "os.stat")을 호출할 때 `follow_symlinks=False`를 지정할 수 있으면 `True`로 평가됩니다:

  ```python
  os.stat in os.supports_follow_symlinks
  ```

  버전 3.3에 추가.

**os.symlink(*src*, *dst*, *target_is_directory=False*, *, *dir_fd=None*)**
  *src를* 가리키는 *dst* 라는 이름의 심볼릭 링크를 만듭니다.

  *src* 매개변수는 링크의 대상(링크되는 파일이나 디렉터리)을 가리키고, *dst*는 만들어지는 링크의 이름입니다.

  윈도우에서, 심볼릭 링크는 파일이나 디렉터리를 나타내며, 동적으로 대상에 맞춰 변형되지 않습니다. 대상이 있으면, 일치하도록 심볼릭 링크의 유형이 만들어집니다. 그렇지 않으면, *target_is_directory* 가 `True` 면 심볼릭 링크가 디렉터리로 만들어지고, 그렇지 않으면 파일 심볼릭 링크(기본값)가 만들어집니다. 비 윈도우 플랫폼에서는 *target_is_directory* 가 무시됩니다.

  이 함수는 [디렉터리 기술자에 상대적인 경로](#dir-fd)를 지원할 수 있습니다.

  참고

  최신 버전의 윈도우 10에서, 개발자 모드가 활성화되면, 권한이 없는 계정이 심볼릭 링크를 만들 수 있습니다. 개발자 모드를 사용할 수 없거나 활성화되어 있지 않으면, *SeCreateSymbolicLinkPrivilege* 권한이 필요하거나, 프로세스를 관리자로 실행해야 합니다.

  권한이 없는 사용자가 함수를 호출하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  `src`, `dst`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.symlink`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows.

  이 함수는 WASI에서 제한됩니다. 자세한 정보는 [웹어셈블리 플랫폼](intro.md#wasm-availability)를 참조하세요.

  버전 3.2에서 변경: 윈도우 6.0 (Vista) 심볼릭 링크에 대한 지원이 추가되었습니다.

  버전 3.3에서 변경: *dir_fd* 매개변수가 추가되었으며, 이제 윈도우 이외의 플랫폼에서 *target_is_directory*를 허용합니다.

  버전 3.6에서 변경: *src* 및 *dst*로 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.8에서 변경: 개발자 모드가 있는 윈도우에서 권한 상승 없는(unelevated) 심볼릭 링크에 대한 지원이 추가되었습니다.

**os.sync()**
  디스크에 모든 것을 쓰도록 강제합니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

**os.truncate(*path*, *length*)**
  최대 *length* 바이트가 되도록 *path*에 해당하는 파일을 자릅니다.

  이 함수는 [파일 기술자 지정](#path-fd)을 지원할 수 있습니다.

  `path`, `length`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.truncate`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.3에 추가.

  버전 3.5에서 변경: 윈도우 지원 추가

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.unlink(*path*, *, *dir_fd=None*)**
  파일 *path*를 제거(삭제)합니다. 이 함수는 의미상 [`remove()`](#os.remove "os.remove")와 같습니다; `unlink` 라는 이름은 전통적인 유닉스 이름입니다. 자세한 내용은 `remove()` 설명서를 참조하십시오.

  `path`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.remove`를 발생시킵니다.

  버전 3.3에서 변경: *dir_fd* 매개 변수가 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.utime(*path*, *times=None*, *, [*ns*, ]*dir_fd=None*, *follow_symlinks=True*)**
  *path*로 지정된 파일의 액세스 및 수정 시간을 설정합니다.

  [`utime()`](#os.utime "os.utime")은 *times* 과 *ns* 라는 두 개의 선택적 매개 변수를 취합니다. *path*에 설정할 시간을 지정하며 다음과 같이 사용됩니다:

  - *ns* 가 지정되면, `(atime_ns, mtime_ns)` 형식의 2-튜플이어야 하며, 각 멤버는 나노초를 나타내는 int입니다.
  - *times*가 `None`이 아니면 `\ (atime, mtime)` 형식의 2-튜플이어야 하며, 각 멤버는 초를 나타내는 실수이고 나노초로 내림됩니다.
  - *times* 가 `None`이고 *ns* 가 지정되지 않으면, `ns=(atime_ns, mtime_ns)`를 지정하는 것과 같은데, 두 시간 모두 현재 시각입니다.

  *times* 와 *ns*에 모두 튜플을 지정하는 것은 에러입니다.

  여기서 설정한 정확한 시간이 후속 [`stat()`](#os.stat "os.stat") 호출에서 반환되지 않을 수 있음에 유의하세요. 이는 운영 체제가 액세스 및 수정 시간을 기록하는 해상도에 따라 다릅니다; `stat()`을 참조하세요. 정확한 시간을 보존하는 가장 좋은 방법은 `os.stat()` 결과 객체의 *st_atime_ns*와 *st_mtime_ns* 필드를 [`utime()`](#os.utime "os.utime")의 *ns* 매개변수와 함께 사용하는 것입니다.

  이 함수는 [파일 기술자 지정](#path-fd), [디렉터리 기술자에 상대적인 경로](#dir-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  `path`, `times`, `ns`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.utime`을 발생시킵니다.

  버전 3.3에서 변경: *path*에 열린 파일 기술자를 지정하는 것과 *dir_fd* , *follow_symlinks* 및 *ns* 매개 변수 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.15에서 변경: 정수나 부동 소수점 수뿐만 아니라 모든 실수를 *times*로 받아들입니다.

**os.walk(*top*, *topdown=True*, *onerror=None*, *followlinks=False*)**
  트리를 하향식 또는 상향식으로 탐색하여 디렉터리 트리에 있는 파일명을 생성합니다. 디렉터리 *top*을 루트로 하는 트리의 디렉터리(*top* 자체를 포함합니다)마다, 3-튜플 `(dirpath, dirnames, filenames)`를 산출합니다.

  *dirpath*는 문자열이며 디렉터리의 경로입니다. *dirnames*는 *dirpath*에 있는 하위 디렉터리 이름의 리스트입니다 (디렉터리에 대한 심볼릭 링크를 포함하고 `'.'`와 `'..'`는 제외합니다). *filenames*는 *dirpath*에 있는 디렉터리가 아닌 파일 이름의 리스트입니다. 리스트의 이름에는 경로 구성 요소가 포함되지 않음에 유의하세요. *dirpath*에 있는 파일이나 디렉터리의 (*top*으로 시작하는) 전체 경로를 얻으려면 `os.path.join(dirpath, name)`을 수행하세요. 리스트가 정렬되는지는 파일 시스템에 따라 다릅니다. 리스트를 생성하는 동안 *dirpath* 디렉터리에서 파일이 제거되거나 추가되면, 해당 파일의 이름이 포함되는지는 지정되지 않습니다.

  선택적 인자 *topdown* 이 `True`이거나 지정되지 않으면, 디렉터리에 대한 3-튜플은 하위 디렉터리에 대한 3-튜플이 생성되기 전에 생성됩니다 (디렉터리는 하향식으로 생성됩니다). *topdown* 이 `False`면, 모든 하위 디렉터리에 대한 3-튜플 다음에 디렉터리에 대한 3-튜플이 생성됩니다 (디렉터리가 상향식으로 생성됨). *topdown* 의 값에 상관없이, 디렉터리와 해당 하위 디렉터리의 튜플이 생성되기 전에 하위 디렉터리 목록이 조회됩니다.

  *topdown* 이 `True` 일 때, 호출자는 (아마도 [`del`](../reference/simple_stmts.md#del) 또는 슬라이스 대입을 사용하여) *dirnames* 리스트를 수정할 수 있으며, [`walk()`](#os.walk "os.walk")는 이름이 *dirnames* 남아있는 하위 디렉터리로만 재귀합니다; 검색을 가지치기하거나, 특정 방문 순서를 지정하거나, 심지어 `walk()`가 다시 시작하기 전에 호출자가 새로 만들거나 이름을 바꾼 디렉터리에 대해 `walk()`에 알릴 때도 사용할 수 있습니다. *topdown* 이 `False`일 때 *dirnames*를 수정하는 것은 walk의 동작에 영향을 주지 못하는데, 상향식 모드에서 *dirnames*의 디렉터리는 *dirpath* 자체가 생성되기 전에 생성되기 때문입니다.

  기본적으로, [`scandir()`](#os.scandir "os.scandir") 호출의 에러는 무시됩니다. 선택적 인자 *onerror* 가 지정되면, 함수여야 합니다; 하나의 인자 [`OSError`](../builtins/exceptions.md#OSError "OSError") 인스턴스로 호출됩니다. 에러를 보고하고 walk를 계속하도록 하거나, 예외를 발생시켜 walk를 중단할 수 있습니다. 파일명은 예외 객체의 `filename` 어트리뷰트로 제공됩니다.

  기본적으로, [`walk()`](#os.walk "os.walk")는 디렉터리로 해석되는 심볼릭 링크로 이동하지 않습니다. 지원하는 시스템에서, 심볼릭 링크가 가리키는 디렉터리를 방문하려면, *followlinks*를 `True`로 설정하십시오.

  참고

  심볼릭 링크가 자신의 부모 디렉터리를 가리킬 때, *followlinks*를 `True`로 설정하면 무한 재귀가 발생할 수 있음에 주의해야 합니다. [`walk()`](#os.walk "os.walk")는 이미 방문한 디렉터리를 추적하지 않습니다.

  참고

  상대 경로명을 전달할 때는, [`walk()`](#os.walk "os.walk")가 실행되는 도중 현재 작업 디렉터리를 변경하지 마십시오. `walk()`는 현재 디렉터리를 절대로 변경하지 않으며, 호출자도 마찬가지라고 가정합니다.

  이 예는 시작 디렉터리 아래의 각 디렉터리에서 디렉터리가 아닌 파일이 차지하는 바이트 수를 표시합니다. 단, `__pycache__` 하위 디렉터리 아래는 살펴보지 않습니다:

  ```python
  import os
  from os.path import join, getsize
  for root, dirs, files in os.walk('python/Lib/xml'):
      print(root, "consumes", end=" ")
      print(sum(getsize(join(root, name)) for name in files), end=" ")
      print("bytes in", len(files), "non-directory files")
      if '__pycache__' in dirs:
          dirs.remove('__pycache__')  # don't visit __pycache__ directories
  ```

  다음 예([`shutil.rmtree()`](shutil.md#shutil.rmtree "shutil.rmtree")의 간단한 구현)에서는, 트리를 상향식으로 탐색하는 것이 필수적입니다, [`rmdir()`](#os.rmdir "os.rmdir")는 비어 있지 않은 디렉터리를 삭제할 수 없습니다:

  ```python
  # Delete everything reachable from the directory named in "top",
  # assuming there are no symbolic links.
  # CAUTION:  This is dangerous!  For example, if top == '/', it
  # could delete all your disk files.
  import os
  for root, dirs, files in os.walk(top, topdown=False):
      for name in files:
          os.remove(os.path.join(root, name))
      for name in dirs:
          os.rmdir(os.path.join(root, name))
  os.rmdir(top)
  ```

  `top`, `topdown`, `onerror`, `followlinks`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.walk`를 발생시킵니다.

  버전 3.5에서 변경: 이 함수는 이제 [`os.listdir()`](#os.listdir "os.listdir") 대신 [`os.scandir()`](#os.scandir "os.scandir")를 호출하기 때문에, [`os.stat()`](#os.stat "os.stat") 호출 수를 줄여 더 빨라졌습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.fwalk(*top='.'*, *topdown=True*, *onerror=None*, *, *follow_symlinks=False*, *dir_fd=None*)**
  이 함수는 [`walk()`](#os.walk "os.walk")와 똑같이 동작합니다. 단, 4-튜플 `(dirpath, dirnames, filenames, dirfd)`를 산출하고 `dir_fd`를 지원합니다.

  *dirpath* , *dirnames* 및 *filenames* 은 [`walk()`](#os.walk "os.walk") 출력과 같고, *dirfd* 는 *dirpath* 디렉터리를 가리키는 파일 기술자입니다.

  이 함수는 항상 [디렉터리 기술자에 상대적인 경로](#dir-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원합니다. 하지만, 다른 함수와는 달리, *follow_symlinks*에 대한 [`fwalk()`](#os.fwalk "os.fwalk")의 기본값은 `False`임에 주의하십시오.

  참고

  [`fwalk()`](#os.fwalk "os.fwalk")는 다음 이터레이션 단계까지만 유효한 파일 기술자를 산출하기 때문에, 더 오래 유지하려면 복제해야 합니다 (예를 들어, [`dup()`](#os.dup "os.dup")로).

  이 예는 시작 디렉터리 아래의 각 디렉터리에서 디렉터리가 아닌 파일이 차지하는 바이트 수를 표시합니다. 단, `__pycache__` 하위 디렉터리 아래는 살펴보지 않습니다:

  ```python
  import os
  for root, dirs, files, rootfd in os.fwalk('python/Lib/xml'):
      print(root, "consumes", end=" ")
      print(sum([os.stat(name, dir_fd=rootfd).st_size for name in files]),
            end=" ")
      print("bytes in", len(files), "non-directory files")
      if '__pycache__' in dirs:
          dirs.remove('__pycache__')  # don't visit __pycache__ directories
  ```

  다음 예에서는, 트리를 상향식으로 탐색하는 것이 필수적입니다: [`rmdir()`](#os.rmdir "os.rmdir")는 비어 있지 않은 디렉터리를 삭제할 수 없습니다:

  ```python
  # Delete everything reachable from the directory named in "top",
  # assuming there are no symbolic links.
  # CAUTION:  This is dangerous!  For example, if top == '/', it
  # could delete all your disk files.
  import os
  for root, dirs, files, rootfd in os.fwalk(top, topdown=False):
      for name in files:
          os.unlink(name, dir_fd=rootfd)
      for name in dirs:
          os.rmdir(name, dir_fd=rootfd)
  ```

  `top`, `topdown`, `onerror`, `follow_symlinks`, `dir_fd`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.fwalk`를 발생시킵니다.

  [가용성](intro.md#availability): Unix.

  버전 3.3에 추가.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.7에서 변경: [`bytes`](../builtins/stdtypes.md#bytes "bytes") 경로에 대한 지원이 추가되었습니다.

**os.memfd_create(*name*[, *flags=os.MFD_CLOEXEC*])**
  익명 파일을 만들고 이를 가리키는 파일 기술자를 반환합니다. *flags*는 시스템에서 사용할 수 있는 `os.MFD_*` 상수(또는 이들의 비트별 OR 조합) 중 하나여야 합니다. 기본적으로, 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다.

  *name*에 제공된 이름은 파일명으로 사용되며 해당 심볼릭 링크의 대상으로 `/proc/self/fd/` 디렉터리에 표시됩니다. 표시된 이름에는 항상 `memfd:` 접두어가 붙으며 디버깅 목적으로만 사용됩니다. 이름은 파일 기술자의 동작에 영향을 미치지 않고, 여러 파일이 부작용 없이 같은 이름을 가질 수 있습니다.

  [가용성](intro.md#availability): Linux >= 3.17 with glibc >= 2.27.

  버전 3.8에 추가.

**os.MFD_CLOEXEC**

**os.MFD_ALLOW_SEALING**

**os.MFD_HUGETLB**

**os.MFD_HUGE_SHIFT**

**os.MFD_HUGE_MASK**

**os.MFD_HUGE_64KB**

**os.MFD_HUGE_512KB**

**os.MFD_HUGE_1MB**

**os.MFD_HUGE_2MB**

**os.MFD_HUGE_8MB**

**os.MFD_HUGE_16MB**

**os.MFD_HUGE_32MB**

**os.MFD_HUGE_256MB**

**os.MFD_HUGE_512MB**

**os.MFD_HUGE_1GB**

**os.MFD_HUGE_2GB**

**os.MFD_HUGE_16GB**
  이 플래그들은 [`memfd_create()`](#os.memfd_create "os.memfd_create")로 전달될 수 있습니다.

  [가용성](intro.md#availability): Linux >= 3.17 with glibc >= 2.27

  `MFD_HUGE*` 플래그는 리눅스 4.14부터만 사용할 수 있습니다.

  버전 3.8에 추가.

**os.eventfd(*initval*[, *flags=os.EFD_CLOEXEC*])**
  이벤트 파일 기술자를 만들고 반환합니다. 이 파일 기술자는 버퍼 크기 8을 사용하는 원시 [`read()`](#os.read "os.read")와 [`write()`](#os.write "os.write"), [`select()`](select.md#select.select "select.select"), [`poll()`](select.md#select.poll "select.poll") 등을 지원합니다. 자세한 정보는 매뉴얼 페이지 *[eventfd(2)](https://manpages.debian.org/eventfd(2))*를 참조하세요. 기본적으로 새 파일 기술자는 [상속 불가능](#fd-inheritance)합니다.

  *initval*은 이벤트 카운터의 초깃값입니다. 초깃값은 부호 없는 32비트 정수여야 합니다. 이벤트 카운터는 최댓값이 264-2인 부호 없는 64비트 정수이지만, 초깃값은 부호 없는 32비트 정수로 제한된다는 점에 유의하세요.

  *flags*는 [`EFD_CLOEXEC`](#os.EFD_CLOEXEC "os.EFD_CLOEXEC"), [`EFD_NONBLOCK`](#os.EFD_NONBLOCK "os.EFD_NONBLOCK") 및 [`EFD_SEMAPHORE`](#os.EFD_SEMAPHORE "os.EFD_SEMAPHORE")로 구성할 수 있습니다.

  [`EFD_SEMAPHORE`](#os.EFD_SEMAPHORE "os.EFD_SEMAPHORE")가 지정되고 이벤트 카운터가 0이 아니면, [`eventfd_read()`](#os.eventfd_read "os.eventfd_read")는 1을 반환하고 카운터를 1만큼 감소시킵니다.

  [`EFD_SEMAPHORE`](#os.EFD_SEMAPHORE "os.EFD_SEMAPHORE")가 지정되지 않고 이벤트 카운터가 0이 아니면, [`eventfd_read()`](#os.eventfd_read "os.eventfd_read")는 현재 이벤트 카운터 값을 반환하고 카운터를 0으로 재설정합니다.

  이벤트 카운터가 0이고 [`EFD_NONBLOCK`](#os.EFD_NONBLOCK "os.EFD_NONBLOCK")이 지정되지 않았으면, [`eventfd_read()`](#os.eventfd_read "os.eventfd_read")는 블록합니다.

  [`eventfd_write()`](#os.eventfd_write "os.eventfd_write")는 이벤트 카운터를 증가시킵니다. 쓰기 연산이 카운터를 264-2보다 큰 값으로 증가시키게 되면 쓰기가 블록합니다.

  예:

  ```python
  import os

  # semaphore with start value '1'
  fd = os.eventfd(1, os.EFD_SEMAPHORE | os.EFD_CLOEXEC)
  try:
      # acquire semaphore
      v = os.eventfd_read(fd)
      try:
          do_work()
      finally:
          # release semaphore
          os.eventfd_write(fd, v)
  finally:
      os.close(fd)
  ```

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.10에 추가.

**os.eventfd_read(*fd*)**
  [`eventfd()`](#os.eventfd "os.eventfd") 파일 기술자에서 값을 읽고 부호 없는 64비트 정수를 반환합니다. 이 함수는 *fd*가 `eventfd()`인지 확인하지 않습니다.

  [가용성](intro.md#availability): Linux >= 2.6.27

  버전 3.10에 추가.

**os.eventfd_write(*fd*, *value*)**
  [`eventfd()`](#os.eventfd "os.eventfd") 파일 기술자에 값을 더합니다. *value*는 부호 없는 64비트 정수여야 합니다. 이 함수는 *fd*가 `eventfd()`인지 확인하지 않습니다.

  [가용성](intro.md#availability): Linux >= 2.6.27

  버전 3.10에 추가.

**os.EFD_CLOEXEC**
  새 [`eventfd()`](#os.eventfd "os.eventfd") 파일 기술자에 close-on-exec 플래그를 설정합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27

  버전 3.10에 추가.

**os.EFD_NONBLOCK**
  새 [`eventfd()`](#os.eventfd "os.eventfd") 파일 기술자에 [`O_NONBLOCK`](#os.O_NONBLOCK "os.O_NONBLOCK") 상태 플래그를 설정합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27

  버전 3.10에 추가.

**os.EFD_SEMAPHORE**
  [`eventfd()`](#os.eventfd "os.eventfd") 파일 기술자에서의 읽기에 세마포어와 같은 의미를 제공합니다. 읽을 때 내부 카운터가 1만큼 감소합니다.

  [가용성](intro.md#availability): Linux >= 2.6.30

  버전 3.10에 추가.

### 타이머 파일 기술자

버전 3.13에 추가.

이 함수들은 리눅스의 *타이머 파일 기술자* API에 대한 지원을 제공합니다. 당연히 모두 리눅스에서만 사용할 수 있습니다.

**os.timerfd_create(*clockid*, */*, *, *flags=0*)**
  타이머 파일 기술자(*timerfd*)를 만들고 반환합니다.

  [`timerfd_create()`](#os.timerfd_create "os.timerfd_create")가 반환하는 파일 기술자는 다음을 지원합니다:

  - [`read()`](#os.read "os.read")
  - [`select()`](select.md#select.select "select.select")
  - [`poll()`](select.md#select.poll "select.poll")

  파일 기술자의 [`read()`](#os.read "os.read") 메서드는 버퍼 크기 8로 호출할 수 있습니다. 타이머가 이미 한 번 이상 만료되었으면, `read()`는 호스트의 엔디언으로 만료 횟수를 반환하며, `int.from_bytes(x, byteorder=sys.byteorder)`로 [`int`](../builtins/functions.md#int "int")로 변환할 수 있습니다.

  [`select()`](select.md#select.select "select.select")와 [`poll()`](select.md#select.poll "select.poll")을 사용하여 타이머가 만료되어 파일 기술자가 읽을 수 있게 될 때까지 기다릴 수 있습니다.

  *clockid*는 [`time`](time.md#module-time "time: Time access and conversions.") 모듈에 정의된 유효한 [시계 ID](time.md#time-clock-id-constants)여야 합니다:

  - [`time.CLOCK_REALTIME`](time.md#time.CLOCK_REALTIME "time.CLOCK_REALTIME")
  - [`time.CLOCK_MONOTONIC`](time.md#time.CLOCK_MONOTONIC "time.CLOCK_MONOTONIC")
  - [`time.CLOCK_BOOTTIME`](time.md#time.CLOCK_BOOTTIME "time.CLOCK_BOOTTIME")(timerfd_create의 경우 리눅스 3.15부터)

  *clockid*가 [`time.CLOCK_REALTIME`](time.md#time.CLOCK_REALTIME "time.CLOCK_REALTIME")이면, 설정 가능한 시스템 전체 실시간 시계가 사용됩니다. 시스템 시계가 변경되면 타이머 설정을 갱신해야 합니다. 시스템 시계가 변경될 때 타이머를 취소하려면 [`TFD_TIMER_CANCEL_ON_SET`](#os.TFD_TIMER_CANCEL_ON_SET "os.TFD_TIMER_CANCEL_ON_SET")을 참조하세요.

  *clockid*가 [`time.CLOCK_MONOTONIC`](time.md#time.CLOCK_MONOTONIC "time.CLOCK_MONOTONIC")이면, 설정할 수 없는 단조 증가 시계가 사용됩니다. 시스템 시계가 변경되더라도 타이머 설정은 영향을 받지 않습니다.

  *clockid*가 [`time.CLOCK_BOOTTIME`](time.md#time.CLOCK_BOOTTIME "time.CLOCK_BOOTTIME")이면, 시스템이 일시 중단된 시간을 포함한다는 점을 제외하고는 [`time.CLOCK_MONOTONIC`](time.md#time.CLOCK_MONOTONIC "time.CLOCK_MONOTONIC")과 같습니다.

  *flags* 값을 지정하여 파일 기술자의 동작을 수정할 수 있습니다. 다음 변수 중 어느 것이든 비트별 OR(`|` 연산자)로 결합하여 사용할 수 있습니다:

  - [`TFD_NONBLOCK`](#os.TFD_NONBLOCK "os.TFD_NONBLOCK")
  - [`TFD_CLOEXEC`](#os.TFD_CLOEXEC "os.TFD_CLOEXEC")

  [`TFD_NONBLOCK`](#os.TFD_NONBLOCK "os.TFD_NONBLOCK")이 플래그로 설정되지 않으면, [`read()`](#os.read "os.read")는 타이머가 만료될 때까지 블록합니다. 플래그로 설정되면 `read()`는 블록하지 않지만, 마지막 read 호출 이후 만료가 없었으면 `read()`는 `errno`가 [`errno.EAGAIN`](errno.md#errno.EAGAIN "errno.EAGAIN")으로 설정된 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  [`TFD_CLOEXEC`](#os.TFD_CLOEXEC "os.TFD_CLOEXEC")는 항상 파이썬이 자동으로 설정합니다.

  파일 기술자가 더는 필요하지 않으면 [`os.close()`](#os.close "os.close")로 닫아야 합니다. 그렇지 않으면 파일 기술자가 누수됩니다.

  더 보기

  *[timerfd_create(2)](https://manpages.debian.org/timerfd_create(2))* 매뉴얼 페이지.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.timerfd_settime(*fd*, */*, *, *flags=0*, *initial=0.0*, *interval=0.0*)**
  타이머 파일 기술자의 내부 타이머를 변경합니다. 이 함수는 [`timerfd_settime_ns()`](#os.timerfd_settime_ns "os.timerfd_settime_ns")와 같은 간격 타이머를 조작합니다.

  *fd*는 유효한 타이머 파일 기술자여야 합니다.

  *flags* 값을 지정하여 타이머의 동작을 수정할 수 있습니다. 다음 변수 중 어느 것이든 비트별 OR(`|` 연산자)로 결합하여 사용할 수 있습니다:

  - [`TFD_TIMER_ABSTIME`](#os.TFD_TIMER_ABSTIME "os.TFD_TIMER_ABSTIME")
  - [`TFD_TIMER_CANCEL_ON_SET`](#os.TFD_TIMER_CANCEL_ON_SET "os.TFD_TIMER_CANCEL_ON_SET")

  *initial*을 0(`0`)으로 설정하면 타이머가 비활성화됩니다. *initial*이 0보다 크면 타이머가 활성화됩니다. *initial*이 0보다 작으면 `errno`가 [`errno.EINVAL`](errno.md#errno.EINVAL "errno.EINVAL")로 설정된 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외를 발생시킵니다.

  기본적으로 타이머는 *initial* 초가 경과하면 작동합니다.

  그러나 [`TFD_TIMER_ABSTIME`](#os.TFD_TIMER_ABSTIME "os.TFD_TIMER_ABSTIME") 플래그가 설정되면, 타이머는 타이머의 시계([`timerfd_create()`](#os.timerfd_create "os.timerfd_create")의 *clockid*로 설정)가 *initial* 초에 도달할 때 작동합니다.

  타이머의 간격은 *interval* 실수로 설정됩니다. *interval*이 0이면 타이머는 최초 만료 시 한 번만 작동합니다. *interval*이 0보다 크면 이전 만료 이후 *interval* 초가 경과할 때마다 타이머가 작동합니다. *interval*이 0보다 작으면 `errno`가 [`errno.EINVAL`](errno.md#errno.EINVAL "errno.EINVAL")로 설정된 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  [`TFD_TIMER_CANCEL_ON_SET`](#os.TFD_TIMER_CANCEL_ON_SET "os.TFD_TIMER_CANCEL_ON_SET") 플래그가 [`TFD_TIMER_ABSTIME`](#os.TFD_TIMER_ABSTIME "os.TFD_TIMER_ABSTIME")과 함께 설정되고 이 타이머의 시계가 [`time.CLOCK_REALTIME`](time.md#time.CLOCK_REALTIME "time.CLOCK_REALTIME")이면, 실시간 시계가 불연속적으로 변경될 때 취소할 수 있는 것으로 타이머가 표시됩니다. 기술자 읽기는 [`errno.ECANCELED`](errno.md#errno.ECANCELED "errno.ECANCELED") 에러로 중단됩니다.

  리눅스는 시스템 시계를 UTC로 관리합니다. 일광 절약 시간 전환은 시간 오프셋만 변경하여 수행되며 불연속적인 시스템 시계 변경을 일으키지 않습니다.

  불연속적인 시스템 시계 변경은 다음 이벤트로 인해 발생합니다:

  - `settimeofday`
  - `clock_settime`
  - `date` 명령으로 시스템 날짜와 시간을 설정

  이 함수가 실행되기 전의 이전 타이머 상태에서 (`next_expiration`, `interval`)의 두 항목 튜플을 반환합니다.

  더 보기

  *[timerfd_create(2)](https://manpages.debian.org/timerfd_create(2))*, *[timerfd_settime(2)](https://manpages.debian.org/timerfd_settime(2))*, *[settimeofday(2)](https://manpages.debian.org/settimeofday(2))*, *[clock_settime(2)](https://manpages.debian.org/clock_settime(2))* 및 *[date(1)](https://manpages.debian.org/date(1))*.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.timerfd_settime_ns(*fd*, */*, *, *flags=0*, *initial=0*, *interval=0*)**
  [`timerfd_settime()`](#os.timerfd_settime "os.timerfd_settime")과 유사하지만, 시간을 나노초로 사용합니다. 이 함수는 `timerfd_settime()`과 같은 간격 타이머를 조작합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.timerfd_gettime(*fd*, */*)**
  부동 소수점 수의 두 항목 튜플 (`next_expiration`, `interval`)을 반환합니다.

  `next_expiration`은 [`TFD_TIMER_ABSTIME`](#os.TFD_TIMER_ABSTIME "os.TFD_TIMER_ABSTIME") 플래그의 설정 여부와 관계없이, 타이머가 다음에 작동할 때까지의 상대 시간을 나타냅니다.

  `interval`은 타이머의 간격을 나타냅니다. 0이면 타이머는 `next_expiration` 초가 경과한 후 한 번만 작동합니다.

  더 보기

  *[timerfd_gettime(2)](https://manpages.debian.org/timerfd_gettime(2))*

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.timerfd_gettime_ns(*fd*, */*)**
  [`timerfd_gettime()`](#os.timerfd_gettime "os.timerfd_gettime")과 유사하지만, 시간을 나노초로 반환합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.TFD_NONBLOCK**
  새 타이머 파일 기술자에 [`O_NONBLOCK`](#os.O_NONBLOCK "os.O_NONBLOCK") 상태 플래그를 설정하는 [`timerfd_create()`](#os.timerfd_create "os.timerfd_create") 함수에 대한 플래그. [`TFD_NONBLOCK`](#os.TFD_NONBLOCK "os.TFD_NONBLOCK")이 플래그로 설정되지 않으면 [`read()`](#os.read "os.read")가 블록합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.TFD_CLOEXEC**
  [`timerfd_create()`](#os.timerfd_create "os.timerfd_create") 함수에 대한 플래그. [`TFD_CLOEXEC`](#os.TFD_CLOEXEC "os.TFD_CLOEXEC")가 플래그로 설정되면 새 파일 기술자에 close-on-exec 플래그를 설정합니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.TFD_TIMER_ABSTIME**
  [`timerfd_settime()`](#os.timerfd_settime "os.timerfd_settime")과 [`timerfd_settime_ns()`](#os.timerfd_settime_ns "os.timerfd_settime_ns") 함수에 대한 플래그. 이 플래그가 설정되면 *initial*은 타이머 시계의 절댓값(유닉스 에포크 이후의 UTC 초 또는 나노초)으로 해석됩니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

**os.TFD_TIMER_CANCEL_ON_SET**
  [`TFD_TIMER_ABSTIME`](#os.TFD_TIMER_ABSTIME "os.TFD_TIMER_ABSTIME")과 함께 사용하는 [`timerfd_settime()`](#os.timerfd_settime "os.timerfd_settime")과 [`timerfd_settime_ns()`](#os.timerfd_settime_ns "os.timerfd_settime_ns") 함수에 대한 플래그. 하부 시계의 시간이 불연속적으로 변경되면 타이머가 취소됩니다.

  [가용성](intro.md#availability): Linux >= 2.6.27 with glibc >= 2.8

  버전 3.13에 추가.

### 리눅스 확장 어트리뷰트

버전 3.3에 추가.

이 함수들은 모두 리눅스에서만 사용 가능합니다.

**os.getxattr(*path*, *attribute*, *, *follow_symlinks=True*)**
  *path*의 확장 파일 시스템 어트리뷰트 *attribute*의 값을 반환합니다. *attribute* 는 bytes 또는 str(직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로)일 수 있습니다. str이면, 파일 시스템 인코딩으로 인코딩됩니다.

  이 함수는 [파일 기술자 지정](#path-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  `path`, `attribute`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.getxattr`을 발생시킵니다.

  버전 3.6에서 변경: *path* 및 *attribute*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.listxattr(*path=None*, *, *follow_symlinks=True*)**
  *path* 의 확장 파일 시스템 어트리뷰트 목록을 반환합니다. 목록의 어트리뷰트는 파일 시스템 인코딩으로 디코딩된 문자열로 표시됩니다. *path* 가 `None`이면, [`listxattr()`](#os.listxattr "os.listxattr")는 현재 디렉터리를 검사합니다.

  이 함수는 [파일 기술자 지정](#path-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.listxattr`을 발생시킵니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  버전 3.15에서 변경: `os.listxattr(-1)`은 이제 현재 디렉터리의 확장 어트리뷰트를 나열하는 대신 `OSError(errno.EBADF)`로 실패합니다.

**os.removexattr(*path*, *attribute*, *, *follow_symlinks=True*)**
  *path*에서 확장 파일 시스템 어트리뷰트 *attribute*를 제거합니다. *attribute*는 (직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로) 바이트열이나 문자열이어야 합니다. 문자열이면 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 인코딩됩니다.

  이 함수는 [파일 기술자 지정](#path-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  `path`, `attribute`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.removexattr`을 발생시킵니다.

  버전 3.6에서 변경: *path* 및 *attribute*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.setxattr(*path*, *attribute*, *value*, *flags=0*, *, *follow_symlinks=True*)**
  *path*의 확장 파일 시스템 어트리뷰트 *attribute*를 *value*로 설정합니다. *attribute*는 (직접 또는 [`PathLike`](#os.PathLike "os.PathLike") 인터페이스를 통해 간접적으로) NUL이 포함되지 않은 바이트열이나 문자열이어야 합니다. 문자열이면 [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)로 인코딩됩니다. *flags*는 [`XATTR_REPLACE`](#os.XATTR_REPLACE "os.XATTR_REPLACE")나 [`XATTR_CREATE`](#os.XATTR_CREATE "os.XATTR_CREATE")일 수 있습니다. `XATTR_REPLACE`가 주어지고 어트리뷰트가 존재하지 않으면 `ENODATA`가 발생합니다. `XATTR_CREATE`가 주어지고 어트리뷰트가 이미 존재하면 어트리뷰트가 만들어지지 않고 `EEXISTS`가 발생합니다.

  이 함수는 [파일 기술자 지정](#path-fd) 및 [심볼릭 링크를 따르지 않음](#follow-symlinks)을 지원할 수 있습니다.

  참고

  리눅스 커널 버전 2.6.39 미만의 버그로 인해 flags 인자가 일부 파일 시스템에서 무시되었습니다.

  `path`, `attribute`, `value`, `flags`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.setxattr`을 발생시킵니다.

  버전 3.6에서 변경: *path* 및 *attribute*에 대해 [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os.XATTR_SIZE_MAX**
  확장 어트리뷰트 값의 최대 크기입니다. 현재, 리눅스에서 64 KiB입니다.

**os.XATTR_CREATE**
  이것은 [`setxattr()`](#os.setxattr "os.setxattr")의 flags 인자를 위한 값입니다. 연산이 반드시 어트리뷰트를 새로 만들어야 함을 나타냅니다.

**os.XATTR_REPLACE**
  이것은 [`setxattr()`](#os.setxattr "os.setxattr")의 flags 인자를 위한 값입니다. 연산이 반드시 기존 어트리뷰트를 대체해야 함을 나타냅니다.

## 프로세스 관리

이 함수들은 프로세스를 만들고 관리하는데 사용될 수 있습니다.

다양한 [`exec*`](#os.execl "os.execl") 함수는 프로세스로 로드되는 새 프로그램에 대한 인자 목록을 받아들입니다. 각각의 경우에, 첫 번째 인자는 사용자가 명령 줄에 입력할 수 있는 인자가 아닌 프로그램 자체의 이름으로 새 프로그램에 전달됩니다. C 프로그래머에게, 이것은 프로그램의 `main()`에 전달된 `argv[0]`입니다. 예를 들어, `os.execv('/bin/echo', ['foo', 'bar'])`는 표준 출력에 `bar`만 인쇄합니다; `foo`는 무시되는 것처럼 보이게 됩니다.

**os.abort()**
  현재 프로세스에 [`SIGABRT`](signal.md#signal.SIGABRT "signal.SIGABRT") 시그널을 생성합니다. 유닉스에서 기본 동작은 코어 덤프를 생성하는 것입니다; 윈도우에서 프로세스는 즉시 종료 코드 `3`을 반환합니다. 이 함수를 호출해도 [`signal.signal()`](signal.md#signal.signal "signal.signal")로 `SIGABRT`에 등록된 파이썬 시그널 처리기는 호출되지 않는다는 점에 유의하세요.

**os.add_dll_directory(*path*)**
  DLL 검색 경로에 path를 추가합니다.

  이 검색 경로는 임포트된 확장 모듈의 종속성을 해결할 때(모듈 자체는 [`sys.path`](sys.md#sys.path "sys.path")를 통해 해결됩니다)와 [`ctypes`](ctypes.md#module-ctypes "ctypes: A foreign function library for Python.")에서도 사용됩니다.

  반환된 객체의 **close()**를 호출하거나 반환된 객체를 [`with`](../reference/compound_stmts.md#with) 문에서 사용하여 디렉터리를 제거하십시오.

  DLL이 로드되는 방법에 대한 자세한 내용은 [마이크로소프트 설명서](https://msdn.microsoft.com/44228cf2-6306-466c-8f16-f513cd3ba8b5)를 참조하십시오.

  `path`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.add_dll_directory`를 발생시킵니다.

  [가용성](intro.md#availability): Windows.

  버전 3.8에 추가: 이전 버전의 CPython은 현재 프로세스의 기본 동작을 사용하여 DLL을 해결(resolve)합니다. 이로 인해 때때로 `PATH`나 현재 작업 디렉터리를 검색하거나, `AddDllDirectory`와 같은 OS 함수가 효과가 없게 되는 것과 같은 일관성 없는 결과를 낳습니다.

  3.8에서는, 일관성을 보장하기 위해 이제 DLL이 로드되는 두 가지 기본 방법이 프로세스 전반의 동작을 명시적으로 재정의합니다. 라이브러리 갱신에 대한 정보는 [이식 주의 사항](https://docs.python.org/3.15/whatsnew/3.8.html#bpo-36085-whatsnew)을 참조하십시오.

**os.execl(*path*, *arg0*, *arg1*, *...*)**

**os.execle(*path*, *arg0*, *arg1*, *...*, *env*)**

**os.execlp(*file*, *arg0*, *arg1*, *...*)**

**os.execlpe(*file*, *arg0*, *arg1*, *...*, *env*)**

**os.execv(*path*, *args*)**

**os.execve(*path*, *args*, *env*)**

**os.execvp(*file*, *args*)**

**os.execvpe(*file*, *args*, *env*)**
  이 함수들은 모두 현재 프로세스를 대체해서 새로운 프로그램을 실행합니다; 반환되지 않습니다. 유닉스에서, 새로운 실행 파일이 현재 프로세스에 로드되고, 호출자와 같은 프로세스 ID를 갖게 됩니다. 에러는 [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외로 보고됩니다.

  현재 프로세스는 즉시 대체됩니다. 열린 파일 객체와 기술자는 플러시되지 않으므로, 이러한 열린 파일에 버퍼링된 데이터가 있을 수 있으면 [`exec*`](#os.execl "os.execl") 함수를 호출하기 전에 [`flush()`](io.md#io.IOBase.flush "io.IOBase.flush")나 [`os.fsync()`](#os.fsync "os.fsync")를 사용하여 플러시해야 합니다.

  [`exec*`](#os.execl "os.execl") 함수의 “l”과 “v” 변형은 명령 줄 인자가 전달되는 방식이 다릅니다. “l” 변형은 코드를 작성할 때 매개변수의 수가 고정되어 있으면 아마도 가장 쉽게 사용할 수 있습니다; 개별 매개변수는 단순히 `execl*()` 함수의 추가 매개변수가 됩니다. “v” 변형은 매개변수의 수가 가변적일 때 적합하며, 인자는 *args* 매개변수로 리스트나 튜플에 담아 전달됩니다. 어느 경우든 자식 프로세스에 대한 인자는 실행 중인 명령의 이름으로 시작해야 하지만, 강제되지는 않습니다.

  끝부분에 “p”가 포함된 변형([`execlp()`](#os.execlp "os.execlp"), [`execlpe()`](#os.execlpe "os.execlpe"), [`execvp()`](#os.execvp "os.execvp") 및 [`execvpe()`](#os.execvpe "os.execvpe"))은 `PATH` 환경 변수를 사용하여 프로그램 *file*을 찾습니다. (다음 단락에서 설명하는 [`exec*e`](#os.execl "os.execl") 변형 중 하나를 사용하여) 환경이 대체되는 경우, 새 환경이 `PATH` 변수의 소스로 사용됩니다. 다른 변형인 `execl()`, [`execle()`](#os.execle "os.execle"), [`execv()`](#os.execv "os.execv") 및 [`execve()`](#os.execve "os.execve")는 `PATH` 변수를 사용하여 실행 파일을 찾지 않습니다; *path*에는 적절한 절대 또는 상대 경로가 포함되어야 합니다. 일반 이름은 해석되지 않으므로, 상대 경로에는 윈도우에서도 적어도 하나의 슬래시가 포함되어야 합니다.

  [`execle()`](#os.execle "os.execle"), [`execlpe()`](#os.execlpe "os.execlpe"), [`execve()`](#os.execve "os.execve"), [`execvpe()`](#os.execvpe "os.execvpe")의 경우 (모두 “e”로 끝납니다), *env* 매개 변수는 새 프로세스의 환경 변수를 정의하는 데 사용되는 매핑이어야 합니다 (이것이 현재 프로세스의 환경 대신 사용됩니다); 함수 [`execl()`](#os.execl "os.execl"), [`execlp()`](#os.execlp "os.execlp"), [`execv()`](#os.execv "os.execv") 및 [`execvp()`](#os.execvp "os.execvp")는 모두 새 프로세스가 현재 프로세스의 환경을 상속하게 합니다.

  일부 플랫폼에서 [`execve()`](#os.execve "os.execve")의 경우, *path* 는 열린 파일 기술자로도 지정될 수 있습니다. 이 기능은 여러분의 플랫폼에서 지원되지 않을 수 있습니다; [`os.supports_fd`](#os.supports_fd "os.supports_fd")를 사용하여 사용할 수 있는지를 확인할 수 있습니다. 사용할 수 없을 때, 이를 사용하면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생합니다.

  `path`, `args`, `env`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.exec`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not Android, not iOS.

  버전 3.3에서 변경: [`execve()`](#os.execve "os.execve")의 *path*에 열린 파일 기술자를 지정하는 지원이 추가되었습니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

**os._exit(*n*)**
  상태 *n*으로 프로세스를 종료합니다. 클린업 처리기를 호출하거나, stdio 버퍼를 플러시 하거나 등등은 수행하지 않습니다.

  참고

  종료하는 표준적인 방법은 [`sys.exit(n)`](sys.md#sys.exit "sys.exit")입니다. `_exit()`는 일반적으로 [`fork()`](#os.fork "os.fork") 이후의 자식 프로세스에서만 사용해야 합니다.

필수 조건은 아니지만, 다음 종료 코드가 정의되어 있으며 [`_exit()`](#os._exit "os._exit")와 함께 사용할 수 있습니다. 이것은 메일 서버의 외부 명령 배달 프로그램과 같이 파이썬으로 작성된 시스템 프로그램에서 일반적으로 사용됩니다.

참고

약간의 차이점이 있어서, 이들 중 일부는 모든 유닉스 플랫폼에서 사용하지는 못할 수 있습니다. 이 상수는 하부 플랫폼에서 정의될 때만 정의됩니다.

**os.EX_OK**
  에러가 발생하지 않았음을 의미하는 종료 코드. 일부 플랫폼에서는 `EXIT_SUCCESS`의 정의된 값에서 가져올 수 있습니다. 일반적으로 값이 0입니다.

  [가용성](intro.md#availability): Unix, Windows.

**os.EX_USAGE**
  잘못된 개수의 인자가 제공된 경우처럼, 명령이 잘못 사용되었음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_DATAERR**
  입력 데이터가 잘못되었음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_NOINPUT**
  입력 파일이 없거나 읽을 수 없음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_NOUSER**
  지정된 사용자가 존재하지 않음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_NOHOST**
  지정된 호스트가 존재하지 않음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_UNAVAILABLE**
  필수 서비스를 사용할 수 없음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_SOFTWARE**
  내부 소프트웨어 에러가 감지되었음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_OSERR**
  포크 하거나 파이프를 만들 수 없는 등, 운영 체제 에러가 감지되었음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_OSFILE**
  일부 시스템 파일이 없거나, 열 수 없거나, 다른 에러가 있음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_CANTCREAT**
  사용자가 지정한 출력 파일을 만들 수 없음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_IOERR**
  일부 파일에서 I/O를 수행하는 동안 에러가 발생했음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_TEMPFAIL**
  임시 에러가 발생했음을 나타내는 종료 코드. 이는 재시도 가능한 작업 중에 만들 수 없었던 네트워크 연결과 같이 실제로는 에러가 아닐 수 있는 것을 나타냅니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_PROTOCOL**
  프로토콜 교환이 불법이거나 유효하지 않거나 이해되지 않았음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_NOPERM**
  작업을 수행할 수 있는 권한이 충분하지 않음을 나타내는 종료 코드 (파일 시스템 문제에는 사용하지 않습니다).

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_CONFIG**
  어떤 종류의 구성 에러가 발생했음을 나타내는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.EX_NOTFOUND**
  “항목을 찾을 수 없습니다” 와 같은 것을 의미하는 종료 코드.

  [가용성](intro.md#availability): Unix, not WASI.

**os.fork()**
  자식 프로세스를 포크 합니다. 자식에서는 `0`을 반환하고, 부모에서는 자식의 프로세스 ID를 반환합니다. 에러가 발생하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 일으킵니다.

  FreeBSD <= 6.3 및 Cygwin을 포함한 일부 플랫폼은 스레드에서 `fork()`를 사용할 때 알려진 문제점이 있습니다.

  인자 없이 [감사 이벤트(auditing event)](sys.md#auditing) `os.fork`를 발생시킵니다.

  경고

  `fork()`를 호출하는 응용 프로그램에서 TLS 소켓을 사용한다면, [`ssl`](ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects") 설명서의 경고를 참조하세요.

  경고

  macOS에서 이 함수의 사용은 더 고수준의 시스템 API 사용과 섞일 때 안전하지 않으며, 여기에는 [`urllib.request`](urllib.request.md#module-urllib.request "urllib.request: Extensible library for opening URLs.")의 사용이 포함됩니다.

  버전 3.8에서 변경: 서브 인터프리터에서 `fork()`를 호출하는 것은 더는 지원되지 않습니다 ([`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다).

  버전 3.12에서 변경: 파이썬이 프로세스에 여러 스레드가 있음을 감지할 수 있으면, [`os.fork()`](#os.fork "os.fork")는 이제 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 발생시킵니다.

  POSIX 플랫폼이 지원하지 않는다고 구체적으로 명시한 설계 문제를 개발자에게 더 잘 알리기 위해, 감지할 수 있을 때 이를 경고로 표시하기로 했습니다. *작동하는 것처럼 보이는* 코드에서도, POSIX 플랫폼에서 스레딩과 [`os.fork()`](#os.fork "os.fork")를 섞는 것은 결코 안전하지 않았습니다. CPython 런타임 자체는 부모에 스레드가 존재할 때 자식 프로세스에서 사용하기에 안전하지 않은 API 호출(`malloc`과 `free` 등)을 항상 해 왔습니다.

  macOS 사용자나 지금까지 glibc에서 일반적으로 볼 수 있는 것 이외의 libc 또는 malloc 구현의 사용자는 이러한 코드를 실행할 때 교착 상태를 겪을 가능성이 이미 더 큰 사용자에 속합니다.

  이 오랜 플랫폼 호환성 문제를 개발자에게 드러내는 이유에 대한 기술적 세부 사항은 [fork가 스레드와 호환되지 않는다는 이 토론](https://discuss.python.org/t/33555)을 참조하세요.

  [가용성](intro.md#availability): POSIX, not WASI, not Android, not iOS.

**os.forkpty()**
  새 의사 터미널을 자식의 제어 터미널로 사용하여 자식 프로세스를 포크 합니다. `(pid, fd)` 쌍을 반환하는데, 여기서 *pid* 는 자식에서 `0`이고, 부모에서는 새 자식의 프로세스 ID이고, *fd* 는 의사 터미널의 마스터 단의 파일 기술자입니다. 좀 더 이식성 있는 접근법을 사용하려면, [`pty`](pty.md#module-pty "pty: Pseudo-Terminal Handling for Unix.") 모듈을 사용하십시오. 에러가 발생하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 일으킵니다.

  반환된 파일 기술자 *fd*는 [상속 불가능](#fd-inheritance)합니다.

  인자 없이 [감사 이벤트(auditing event)](sys.md#auditing) `os.forkpty`를 발생시킵니다.

  경고

  macOS에서 이 함수의 사용은 더 고수준의 시스템 API 사용과 섞일 때 안전하지 않으며, 여기에는 [`urllib.request`](urllib.request.md#module-urllib.request "urllib.request: Extensible library for opening URLs.")의 사용이 포함됩니다.

  버전 3.8에서 변경: 서브 인터프리터에서 `forkpty()`를 호출하는 것은 더는 지원되지 않습니다 ([`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 발생합니다).

  버전 3.12에서 변경: 파이썬이 프로세스에 여러 스레드가 있음을 감지할 수 있으면, 이제 [`DeprecationWarning`](../builtins/exceptions.md#DeprecationWarning "DeprecationWarning")을 발생시킵니다. [`os.fork()`](#os.fork "os.fork")의 더 긴 설명을 참조하세요.

  버전 3.15에서 변경: 이제 반환된 파일 기술자는 상속 불가능하게 만들어집니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.kill(*pid*, *sig*, */*)**
  프로세스 *pid*에 시그널 *sig*를 보냅니다. 호스트 플랫폼에서 사용할 수 있는 구체적인 시그널에 대한 상수는 [`signal`](signal.md#module-signal "signal: Set handlers for asynchronous events.") 모듈에 정의되어 있습니다.

  윈도우: [`signal.CTRL_C_EVENT`](signal.md#signal.CTRL_C_EVENT "signal.CTRL_C_EVENT")와 [`signal.CTRL_BREAK_EVENT`](signal.md#signal.CTRL_BREAK_EVENT "signal.CTRL_BREAK_EVENT") 시그널은 공통 콘솔 창을 공유하는 콘솔 프로세스(예를 들어 일부 서브 프로세스)에만 보낼 수 있는 특수 시그널입니다. *sig*에 다른 값을 사용하면 프로세스가 TerminateProcess API에 의해 무조건 종료되고, 종료 코드는 *sig*로 설정됩니다.

  [`signal.pthread_kill()`](signal.md#signal.pthread_kill "signal.pthread_kill")도 참조하십시오.

  `pid`, `sig`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.kill`을 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not iOS.

  버전 3.2에서 변경: 윈도우 지원이 추가되었습니다.

**os.killpg(*pgid*, *sig*, */*)**
  시그널 *sig* 를 프로세스 그룹 *pgid* 로 보냅니다.

  `pgid`, `sig`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.killpg`를 발생시킵니다.

  [가용성](intro.md#availability): Unix, not WASI, not iOS.

**os.nice(*increment*, */*)**
  프로세스의 “우선도(niceness)”에 *increment* 를 추가합니다. 새로운 우선도를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI.

**os.pidfd_open(*pid*, *flags=0*)**
  *flags*가 설정된 상태로 프로세스 *pid*를 가리키는 파일 기술자를 반환합니다. 이 기술자를 사용하여 경쟁과 시그널 없이 프로세스 관리를 수행할 수 있습니다.

  자세한 내용은 *[pidfd_open(2)](https://manpages.debian.org/pidfd_open(2))* 매뉴얼 페이지를 참조하십시오.

  [가용성](intro.md#availability): Linux >= 5.3, Android >= [`build-time`](sys.md#sys.getandroidapilevel "sys.getandroidapilevel") API level 31

  버전 3.9에 추가.

  **os.PIDFD_NONBLOCK**
    이 플래그는 파일 기술자가 비 블로킹이 됨을 나타냅니다. 파일 기술자가 가리키는 프로세스가 아직 종료되지 않았으면, *[waitid(2)](https://manpages.debian.org/waitid(2))*를 사용하여 파일 기술자를 기다리려고 할 때 블록하지 않고 즉시 [`EAGAIN`](errno.md#errno.EAGAIN "errno.EAGAIN") 에러를 반환합니다.

  [가용성](intro.md#availability): Linux >= 5.10

  버전 3.12에 추가.

**os.plock(*op*, */*)**
  프로그램 세그먼트를 메모리에 잠급니다. (`<sys/lock.h>`에서 정의된) *op* 값은 잠기는 세그먼트를 판별합니다.

  [가용성](intro.md#availability): Unix, not WASI, not macOS, not iOS.

**os.popen(*cmd*, *mode='r'*, *buffering=-1*)**
  명령 *cmd*로 또는 명령에서 파이프를 엽니다. 반환 값은 파이프에 연결된 열린 파일 객체로, *mode*가 `'r'`(기본값)인지 `'w'`인지에 따라 읽거나 쓸 수 있습니다. *buffering* 인자는 내장 [`open()`](../builtins/functions.md#open "open") 함수의 해당 인자와 같은 의미입니다. 반환된 파일 객체는 바이트열이 아닌 텍스트 문자열을 읽거나 씁니다.

  `close` 메서드는 자식 프로세스가 성공적으로 종료되면 [`None`](../builtins/constants.md#None "None")을 반환하고, 에러가 있으면 자식 프로세스가 반환한 코드를 반환합니다. POSIX 시스템에서, 반환 코드가 양수면, 프로세스의 반환 값을 1바이트 왼쪽으로 시프트 한 값을 나타냅니다. 반환 코드가 음수면, 음의 반환 코드로 주어진 시그널에 의해 강제 종료된 것입니다. 예를 들어, 자식 프로세스가 죽었을(kill) 때 반환 값은 `- signal.SIGKILL` 일 수 있습니다. 윈도우 시스템에서, 반환 값은 자식 프로세스의 부호 있는 정수 반환 코드를 포함합니다.

  유닉스에서, [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")는 `None`이 아닐 때 `close` 메서드 결과(종료 상태)를 종료 코드로 변환하는 데 사용할 수 있습니다. 윈도우에서, `close` 메서드 결과는 직접 종료 코드(또는 `None`)입니다.

  이것은 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen")를 사용하여 구현됩니다; 자식 프로세스를 관리하고 통신하는 보다 강력한 방법에 대해서는 이 클래스의 설명서를 참조하십시오.

  [가용성](intro.md#availability): not WASI, not Android, not iOS.

  참고

  [파이썬 UTF-8 모드](#utf8-mode)는 *cmd*와 파이프 내용에 사용되는 인코딩에 영향을 줍니다.

  [`popen()`](#os.popen "os.popen")은 [`subprocess.Popen`](subprocess.md#subprocess.Popen "subprocess.Popen")을 감싸는 간단한 래퍼입니다. 인코딩 같은 옵션을 제어하려면 `subprocess.Popen`이나 [`subprocess.run()`](subprocess.md#subprocess.run "subprocess.run")을 사용하세요.

  [Soft deprecated](../glossary.md#term-soft-deprecated) since version 3.14: 대신 [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈을 권장합니다.

**os.posix_spawn(*path*, *argv*, *env*, *, *file_actions=None*, *setpgroup=None*, *resetids=False*, *setsid=False*, *setsigmask=()*, *setsigdef=()*, *scheduler=None*)**
  파이썬에서 사용할 수 있도록 `posix_spawn()` C 라이브러리 API를 감쌉니다.

  대부분 사용자는 [`posix_spawn()`](#os.posix_spawn "os.posix_spawn") 대신 [`subprocess.run()`](subprocess.md#subprocess.run "subprocess.run")을 사용해야 합니다.

  위치 전용 인자 *path*, *args* 및 *env*는 [`execve()`](#os.execve "os.execve")와 유사합니다. *env*는 `None`일 수 있으며, 이 경우 현재 프로세스의 환경이 사용됩니다.

  *path* 매개 변수는 실행 파일의 경로입니다. *path*에는 디렉터리가 있어야 합니다. 디렉터리 없이 실행 파일을 전달하려면 [`posix_spawnp()`](#os.posix_spawnp "os.posix_spawnp")를 사용하십시오.

  *file_actions* 인자는 C 라이브러리 구현의 `fork()`와 `exec()` 단계 사이의 자식 프로세스에서 특정 파일 기술자에 취할 동작을 설명하는 튜플의 시퀀스 일 수 있습니다. 각 튜플의 첫 번째 항목은 나머지 튜플 요소를 설명하는, 아래에 나열된 세 가지 형 지시자 중 하나여야 합니다:

  **os.POSIX_SPAWN_OPEN**
    (`os.POSIX_SPAWN_OPEN`, *fd*, *path*, *flags*, *mode*)

    `os.dup2(os.open(path, flags, mode), fd)`를 수행합니다.

  **os.POSIX_SPAWN_CLOSE**
    (`os.POSIX_SPAWN_CLOSE`, *fd*)

    `os.close(fd)`를 수행합니다.

  **os.POSIX_SPAWN_DUP2**
    (`os.POSIX_SPAWN_DUP2`, *fd*, *new_fd*)

    `os.dup2(fd, new_fd)`를 수행합니다.

  **os.POSIX_SPAWN_CLOSEFROM**
    (`os.POSIX_SPAWN_CLOSEFROM`, *fd*)

    `os.closerange(fd, INF)`를 수행합니다.

  이 튜플들은 `posix_spawn()` 호출 자체를 준비하는 데 사용되는 C 라이브러리 `posix_spawn_file_actions_addopen()`, `posix_spawn_file_actions_addclose()`, `posix_spawn_file_actions_adddup2()` 및 `posix_spawn_file_actions_addclosefrom_np()` API 호출에 해당합니다.

  *setpgroup* 인자는 자식의 프로세스 그룹을 지정된 값으로 설정합니다. 지정된 값이 0이면 자식의 프로세스 그룹 ID가 프로세스 ID와 같아집니다. *setpgroup*의 값이 설정되지 않으면 자식은 부모의 프로세스 그룹 ID를 상속합니다. 이 인자는 C 라이브러리 `POSIX_SPAWN_SETPGROUP` 플래그에 해당합니다.

  *resetids* 인자가 `True`이면 자식의 유효 UID와 GID를 부모 프로세스의 실제 UID와 GID로 재설정합니다. 인자가 `False`이면 자식은 부모의 유효 UID와 GID를 유지합니다. 어느 경우든, 실행 파일에 set-user-ID 및 set-group-ID 권한 비트가 활성화되어 있으면 그 효과가 유효 UID와 GID의 설정을 재정의합니다. 이 인자는 C 라이브러리 `POSIX_SPAWN_RESETIDS` 플래그에 해당합니다.

  *setsid* 인자가 `True`이면 `posix_spawn`을 위한 새 세션 ID를 만듭니다. *setsid*에는 `POSIX_SPAWN_SETSID`나 `POSIX_SPAWN_SETSID_NP` 플래그가 필요합니다. 그렇지 않으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생합니다.

  *setsigmask* 인자는 시그널 마스크를 지정된 시그널 집합으로 설정합니다. 매개변수를 사용하지 않으면 자식은 부모의 시그널 마스크를 상속합니다. 이 인자는 C 라이브러리 `POSIX_SPAWN_SETSIGMASK` 플래그에 해당합니다.

  *setsigdef* 인자는 지정된 집합에 있는 모든 시그널의 처리 방식을 재설정합니다. 이 인자는 C 라이브러리 `POSIX_SPAWN_SETSIGDEF` 플래그에 해당합니다.

  *scheduler* 인자는 (선택적) 스케줄러 정책과 스케줄러 매개변수가 있는 [`sched_param`](#os.sched_param "os.sched_param") 인스턴스를 포함하는 튜플이어야 합니다. 스케줄러 정책 자리에 `None` 값이 있으면 정책이 제공되지 않음을 나타냅니다. 이 인자는 C 라이브러리 `POSIX_SPAWN_SETSCHEDPARAM`과 `POSIX_SPAWN_SETSCHEDULER` 플래그의 조합입니다.

  `path`, `argv`, `env`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.posix_spawn`을 발생시킵니다.

  버전 3.8에 추가.

  버전 3.13에서 변경: *env* 매개변수가 `None`을 받아들입니다. `os.POSIX_SPAWN_CLOSEFROM`은 `posix_spawn_file_actions_addclosefrom_np()`가 존재하는 플랫폼에서 사용할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.posix_spawnp(*path*, *argv*, *env*, *, *file_actions=None*, *setpgroup=None*, *resetids=False*, *setsid=False*, *setsigmask=()*, *setsigdef=()*, *scheduler=None*)**
  파이썬에서 사용할 수 있도록 `posix_spawnp()` C 라이브러리 API를 감쌉니다.

  시스템이 (`execvp(3)`과 같은 방식으로) `PATH` 환경 변수에 의해 지정된 디렉터리 목록에서 *실행* 파일을 검색한다는 점을 제외하고는 [`posix_spawn()`](#os.posix_spawn "os.posix_spawn")과 유사합니다.

  `path`, `argv`, `env`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.posix_spawn`을 발생시킵니다.

  버전 3.8에 추가.

  [가용성](intro.md#availability): POSIX, not WASI, not Android, not iOS.

  [`posix_spawn()`](#os.posix_spawn "os.posix_spawn") 설명서를 참조하세요.

**os.register_at_fork(*, *before=None*, *after_in_parent=None*, *after_in_child=None*)**
  [`os.fork()`](#os.fork "os.fork") 또는 유사한 프로세스 복제 API를 사용하여 새 자식 프로세스가 포크 될 때 실행될 콜러블들을 등록합니다. 매개 변수는 선택적이며 키워드 전용입니다. 각각은 다른 호출 지점을 지정합니다.

  - *before* 는 자식 프로세스를 포크 하기 전에 호출되는 함수입니다.
  - *after_in_parent* 는 자식 프로세스를 포크 한 후에 부모 프로세스에서 호출되는 함수입니다.
  - *after_in_child* 는 자식 프로세스에서 호출되는 함수입니다.

  이러한 호출은 제거가 파이썬 인터프리터로 반환될 것으로 예상되는 경우에만 수행됩니다. 일반적인 [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 실행은 자식이 인터프리터로 재진입하지 않기 때문에, 이 호출들이 일어나지 않습니다.

  포크 이전에 실행되도록 등록된 함수는 등록 역순으로 실행됩니다. 포크 후에 실행되도록 등록된 함수(부모나 자식 모두)는 등록 순서로 호출됩니다.

  제삼자 C 코드에 의한 `fork()` 호출은, 그것이 명시적으로 [`PyOS_BeforeFork()`](https://docs.python.org/3.15/c-api/sys.html#c.PyOS_BeforeFork "PyOS_BeforeFork"), [`PyOS_AfterFork_Parent()`](https://docs.python.org/3.15/c-api/sys.html#c.PyOS_AfterFork_Parent "PyOS_AfterFork_Parent") 및 [`PyOS_AfterFork_Child()`](https://docs.python.org/3.15/c-api/sys.html#c.PyOS_AfterFork_Child "PyOS_AfterFork_Child")를 호출하지 않는 한, 이 함수들을 호출하지 않습니다.

  함수 등록을 취소할 방법은 없습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  버전 3.7에 추가.

**os.spawnl(*mode*, *file*, *...*)**

**os.spawnle(*mode*, *file*, *...*, *env*)**

**os.spawnlp(*mode*, *file*, *...*)**

**os.spawnlpe(*mode*, *file*, *...*, *env*)**

**os.spawnv(*mode*, *file*, *args*)**

**os.spawnve(*mode*, *file*, *args*, *env*)**

**os.spawnvp(*mode*, *file*, *args*)**

**os.spawnvpe(*mode*, *file*, *args*, *env*)**
  새 프로세스에서 프로그램 *file*을 실행합니다.

  ([`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈은 새 프로세스를 생성하고 결과를 조회하는데, 더욱 강력한 기능을 제공합니다; 이 모듈을 사용하는 것이 이 함수들을 사용하는 것보다 더 바람직합니다. 특히 [이전 함수를 subprocess 모듈로 교체하기](subprocess.md#subprocess-replacements) 섹션을 확인하십시오.)

  *mode* 가 [`P_NOWAIT`](#os.P_NOWAIT "os.P_NOWAIT")면, 이 함수는 새 프로세스의 프로세스 ID를 반환합니다; *mode*가 [`P_WAIT`](#os.P_WAIT "os.P_WAIT")면, 종료 코드(정상적으로 종료했을 때)나 `-signal`(*signal*은 프로세스를 죽인 시그널입니다)을 반환합니다. 윈도우에서, 프로세스 ID는 실제로 프로세스 핸들이므로, [`waitpid()`](#os.waitpid "os.waitpid") 함수에 사용할 수 있습니다.

  VxWorks에서, 이 함수는 새로운 프로세스가 죽을(kill) 때 `-signal`을 반환하지 않습니다. 대신 OSError 예외가 발생합니다.

  [`spawn*`](#os.spawnl "os.spawnl") 함수의 “l”과 “v” 변형은 명령 줄 인자가 전달되는 방식이 다릅니다. “l” 변형은 코드를 작성할 때 매개변수의 수가 고정되어 있으면 아마도 가장 쉽게 사용할 수 있습니다; 개별 매개변수는 단순히 `spawnl*()` 함수의 추가 매개변수가 됩니다. “v” 변형은 매개변수의 수가 가변적일 때 적합하며, 인자는 *args* 매개변수로 리스트나 튜플에 담아 전달됩니다. 어느 경우든 자식 프로세스에 대한 인자는 실행 중인 명령의 이름으로 시작해야 합니다.

  끝부분에 두 번째 “p”가 포함된 변형([`spawnlp()`](#os.spawnlp "os.spawnlp"), [`spawnlpe()`](#os.spawnlpe "os.spawnlpe"), [`spawnvp()`](#os.spawnvp "os.spawnvp") 및 [`spawnvpe()`](#os.spawnvpe "os.spawnvpe"))은 `PATH` 환경 변수를 사용하여 프로그램 *file*을 찾습니다. (다음 단락에서 설명하는 [`spawn*e`](#os.spawnl "os.spawnl") 변형 중 하나를 사용하여) 환경이 대체되는 경우, 새 환경이 `PATH` 변수의 소스로 사용됩니다. 다른 변형인 `spawnl()`, [`spawnle()`](#os.spawnle "os.spawnle"), [`spawnv()`](#os.spawnv "os.spawnv") 및 [`spawnve()`](#os.spawnve "os.spawnve")는 `PATH` 변수를 사용하여 실행 파일을 찾지 않습니다; *file*에는 적절한 절대 또는 상대 경로가 포함되어야 합니다.

  [`spawnle()`](#os.spawnle "os.spawnle"), [`spawnlpe()`](#os.spawnlpe "os.spawnlpe"), [`spawnve()`](#os.spawnve "os.spawnve") 및 [`spawnvpe()`](#os.spawnvpe "os.spawnvpe")의 경우 (모두 “e”로 끝납니다), *env* 매개 변수는 새 프로세스의 환경 변수를 정의하는 데 사용되는 매핑이어야 합니다 (이것이 현재 프로세스의 환경 대신 사용됩니다); 함수 [`spawnl()`](#os.spawnl "os.spawnl"), [`spawnlp()`](#os.spawnlp "os.spawnlp"), [`spawnv()`](#os.spawnv "os.spawnv") 및 [`spawnvp()`](#os.spawnvp "os.spawnvp")는 모두 새 프로세스가 현재 프로세스의 환경을 상속하게 합니다. *env* 딕셔너리의 키와 값은 반드시 문자열이어야 함에 주의하십시오; 잘못된 키나 값은 반환 값 `127`로 함수가 실패하게 합니다.

  예를 들어, [`spawnlp()`](#os.spawnlp "os.spawnlp") 및 [`spawnvpe()`](#os.spawnvpe "os.spawnvpe")에 대한 다음 호출은 동등합니다:

  ```python
  import os
  os.spawnlp(os.P_WAIT, 'cp', 'cp', 'index.html', '/dev/null')

  L = ['cp', 'index.html', '/dev/null']
  os.spawnvpe(os.P_WAIT, 'cp', L, os.environ)
  ```

  `mode`, `file`, `args`, `env`를 인자로 [감사 이벤트](sys.md#auditing) `os.spawn`을 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not Android, not iOS.

  [`spawnlp()`](#os.spawnlp "os.spawnlp"), [`spawnlpe()`](#os.spawnlpe "os.spawnlpe"), [`spawnvp()`](#os.spawnvp "os.spawnvp") 및 [`spawnvpe()`](#os.spawnvpe "os.spawnvpe")는 윈도우에서 사용할 수 없습니다. [`spawnle()`](#os.spawnle "os.spawnle")과 [`spawnve()`](#os.spawnve "os.spawnve")는 윈도우에서 스레드 안전하지 않습니다; 대신 [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈을 사용할 것을 권합니다.

  버전 3.6에서 변경: [경로류 객체](../glossary.md#term-path-like-object)를 받아들입니다.

  [Soft deprecated](../glossary.md#term-soft-deprecated) since version 3.14: 대신 [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈을 권장합니다.

**os.P_NOWAIT**

**os.P_NOWAITO**
  [`spawn*`](#os.spawnl "os.spawnl") 함수군의 *mode* 매개변수에 가능한 값. 이 값 중 하나가 주어지면, `spawn*` 함수는 새 프로세스가 만들어지자마자 프로세스 ID를 반환 값으로 하여 반환됩니다.

  [가용성](intro.md#availability): Unix, Windows.

**os.P_WAIT**
  [`spawn*`](#os.spawnl "os.spawnl") 함수군의 *mode* 매개변수에 가능한 값. 이것이 *mode*로 주어지면, `spawn*` 함수는 새 프로세스가 끝까지 실행될 때까지 반환되지 않으며, 실행이 성공하면 프로세스의 종료 코드를 반환하고, 시그널이 프로세스를 죽이면 `-signal`을 반환합니다.

  [가용성](intro.md#availability): Unix, Windows.

**os.P_DETACH**

**os.P_OVERLAY**
  [`spawn*`](#os.spawnl "os.spawnl") 계열 함수의 *mode* 매개 변수에 사용할 수 있는 값. 이들은 위에 나열된 것보다 이식성이 낮습니다. [`P_DETACH`](#os.P_DETACH "os.P_DETACH")는 [`P_NOWAIT`](#os.P_NOWAIT "os.P_NOWAIT")와 비슷하지만, 새 프로세스는 호출 프로세스의 콘솔에서 분리됩니다. [`P_OVERLAY`](#os.P_OVERLAY "os.P_OVERLAY")가 사용되면, 현재 프로세스가 대체됩니다; `spawn*` 함수가 반환되지 않습니다.

  [가용성](intro.md#availability): Windows.

**os.startfile(*path*[, *operation*][, *arguments*][, *cwd*][, *show_cmd*])**
  연관된 응용 프로그램으로 파일을 시작합니다.

  *operation*이 지정되지 않으면, 윈도우 탐색기에서 파일을 더블 클릭하거나 대화형 명령 셸에서 **start** 명령의 인자로 파일 이름을 제공하는 것처럼 작동합니다: 파일은 (있다면) 확장자와 연관된 응용 프로그램으로 열립니다.

  다른 *operation*이 주어지면, 파일로 수행할 작업을 지정하는 “명령 동사”여야 합니다. Microsoft에서 문서화한 일반적인 동사는 (파일에 사용되는) `'open'`, `'print'` 및 `'edit'`와 (디렉터리에 사용되는) `'explore'` 및 `'find'`입니다.

  응용 프로그램을 시작할 때는 단일 문자열로 전달할 *arguments*를 지정하세요. 이 함수를 사용하여 문서를 여는 경우 이 인자는 효과가 없을 수 있습니다.

  기본 작업 디렉터리는 상속되지만, *cwd* 인자로 재정의할 수 있습니다. 이는 절대 경로여야 합니다. 상대 *path*는 이 인자를 기준으로 해석됩니다.

  기본 창 스타일을 재정의하려면 *show_cmd*를 사용하세요. 효과가 있는지는 시작되는 응용 프로그램에 따라 다릅니다. 값은 Win32 `ShellExecute()` 함수가 지원하는 정수입니다.

  [`startfile()`](#os.startfile "os.startfile")은 연관된 응용 프로그램이 시작되는 즉시 반환됩니다. 응용 프로그램이 닫힐 때까지 기다리는 옵션은 없으며, 응용 프로그램의 종료 상태를 조회하는 방법도 없습니다. *path* 매개변수는 현재 디렉터리나 *cwd*에 상대적입니다. 절대 경로를 사용하려면 첫 번째 문자가 슬래시(`'/'`)가 아닌지 확인하세요. [`pathlib`](pathlib.md#module-pathlib "pathlib: Object-oriented filesystem paths")이나 [`os.path.normpath()`](os.path.md#os.path.normpath "os.path.normpath") 함수를 사용하여 경로가 Win32에 맞게 올바르게 인코딩되도록 하세요.

  인터프리터 시작 오버헤드를 줄이기 위해, Win32 `ShellExecute()` 함수는 이 함수가 처음 호출될 때까지 해석되지 않습니다. 함수를 해석할 수 없으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError")가 발생합니다.

  `path`, `operation`을 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.startfile`을 발생시킵니다.

  `path`, `operation`, `arguments`, `cwd`, `show_cmd`를 인자로 [감사 이벤트](sys.md#auditing) `os.startfile/2`를 발생시킵니다.

  [가용성](intro.md#availability): Windows.

  버전 3.10에서 변경: *arguments*, *cwd* 및 *show_cmd* 인자와 `os.startfile/2` 감사 이벤트가 추가되었습니다.

**os.system(*command*)**
  서브 셸에서 명령(문자열)을 실행합니다. 이는 표준 C 함수 `system()`을 호출하여 구현되며 같은 제한이 있습니다. [`sys.stdin`](sys.md#sys.stdin "sys.stdin") 등에 대한 변경은 실행되는 명령의 환경에 반영되지 않습니다. *command*가 출력을 생성하면 인터프리터 표준 출력 스트림으로 보내집니다. C 표준은 C 함수의 반환 값의 의미를 지정하지 않으므로, 파이썬 함수의 반환 값은 시스템에 따라 다릅니다.

  유닉스에서 반환 값은 [`wait()`](#os.wait "os.wait")에 지정된 형식으로 인코딩된 프로세스의 종료 상태입니다.

  윈도우에서, 반환 값은 *command*를 실행한 후 시스템 셸에서 반환한 값입니다. 셸은 윈도우 환경 변수 `COMSPEC`에 의해 제공됩니다: 보통 **cmd.exe**인데, 명령 실행의 종료 상태를 반환합니다; 기본이 아닌 셸을 사용하는 시스템에서는 셸 설명서를 참조하십시오.

  실행되는 명령은 [파일 기술자의 상속](#fd-inheritance)에 설명된 대로 상속 가능 플래그에 따라 파일 기술자를 상속합니다.

  [`subprocess`](subprocess.md#module-subprocess "subprocess: Subprocess management.") 모듈은 새 프로세스를 만들고 결과를 조회하기 위한 더 강력한 기능을 제공합니다; 이 함수를 사용하는 것보다 그 모듈을 사용하는 것이 좋습니다. 유용한 조리법은 `subprocess` 설명서의 [이전 함수를 subprocess 모듈로 교체하기](subprocess.md#subprocess-replacements) 절을 참조하세요.

  유닉스에서, [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")를 사용하여 결과(종료 상태)를 종료 코드로 변환할 수 있습니다. 윈도우에서, 결과는 직접 종료 코드입니다.

  `command`를 인자로 [감사 이벤트(auditing event)](sys.md#auditing) `os.system`을 발생시킵니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not Android, not iOS.

**os.times()**
  현재 전역 프로세스 시간을 반환합니다. 반환 값은 5가지 어트리뷰트를 가진 객체입니다:

  - `user` - 사용자 시간
  - `system` - 시스템 시간
  - `children_user` - 모든 자식 프로세스의 사용자 시간
  - `children_system` - 모든 자식 프로세스의 시스템 시간
  - `elapsed` - 과거의 고정된 시점 이후 경과된 실제 시간

  하위 호환성을 위해 이 객체는 `user`, `system`, `children_user`, `children_system` 및 `elapsed`를 이 순서로 포함하는 5-튜플처럼 동작하기도 합니다.

  유닉스에서는 유닉스 매뉴얼 페이지 *[times(2)](https://manpages.debian.org/times(2))*와 [times(3)](https://man.freebsd.org/cgi/man.cgi?time(3)) 매뉴얼 페이지를, 윈도우에서는 [GetProcessTimes MSDN](https://docs.microsoft.com/windows/win32/api/processthreadsapi/nf-processthreadsapi-getprocesstimes)을 참조하세요. 윈도우에서는 `user`와 `system`만 알려집니다; 다른 어트리뷰트는 0입니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.3에서 변경: 반환형이 튜플에서 이름이 지정된 어트리뷰트를 가진 튜플류 객체로 변경되었습니다.

**os.wait()**
  자식 프로세스가 완료될 때까지 기다렸다가, pid 및 종료 상태 표시를 포함하는 튜플을 반환합니다: 종료 상태 표시는 16비트 숫자인데, 하위 바이트가 프로세스를 죽인 시그널 번호이고, 상위 바이트가 종료 상태(시그널 번호가 0이면)입니다; 코어 파일이 생성되면 하위 바이트의 상위 비트가 설정됩니다.

  기다릴 수 있는 자식이 없으면 [`ChildProcessError`](../builtins/exceptions.md#ChildProcessError "ChildProcessError")가 발생합니다.

  [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")를 사용하여 종료 상태를 종료 코드로 변환할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  더 보기

  아래에 설명된 다른 `wait*()` 함수들은 특정 자식 프로세스의 완료를 기다리는 데 사용할 수 있으며 더 많은 옵션이 있습니다. [`waitpid()`](#os.waitpid "os.waitpid")는 윈도우에서도 사용할 수 있는 유일한 함수입니다.

**os.waitid(*idtype*, *id*, *options*, */*)**
  자식 프로세스의 완료를 기다립니다.

  *idtype*은 [`P_PID`](#os.P_PID "os.P_PID"), [`P_PGID`](#os.P_PGID "os.P_PGID"), [`P_ALL`](#os.P_ALL "os.P_ALL") 또는 (리눅스에서) [`P_PIDFD`](#os.P_PIDFD "os.P_PIDFD")일 수 있습니다. *id*의 해석은 이에 따라 달라집니다; 개별 설명을 참조하세요.

  *options*는 플래그의 OR 조합입니다. [`WEXITED`](#os.WEXITED "os.WEXITED"), [`WSTOPPED`](#os.WSTOPPED "os.WSTOPPED") 또는 [`WCONTINUED`](#os.WCONTINUED "os.WCONTINUED") 중 적어도 하나가 필요합니다; [`WNOHANG`](#os.WNOHANG "os.WNOHANG")과 [`WNOWAIT`](#os.WNOWAIT "os.WNOWAIT")는 추가적인 선택적 플래그입니다.

  반환 값은 `siginfo_t` 구조체에 포함된 데이터를 나타내는 객체로, 다음 어트리뷰트가 있습니다:

  - `si_pid`(프로세스 ID)
  - `si_uid`(자식의 실제 사용자 ID)
  - `si_signo`(항상 [`SIGCHLD`](signal.md#signal.SIGCHLD "signal.SIGCHLD"))
  - `si_status`(`si_code`에 따라 종료 상태 또는 시그널 번호)
  - `si_code`(가능한 값은 [`CLD_EXITED`](#os.CLD_EXITED "os.CLD_EXITED")를 참조하세요)

  [`WNOHANG`](#os.WNOHANG "os.WNOHANG")이 지정되고 요청된 상태에 있는 일치하는 자식이 없으면 `None`이 반환됩니다. 그렇지 않고 기다릴 수 있는 일치하는 자식이 없으면 [`ChildProcessError`](../builtins/exceptions.md#ChildProcessError "ChildProcessError")가 발생합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  버전 3.3에 추가.

  버전 3.13에서 변경: 이제 macOS에서도 이 함수를 사용할 수 있습니다.

**os.waitpid(*pid*, *options*, */*)**
  이 함수의 세부 사항은 유닉스 및 윈도우에서 다릅니다.

  유닉스에서: 프로세스 ID *pid*에 의해 주어진 자식 프로세스의 완료를 기다리고, 프로세스 ID와 종료 상태 표시([`wait()`](#os.wait "os.wait")처럼 인코딩됨)를 포함하는 튜플을 반환합니다. 호출의 의미는 정수 *options* 의 값에 영향을 받는데, 일반 작업의 경우 `0` 이어야 합니다.

  *pid* 가 `0`보다 크면, [`waitpid()`](#os.waitpid "os.waitpid")는 해당 프로세스에 대한 상태 정보를 요청합니다. *pid* 가 `0`이면, 현재 프로세스의 프로세스 그룹에 있는 모든 자식의 상태를 요청합니다. *pid* 가 `-1`이면, 현재 프로세스의 모든 자식의 상태를 요청합니다. *pid* 가 `-1`보다 작으면, 프로세스 그룹 `-pid`(*pid* 의 절댓값)에 있는 모든 프로세스의 상태를 요청합니다.

  *options*는 플래그의 OR 조합입니다. [`WNOHANG`](#os.WNOHANG "os.WNOHANG")을 포함하고 요청된 상태에 있는 일치하는 자식이 없으면 `(0, 0)`이 반환됩니다. 그렇지 않고 기다릴 수 있는 일치하는 자식이 없으면 [`ChildProcessError`](../builtins/exceptions.md#ChildProcessError "ChildProcessError")가 발생합니다. 사용할 수 있는 다른 옵션은 [`WUNTRACED`](#os.WUNTRACED "os.WUNTRACED")와 [`WCONTINUED`](#os.WCONTINUED "os.WCONTINUED")입니다.

  윈도우에서: 프로세스 핸들 *pid*로 지정된 프로세스가 완료될 때까지 기다리고, *pid*와 종료 상태를 8비트 왼쪽으로 시프트 한 값을 포함하는 튜플을 반환합니다 (시프팅이 함수를 더 이식성 있게 만듭니다). `0`보다 작거나 같은 *pid* 는 윈도우에서 특별한 의미가 없고 예외가 발생합니다. 정수 *options* 의 값은 아무 효과가 없습니다. *pid* 는 id가 알려진 모든 프로세스를 가리킬 수 있습니다, 반드시 자식 프로세스일 필요는 없습니다. [`P_NOWAIT`](#os.P_NOWAIT "os.P_NOWAIT")로 호출된 [`spawn*`](#os.spawnl "os.spawnl") 함수는 적절한 프로세스 핸들을 반환합니다.

  [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")를 사용하여 종료 상태를 종료 코드로 변환할 수 있습니다.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not Android, not iOS.

  버전 3.5에서 변경: 시스템 호출이 인터럽트 되고 시그널 처리기가 예외를 발생시키지 않으면, 함수는 이제 [`InterruptedError`](../builtins/exceptions.md#InterruptedError "InterruptedError") 예외를 일으키는 대신 시스템 호출을 재시도합니다 (이유는 [**PEP 475**](https://peps.python.org/pep-0475/)를 참조하세요).

**os.wait3(*options*)**
  [`waitpid()`](#os.waitpid "os.waitpid")와 유사하지만, 프로세스 ID 인자가 주어지지 않고 자식의 프로세스 ID, 종료 상태 표시 및 자원 사용량 정보를 포함하는 3-요소 튜플이 반환됩니다. 자원 사용량 정보에 대한 자세한 내용은 [`resource.getrusage()`](resource.md#resource.getrusage "resource.getrusage")를 참조하세요. *options* 인자는 `waitpid()`와 [`wait4()`](#os.wait4 "os.wait4")에 제공되는 것과 같습니다.

  [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")를 사용하여 종료 상태를 종료 코드로 변환할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.wait4(*pid*, *options*)**
  [`waitpid()`](#os.waitpid "os.waitpid")와 유사하지만, 자식의 프로세스 ID, 종료 상태 표시 및 자원 사용량 정보를 포함하는 3-요소 튜플이 반환됩니다. 자원 사용량 정보에 대한 자세한 내용은 [`resource.getrusage()`](resource.md#resource.getrusage "resource.getrusage")를 참조하세요. [`wait4()`](#os.wait4 "os.wait4")에 대한 인자는 `waitpid()`에 제공되는 것과 같습니다.

  [`waitstatus_to_exitcode()`](#os.waitstatus_to_exitcode "os.waitstatus_to_exitcode")를 사용하여 종료 상태를 종료 코드로 변환할 수 있습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.P_PID**

**os.P_PGID**

**os.P_ALL**

**os.P_PIDFD**
  다음은 [`waitid()`](#os.waitid "os.waitid")에서 *idtype*에 가능한 값입니다. 이들은 *id*가 해석되는 방식에 영향을 줍니다:

  - `P_PID` - PID가 *id*인 자식을 기다립니다.
  - `P_PGID` - 프로세스 그룹 ID가 *id*인 모든 자식을 기다립니다.
  - `P_ALL` - 모든 자식을 기다립니다; *id*는 무시됩니다.
  - `P_PIDFD` - 파일 기술자 *id*([`pidfd_open()`](#os.pidfd_open "os.pidfd_open")으로 만든 프로세스 파일 기술자)로 식별되는 자식을 기다립니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  참고

  `P_PIDFD`는 리눅스 >= 5.4에서만 사용할 수 있습니다.

  버전 3.3에 추가.

  버전 3.9에 추가: `P_PIDFD` 상수.

**os.WCONTINUED**
  [`waitpid()`](#os.waitpid "os.waitpid"), [`wait3()`](#os.wait3 "os.wait3"), [`wait4()`](#os.wait4 "os.wait4") 및 [`waitid()`](#os.waitid "os.waitid")에 대한 이 *options* 플래그는, 자식 프로세스가 마지막으로 보고된 이후 작업 제어 중지에서 재개되었으면 보고되도록 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WEXITED**
  [`waitid()`](#os.waitid "os.waitid")에 대한 이 *options* 플래그는 종료된 자식 프로세스가 보고되도록 합니다.

  다른 `wait*` 함수들은 항상 종료된 자식을 보고하므로, 이들에는 이 옵션을 사용할 수 없습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  버전 3.3에 추가.

**os.WSTOPPED**
  [`waitid()`](#os.waitid "os.waitid")에 대한 이 *options* 플래그는 시그널 전달로 중지된 자식 프로세스가 보고되도록 합니다.

  다른 `wait*` 함수에는 이 옵션을 사용할 수 없습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  버전 3.3에 추가.

**os.WUNTRACED**
  [`waitpid()`](#os.waitpid "os.waitpid"), [`wait3()`](#os.wait3 "os.wait3") 및 [`wait4()`](#os.wait4 "os.wait4")에 대한 이 *options* 플래그는, 자식 프로세스가 중지되었지만 중지된 이후 현재 상태가 보고되지 않았으면 그 자식 프로세스도 보고되도록 합니다.

  [`waitid()`](#os.waitid "os.waitid")에는 이 옵션을 사용할 수 없습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WNOHANG**
  이 *options* 플래그는 즉시 사용할 수 있는 자식 프로세스 상태가 없으면 [`waitpid()`](#os.waitpid "os.waitpid"), [`wait3()`](#os.wait3 "os.wait3"), [`wait4()`](#os.wait4 "os.wait4") 및 [`waitid()`](#os.waitid "os.waitid")가 바로 반환되도록 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WNOWAIT**
  이 *options* 플래그는 [`waitid()`](#os.waitid "os.waitid")가 자식을 기다릴 수 있는 상태로 남겨 두도록 하여, 나중에 `wait*()` 호출을 사용하여 자식 상태 정보를 다시 조회할 수 있도록 합니다.

  다른 `wait*` 함수에는 이 옵션을 사용할 수 없습니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.CLD_EXITED**

**os.CLD_KILLED**

**os.CLD_DUMPED**

**os.CLD_TRAPPED**

**os.CLD_STOPPED**

**os.CLD_CONTINUED**
  다음은 [`waitid()`](#os.waitid "os.waitid")가 반환한 결과의 `si_code`에 가능한 값입니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

  버전 3.3에 추가.

  버전 3.9에서 변경: [`CLD_KILLED`](#os.CLD_KILLED "os.CLD_KILLED")와 [`CLD_STOPPED`](#os.CLD_STOPPED "os.CLD_STOPPED") 값을 추가했습니다.

**os.waitstatus_to_exitcode(*status*)**
  대기 상태(wait status)를 종료 코드로 변환합니다.

  유닉스에서:

  - 프로세스가 정상적으로 종료되면 (`WIFEXITED(status)`가 참이면), 프로세스 종료 상태를 반환합니다 (`WEXITSTATUS(status)`를 반환합니다): 결과는 0보다 크거나 같습니다.
  - 프로세스가 시그널에 의해 종료되면 (`WIFSIGNALED(status)`가 참이면), `-signum`을 반환합니다, 여기서 *signum*은 프로세스를 종료시킨 시그널 번호입니다 (`-WTERMSIG(status)`를 반환합니다): 결과는 0보다 작습니다.
  - 그렇지 않으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")를 발생시킵니다.

  윈도우에서, 8비트만큼 오른쪽으로 시프트된 *status*를 반환합니다.

  유닉스에서, 프로세스가 추적되고 있거나 [`waitpid()`](#os.waitpid "os.waitpid")가 [`WUNTRACED`](#os.WUNTRACED "os.WUNTRACED") 옵션으로 호출되었으면, 호출자는 먼저 `WIFSTOPPED(status)`가 참인지 확인해야 합니다. `WIFSTOPPED(status)`가 참이면 이 함수를 호출하면 안 됩니다.

  더 보기

  [`WIFEXITED()`](#os.WIFEXITED "os.WIFEXITED"), [`WEXITSTATUS()`](#os.WEXITSTATUS "os.WEXITSTATUS"), [`WIFSIGNALED()`](#os.WIFSIGNALED "os.WIFSIGNALED"), [`WTERMSIG()`](#os.WTERMSIG "os.WTERMSIG"), [`WIFSTOPPED()`](#os.WIFSTOPPED "os.WIFSTOPPED"), [`WSTOPSIG()`](#os.WSTOPSIG "os.WSTOPSIG") 함수.

  [가용성](intro.md#availability): Unix, Windows, not WASI, not Android, not iOS.

  버전 3.9에 추가.

다음 함수들은 [`system()`](#os.system "os.system"), [`wait()`](#os.wait "os.wait") 또는 [`waitpid()`](#os.waitpid "os.waitpid")에 의해 반환된 프로세스 상태 코드를 매개 변수로 받아들입니다. 이것들은 프로세스의 처리를 결정하는 데 사용될 수 있습니다.

**os.WCOREDUMP(*status*, */*)**
  프로세스에 대해 코어 덤프가 생성되었으면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

  이 함수는 [`WIFSIGNALED()`](#os.WIFSIGNALED "os.WIFSIGNALED")가 참일 때만 사용해야 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WIFCONTINUED(*status*)**
  중지된 자식이 [`SIGCONT`](signal.md#signal.SIGCONT "signal.SIGCONT")의 전달로 재개되었으면(프로세스가 작업 제어 중지에서 재개되었으면) `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

  [`WCONTINUED`](#os.WCONTINUED "os.WCONTINUED") 옵션을 참조하십시오.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WIFSTOPPED(*status*)**
  시그널의 전달로 인해 프로세스가 중지되었으면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

  [`WIFSTOPPED()`](#os.WIFSTOPPED "os.WIFSTOPPED")는 [`WUNTRACED`](#os.WUNTRACED "os.WUNTRACED") 옵션을 사용하여 [`waitpid()`](#os.waitpid "os.waitpid")을 호출했거나 프로세스가 추적되고 있을 때만 `True`를 반환합니다 (*[ptrace(2)](https://manpages.debian.org/ptrace(2))*를 참조하십시오).

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WIFSIGNALED(*status*)**
  시그널로 인해 프로세스가 종료되었으면 `True`를 반환하고, 그렇지 않으면 `False`를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WIFEXITED(*status*)**
  프로세스가 정상 종료했으면 `True`를 반환합니다, 즉 `exit()`나 `_exit()`를 호출했거나, `main()`에서 반환하여; 그렇지 않으면 `False`를 반환합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WEXITSTATUS(*status*)**
  프로세스 종료 상태를 반환합니다.

  이 함수는 [`WIFEXITED()`](#os.WIFEXITED "os.WIFEXITED")가 참일 때만 사용해야 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WSTOPSIG(*status*)**
  프로세스를 멈추게 한 시그널을 반환합니다.

  이 함수는 [`WIFSTOPPED()`](#os.WIFSTOPPED "os.WIFSTOPPED")가 참일 때만 사용해야 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

**os.WTERMSIG(*status*)**
  프로세스를 종료시킨 시그널의 번호를 반환합니다.

  이 함수는 [`WIFSIGNALED()`](#os.WIFSIGNALED "os.WIFSIGNALED")가 참일 때만 사용해야 합니다.

  [가용성](intro.md#availability): Unix, not WASI, not Android, not iOS.

## 스케줄러에 대한 인터페이스

이 함수들은 운영 체제가 프로세스에 CPU 시간을 할당하는 방법을 제어합니다. 일부 유닉스 플랫폼에서만 사용할 수 있습니다. 자세한 내용은 유닉스 매뉴얼 페이지를 참조하십시오.

버전 3.3에 추가.

다음 스케줄 정책은 운영 체제에서 지원하는 경우 공개됩니다.

**os.SCHED_OTHER**
  기본 스케줄 정책.

**os.SCHED_BATCH**
  컴퓨터의 나머지 부분에서 반응성을 유지하려고 하는 CPU 집약적인 프로세스를 위한 스케줄 정책.

**os.SCHED_DEADLINE**
  데드라인 제약이 있는 태스크를 위한 스케줄링 정책.

  버전 3.14에 추가.

**os.SCHED_IDLE**
  매우 낮은 우선순위의 배경 작업에 대한 스케줄 정책.

**os.SCHED_NORMAL**
  [`SCHED_OTHER`](#os.SCHED_OTHER "os.SCHED_OTHER")의 별칭.

  버전 3.14에 추가.

**os.SCHED_SPORADIC**
  간헐적인 서버 프로그램을 위한 스케줄 정책.

**os.SCHED_FIFO**
  선입 선출 (First In First Out) 스케줄 정책.

**os.SCHED_RR**
  라운드 로빈 스케줄 정책.

**os.SCHED_RESET_ON_FORK**
  이 플래그는 다른 스케줄 정책과 OR 될 수 있습니다. 이 플래그가 설정되어있는 프로세스가 포크 할 때, 자식의 스케줄링 정책 및 우선순위가 기본값으로 재설정됩니다.

**class os.sched_param(*sched_priority*)**
  이 클래스는 [`sched_setparam()`](#os.sched_setparam "os.sched_setparam"), [`sched_setscheduler()`](#os.sched_setscheduler "os.sched_setscheduler"), 및 [`sched_getparam()`](#os.sched_getparam "os.sched_getparam")에서 사용되는 튜닝 가능한 스케줄 파라미터를 나타냅니다. 불변입니다.

  현재, 가능한 매개 변수는 하나뿐입니다:

  **sched_priority**
    스케줄 정책의 스케줄 우선순위.

**os.sched_get_priority_min(*policy*)**
  *policy*의 최소 우선순위 값을 가져옵니다. *policy* 는 위의 스케줄 정책 상수 중 하나입니다.

**os.sched_get_priority_max(*policy*)**
  *policy*의 최대 우선순위 값을 가져옵니다. *policy* 는 위의 스케줄 정책 상수 중 하나입니다.

**os.sched_setscheduler(*pid*, *policy*, *param*, */*)**
  PID가 *pid*인 프로세스의 스케줄 정책을 설정합니다. *pid* 가 0이면, 호출하는 프로세스를 의미합니다. *policy* 는 위의 스케줄 정책 상수 중 하나입니다. *param* 은 [`sched_param`](#os.sched_param "os.sched_param") 인스턴스입니다.

**os.sched_getscheduler(*pid*, */*)**
  PID가 *pid*인 프로세스의 스케줄 정책을 반환합니다. *pid* 가 0이면, 호출하는 프로세스를 의미합니다. 결과는 위의 스케줄 정책 상수 중 하나입니다.

**os.sched_setparam(*pid*, *param*, */*)**
  PID가 *pid*인 프로세스의 스케줄링 매개변수를 설정합니다. *pid*가 0이면 호출하는 프로세스를 뜻합니다. *param*은 [`sched_param`](#os.sched_param "os.sched_param") 인스턴스입니다.

**os.sched_getparam(*pid*, */*)**
  PID가 *pid*인 프로세스의 스케줄 매개 변수를 [`sched_param`](#os.sched_param "os.sched_param") 인스턴스로 반환합니다. *pid* 가 0이면 호출하는 프로세스를 의미합니다.

**os.sched_rr_get_interval(*pid*, */*)**
  PID가 *pid*인 프로세스의 라운드 로빈 퀀텀을 초 단위로 반환합니다. *pid* 가 0이면 호출하는 프로세스를 의미합니다.

**os.sched_yield()**
  자발적으로 CPU를 양보합니다. 자세한 내용은 *[sched_yield(2)](https://manpages.debian.org/sched_yield(2))*를 참조하세요.

**os.sched_setaffinity(*pid*, *mask*, */*)**
  PID가 *pid*인 프로세스(또는 0이면 현재 프로세스)를 CPU 집합으로 제한합니다. *mask* 는 프로세스가 제한되어야 하는 CPU 집합을 나타내는 정수의 이터러블입니다.

**os.sched_getaffinity(*pid*, */*)**
  PID가 *pid*인 프로세스가 제한된 CPU 집합을 반환합니다.

  *pid*가 0이면 현재 프로세스의 호출하는 스레드가 제한된 CPU 집합을 반환합니다.

  [`process_cpu_count()`](#os.process_cpu_count "os.process_cpu_count") 함수도 참조하세요.

## 기타 시스템 정보

**os.confstr(*name*, */*)**
  문자열 값 시스템 구성 값을 반환합니다. *name* 은 조회할 구성 값을 지정합니다; 정의된 시스템 값의 이름인 문자열일 수 있습니다; 이 이름은 여러 표준(POSIX, 유닉스 95, 유닉스 98 및 기타)에서 지정됩니다. 일부 플랫폼은 추가 이름도 정의합니다. 호스트 운영 체제에 알려진 이름은 `confstr_names` 딕셔너리의 키로 제공됩니다. 해당 매핑에 포함되지 않은 구성 변수를 위해, *name*에 정수를 전달하는 것도 허용됩니다.

  *name* 으로 지정된 구성 값이 정의되어 있지 않으면, `None`이 반환됩니다.

  *name* 이 문자열이고 알 수 없으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. *name*에 대한 특정 값이 호스트 시스템에서 지원되지 않으면, `confstr_names`에 포함되어 있어도, 에러 번호 [`errno.EINVAL`](errno.md#errno.EINVAL "errno.EINVAL")로 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  [가용성](intro.md#availability): Unix.

**os.confstr_names**
  [`confstr()`](#os.confstr "os.confstr")에서 허용하는 이름을 호스트 운영 체제가 해당 이름에 대해 정의한 정숫값으로 매핑하는 딕셔너리입니다. 이것은 시스템에 알려진 이름 집합을 판별하는 데 사용될 수 있습니다.

  [가용성](intro.md#availability): Unix.

**os.cpu_count()**
  **시스템**에 있는 논리 CPU의 수를 반환합니다. 확인할 수 없으면 `None`을 반환합니다.

  [`process_cpu_count()`](#os.process_cpu_count "os.process_cpu_count") 함수를 사용하여 **현재 프로세스**의 호출하는 스레드가 사용할 수 있는 논리 CPU의 수를 얻을 수 있습니다.

  버전 3.4에 추가.

  버전 3.13에서 변경: [`-X cpu_count`](../using/cmdline.md#cmdoption-X)가 주어지거나 [`PYTHON_CPU_COUNT`](../using/cmdline.md#envvar-PYTHON_CPU_COUNT)가 설정되면, [`cpu_count()`](#os.cpu_count "os.cpu_count")는 재정의 값 *n*을 반환합니다.

**os.getloadavg()**
  마지막 1, 5, 15분에 걸쳐 평균한 시스템 실행 대기열의 프로세스 수를 반환하거나, 로드 평균을 얻을 수 없으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  [가용성](intro.md#availability): Unix.

**os.process_cpu_count()**
  **현재 프로세스**의 호출하는 스레드가 사용할 수 있는 논리 CPU의 수를 얻습니다. 확인할 수 없으면 `None`을 반환합니다. CPU 친화성에 따라 [`cpu_count()`](#os.cpu_count "os.cpu_count")보다 작을 수 있습니다.

  [`cpu_count()`](#os.cpu_count "os.cpu_count") 함수를 사용하여 **시스템**에 있는 논리 CPU의 수를 얻을 수 있습니다.

  [`-X cpu_count`](../using/cmdline.md#cmdoption-X)가 주어지거나 [`PYTHON_CPU_COUNT`](../using/cmdline.md#envvar-PYTHON_CPU_COUNT)가 설정되면, [`process_cpu_count()`](#os.process_cpu_count "os.process_cpu_count")는 재정의 값 *n*을 반환합니다.

  [`sched_getaffinity()`](#os.sched_getaffinity "os.sched_getaffinity") 함수도 참조하세요.

  버전 3.13에 추가.

**os.sysconf(*name*, */*)**
  정숫값 시스템 구성 값을 반환합니다. *name* 으로 지정된 구성 값이 정의되어 있지 않으면, `-1`이 반환됩니다. [`confstr()`](#os.confstr "os.confstr")의 *name* 매개 변수에 관한 주석은 여기에도 적용됩니다; 알려진 이름에 대한 정보를 제공하는 딕셔너리는 `sysconf_names`에 의해 제공됩니다.

  [가용성](intro.md#availability): Unix.

**os.sysconf_names**
  [`sysconf()`](#os.sysconf "os.sysconf")에서 허용하는 이름을 호스트 운영 체제가 해당 이름에 대해 정의한 정숫값으로 매핑하는 딕셔너리입니다. 이것은 시스템에 알려진 이름 집합을 판별하는 데 사용될 수 있습니다.

  [가용성](intro.md#availability): Unix.

  버전 3.11에서 변경: `'SC_MINSIGSTKSZ'` 이름이 추가되었습니다.

다음 데이터값들은 경로 조작 연산을 지원하는 데 사용됩니다. 이는 모든 플랫폼에서 정의됩니다.

경로명에 대한 고수준 연산은 [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.") 모듈에서 정의됩니다.

**os.curdir**
  현재 디렉터리를 가리키기 위해 운영 체제에서 사용하는 상수 문자열. 이것은 윈도우 및 POSIX의 경우 `'.'`입니다. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.pardir**
  부모 디렉터리를 가리키기 위해 운영 체제에서 사용하는 상수 문자열입니다. 이것은 윈도우 및 POSIX의 경우 `'..'`입니다. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.sep**
  경로명 구성 요소를 분리하기 위해 운영 체제에서 사용하는 문자. 이것은 POSIX의 경우 `'/'`이고, 윈도우의 경우 `'\\'`입니다. 이것을 아는 것만으로는 경로명을 구문 분석하거나 이어붙일 수는 없습니다만 — [`os.path.split()`](os.path.md#os.path.split "os.path.split")와 [`os.path.join()`](os.path.md#os.path.join "os.path.join")를 사용하세요 — 가끔 유용합니다. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.altsep**
  경로명 구성 요소를 분리하기 위해 운영 체제에서 사용하는 대체 문자이거나, 단 하나의 구분 문자만 있는 경우 `None`입니다. `sep`가 백 슬래시인 윈도우 시스템에서는 `'/'`로 설정됩니다. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.extsep**
  기본 파일명과 확장자를 구분하는 문자; 예를 들어, `os.py`에서 `'.'`. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.pathsep**
  검색 경로 구성 요소(`PATH`에서와 같이)를 분리하기 위해 운영 체제에서 관습적으로 사용하는 문자, 가령 POSIX의 `':'` 또는 윈도우의 `';'`. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.defpath**
  환경에 `'PATH'` 키가 없을 때, [`exec*p*`](#os.execl "os.execl") 및 [`spawn*p*`](#os.spawnl "os.spawnl")에서 사용하는 기본 검색 경로. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.linesep**
  현재 플랫폼에서 행을 분리(또는 종료)하는 데 사용되는 문자열. 이는 POSIX의 `'\n'`와 같은 단일 문자이거나, 윈도우의 `'\r\n'`와 같은 여러 문자일 수 있습니다. 텍스트 모드로 열린(기본값) 파일에 쓸 때 줄 종결자로 *os.linesep*를 사용하지 마십시오; 대신 모든 플랫폼에서 단일 `'\n'`를 사용하십시오.

**os.devnull**
  널(null) 장치의 파일 경로. 예를 들어: POSIX의 경우 `'/dev/null'`, 윈도우의 경우 `'nul'`. [`os.path`](os.path.md#module-os.path "os.path: Operations on pathnames.")를 통해서도 제공됩니다.

**os.RTLD_LAZY**

**os.RTLD_NOW**

**os.RTLD_GLOBAL**

**os.RTLD_LOCAL**

**os.RTLD_NODELETE**

**os.RTLD_NOLOAD**

**os.RTLD_DEEPBIND**
  [`setdlopenflags()`](sys.md#sys.setdlopenflags "sys.setdlopenflags") 및 [`getdlopenflags()`](sys.md#sys.getdlopenflags "sys.getdlopenflags") 함수에 사용하는 플래그. 각 플래그가 의미하는 바는 유닉스 매뉴얼 페이지 *[dlopen(3)](https://manpages.debian.org/dlopen(3))*를 참조하십시오.

  버전 3.3에 추가.

## 난수

**os.getrandom(*size*, *flags=0*)**
  최대 *size* 크기의 난수 바이트열을 업습니다. 이 함수는 요청한 것보다 짧은 바이트열를 반환할 수 있습니다.

  이 바이트열은 사용자 공간 난수 발생기를 시드 하거나 암호화 목적으로 사용할 수 있습니다.

  `getrandom()`는 장치 드라이버 및 기타 환경 소음원에서 수집한 엔트로피에 의존합니다. 대량의 데이터를 불필요하게 읽는 것은 `/dev/random` 및 `/dev/urandom` 장치의 다른 사용자에게 부정적인 영향을 미칩니다.

  flags 인자는 다음 값을 0개 이상 OR로 결합하여 포함할 수 있는 비트 마스크입니다: [`os.GRND_RANDOM`](#os.GRND_RANDOM "os.GRND_RANDOM")과 [`GRND_NONBLOCK`](#os.GRND_NONBLOCK "os.GRND_NONBLOCK").

  [리눅스 getrandom() 매뉴얼 페이지](https://man7.org/linux/man-pages/man2/getrandom.2.html)도 참조하세요.

  [가용성](intro.md#availability): Linux >= 3.17.

  버전 3.6에 추가.

**os.urandom(*size*, */*)**
  암호학적 용도에 적합한 *size*개의 무작위 바이트로 구성된 바이트열을 반환합니다.

  이 함수는 OS 종속적인 임의성 소스에서 난수 바이트열을 반환합니다. 반환된 데이터는 암호화 응용에 충분하도록 예측할 수 없어야 하지만, 정확한 품질은 OS 구현에 따라 달라집니다.

  리눅스에서, `getrandom()` 시스템 호출을 사용할 수 있으면, 블로킹 모드로 사용됩니다: 시스템의 urandom 엔트로피 풀이 초기화될 때까지 블록 됩니다 (커널이 128비트의 엔트로피를 수집합니다). 이유는 [**PEP 524**](https://peps.python.org/pep-0524/)를 참조하십시오. 리눅스에서, [`getrandom()`](#os.getrandom "os.getrandom") 함수는 ([`GRND_NONBLOCK`](#os.GRND_NONBLOCK "os.GRND_NONBLOCK") 플래그를 사용하여) 비 블로킹 모드로 난수 바이트열을 얻거나, 시스템 urandom 엔트로피 풀이 초기화될 때까지 폴링 할 수 있습니다.

  다른 유닉스 계열 시스템에서는 사용할 수 있으면 C `getrandom()` 함수가 사용되고, 그렇지 않으면 C `getentropy()` 함수가 사용됩니다.

  이러한 함수 중 어느 것도 사용할 수 없으면 `/dev/urandom` 장치에서 무작위 바이트를 읽습니다. `/dev/urandom` 장치를 사용할 수 없거나 읽을 수 없으면 [`NotImplementedError`](../builtins/exceptions.md#NotImplementedError "NotImplementedError") 예외가 발생합니다.

  윈도우에서는 `BCryptGenRandom()`을 사용합니다.

  더 보기

  [`secrets`](secrets.md#module-secrets "secrets: Generate secure random numbers for managing secrets.") 모듈은 고수준 함수를 제공합니다. 플랫폼에서 제공되는 난수 발생기에 대한 사용하기 쉬운 인터페이스는 [`random.SystemRandom`](random.md#random.SystemRandom "random.SystemRandom")를 참조하십시오.

  버전 3.5에서 변경: 리눅스 3.17 및 이후 버전에서, 이제 `getrandom()` 시스템 호출을 사용할 수 있으면 사용합니다. OpenBSD 5.6 이상에서, C `getentropy()` 함수가 이제 사용됩니다. 이 함수들은 내부 파일 기술자의 사용을 피합니다.

  버전 3.5.2에서 변경: 리눅스에서, `getrandom()` 시스템 호출이 블록 하면 (urandom 엔트로피 풀이 아직 초기화되지 않았으면), `/dev/urandom`을 읽는 것으로 대체됩니다.

  버전 3.6에서 변경: 리눅스에서, `getrandom()`은 이제 보안을 강화하기 위해 블로킹 모드로 사용됩니다.

  버전 3.11에서 변경: 윈도우에서 폐지된 `CryptGenRandom()` 대신 `BCryptGenRandom()`이 사용됩니다.

**os.GRND_NONBLOCK**
  기본적으로, `/dev/random`에서 읽을 때, [`getrandom()`](#os.getrandom "os.getrandom")는 사용할 수 있는 난수 바이트열이 없으면 블록 하고, `/dev/urandom`에서 읽을 때는, 엔트로피 풀이 아직 초기화되지 않았으면 블록 합니다.

  [`GRND_NONBLOCK`](#os.GRND_NONBLOCK "os.GRND_NONBLOCK") 플래그가 설정되면, [`getrandom()`](#os.getrandom "os.getrandom")는 이럴 때 블록 하지 않고, 대신 즉시 [`BlockingIOError`](../builtins/exceptions.md#BlockingIOError "BlockingIOError")를 발생시킵니다.

  버전 3.6에 추가.

**os.GRND_RANDOM**
  이 비트가 설정되면, `/dev/urandom` 풀 대신 `/dev/random` 풀에서 난수 바이트열을 얻습니다.

  버전 3.6에 추가.
