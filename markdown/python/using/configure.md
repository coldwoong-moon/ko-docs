<!-- 원문: https://docs.python.org/3.15/using/configure.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 3. 파이썬 구성하기

## 3.1. 빌드 요구 사항

CPython을 빌드하려면 다음이 필요합니다:

- [C11](https://en.cppreference.com/w/c/11) 컴파일러. [선택적 C11 기능](https://en.wikipedia.org/wiki/C11_(C_standard_revision)#Optional_features)은 필요하지 않습니다.
- 윈도우에서는, Microsoft Visual Studio 2017 이상이 필요합니다.
- [IEEE 754](https://en.wikipedia.org/wiki/IEEE_754) 부동 소수점 숫자와 [부동 소수점 NaN(Not-a-Number)](https://en.wikipedia.org/wiki/NaN#Floating_point) 지원.
- 스레드 지원.

버전 3.5에서 변경: 이제 윈도우에서는 Visual Studio 2015 이상이 필요합니다.

버전 3.6에서 변경: 이제 `<stdint.h>`와 `static inline` 함수 같은 일부 C99 기능이 필요합니다.

버전 3.7에서 변경: 이제 스레드 지원이 필요합니다.

버전 3.11에서 변경: 이제 C11 컴파일러와 IEEE 754 및 NaN 지원이 필요합니다. 윈도우에서는, Visual Studio 2017 이상이 필요합니다.

[**PEP 7**](https://peps.python.org/pep-0007/) “Style Guide for C Code”와 [**PEP 11**](https://peps.python.org/pep-0011/) “CPython platform support”도 참조하세요.

### 3.1.1. 선택적 모듈의 요구 사항

표준 라이브러리의 일부 [선택적 모듈](../glossary.md#term-optional-module)은 개발용으로 설치된 제삼자 라이브러리가 필요합니다 (예를 들어, 헤더 파일을 사용할 수 있어야 합니다).

누락된 요구 사항은 `configure` 출력에 보고됩니다. 누락된 의존성 때문에 빠진 모듈은 `make` 출력의 끝부분에 나열되며, 때로는 내부 이름을 사용합니다. 예를 들어 [`ctypes`](../library/ctypes.md#module-ctypes "ctypes: A foreign function library for Python.") 모듈의 경우 `_ctypes`입니다.

선택적 모듈 없이 CPython 인터프리터를 배포하는 경우, 사용자에게 이를 알리는 것이 가장 좋은 관행입니다. 사용자는 일반적으로 표준 라이브러리 모듈을 사용할 수 있을 것으로 기대하기 때문입니다.

선택적 모듈을 빌드하기 위한 의존성은 다음과 같습니다:

| 의존성 | 최소 버전 | 파이썬 모듈 |
| --- | --- | --- |
| [libbz2](https://sourceware.org/bzip2/) |  | [`bz2`](../library/bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") |
| [libffi](https://sourceware.org/libffi/) | 3.3.0 권장 | [`ctypes`](../library/ctypes.md#module-ctypes "ctypes: A foreign function library for Python.") |
| [liblzma](https://tukaani.org/xz/) |  | [`lzma`](../library/lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") |
| [libmpdec](https://www.bytereef.org/mpdecimal/doc/libmpdec/) | 2.5.0 | [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") [[1]](#id8) |
| [libreadline](https://tiswww.case.edu/php/chet/readline/rltop.html) 또는 [libedit](https://www.thrysoee.dk/editline/) [[2]](#id9) |  | [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") |
| [libuuid](https://linux.die.net/man/3/libuuid) |  | `_uuid` [[3]](#id10) |
| [ncurses](https://gnu.org/software/ncurses/ncurses.html) [[4]](#id11) |  | [`curses`](../library/curses.md#module-curses "curses: An interface to the curses library, providing portable terminal handling.") |
| [OpenSSL](https://openssl-library.org/) | [[6]](#id13) | [`ssl`](../library/ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects"), [`hashlib`](../library/hashlib.md#module-hashlib "hashlib: Secure hash and message digest algorithms.") [[5]](#id12) |
| [SQLite](https://sqlite.org/) | 3.15.2 | [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.") |
| [Tcl/Tk](https://www.tcl-lang.org/) | 8.5.12 | [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces"), [IDLE](../library/idle.md#idle), [`turtle`](../library/turtle.md#module-turtle "turtle: An educational framework for simple graphics applications") |
| [zlib](https://www.zlib.net) | 1.2.2.1 | [`zlib`](../library/zlib.md#module-zlib "zlib: Low-level interface to compression and decompression routines compatible with gzip."), [`gzip`](../library/gzip.md#module-gzip "gzip: Interfaces for gzip compression and decompression using file objects."), [`ensurepip`](../library/ensurepip.md#module-ensurepip "ensurepip: Bootstrapping the \"pip\" installer into an existing Python installation or virtual environment.") |
| [zstd](https://facebook.github.io/zstd/) | 1.4.5 | [`compression.zstd`](../library/compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") |

[[1](#id2)]

*libmpdec*을 사용할 수 없으면, [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") 모듈은 순수 파이썬 구현을 사용합니다. 자세한 내용은 [`--with-system-libmpdec`](#cmdoption-with-system-libmpdec)을 참조하세요.

[[2](#id3)]

[`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈의 백엔드를 선택하는 방법은 [`--with-readline`](#cmdoption-with-readline)을 참조하세요.

[[3](#id4)]

[`uuid`](../library/uuid.md#module-uuid "uuid: UUID objects (universally unique identifiers) according to RFC 9562") 모듈은 “안전한” UUID를 생성하는 데 `_uuid`를 사용합니다. 자세한 내용은 모듈 설명서를 참조하세요.

[[4](#id5)]

[`curses`](../library/curses.md#module-curses "curses: An interface to the curses library, providing portable terminal handling.") 모듈에는 `libncurses`나 `libncursesw` 라이브러리가 필요합니다. [`curses.panel`](../library/curses.panel.md#module-curses.panel "curses.panel: A panel stack extension that adds depth to  curses windows.") 모듈에는 추가로 `libpanel`이나 `libpanelw` 라이브러리가 필요합니다.

[[5](#id7)]

OpenSSL을 사용할 수 없으면, [`hashlib`](../library/hashlib.md#module-hashlib "hashlib: Secure hash and message digest algorithms.") 모듈은 여러 해시 함수의 번들 구현을 사용합니다. OpenSSL 사용을 *강제*하는 방법은 [`--with-builtin-hashlib-hashes`](#cmdoption-with-builtin-hashlib-hashes)를 참조하세요.

[[6](#id6)]

OpenSSL 1.1.1은 빌드에 사용할 수 있는 최소 버전이지만, 이 시리즈는 수명이 종료되어 더는 공개 보안 수정을 받지 않습니다. 현재 지원되는 LTS 릴리스 시리즈의 최신 패치 릴리스를 사용하거나 ([OpenSSL 로드맵](https://openssl-library.org/roadmap/index.html)을 참조하세요), 가능한 경우 운영 체제에서 제공하는 패키지를 사용하세요. OpenSSL 1.1.1 이상과 호환되는 API를 제공하는 다른 라이브러리도 작동할 수 있지만, 공식적으로 지원되지는 않습니다.

이 표가 모든 선택적 모듈을 포함하지는 않음에 유의하세요. 특히, [`winreg`](../library/winreg.md#module-winreg "winreg: Routines and objects for manipulating the Windows registry.")와 같은 플랫폼별 모듈은 여기에 나열되지 않습니다.

더 보기

- [devguide](https://devguide.python.org/getting-started/setup-building/#install-dependencies)에는 모든 모듈을 빌드하는 데 필요한 의존성의 전체 목록과, 일반적인 플랫폼에서 이를 설치하는 방법에 대한 지침이 있습니다.
- [`--with-system-expat`](#cmdoption-with-system-expat)을 사용하면 외부 [libexpat](https://libexpat.github.io/) 라이브러리로 빌드할 수 있습니다.
- [제삼자 의존성 옵션](#configure-options-for-dependencies)

버전 3.1에서 변경: 이제 [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")에 Tcl/Tk 버전 8.3.1이 필요합니다.

버전 3.5에서 변경: 이제 [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")에 Tcl/Tk 버전 8.4가 필요합니다.

버전 3.7에서 변경: 이제 [`hashlib`](../library/hashlib.md#module-hashlib "hashlib: Secure hash and message digest algorithms.")와 [`ssl`](../library/ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects")에 OpenSSL 1.0.2가 필요합니다.

버전 3.10에서 변경: 이제 [`hashlib`](../library/hashlib.md#module-hashlib "hashlib: Secure hash and message digest algorithms.")와 [`ssl`](../library/ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects")에 OpenSSL 1.1.1이 필요합니다. 이제 [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.")에 SQLite 3.7.15가 필요합니다.

버전 3.11에서 변경: 이제 [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")에 Tcl/Tk 버전 8.5.12가 필요합니다.

버전 3.13에서 변경: 이제 [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.")에 SQLite 3.15.2가 필요합니다.

## 3.2. 생성된 파일

빌드 의존성을 줄이기 위해, 파이썬 소스 코드에는 여러 생성된 파일이 포함되어 있습니다. 생성된 모든 파일을 다시 생성하는 명령은 다음과 같습니다:

```sh
make regen-all
make regen-stdlib-module-names
make regen-limited-abi
make regen-configure
make regen-sbom
make regen-unicodedata
```

[Makefile.pre.in](https://github.com/python/cpython/tree/3.15/Makefile.pre.in) 파일은 생성된 파일들, 그 입력, 그리고 이를 다시 생성하는 데 사용되는 도구를 설명합니다. `regen-*` make 타깃을 검색하세요.

### 3.2.1. configure 스크립트

`make regen-configure` 명령은 `Tools/build/regen-configure.sh` 셸 스크립트를 사용하여 `aclocal.m4` 파일과 `configure` 스크립트를 다시 생성합니다. 이 셸 스크립트는 같은 도구 버전을 얻고 재현 가능한 출력을 갖기 위해 Ubuntu 컨테이너를 사용합니다.

컨테이너는 선택 사항이며, 다음 명령을 로컬에서 실행할 수 있습니다:

```sh
autoreconf -ivf -Werror
```

생성된 파일은 사용된 도구의 정확한 버전에 따라 달라질 수 있습니다. CPython이 사용하는 컨테이너에는 [Autoconf](https://gnu.org/software/autoconf) 2.72, [Automake](https://www.gnu.org/software/automake) 1.16.5의 `aclocal`, 그리고 [pkg-config](https://www.freedesktop.org/wiki/Software/pkg-config/) 1.8.1이 있습니다.

버전 3.13에서 변경: 이제 `configure`를 다시 생성하는 데 Autoconf 2.71과 aclocal 1.16.5가 사용됩니다.

버전 3.14에서 변경: 이제 `configure`를 다시 생성하는 데 Autoconf 2.72가 사용됩니다.

## 3.3. 구성 옵션

다음을 사용하여 모든 `configure` 스크립트 옵션을 나열합니다:

```sh
./configure --help
```

파이썬 소스 배포판의 `Misc/SpecialBuilds.txt`도 참조하세요.

### 3.3.1. 일반 옵션

**--enable-loadable-sqlite-extensions**
  [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.") 모듈의 `_sqlite` 확장 모듈에서 로드 가능한 확장을 지원합니다 (기본값은 no).

  [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.") 모듈의 [`sqlite3.Connection.enable_load_extension()`](../library/sqlite3.md#sqlite3.Connection.enable_load_extension "sqlite3.Connection.enable_load_extension") 메서드를 참조하세요.

  버전 3.6에 추가.

**--disable-ipv6**
  IPv6 지원을 비활성화합니다 (지원되면 기본적으로 활성화됩니다). [`socket`](../library/socket.md#module-socket "socket: Low-level networking interface.") 모듈을 참조하세요.

**--enable-big-digits=[15|30]**
  파이썬 [`int`](../builtins/functions.md#int "int") 자릿수의 비트 단위 크기를 정의합니다: 15 또는 30비트.

  기본적으로, 자릿수 크기는 30입니다.

  [`PYLONG_BITS_IN_DIGIT`](https://docs.python.org/3.15/c-api/long.html#c.PYLONG_BITS_IN_DIGIT "PYLONG_BITS_IN_DIGIT")을 `15`나 `30`으로 정의합니다.

  [`sys.int_info.bits_per_digit`](../library/sys.md#sys.int_info "sys.int_info")를 참조하세요.

**--with-suffix=SUFFIX**
  파이썬 실행 파일 접미사를 *SUFFIX*로 설정합니다.

  기본 접미사는 윈도우와 macOS에서 `.exe`(`python.exe` 실행 파일), Emscripten node에서 `.js`, Emscripten browser에서 `.html`, WASI에서 `.wasm`이며, 다른 플랫폼에서는 빈 문자열(`python` 실행 파일)입니다.

  버전 3.11에서 변경: WASM 플랫폼의 기본 접미사는 `.js`, `.html` 또는 `.wasm` 중 하나입니다.

**--with-tzpath=<list of absolute paths separated by pathsep>**
  [`zoneinfo.TZPATH`](../library/zoneinfo.md#zoneinfo.TZPATH "zoneinfo.TZPATH")의 기본 시간대 검색 경로를 선택합니다. [`zoneinfo`](../library/zoneinfo.md#module-zoneinfo "zoneinfo: IANA time zone support") 모듈의 [컴파일 시점 구성](../library/zoneinfo.md#zoneinfo-data-compile-time-config)을 참조하세요.

  기본값: `/usr/share/zoneinfo:/usr/lib/zoneinfo:/usr/share/lib/zoneinfo:/etc/zoneinfo`.

  [`os.pathsep`](../library/os.md#os.pathsep "os.pathsep") 경로 구분자를 참조하세요.

  버전 3.9에 추가.

**--without-decimal-contextvar**
  코루틴 로컬 컨텍스트(기본값)가 아닌 스레드 로컬 컨텍스트를 사용하여 `_decimal` 확장 모듈을 빌드합니다. [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") 모듈을 참조하세요.

  [`decimal.HAVE_CONTEXTVAR`](../library/decimal.md#decimal.HAVE_CONTEXTVAR "decimal.HAVE_CONTEXTVAR")과 [`contextvars`](../library/contextvars.md#module-contextvars "contextvars: Context Variables") 모듈을 참조하세요.

  버전 3.9에 추가.

**--with-dbmliborder=<list of backend names>**
  [`dbm`](../library/dbm.md#module-dbm "dbm: Interfaces to various Unix \"database\" formats.") 모듈의 db 백엔드를 확인하는 순서를 재정의합니다

  유효한 값은 백엔드 이름들을 콜론(`:`)으로 구분한 문자열입니다:

  - `ndbm`;
  - `gdbm`;
  - `bdb`.

**--without-c-locale-coercion**
  C 로케일을 UTF-8 기반 로케일로 강제 변환하는 것을 비활성화합니다 (기본적으로 활성화됩니다).

  `PY_COERCE_C_LOCALE` 매크로를 정의하지 않습니다.

  [`PYTHONCOERCECLOCALE`](cmdline.md#envvar-PYTHONCOERCECLOCALE)과 [**PEP 538**](https://peps.python.org/pep-0538/)을 참조하세요.

**--with-platlibdir=DIRNAME**
  파이썬 라이브러리 디렉터리 이름 (기본값은 `lib`).

  Fedora와 SuSE는 64비트 플랫폼에서 `lib64`를 사용합니다.

  [`sys.platlibdir`](../library/sys.md#sys.platlibdir "sys.platlibdir")을 참조하세요.

  버전 3.9에 추가.

**--with-wheel-pkg-dir=PATH**
  [`ensurepip`](../library/ensurepip.md#module-ensurepip "ensurepip: Bootstrapping the \"pip\" installer into an existing Python installation or virtual environment.") 모듈이 사용하는 휠 패키지의 디렉터리 (기본적으로 없음).

  일부 리눅스 배포판의 패키징 정책은 의존성을 번들로 제공하지 말 것을 권장합니다. 예를 들어, Fedora는 휠 패키지를 `/usr/share/python-wheels/` 디렉터리에 설치하고 `ensurepip._bundled` 패키지를 설치하지 않습니다.

  버전 3.10에 추가.

**--with-pkg-config=[check|yes|no]**
  configure가 빌드 의존성을 감지하는 데 **pkg-config**를 사용해야 하는지 여부.

  - `check`(기본값): **pkg-config**는 선택 사항입니다
  - `yes`: **pkg-config**는 필수입니다
  - `no`: **pkg-config**가 있더라도 configure가 사용하지 않습니다

  버전 3.11에 추가.

**--with-missing-stdlib-config=FILE**
  누락된 [표준 라이브러리](../glossary.md#term-standard-library) 모듈에 대한 사용자 정의 에러 메시지를 담은 [JSON](https://www.json.org/json-en.html) 구성 파일의 경로.

  이 옵션은 사용자가 누락되었거나 별도로 패키징된 표준 라이브러리 모듈을 만났을 때 배포판별 안내를 제공하려는 파이썬 배포자를 위한 것입니다.

  JSON 파일은 누락된 모듈 이름을 사용자 정의 에러 메시지 문자열에 매핑해야 합니다. 예를 들어, 배포판이 [`tkinter`](../library/tkinter.md#module-tkinter "tkinter: Interface to Tcl/Tk for graphical user interfaces")와 [`_tkinter`](../library/tkinter.md#module-_tkinter "_tkinter: A binary module that contains the low-level interface to Tcl/Tk.")를 별도로 패키징하고 법적인 이유로 `_gdbm`을 제외한다면, 구성은 다음을 포함할 수 있습니다:

  ```json
  {
      "_gdbm": "The '_gdbm' module is not available in this distribution",
      "tkinter": "Install the python-tk package to use tkinter",
      "_tkinter": "Install the python-tk package to use tkinter",
  }
  ```

  버전 3.15에 추가.

**--enable-pystats**
  내부 파이썬 성능 통계 수집을 켭니다.

  기본적으로, 통계 수집은 꺼져 있습니다. 파이썬 시작 시 통계 수집을 켜려면 `python3 -X pystats` 명령을 사용하거나 `PYTHONSTATS=1` 환경 변수를 설정하세요.

  통계 수집이 켜져 있었고 지워지지 않았다면, 파이썬 종료 시 통계를 덤프합니다.

  효과:

  - [`-X pystats`](cmdline.md#cmdoption-X) 명령 줄 옵션을 추가합니다.
  - `PYTHONSTATS` 환경 변수를 추가합니다.
  - `Py_STATS` 매크로를 정의합니다.
  - [`sys`](../library/sys.md#module-sys "sys: Access system-specific parameters and functions.") 모듈에 함수를 추가합니다:

    - `sys._stats_on()`: 통계 수집을 켭니다.
    - `sys._stats_off()`: 통계 수집을 끕니다.
    - `sys._stats_clear()`: 통계를 지웁니다.
    - `sys._stats_dump()`: 통계를 파일로 덤프하고 통계를 지웁니다.

  통계는 `/tmp/py_stats/`(유닉스)나 `C:\temp\py_stats\`(윈도우)에 있는 임의의 (아마도 고유한) 파일로 덤프됩니다. 해당 디렉터리가 존재하지 않으면, 결과는 stderr에 출력됩니다.

  통계를 읽으려면 `Tools/scripts/summarize_stats.py`를 사용하세요.

  통계:

  - 옵코드:

    - 특수화: 성공, 실패, 적중, 지연, 미스, 역최적화, 실패들;
    - 실행 횟수;
    - 쌍 횟수.
  - 호출:

    - 인라인된 파이썬 호출;
    - PyEval 호출;
    - 푸시된 프레임;
    - 만들어진 프레임 객체;
    - Eval 호출: vector, generator, legacy, function VECTORCALL, build class, slot, function “ex”, API, method.
  - 객체:

    - incref와 decref;
    - 인터프리터 incref와 decref;
    - 할당: 전체, 512 바이트, 4 kiB, 대형;
    - 해제;
    - 자유 목록으로/자유 목록에서;
    - 구체화된/역구체화된 딕셔너리;
    - 형 캐시;
    - 최적화 시도;
    - 만들어진/실행된 최적화 트레이스;
    - 실행된 uop.
  - 가비지 수거기:

    - 가비지 수거;
    - 방문한 객체;
    - 수거된 객체.

  버전 3.11에 추가.

**--disable-gil**
  [전역 인터프리터 록](../glossary.md#term-global-interpreter-lock)(GIL) 없이 파이썬을 실행하는 지원을 활성화합니다: [자유 스레드 빌드](../glossary.md#term-free-threaded-build).

  `Py_GIL_DISABLED` 매크로를 정의하고 [`sys.abiflags`](../library/sys.md#sys.abiflags "sys.abiflags")에 `"t"`를 추가합니다.

  자세한 내용은 [자유 스레딩의 파이썬](https://docs.python.org/3.15/whatsnew/3.13.html#whatsnew313-free-threaded-cpython)을 참조하세요.

  버전 3.13에 추가.

**--enable-experimental-jit=[no|yes|yes-off|interpreter]**
  [실험적 JIT(just-in-time) 컴파일러](https://docs.python.org/3.15/whatsnew/3.14.html#whatsnew314-jit-compiler)를 통합하는 방법을 나타냅니다.

  - `no`: JIT를 빌드하지 않습니다.
  - `yes`: JIT를 활성화합니다. 런타임에 비활성화하려면, 환경 변수 [`PYTHON_JIT=0`](cmdline.md#envvar-PYTHON_JIT)을 설정하세요.
  - `yes-off`: JIT를 빌드하지만, 기본적으로 비활성화합니다. 런타임에 활성화하려면, 환경 변수 [`PYTHON_JIT=1`](cmdline.md#envvar-PYTHON_JIT)을 설정하세요.
  - `interpreter`: “JIT 인터프리터”를 활성화합니다 (JIT 자체를 디버깅하는 사람에게만 유용합니다). 런타임에 비활성화하려면, 환경 변수 [`PYTHON_JIT=0`](cmdline.md#envvar-PYTHON_JIT)을 설정하세요.

  옵션이 제공되지 않으면 `--enable-experimental-jit=no`가 기본 동작이며, `--enable-experimental-jit`은 `--enable-experimental-jit=yes`의 줄임 표현입니다. 필요한 빌드 시점 의존성을 설치하는 방법을 포함한 자세한 정보는 `Tools/jit/README.md`를 참조하세요.

  참고

  JIT를 활성화하여 CPython을 빌드할 때는, 시스템에 파이썬 3.11 이상이 설치되어 있는지 확인하세요.

  버전 3.13에 추가.

**PKG_CONFIG**
  `pkg-config` 유틸리티의 경로.

**PKG_CONFIG_LIBDIR**

**PKG_CONFIG_PATH**
  `pkg-config` 옵션.

**--disable-epoll**
  `epoll` 없이 빌드합니다. 즉, 시스템이 *[epoll_create](https://manpages.debian.org/epoll_create(2))* 함수를 제공하더라도 [`select.epoll()`](../library/select.md#select.epoll "select.epoll")이 존재하지 않게 됩니다. 이것은 *epoll_create*나 *[epoll_create1](https://manpages.debian.org/epoll_create1(2))*을 사용할 수 있지만 리눅스 의미론과 호환되지 않는 시스템에서 사용할 수 있습니다.

  버전 3.15에 추가.

### 3.3.2. C 컴파일러 옵션

**CC**
  C 컴파일러 명령.

**CFLAGS**
  C 컴파일러 플래그.

**CPP**
  C 전처리기 명령.

**CPPFLAGS**
  C 전처리기 플래그, 예를 들어 `-Iinclude_dir`.

### 3.3.3. 링커 옵션

**LDFLAGS**
  링커 플래그, 예를 들어 `-Llibrary_directory`.

**LIBS**
  링커에 전달할 라이브러리, 예를 들어 `-llibrary`.

**MACHDEP**
  기계 종속적인 라이브러리 파일의 이름.

### 3.3.4. 제삼자 의존성 옵션

버전 3.11에 추가.

**BZIP2_CFLAGS**

**BZIP2_LIBS**
  `pkg-config`를 재정의하여, [`bz2`](../library/bz2.md#module-bz2 "bz2: Interfaces for bzip2 compression and decompression.") 모듈이 사용하는 `libbz2`에 파이썬을 링크하기 위한 C 컴파일러 및 링커 플래그.

**CURSES_CFLAGS**

**CURSES_LIBS**
  `pkg-config`를 재정의하여, [`curses`](../library/curses.md#module-curses "curses: An interface to the curses library, providing portable terminal handling.") 모듈이 사용하는 `libncurses`나 `libncursesw`를 위한 C 컴파일러 및 링커 플래그.

**GDBM_CFLAGS**

**GDBM_LIBS**
  `gdbm`을 위한 C 컴파일러 및 링커 플래그.

**LIBEDIT_CFLAGS**

**LIBEDIT_LIBS**
  `pkg-config`를 재정의하여, [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈이 사용하는 `libedit`을 위한 C 컴파일러 및 링커 플래그.

**LIBFFI_CFLAGS**

**LIBFFI_LIBS**
  `pkg-config`를 재정의하여, [`ctypes`](../library/ctypes.md#module-ctypes "ctypes: A foreign function library for Python.") 모듈이 사용하는 `libffi`를 위한 C 컴파일러 및 링커 플래그.

**LIBMPDEC_CFLAGS**

**LIBMPDEC_LIBS**
  `pkg-config`를 재정의하여, [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") 모듈이 사용하는 `libmpdec`을 위한 C 컴파일러 및 링커 플래그.

  참고

  [`--with-system-libmpdec`](#cmdoption-with-system-libmpdec)이 지정되지 않으면 이 환경 변수들은 효과가 없습니다.

**LIBLZMA_CFLAGS**

**LIBLZMA_LIBS**
  `pkg-config`를 재정의하여, [`lzma`](../library/lzma.md#module-lzma "lzma: A Python wrapper for the liblzma compression library.") 모듈이 사용하는 `liblzma`를 위한 C 컴파일러 및 링커 플래그.

**LIBREADLINE_CFLAGS**

**LIBREADLINE_LIBS**
  `pkg-config`를 재정의하여, [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈이 사용하는 `libreadline`을 위한 C 컴파일러 및 링커 플래그.

**LIBSQLITE3_CFLAGS**

**LIBSQLITE3_LIBS**
  `pkg-config`를 재정의하여, [`sqlite3`](../library/sqlite3.md#module-sqlite3 "sqlite3: A DB-API 2.0 implementation using SQLite 3.x.") 모듈이 사용하는 `libsqlite3`를 위한 C 컴파일러 및 링커 플래그.

**LIBUUID_CFLAGS**

**LIBUUID_LIBS**
  `pkg-config`를 재정의하여, [`uuid`](../library/uuid.md#module-uuid "uuid: UUID objects (universally unique identifiers) according to RFC 9562") 모듈이 사용하는 `libuuid`를 위한 C 컴파일러 및 링커 플래그.

**LIBZSTD_CFLAGS**

**LIBZSTD_LIBS**
  `pkg-config`를 재정의하여, [`compression.zstd`](../library/compression.zstd.md#module-compression.zstd "compression.zstd: Low-level interface to compression and decompression routines in the zstd library.") 모듈이 사용하는 `libzstd`를 위한 C 컴파일러 및 링커 플래그.

  버전 3.14에 추가.

**PANEL_CFLAGS**

**PANEL_LIBS**
  `pkg-config`를 재정의하여, PANEL을 위한 C 컴파일러 및 링커 플래그.

  `pkg-config`를 재정의하여, [`curses.panel`](../library/curses.panel.md#module-curses.panel "curses.panel: A panel stack extension that adds depth to  curses windows.") 모듈이 사용하는 `libpanel`이나 `libpanelw`를 위한 C 컴파일러 및 링커 플래그.

**TCLTK_CFLAGS**

**TCLTK_LIBS**
  `pkg-config`를 재정의하여, TCLTK를 위한 C 컴파일러 및 링커 플래그.

**ZLIB_CFLAGS**

**ZLIB_LIBS**
  `pkg-config`를 재정의하여, [`gzip`](../library/gzip.md#module-gzip "gzip: Interfaces for gzip compression and decompression using file objects.") 모듈이 사용하는 `libzlib`를 위한 C 컴파일러 및 링커 플래그.

### 3.3.5. WebAssembly 옵션

**--enable-wasm-dynamic-linking**
  WASM에 대한 동적 링크 지원을 켭니다.

  동적 링크는 `dlopen`을 활성화합니다. 제한된 죽은 코드 제거와 추가 기능 때문에 실행 파일의 파일 크기가 커집니다.

  버전 3.11에 추가.

**--enable-wasm-pthreads**
  WASM에 대한 pthreads 지원을 켭니다.

  버전 3.11에 추가.

### 3.3.6. 설치 옵션

**--prefix=PREFIX**
  아키텍처 독립적인 파일을 PREFIX에 설치합니다. 유닉스에서, 기본값은 `/usr/local`입니다.

  이 값은 런타임에 [`sys.prefix`](../library/sys.md#sys.prefix "sys.prefix")를 사용하여 조회할 수 있습니다.

  예를 들어, `--prefix="$HOME/.local/"`을 사용하여 홈 디렉터리에 파이썬을 설치할 수 있습니다.

**--exec-prefix=EPREFIX**
  아키텍처 종속적인 파일을 EPREFIX에 설치합니다. 기본값은 [`--prefix`](#cmdoption-prefix)입니다.

  이 값은 런타임에 [`sys.exec_prefix`](../library/sys.md#sys.exec_prefix "sys.exec_prefix")를 사용하여 조회할 수 있습니다.

**--disable-test-modules**
  [`test`](../library/test.md#module-test "test: Regression tests package containing the testing suite for Python.") 패키지나 `_testcapi` 확장 모듈과 같은 테스트 모듈을 빌드하거나 설치하지 않습니다 (기본적으로 빌드되고 설치됩니다).

  버전 3.10에 추가.

**--with-ensurepip=[upgrade|install|no]**
  파이썬 설치 시 실행할 [`ensurepip`](../library/ensurepip.md#module-ensurepip "ensurepip: Bootstrapping the \"pip\" installer into an existing Python installation or virtual environment.") 명령을 선택합니다:

  - `upgrade`(기본값): `python -m ensurepip --altinstall --upgrade` 명령을 실행합니다.
  - `install`: `python -m ensurepip --altinstall` 명령을 실행합니다;
  - `no`: ensurepip을 실행하지 않습니다;

  버전 3.6에 추가.

### 3.3.7. 성능 옵션

최상의 성능을 위해 `--enable-optimizations --with-lto`(PGO + LTO)를 사용하여 파이썬을 구성할 것을 권장합니다. 실험적인 `--enable-bolt` 플래그를 사용하여 성능을 개선할 수도 있습니다.

**--enable-optimizations**
  [`PROFILE_TASK`](#envvar-PROFILE_TASK)를 사용하여 PGO(Profile Guided Optimization)를 활성화합니다 (기본적으로 비활성화됩니다).

  C 컴파일러 Clang은 PGO를 위해 `llvm-profdata` 프로그램이 필요합니다. macOS에서는 GCC에도 이것이 필요합니다. macOS에서 GCC는 Clang의 별칭일 뿐이기 때문입니다.

  `--enable-shared`와 GCC를 사용하는 경우 libpython에서 의미론적 끼워넣기(semantic interposition)도 비활성화합니다: 컴파일러와 링커 플래그에 `-fno-semantic-interposition`을 추가합니다.

  참고

  빌드하는 동안, 일부 소스 파일에 대한 프로파일 데이터를 사용할 수 없다는 컴파일러 경고를 만날 수 있습니다. 프로파일 데이터를 수집하는 동안 코드의 일부만 실행되므로, 이 경고는 무해합니다. Clang에서 이 경고를 비활성화하려면, [`CFLAGS`](#envvar-CFLAGS)에 `-Wno-profile-instr-unprofiled`를 추가하여 수동으로 억제하세요.

  버전 3.6에 추가.

  버전 3.10에서 변경: GCC에서 `-fno-semantic-interposition`을 사용합니다.

**PROFILE_TASK**
  Makefile에서 사용되는 환경 변수: PGO 생성 작업을 위한 파이썬 명령 줄 인자.

  기본값: `-m test --pgo --timeout=$(TESTTIMEOUT)`.

  버전 3.8에 추가.

  버전 3.13에서 변경: 작업 실패가 더는 조용히 무시되지 않습니다.

**--with-lto=[full|thin|no|yes]**
  모든 빌드에서 LTO(Link Time Optimization)를 활성화합니다 (기본적으로 비활성화됩니다).

  C 컴파일러 Clang은 LTO를 위해 `llvm-ar`(macOS에서는 `ar`)와 LTO를 인식하는 링커(`ld.gold`나 `lld`)가 필요합니다. GNU 링커는 Clang LTO를 위해 `LLVMgold.so` 플러그인이 필요하지만, `lld`는 필요하지 않습니다. macOS 이외의 플랫폼에서는, 구성된 링커가 Clang LTO 프로그램을 링크할 수 없으면 configure가 `-fuse-ld=lld`를 시도합니다.

  버전 3.15.3에서 변경: 구성된 링커가 Clang LTO 프로그램을 링크할 수 없을 때 `lld`로 대체합니다.

  버전 3.6에 추가.

  버전 3.11에 추가: ThinLTO 기능을 사용하려면, Clang에서 `--with-lto=thin`을 사용하세요.

  버전 3.12에서 변경: 컴파일러가 해당 플래그를 받아들이면 Clang에서 ThinLTO를 기본 최적화 정책으로 사용합니다.

**--enable-bolt**
  [BOLT 링크 후 바이너리 최적화기](https://github.com/llvm/llvm-project/tree/main/bolt)의 사용을 활성화합니다 (기본적으로 비활성화됩니다).

  BOLT는 LLVM 프로젝트의 일부이지만 바이너리 배포판에 항상 포함되지는 않습니다. 이 플래그를 사용하려면 `llvm-bolt`와 `merge-fdata`를 사용할 수 있어야 합니다.

  BOLT는 아직 꽤 새로운 프로젝트이므로 이 플래그는 당분간 실험적인 것으로 간주해야 합니다. 이 도구는 기계 코드에서 작동하므로 성공 여부는 빌드 환경 + 다른 최적화 구성 인자 + CPU 아키텍처의 조합에 달려 있으며, 모든 조합이 지원되는 것은 아닙니다. LLVM 16 이전의 BOLT 버전은 일부 시나리오에서 BOLT가 충돌하는 것으로 알려져 있습니다. BOLT 최적화에는 LLVM 16 이상을 사용할 것을 강력히 권장합니다.

  **llvm-bolt**가 바이너리를 계측할 때와 바이너리에 BOLT 데이터를 적용할 때 사용하는 기본 인자 집합을 재정의하기 위해, 각각 `BOLT_INSTRUMENT_FLAGS`와 `BOLT_APPLY_FLAGS` **configure** 변수를 정의할 수 있습니다.

  버전 3.12에 추가.

**BOLT_APPLY_FLAGS**
  [BOLT로 최적화된 바이너리](https://github.com/facebookarchive/BOLT)를 만들 때 `llvm-bolt`에 전달할 인자.

  버전 3.12에 추가.

**BOLT_INSTRUMENT_FLAGS**
  바이너리를 계측할 때 `llvm-bolt`에 전달할 인자.

  버전 3.12에 추가.

**--with-computed-gotos**
  평가 루프에서 계산된 goto(computed goto)를 활성화합니다 (지원되는 컴파일러에서 기본적으로 활성화됩니다).

**--with-tail-call-interp**
  CPython에서 꼬리 호출을 사용하는 인터프리터를 활성화합니다. 활성화하는 경우, PGO([`--enable-optimizations`](#cmdoption-enable-optimizations))를 활성화할 것을 적극적으로 권장합니다. 이 옵션에는 구체적으로 적절한 꼬리 호출 지원과 [preserve_none](https://clang.llvm.org/docs/AttributeReference.html#preserve-none) 호출 규약을 갖춘 C 컴파일러가 필요합니다. 예를 들어, Clang 19 이상이 이 기능을 지원합니다.

  버전 3.14에 추가.

**--without-frame-pointers**
  기본적으로 활성화되는 프레임 포인터를 비활성화합니다 ([**PEP 831**](https://peps.python.org/pep-0831/)을 참조하세요).

  기본적으로, 빌드는 프레임 포인터나 백체인 포인터를 생성하는 플래그를 `BASECFLAGS`에 덧붙입니다:

  - 컴파일러가 지원하면 `-fno-omit-frame-pointer`와(나) `-mno-omit-leaf-frame-pointer`가 추가됩니다.
  - 32비트 ARM에서 지원되면 `-marm`과(이나) `-mno-thumb`가 추가됩니다,
  - s390x 플랫폼에서 지원되면, 위의 프레임 포인터 플래그 *대신* `-mbackchain`이 추가됩니다.
  - ppc64le 플랫폼에서는, power ABI가 기본적으로 컴파일러에 백체인을 유지하도록 요구하므로 컴파일러 플래그가 필요하지 않습니다.

  프레임 포인터를 사용하면 프로파일러, 디버거 및 시스템 추적 도구(`perf`, `eBPF`, `dtrace`, `gdb`)가 DWARF 메타데이터 없이 C 호출 스택을 탐색할 수 있습니다. 이 플래그들은 [`sysconfig`](../library/sysconfig.md#module-sysconfig "sysconfig: Python's configuration information")를 통해 제삼자 C 확장으로 전파됩니다. 이 플래그들을 이해하지 못하는 컴파일러에서는, 빌드가 조용히 건너뜁니다.

  다운스트림 패키저와 사용자 정의 빌드 시스템으로 빌드되는 네이티브 라이브러리의 작성자는, 모든 네이티브 프레임에 걸쳐 되감기(unwind) 체인이 끊어지지 않도록 같은 플래그를 설정해야 합니다.

  버전 3.15에 추가.

**--without-mimalloc**
  빠른 [mimalloc](https://docs.python.org/3.15/c-api/memory.html#mimalloc) 할당자를 비활성화합니다 (기본적으로 활성화됩니다).

  [자유 스레드](../glossary.md#term-free-threading) 빌드에는 mimalloc이 필요하므로, 이 옵션은 [`--disable-gil`](#cmdoption-disable-gil)과 함께 사용할 수 없습니다.

  [`PYTHONMALLOC`](cmdline.md#envvar-PYTHONMALLOC) 환경 변수도 참조하세요.

**--without-pymalloc**
  특수화된 파이썬 메모리 할당자 [pymalloc](https://docs.python.org/3.15/c-api/memory.html#pymalloc)을 비활성화합니다 (기본적으로 활성화됩니다).

  [`PYTHONMALLOC`](cmdline.md#envvar-PYTHONMALLOC) 환경 변수도 참조하세요.

**--with-pymalloc-hugepages**
  [pymalloc](https://docs.python.org/3.15/c-api/memory.html#pymalloc) 아레나에 대한 거대 페이지(huge page) 지원을 활성화합니다 (기본적으로 비활성화됩니다). 활성화하면, 64비트 플랫폼에서 아레나 크기가 2 MiB로 늘어나고, 아레나 할당은 `MAP_HUGETLB`(리눅스)나 `MEM_LARGE_PAGES`(윈도우)를 사용하며 자동으로 일반 페이지로 대체됩니다.

  이 옵션으로 컴파일하더라도, [`PYTHON_PYMALLOC_HUGEPAGES`](cmdline.md#envvar-PYTHON_PYMALLOC_HUGEPAGES) 환경 변수가 `1`로 설정되지 않으면 런타임에 거대 페이지가 사용되지 **않습니다**. 이렇게 명시적으로 선택해야 하는 이유는 거대 페이지가 다음과 같기 때문입니다

  - 리눅스에서 위험을 수반합니다: 거대 페이지 풀이 고갈되면, 페이지 폴트([`os.fork()`](../library/os.md#os.fork "os.fork") 이후의 쓰기 시 복사(copy-on-write) 폴트를 포함합니다)가 `SIGBUS`를 전달하고 프로세스를 죽입니다.
  - 윈도우에서 특별한 권한이 필요합니다. 자세한 내용은 [큰 페이지에 대한 윈도우 설명서](https://learn.microsoft.com/windows/win32/memory/large-page-support)를 참조하세요. 사용자가 필요한 권한 [SeLockMemoryPrivilege](https://learn.microsoft.com/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/lock-pages-in-memory)를 보유하고 있지 않으면 파이썬은 시작 시 실패합니다.

  configure 스크립트는 플랫폼이 `MAP_HUGETLB`를 지원하는지 확인하고, 사용할 수 없으면 경고를 출력합니다.

  윈도우에서는, `build.bat`에 `--pymalloc-hugepages` 플래그를 사용하거나 `UsePymallocHugepages` MSBuild 프로퍼티를 설정하세요.

  버전 3.15에 추가.

**--without-doc-strings**
  메모리 사용량을 줄이기 위해 정적 독스트링을 비활성화합니다 (기본적으로 활성화됩니다). 파이썬에서 정의된 독스트링은 영향을 받지 않습니다.

  [`WITH_DOC_STRINGS`](#c.WITH_DOC_STRINGS "WITH_DOC_STRINGS") 매크로를 정의하지 않습니다.

  **WITH_DOC_STRINGS**
    빌드에 정적 독스트링을 포함하려면 이 매크로를 정의하세요. [`--without-doc-strings`](#cmdoption-without-doc-strings)가 사용되지 않는 한, 기본적으로 정의됩니다.

  `PyDoc_STRVAR()` 매크로를 참조하세요.

**--enable-profiling**
  `gprof`를 사용한 C 수준 코드 프로파일링을 활성화합니다 (기본적으로 비활성화됩니다).

**--with-strict-overflow**
  C 컴파일러 플래그에 `-fstrict-overflow`를 추가합니다 (기본적으로는 대신 `-fno-strict-overflow`를 추가합니다).

**--without-remote-debug**
  [**PEP 768**](https://peps.python.org/pep-0768/)에 설명된 원격 디버깅 지원을 비활성화합니다 (기본적으로 활성화됩니다). 이 플래그가 제공되면, [**PEP 768**](https://peps.python.org/pep-0768/)에 설명된 대로 인터프리터가 별도의 프로세스에서 파이썬 파일의 실행을 예약할 수 있게 하는 코드가 컴파일되지 않습니다. 여기에는 실행할 코드를 예약하는 기능과 실행할 코드를 받는 기능이 모두 포함됩니다.

  **Py_REMOTE_DEBUG**
    파이썬이 [`--without-remote-debug`](#cmdoption-without-remote-debug)로 구성되지 않는 한, 이 매크로는 기본적으로 정의됩니다.

    매크로가 정의되어 있더라도, (예를 들어 호환되지 않는 플랫폼에서는) 원격 디버깅을 사용하지 못할 수 있음에 유의하세요.

  버전 3.14에 추가.

### 3.3.8. 파이썬 디버그 빌드

디버그 빌드는 [`--with-pydebug`](#cmdoption-with-pydebug) 구성 옵션으로 빌드된 파이썬입니다.

디버그 빌드의 효과:

- 기본적으로 모든 경고를 표시합니다: [`warnings`](../library/warnings.md#module-warnings "warnings: Issue warning messages and control their disposition.") 모듈에서 기본 경고 필터 목록이 비어 있습니다.
- [`sys.abiflags`](../library/sys.md#sys.abiflags "sys.abiflags")에 `d`를 추가합니다.
- `sys.gettotalrefcount()` 함수를 추가합니다.
- [`-X showrefcount`](cmdline.md#cmdoption-X) 명령 줄 옵션을 추가합니다.
- 구문 분석기를 디버깅하기 위해 [`-d`](cmdline.md#cmdoption-d) 명령 줄 옵션과 [`PYTHONDEBUG`](cmdline.md#envvar-PYTHONDEBUG) 환경 변수를 추가합니다.
- `__lltrace__` 변수에 대한 지원을 추가합니다: 이 변수가 정의되면 바이트코드 평가 루프에서 저수준 추적을 활성화합니다.
- 버퍼 오버플로와 다른 메모리 에러를 감지하기 위해 [메모리 할당자에 대한 디버그 훅](https://docs.python.org/3.15/c-api/memory.html#default-memory-allocators)을 설치합니다.
- `Py_DEBUG`와 `Py_REF_DEBUG` 매크로를 정의합니다.
- 런타임 검사를 추가합니다: `#ifdef Py_DEBUG`와 `#endif`로 둘러싸인 코드. `assert(...)`와 `_PyObject_ASSERT(...)` 어서션을 활성화합니다: `NDEBUG` 매크로를 설정하지 않습니다 ([`--with-assertions`](#cmdoption-with-assertions) 구성 옵션도 참조하세요). 주요 런타임 검사는 다음과 같습니다:

  - 함수 인자에 대한 온전성 검사를 추가합니다.
  - 유니코드와 int 객체는 초기화되지 않은 객체의 사용을 감지하기 위해 메모리가 패턴으로 채워진 상태로 만들어집니다.
  - 현재 예외를 지우거나 바꿀 수 있는 함수가 예외가 발생한 상태에서 호출되지 않도록 합니다.
  - 할당 해제자 함수가 현재 예외를 변경하지 않는지 확인합니다.
  - 가비지 수거기([`gc.collect()`](../library/gc.md#gc.collect "gc.collect") 함수)가 객체 일관성에 대한 몇 가지 기본 검사를 실행합니다.
  - `Py_SAFE_DOWNCAST()` 매크로는 넓은 형에서 좁은 형으로 다운캐스트할 때 정수 언더플로와 오버플로를 확인합니다.

[파이썬 개발 모드](../library/devmode.md#devmode)와 [`--with-trace-refs`](#cmdoption-with-trace-refs) 구성 옵션도 참조하세요.

버전 3.8에서 변경: 이제 릴리스 빌드는 디버그 빌드와 ABI 호환됩니다: `Py_DEBUG` 매크로를 정의하는 것이 더는 `Py_TRACE_REFS` 매크로를 의미하지 않습니다 ([`--with-trace-refs`](#cmdoption-with-trace-refs) 옵션을 참조하세요). 그러나 디버그 빌드는 여전히 릴리스 빌드보다 더 많은 심볼을 노출하며, 디버그 빌드에 대해 빌드된 코드가 반드시 릴리스 빌드와 호환되는 것은 아닙니다.

### 3.3.9. 디버그 옵션

**--with-pydebug**
  [파이썬을 디버그 모드로 빌드](#debug-build)합니다: `Py_DEBUG` 매크로를 정의합니다 (기본적으로 비활성화됩니다).

**--with-trace-refs**
  디버깅 목적으로 참조 추적을 활성화합니다 (기본적으로 비활성화됩니다).

  효과:

  - `Py_TRACE_REFS` 매크로를 정의합니다.
  - [`sys.getobjects()`](../library/sys.md#sys.getobjects "sys.getobjects") 함수를 추가합니다.
  - [`PYTHONDUMPREFS`](cmdline.md#envvar-PYTHONDUMPREFS) 환경 변수를 추가합니다.

  [`PYTHONDUMPREFS`](cmdline.md#envvar-PYTHONDUMPREFS) 환경 변수를 사용하면 파이썬 종료 시 여전히 살아 있는 객체와 참조 횟수를 덤프할 수 있습니다.

  [정적으로 할당된 객체](https://docs.python.org/3.15/c-api/typeobj.html#static-types)는 추적되지 않습니다.

  버전 3.8에 추가.

  버전 3.13에서 변경: 이제 이 빌드는 릴리스 빌드 및 [디버그 빌드](#debug-build)와 ABI 호환됩니다.

**--with-assertions**
  C 어서션을 활성화하여 빌드합니다 (기본값은 no): `assert(...);`와 `_PyObject_ASSERT(...);`.

  설정하면, [`OPT`](#envvar-OPT) 컴파일러 변수에 `NDEBUG` 매크로가 정의되지 않습니다.

  마찬가지로 어서션을 활성화하는 [`--with-pydebug`](#cmdoption-with-pydebug) 옵션([디버그 빌드](#debug-build))도 참조하세요.

  버전 3.6에 추가.

**--with-valgrind**
  Valgrind 지원을 활성화합니다 (기본값은 no).

**--with-dtrace**
  DTrace 지원을 활성화합니다 (기본값은 no).

  [DTrace와 SystemTap으로 CPython 계측하기](../howto/instrumentation.md#instrumentation)를 참조하세요.

  버전 3.6에 추가.

**--with-address-sanitizer**
  AddressSanitizer 메모리 에러 감지기 `asan`을 활성화합니다 (기본값은 no). ASan의 감지 능력을 개선하려면, 이것을 [`--without-pymalloc`](#cmdoption-without-pymalloc)과 결합하여, 할당을 ASan이 추적하지 않는 특수화된 작은 객체 할당자를 비활성화하는 것도 좋습니다.

  버전 3.6에 추가.

**--with-memory-sanitizer**
  MemorySanitizer 할당 에러 감지기 `msan`을 활성화합니다 (기본값은 no).

  MSan은 MSan으로 빌드되지 않은 라이브러리가 초기화한 메모리에 대해 거짓 양성을 보고하므로, 모든 의존성을 MSan으로 빌드하거나, `Modules/Setup.local`에서 그 라이브러리를 사용하는 확장 모듈을 비활성화하세요.

  버전 3.6에 추가.

**--with-undefined-behavior-sanitizer**
  UndefinedBehaviorSanitizer 정의되지 않은 동작 감지기 `ubsan`을 활성화합니다 (기본값은 no).

  버전 3.6에 추가.

**--with-thread-sanitizer**
  ThreadSanitizer 데이터 경쟁 감지기 `tsan`을 활성화합니다 (기본값은 no).

  버전 3.13에 추가.

### 3.3.10. 링커 옵션

**--enable-shared**
  공유 파이썬 라이브러리 `libpython`의 빌드를 활성화합니다 (기본값은 no).

**--without-static-libpython**
  `libpythonMAJOR.MINOR.a`를 빌드하지 않고 `python.o`를 설치하지 않습니다 (기본적으로 빌드되고 활성화됩니다).

  버전 3.10에 추가.

**--enable-static-libpython-for-interpreter**
  파이썬 인터프리터 바이너리(`python3`)를 공유 파이썬 라이브러리에 링크하지 않습니다. 대신, `--enable-shared`를 사용하지 않은 것처럼 인터프리터를 `libpython`에 정적으로 링크하지만, (다른 프로그램에서 사용하도록) 공유 `libpython`은 계속 빌드합니다.

  이 옵션은 `--enable-shared`를 사용하지 않으면 아무 일도 하지 않습니다.

  (`--enable-shared`를 사용할 때) 기본값은 파이썬 인터프리터를 빌드된 공유 라이브러리에 링크하는 것입니다.

  버전 3.15에 추가.

### 3.3.11. 라이브러리 옵션

**--with-libs='lib1 ...'**
  추가 라이브러리에 링크합니다 (기본값은 no).

**--with-system-expat**
  설치된 `expat` 라이브러리를 사용하여 `pyexpat` 모듈을 빌드합니다 (기본값은 no).

**--with-system-libmpdec**
  설치된 `mpdecimal` 라이브러리를 사용하여 `_decimal` 확장 모듈을 빌드합니다. [`decimal`](../library/decimal.md#module-decimal "decimal: Implementation of the General Decimal Arithmetic Specification.") 모듈을 참조하세요 (기본값은 yes).

  버전 3.3에 추가.

  버전 3.13에서 변경: 기본적으로 설치된 `mpdecimal` 라이브러리를 사용합니다.

  버전 3.15에서 변경: 설치된 `mpdecimal` 라이브러리를 찾을 수 없는 경우 라이브러리의 번들 사본이 더는 묵시적으로 선택되지 않습니다. 파이썬 3.15에서만, `--with-system-libmpdec=no`나 `--without-system-libmpdec`을 사용하여 여전히 명시적으로 선택할 수 있습니다.

  Deprecated since version 3.13, will be removed in version 3.16: `mpdecimal` 라이브러리 소스의 사본은 파이썬 3.16부터 더는 함께 배포되지 않습니다.

  더 보기

  [`LIBMPDEC_CFLAGS`](#cmdoption-arg-LIBMPDEC_CFLAGS)와 [`LIBMPDEC_LIBS`](#cmdoption-arg-LIBMPDEC_LIBS).

**--with-readline=readline|editline**
  [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈의 백엔드 라이브러리를 지정합니다.

  - readline: readline을 백엔드로 사용합니다.
  - editline: editline을 백엔드로 사용합니다.

  버전 3.10에 추가.

**--without-readline**
  [`readline`](../library/readline.md#module-readline "readline: GNU readline support for Python.") 모듈을 빌드하지 않습니다 (기본적으로 빌드됩니다).

  `HAVE_LIBREADLINE` 매크로를 정의하지 않습니다.

  버전 3.10에 추가.

**--with-libm=STRING**
  `libm` 수학 라이브러리를 *STRING*으로 재정의합니다 (기본값은 시스템에 따라 다릅니다).

**--with-libc=STRING**
  `libc` C 라이브러리를 *STRING*으로 재정의합니다 (기본값은 시스템에 따라 다릅니다).

**--with-openssl=DIR**
  OpenSSL 디렉터리의 루트.

  버전 3.7에 추가.

**--with-openssl-rpath=[no|auto|DIR]**
  OpenSSL 라이브러리의 런타임 라이브러리 디렉터리(rpath)를 설정합니다:

  - `no`(기본값): rpath를 설정하지 않습니다;
  - `auto`: [`--with-openssl`](#cmdoption-with-openssl)과 `pkg-config`에서 rpath를 자동 감지합니다;
  - *DIR*: 명시적 rpath를 설정합니다.

  버전 3.10에 추가.

### 3.3.12. 보안 옵션

**--with-hash-algorithm=[fnv|siphash13|siphash24]**
  `Python/pyhash.c`에서 사용할 해시 알고리즘을 선택합니다:

  - `siphash13`(기본값);
  - `siphash24`;
  - `fnv`.

  버전 3.4에 추가.

  버전 3.11에 추가: `siphash13`이 추가되었으며 새로운 기본값입니다.

**--with-builtin-hashlib-hashes=md5,sha1,sha256,sha512,sha3,blake2**
  내장 해시 모듈:

  - `md5`;
  - `sha1`;
  - `sha256`;
  - `sha512`;
  - `sha3`(shake 포함);
  - `blake2`.

  버전 3.9에 추가.

**--with-ssl-default-suites=[python|openssl|STRING]**
  OpenSSL 기본 암호 스위트 문자열을 재정의합니다:

  - `python`(기본값): 파이썬이 선호하는 선택을 사용합니다;
  - `openssl`: OpenSSL의 기본값을 그대로 둡니다;
  - *STRING*: 사용자 정의 문자열을 사용합니다

  [`ssl`](../library/ssl.md#module-ssl "ssl: TLS/SSL wrapper for socket objects") 모듈을 참조하세요.

  버전 3.7에 추가.

  버전 3.10에서 변경: `python`과 *STRING* 설정은 TLS 1.2를 최소 프로토콜 버전으로 설정하기도 합니다.

**--disable-safety**
  성능 오버헤드가 없으면서 보안상의 이유로 [OpenSSF에서 권장하는](https://github.com/ossf/wg-best-practices-os-developers/blob/main/docs/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.md) 컴파일러 옵션을 비활성화합니다. 이 옵션이 활성화되지 않으면, CPython은 속도 저하가 없는 안전 컴파일러 옵션을 기반으로 빌드됩니다. 이 옵션이 활성화되면, CPython은 아래에 나열된 컴파일러 옵션으로 빌드되지 않습니다.

  다음 컴파일러 옵션은 `--disable-safety`로 비활성화됩니다:

  - [-fstack-protector-strong](https://github.com/ossf/wg-best-practices-os-developers/blob/main/docs/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.md#enable-run-time-checks-for-stack-based-buffer-overflows): 스택 기반 버퍼 오버플로에 대한 런타임 검사를 활성화합니다.
  - [-Wtrampolines](https://github.com/ossf/wg-best-practices-os-developers/blob/main/docs/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.md#enable-warning-about-trampolines-that-require-executable-stacks): 실행 가능한 스택이 필요한 트램펄린에 대한 경고를 활성화합니다.

  버전 3.14에 추가.

**--enable-slower-safety**
  오버헤드가 필요하지만 보안상의 이유로 [OpenSSF에서 권장하는](https://github.com/ossf/wg-best-practices-os-developers/blob/main/docs/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.md) 컴파일러 옵션을 활성화합니다. 이 옵션이 활성화되지 않으면, CPython은 성능에 영향을 주는 안전 컴파일러 옵션을 기반으로 빌드되지 않습니다. 이 옵션이 활성화되면, CPython은 아래에 나열된 컴파일러 옵션으로 빌드됩니다.

  다음 컴파일러 옵션은 `--enable-slower-safety`로 활성화됩니다:

  - [-D_FORTIFY_SOURCE=3](https://github.com/ossf/wg-best-practices-os-developers/blob/main/docs/Compiler-Hardening-Guides/Compiler-Options-Hardening-Guide-for-C-and-C++.md#fortify-sources-for-unsafe-libc-usage-and-buffer-overflows): 안전하지 않은 libc 사용과 버퍼 오버플로에 대한 컴파일 시점 및 런타임 검사로 소스를 강화합니다.

  버전 3.14에 추가.

### 3.3.13. macOS 옵션

[Mac/README.rst](https://github.com/python/cpython/tree/3.15/Mac/README.rst)를 참조하세요.

**--enable-universalsdk**

**--enable-universalsdk=SDKDIR**
  유니버설 바이너리 빌드를 만듭니다. *SDKDIR*은 빌드를 수행하는 데 사용해야 하는 macOS SDK를 지정합니다 (기본값은 no).

**--enable-framework**

**--enable-framework=INSTALLDIR**
  전통적인 유닉스 설치 대신 Python.framework를 만듭니다. 선택적인 *INSTALLDIR*은 설치 경로를 지정합니다 (기본값은 no).

**--with-universal-archs=ARCH**
  만들어야 하는 유니버설 바이너리의 종류를 지정합니다. 이 옵션은 [`--enable-universalsdk`](#cmdoption-enable-universalsdk)가 설정된 경우에만 유효합니다.

  옵션:

  - `universal2`(x86-64와 arm64);
  - `32-bit`(PPC와 i386);
  - `64-bit`(PPC64와 x86-64);
  - `3-way`(i386, PPC 및 x86-64);
  - `intel`(i386과 x86-64);
  - `intel-32` (i386);
  - `intel-64` (x86-64);
  - `all`(PPC, i386, PPC64 및 x86-64).

  이 구성 항목의 값은 macOS에서 유니버설 바이너리 휠에 사용되는 식별자와 같지 *않음*에 유의하세요. [macOS에서 사용되는 패키징 플랫폼 호환성 태그](https://packaging.python.org/en/latest/specifications/platform-compatibility-tags/#macos)에 대한 자세한 내용은 Python Packaging User Guide를 참조하세요

**--with-framework-name=FRAMEWORK**
  macOS에서 파이썬 프레임워크의 이름을 지정합니다. [`--enable-framework`](#cmdoption-enable-framework)가 설정된 경우에만 유효합니다 (기본값: `Python`).

**--with-app-store-compliance**

**--with-app-store-compliance=PATCH-FILE**
  파이썬 표준 라이브러리에는 macOS와 iOS App Store를 통한 배포를 위해 제출할 때 자동 검사 도구의 에러를 유발하는 것으로 알려진 문자열이 들어 있습니다. 활성화하면, 이 옵션은 앱 스토어 규정 준수 문제를 해결하는 것으로 알려진 패치 목록을 적용합니다. 사용자 정의 패치 파일을 지정할 수도 있습니다. 이 옵션은 기본적으로 비활성화됩니다.

  버전 3.13에 추가.

### 3.3.14. iOS 옵션

[Platforms/Apple/iOS/README.md](https://github.com/python/cpython/tree/3.15/Platforms/Apple/iOS/README.md)를 참조하세요.

**--enable-framework=INSTALLDIR**
  Python.framework를 만듭니다. macOS와 달리, 설치 경로를 지정하는 *INSTALLDIR* 인자는 필수입니다.

**--with-framework-name=FRAMEWORK**
  프레임워크의 이름을 지정합니다 (기본값: `Python`).

### 3.3.15. 크로스 컴파일 옵션

크로스 컴파일은 크로스 빌드라고도 하며, 다른 CPU 아키텍처나 플랫폼용 파이썬을 빌드하는 데 사용할 수 있습니다. 크로스 컴파일에는 빌드 플랫폼용 파이썬 인터프리터가 필요합니다. 빌드 파이썬의 버전은 크로스 컴파일되는 호스트 파이썬의 버전과 일치해야 합니다.

**--build=BUILD**
  BUILD에서 빌드하도록 구성합니다. 보통 **config.guess**가 추측합니다.

**--host=HOST**
  HOST(대상 플랫폼)에서 실행할 프로그램을 빌드하도록 크로스 컴파일합니다

**--with-build-python=path/to/python**
  크로스 컴파일을 위한 빌드 `python` 바이너리의 경로

  버전 3.11에 추가.

**CONFIG_SITE=file**
  configure 재정의가 있는 파일을 가리키는 환경 변수.

  *config.site* 파일 예:

  ```ini
  # config.site-aarch64
  ac_cv_buggy_getaddrinfo=no
  ac_cv_file__dev_ptmx=yes
  ac_cv_file__dev_ptc=no
  ```

**HOSTRUNNER**
  크로스 컴파일을 위해 호스트 플랫폼용 CPython을 실행할 프로그램.

  버전 3.11에 추가.

크로스 컴파일 예:

```sh
CONFIG_SITE=config.site-aarch64 ../configure \
    --build=x86_64-pc-linux-gnu \
    --host=aarch64-unknown-linux-gnu \
    --with-build-python=../x86_64/python
```

## 3.4. 파이썬 빌드 시스템

### 3.4.1. 빌드 시스템의 주요 파일

- `configure.ac` => `configure`;
- `Makefile.pre.in` => `Makefile`(`configure`가 만듭니다);
- `pyconfig.h`(`configure`가 만듭니다);
- `Modules/Setup`: `Module/makesetup` 셸 스크립트를 사용하여 Makefile이 빌드하는 C 확장;

### 3.4.2. 주요 빌드 단계

- C 파일(`.c`)은 오브젝트 파일(`.o`)로 빌드됩니다.
- 정적 `libpython` 라이브러리(`.a`)가 오브젝트 파일들로부터 만들어집니다.
- `python.o`와 정적 `libpython` 라이브러리가 최종 `python` 프로그램으로 링크됩니다.
- C 확장은 Makefile이 빌드합니다 (`Modules/Setup`을 참조하세요).

### 3.4.3. 주요 Makefile 타깃

**make**
  대부분의 경우, 일부 코드를 편집하거나 업스트림에서 체크아웃을 새로 고친 후 다시 빌드할 때는 `make`만 실행하면 됩니다. 그러면 (Make의 의미론에 따라) Makefile에 정의된 첫 번째 타깃인 기본 타깃을 빌드합니다. (CPython 프로젝트를 포함하여) 전통적으로 이것은 보통 `all` 타깃입니다. `configure` 스크립트는 `make all`이 정확히 어떤 타깃을 빌드할지 기술하기 위해 `autoconf` 변수 `@DEF_MAKE_ALL_RULE@`을 확장합니다. 선택지는 다음과 같습니다:

  - `profile-opt`(`--enable-optimizations`로 구성됨)
  - `bolt-opt`(`--enable-bolt`로 구성됨)
  - `build_emscripten`(호스트 플랫폼이 `wasm32-emscripten`과 일치하면 선택됨)
  - `build_wasm`(호스트 플랫폼이 `wasm32-wasi*`와 일치하면 선택됨)
  - `build_all`(다른 것을 명시적으로 사용하지 않고 구성됨)

  가장 최근의 소스 파일 변경 사항에 따라, Make는 오래된 것으로 간주되는 모든 타깃(오브젝트 파일과 실행 파일)을 다시 빌드하며, 필요하면 `configure`도 다시 실행합니다. 그러나 소스/타깃 의존성은 많고 수동으로 유지 관리되므로, 때로는 다시 빌드해야 하는 모든 타깃을 올바르게 감지하는 데 필요한 모든 정보가 Make에 없을 수 있습니다. 어떤 타깃이 다시 빌드되지 않는지에 따라, 여러 가지 문제를 겪을 수 있습니다. 달리 설명할 수 없는 빌드나 테스트 문제가 있으면, `make clean && make`가 대부분의 의존성 문제를 해결할 것입니다. 대신 빌드 시간이 길어집니다.

**make platform**
  `python` 프로그램을 빌드하지만, 표준 라이브러리 확장 모듈은 빌드하지 않습니다. 이것은 빌드 플랫폼의 세부 사항을 설명하는 한 줄이 들어 있는 `platform`이라는 이름의 파일을 생성합니다. 예를 들어 `macosx-14.3-arm64-3.12`나 `linux-x86_64-3.13`입니다.

**make profile-opt**
  PGO(profile-guided optimization)를 사용하여 파이썬을 빌드합니다. configure [`--enable-optimizations`](#cmdoption-enable-optimizations) 옵션을 사용하여 이것을 `make` 명령(`make all`이나 그냥 `make`)의 기본 타깃으로 만들 수 있습니다.

**make clean**
  빌드된 파일을 제거합니다.

**make distclean**
  `make clean`이 수행하는 작업에 더하여, configure 스크립트가 만든 파일을 제거합니다. 다시 빌드하기 전에 `configure`를 실행해야 합니다. [[7]](#id18)

**make install**
  `all` 타깃을 빌드하고 파이썬을 설치합니다.

**make test**
  `all` 타깃을 빌드하고 GUI 테스트 없이 `--fast-ci` 옵션으로 파이썬 테스트 스위트를 실행합니다. 변수:

  - `TESTOPTS`: 추가 regrtest 명령 줄 옵션.
  - `TESTPYTHONOPTS`: 추가 파이썬 명령 줄 옵션.
  - `TESTTIMEOUT`: 초 단위의 시간제한 (기본값: 10분).

**make ci**
  `make test`와 비슷하지만, `-ugui`를 사용하여 GUI 테스트도 실행합니다.

  버전 3.14에 추가.

**make buildbottest**
  `make test`와 비슷하지만, `--fast-ci` 옵션 대신 `--slow-ci` 옵션과 20분의 기본 시간제한을 사용합니다.

**make regen-all**
  (거의) 모든 생성된 파일을 다시 생성합니다. 여기에는 바이트코드 케이스와 구문 분석기 생성기 파일이 포함됩니다 (이에 국한되지는 않습니다). 별도로 실행해야 하는 타깃은 [생성된 파일](#generated-files)를 참조하세요.

### 3.4.4. C 확장

`sys` 모듈과 같은 일부 C 확장은 내장 모듈로 빌드됩니다. 이들은 `Py_BUILD_CORE_BUILTIN` 매크로가 정의된 상태로 빌드됩니다. 내장 모듈에는 `__file__` 어트리뷰트가 없습니다:

```pycon
>>> import sys
>>> sys
<module 'sys' (built-in)>
>>> sys.__file__
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
AttributeError: module 'sys' has no attribute '__file__'
```

`_zoneinfo` 모듈과 같은 다른 C 확장은 동적 라이브러리로 빌드됩니다. 이들은 `Py_BUILD_CORE_MODULE` 매크로가 정의된 상태로 빌드됩니다. 예를 들어 리눅스 x86-64에서는:

```pycon
>>> import _zoneinfo
>>> _zoneinfo
<module '_zoneinfo' from '/.../lib.linux-x86_64-3.16/_zoneinfo.cpython-316d-x86_64-linux-gnu.so'>
>>> _zoneinfo.__file__
'/.../lib.linux-x86_64-3.16/_zoneinfo.cpython-316d-x86_64-linux-gnu.so'
```

`Modules/Setup`은 C 확장을 빌드하는 Makefile 타깃을 생성하는 데 사용됩니다. 파일의 시작 부분에서, C 확장은 내장 모듈로 빌드됩니다. `*shared*` 표시자 뒤에 정의된 확장은 동적 라이브러리로 빌드됩니다.

`Include/exports.h`의 [`PyAPI_FUNC()`](https://docs.python.org/3.15/c-api/intro.html#c.PyAPI_FUNC "PyAPI_FUNC"), [`PyAPI_DATA()`](https://docs.python.org/3.15/c-api/intro.html#c.PyAPI_DATA "PyAPI_DATA") 및 [`PyMODINIT_FUNC`](https://docs.python.org/3.15/c-api/extension-modules.html#c.PyMODINIT_FUNC "PyMODINIT_FUNC") 매크로는 `Py_BUILD_CORE_MODULE` 매크로가 정의되었는지에 따라 다르게 정의됩니다:

- `Py_BUILD_CORE_MODULE`이 정의되었으면 `Py_EXPORTED_SYMBOL`을 사용합니다
- 그렇지 않으면 `Py_IMPORTED_SYMBOL`을 사용합니다.

`Py_BUILD_CORE_BUILTIN` 매크로를 공유 라이브러리로 빌드된 C 확장에 실수로 사용하면, 그 `PyInit_xxx()` 함수가 내보내지지 않아 임포트할 때 [`ImportError`](../builtins/exceptions.md#ImportError "ImportError")가 발생합니다.

## 3.5. 컴파일러 및 링커 플래그

`./configure` 스크립트와 환경 변수로 설정되며 `Makefile`이 사용하는 옵션.

### 3.5.1. 전처리기 플래그

**CONFIGURE_CPPFLAGS**
  `./configure` 스크립트에 전달된 [`CPPFLAGS`](#envvar-CPPFLAGS) 변수의 값.

  버전 3.6에 추가.

**CPPFLAGS**
  (Objective) C/C++ 전처리기 플래그, 예를 들어 비표준 디렉터리 *include_dir*에 헤더가 있으면 `-Iinclude_dir`.

  환경 변수에 지정된 디렉터리를 사용하여 확장 모듈을 빌드할 수 있으려면, [`CPPFLAGS`](#envvar-CPPFLAGS)와 [`LDFLAGS`](#envvar-LDFLAGS)가 모두 셸의 값을 포함해야 합니다.

**BASECPPFLAGS**
  버전 3.4에 추가.

**PY_CPPFLAGS**
  인터프리터 오브젝트 파일을 빌드하기 위해 추가되는 추가 전처리기 플래그.

  기본값: `$(BASECPPFLAGS) -I. -I$(srcdir)/Include $(CONFIGURE_CPPFLAGS) $(CPPFLAGS)`.

  버전 3.2에 추가.

### 3.5.2. 컴파일러 플래그

**CC**
  C 컴파일러 명령.

  예: `gcc -pthread`.

**CXX**
  C++ 컴파일러 명령.

  예: `g++ -pthread`.

**CFLAGS**
  C 컴파일러 플래그.

**CFLAGS_NODIST**
  [`CFLAGS_NODIST`](#envvar-CFLAGS_NODIST)는 인터프리터와 표준 라이브러리 C 확장을 빌드하는 데 사용됩니다. 파이썬이 설치된 후에 컴파일러 플래그가 [`CFLAGS`](#envvar-CFLAGS)의 일부가 되어서는 *안 될* 때 이것을 사용하세요 ([gh-65320](https://github.com/python/cpython/issues/65320)).

  특히, [`CFLAGS`](#envvar-CFLAGS)에는 다음이 포함되어서는 안 됩니다:

  - 컴파일러 플래그 `-I`(인클루드 파일의 검색 경로를 설정하기 위한 것). `-I` 플래그는 왼쪽에서 오른쪽으로 처리되며, [`CFLAGS`](#envvar-CFLAGS)에 있는 플래그는 사용자나 패키지가 제공한 `-I` 플래그보다 우선하게 됩니다.
  - `-Werror`와 같은 강화 플래그. 배포판은 사용자가 설치한 패키지가 그러한 강화된 기준을 준수하는지를 제어할 수 없기 때문입니다.

  버전 3.5에 추가.

**COMPILEALL_OPTS**
  `make install`에서 PYC 파일을 빌드할 때 [`compileall`](../library/compileall.md#module-compileall "compileall: Tools for byte-compiling all Python source files in a directory tree.") 명령 줄에 전달되는 옵션. 기본값: `-j0`.

  버전 3.12에 추가.

**EXTRA_CFLAGS**
  추가 C 컴파일러 플래그.

**CONFIGURE_CFLAGS**
  `./configure` 스크립트에 전달된 [`CFLAGS`](#envvar-CFLAGS) 변수의 값.

  버전 3.2에 추가.

**CONFIGURE_CFLAGS_NODIST**
  `./configure` 스크립트에 전달된 [`CFLAGS_NODIST`](#envvar-CFLAGS_NODIST) 변수의 값.

  버전 3.5에 추가.

**BASECFLAGS**
  기본 컴파일러 플래그.

**OPT**
  최적화 플래그.

**CFLAGS_ALIASING**
  `Python/dtoa.c`를 컴파일하는 데 사용되는 엄격하거나 엄격하지 않은 에일리어싱 플래그.

  버전 3.7에 추가.

**CFLAGS_CEVAL**
  `Python/ceval.c`를 컴파일하는 데 사용되는 플래그.

  버전 3.14.5에 추가.

**CCSHARED**
  공유 라이브러리를 빌드하는 데 사용되는 컴파일러 플래그.

  예를 들어, 리눅스와 BSD에서는 `-fPIC`가 사용됩니다.

**CFLAGSFORSHARED**
  인터프리터 오브젝트 파일을 빌드하기 위해 추가되는 추가 C 플래그.

  기본값: [`--enable-shared`](#cmdoption-enable-shared)를 사용하면 `$(CCSHARED)`, 그렇지 않으면 빈 문자열.

**PY_CFLAGS**
  기본값: `$(BASECFLAGS) $(OPT) $(CONFIGURE_CFLAGS) $(CFLAGS) $(EXTRA_CFLAGS)`.

**PY_CFLAGS_NODIST**
  기본값: `$(CONFIGURE_CFLAGS_NODIST) $(CFLAGS_NODIST) -I$(srcdir)/Include/internal`.

  버전 3.5에 추가.

**PY_STDMODULE_CFLAGS**
  인터프리터 오브젝트 파일을 빌드하는 데 사용되는 C 플래그.

  기본값: `$(PY_CFLAGS) $(PY_CFLAGS_NODIST) $(PY_CPPFLAGS) $(CFLAGSFORSHARED)`.

  버전 3.7에 추가.

**PY_CORE_CFLAGS**
  기본값: `$(PY_STDMODULE_CFLAGS) -DPy_BUILD_CORE`.

  버전 3.2에 추가.

**PY_BUILTIN_MODULE_CFLAGS**
  [`posix`](../library/posix.md#module-posix "posix: The most common POSIX system calls (normally used via module os).") 모듈과 같은 표준 라이브러리 확장 모듈을 내장 모듈로 빌드하기 위한 컴파일러 플래그.

  기본값: `$(PY_STDMODULE_CFLAGS) -DPy_BUILD_CORE_BUILTIN`.

  버전 3.8에 추가.

**PURIFY**
  Purify 명령. Purify는 메모리 디버거 프로그램입니다.

  기본값: 빈 문자열 (사용되지 않음).

### 3.5.3. 링커 플래그

**LINKCC**
  `python`과 `_testembed` 같은 프로그램을 빌드하는 데 사용되는 링커 명령.

  기본값: `$(PURIFY) $(CC)`.

**CONFIGURE_LDFLAGS**
  `./configure` 스크립트에 전달된 [`LDFLAGS`](#envvar-LDFLAGS) 변수의 값.

  사용자가 미리 설정된 값을 짓밟지 않고 명령 줄에서 이 값들에 덧붙이는 데 사용할 수 있도록, [`CFLAGS`](#envvar-CFLAGS), [`LDFLAGS`](#envvar-LDFLAGS) 등에 대입하는 것을 피하세요.

  버전 3.2에 추가.

**LDFLAGS_NODIST**
  [`LDFLAGS_NODIST`](#envvar-LDFLAGS_NODIST)는 [`CFLAGS_NODIST`](#envvar-CFLAGS_NODIST)와 같은 방식으로 사용됩니다. 파이썬이 설치된 후에 링커 플래그가 [`LDFLAGS`](#envvar-LDFLAGS)의 일부가 되어서는 *안 될* 때 이것을 사용하세요 ([gh-65320](https://github.com/python/cpython/issues/65320)).

  특히, [`LDFLAGS`](#envvar-LDFLAGS)에는 다음이 포함되어서는 안 됩니다:

  - 컴파일러 플래그 `-L`(라이브러리의 검색 경로를 설정하기 위한 것). `-L` 플래그는 왼쪽에서 오른쪽으로 처리되며, [`LDFLAGS`](#envvar-LDFLAGS)에 있는 플래그는 사용자나 패키지가 제공한 `-L` 플래그보다 우선하게 됩니다.

**CONFIGURE_LDFLAGS_NODIST**
  `./configure` 스크립트에 전달된 [`LDFLAGS_NODIST`](#envvar-LDFLAGS_NODIST) 변수의 값.

  버전 3.8에 추가.

**LDFLAGS**
  링커 플래그, 예를 들어 비표준 디렉터리 *lib_dir*에 라이브러리가 있으면 `-Llib_dir`.

  환경 변수에 지정된 디렉터리를 사용하여 확장 모듈을 빌드할 수 있으려면, [`CPPFLAGS`](#envvar-CPPFLAGS)와 [`LDFLAGS`](#envvar-LDFLAGS)가 모두 셸의 값을 포함해야 합니다.

  제공된 링커 플래그가 실행 파일에만 해당하는 것(예를 들어 GCC의 `-pie` 플래그)이면 `EXE_LDFLAGS`를 사용하는 것을 고려하세요.

**LIBS**
  파이썬 실행 파일을 링크할 때 라이브러리를 링커에 전달하기 위한 링커 플래그.

  예: `-lrt`.

**LDSHARED**
  공유 라이브러리를 빌드하는 명령.

  기본값: `@LDSHARED@ $(PY_LDFLAGS)`.

**BLDSHARED**
  `libpython` 공유 라이브러리를 빌드하는 명령.

  기본값: `@BLDSHARED@ $(PY_CORE_LDFLAGS)`.

**PY_LDFLAGS**
  기본값: `$(CONFIGURE_LDFLAGS) $(LDFLAGS)`.

**PY_LDFLAGS_NODIST**
  기본값: `$(CONFIGURE_LDFLAGS_NODIST) $(LDFLAGS_NODIST)`.

  버전 3.8에 추가.

**PY_CORE_LDFLAGS**
  인터프리터 오브젝트 파일을 빌드하는 데 사용되는 링커 플래그.

  버전 3.8에 추가.

**EXE_LDFLAGS**
  인터프리터와 같은 실행 파일 타깃을 빌드하는 데 사용되는 링커 플래그. 제공되면, [`PY_CORE_LDFLAGS`](#envvar-PY_CORE_LDFLAGS) 대신 [`PY_CORE_EXE_LDFLAGS`](#envvar-PY_CORE_EXE_LDFLAGS)가 사용됩니다.

  버전 3.15에 추가.

**CONFIGURE_EXE_LDFLAGS**
  `./configure` 스크립트에 전달된 [`EXE_LDFLAGS`](#envvar-EXE_LDFLAGS) 변수의 값.

  버전 3.15에 추가.

**PY_CORE_EXE_LDFLAGS**
  인터프리터와 실행 파일 타깃을 빌드하는 데 사용되는 링커 플래그.

  기본값: `$(PY_CORE_LDFLAGS)`

  버전 3.15에 추가.

각주

[[7](#id17)]

`git clean -fdx`는 체크아웃을 “청소”하는 훨씬 더 극단적인 방법입니다. Git이 알지 못하는 모든 파일을 제거합니다. `git bisect`를 사용하여 버그를 추적할 때는, 완전히 깨끗한 빌드를 보장하기 위해 [프로브 사이에 권장](https://github.com/python/cpython/issues/114505#issuecomment-1907021718)됩니다. 커밋하지 않은 새 작업을 포함하여 Git에 체크인하지 않은 모든 파일을 삭제하므로 **주의해서 사용하세요**.
