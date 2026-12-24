<!-- 원문: https://docs.python.org/3.15/library/msvcrt.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `msvcrt` — MS VC++ 런타임의 유용한 루틴

**소스 코드:** [PC/msvcrtmodule.c](https://github.com/python/cpython/tree/3.15/PC/msvcrtmodule.c)

---

이 함수들은 윈도우 플랫폼의 몇 가지 유용한 기능에 대한 액세스를 제공합니다. 일부 고수준 모듈은 이러한 함수를 사용하여 서비스의 윈도우 구현을 구축합니다. 예를 들어, [`getpass`](getpass.md#module-getpass "getpass: Portable reading of passwords and retrieval of the userid.") 모듈은 [`getpass()`](getpass.md#getpass.getpass "getpass.getpass") 함수의 구현에서 이를 사용합니다.

이 함수에 대한 자세한 설명은 플랫폼 API 설명서에서 찾을 수 있습니다.

이 모듈은 콘솔 I/O api의 일반과 광폭(wide) 문자 변형을 모두 구현합니다. 일반 API는 ASCII 문자만 다루며 국제화된 응용 프로그램에서는 제한적으로 사용됩니다. 가능하면 광폭 문자 API를 사용해야 합니다.

[가용성](intro.md#availability): Windows.

버전 3.3에서 변경: 이 모듈의 연산은 이제 [`IOError`](../builtins/exceptions.md#IOError "IOError")를 발생시키던 곳에서 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

## 파일 연산

**msvcrt.locking(*fd*, *mode*, *nbytes*)**
  C 런타임의 파일 기술자 *fd*를 기반으로 파일 일부를 잠급니다. 실패하면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다. 파일의 잠긴 영역은 현재 파일 위치에서부터 *nbytes* 바이트까지며, 파일 끝을 넘어 계속될 수 있습니다. *mode*는 아래에 나열된 `LK_*` 상수 중 하나여야 합니다. 파일의 여러 영역이 동시에 잠길 수 있지만 겹칠 수는 없습니다. 인접한 영역은 병합되지 않습니다; 개별적으로 잠금을 해제해야 합니다.

  인자 `fd`, `mode`, `nbytes`로 [감사 이벤트](sys.md#auditing) `msvcrt.locking`을 발생시킵니다.

**msvcrt.LK_LOCK**

**msvcrt.LK_RLCK**
  지정된 바이트를 잠급니다. 바이트를 잠글 수 없으면, 프로그램은 1초 후에 즉시 다시 시도합니다. 10 번 시도한 후에도 바이트를 잠글 수 없으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

**msvcrt.LK_NBLCK**

**msvcrt.LK_NBRLCK**
  지정된 바이트를 잠급니다. 바이트를 잠글 수 없으면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

**msvcrt.LK_UNLCK**
  이전에 잠겨 있어야 하는 지정된 바이트의 잠금을 해제합니다.

**msvcrt.setmode(*fd*, *flags*)**
  파일 기술자 *fd*의 줄 종료 변환 모드를 설정합니다. 텍스트 모드로 설정하려면, *flags*가 [`os.O_TEXT`](os.md#os.O_TEXT "os.O_TEXT") 여야 합니다; 바이너리는, [`os.O_BINARY`](os.md#os.O_BINARY "os.O_BINARY") 여야 합니다.

**msvcrt.open_osfhandle(*handle*, *flags*)**
  파일 핸들 *handle*에서 C 런타임 파일 기술자를 만듭니다. *flags* 매개 변수는 [`os.O_APPEND`](os.md#os.O_APPEND "os.O_APPEND"), [`os.O_RDONLY`](os.md#os.O_RDONLY "os.O_RDONLY"), [`os.O_TEXT`](os.md#os.O_TEXT "os.O_TEXT") 및 [`os.O_NOINHERIT`](os.md#os.O_NOINHERIT "os.O_NOINHERIT")의 비트별 OR 여야 합니다. 반환된 파일 기술자는 [`os.fdopen()`](os.md#os.fdopen "os.fdopen")에 대한 매개 변수로 사용되어 파일 객체를 만들 수 있습니다.

  파일 기술자는 기본적으로 상속 가능합니다. 상속 불가능하게 만들려면 [`os.O_NOINHERIT`](os.md#os.O_NOINHERIT "os.O_NOINHERIT") 플래그를 전달하세요.

  인자 `handle`, `flags`로 [감사 이벤트](sys.md#auditing) `msvcrt.open_osfhandle`을 발생시킵니다.

**msvcrt.get_osfhandle(*fd*)**
  파일 기술자 *fd*의 파일 핸들을 돌려줍니다. *fd*가 인식되지 않으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

  인자 `fd`로 [감사 이벤트](sys.md#auditing) `msvcrt.get_osfhandle`을 발생시킵니다.

## 콘솔 I/O

**msvcrt.kbhit()**
  읽을 수 있는 키 누르기가 대기 중이면 0이 아닌 값을 반환합니다. 그렇지 않으면, 0을 반환합니다.

**msvcrt.getch()**
  키 누르기를 읽고 결과 문자를 바이트열로 반환합니다. 콘솔에 아무것도 에코 되지 않습니다. 이 호출은 키 누르기를 아직 사용할 수 없으면 블록하지만, `Enter`가 눌러지기를 기다리지는 않습니다. 누른 키가 특수 기능 키면, `'\000'` 이나 `'\xe0'`를 반환합니다; 다음 호출은 키코드를 반환합니다. 이 함수로 `Control`-`C` 키 누르기를 읽을 수 없습니다.

**msvcrt.getwch()**
  유니코드 값을 반환하는 [`getch()`](#msvcrt.getch "msvcrt.getch")의 광폭 문자 변형.

**msvcrt.getche()**
  [`getch()`](#msvcrt.getch "msvcrt.getch")와 비슷하지만, 인쇄 가능한 문자를 나타내는 경우 키 누르기가 에코 됩니다.

**msvcrt.getwche()**
  유니코드 값을 반환하는 [`getche()`](#msvcrt.getche "msvcrt.getche")의 광폭 문자 변형.

**msvcrt.putch(*char*)**
  버퍼링하지 않고 바이트열 *char*을 콘솔에 인쇄합니다.

**msvcrt.putwch(*unicode_char*)**
  유니코드 값을 받아들이는 [`putch()`](#msvcrt.putch "msvcrt.putch")의 광폭 문자 변형.

**msvcrt.ungetch(*char*)**
  바이트열 *char*이 콘솔 버퍼로 “푸시백” 되도록 합니다; [`getch()`](#msvcrt.getch "msvcrt.getch") 나 [`getche()`](#msvcrt.getche "msvcrt.getche")가 읽는 다음 문자가 됩니다.

**msvcrt.ungetwch(*unicode_char*)**
  유니코드 값을 받아들이는 [`ungetch()`](#msvcrt.ungetch "msvcrt.ungetch")의 광폭 문자 변형.

## 기타 함수

**msvcrt.heapmin()**
  강제로 `malloc()` 힙이 자신을 정리하고, 사용하지 않는 블록을 운영 체제로 반환하도록 합니다. 실패하면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

**msvcrt.set_error_mode(*mode*)**
  프로그램을 종료시킬 수 있는 에러에 대해 C 런타임이 에러 메시지를 쓰는 위치를 변경합니다. *mode*는 아래 나열된 `OUT_*` 상수 중 하나이거나 [`REPORT_ERRMODE`](#msvcrt.REPORT_ERRMODE "msvcrt.REPORT_ERRMODE")여야 합니다. 이전 설정을 반환하거나 에러가 발생하면 -1을 반환합니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.OUT_TO_DEFAULT**
  에러 싱크는 앱의 유형에 따라 결정됩니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.OUT_TO_STDERR**
  에러 싱크는 표준 에러입니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.OUT_TO_MSGBOX**
  에러 싱크는 메시지 상자입니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.REPORT_ERRMODE**
  현재 에러 모드 값을 보고합니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.CrtSetReportMode(*type*, *mode*)**
  MS VC++ 런타임에서 `_CrtDbgReport()`가 생성하는 특정 보고 유형의 대상 또는 대상들을 지정합니다. *type*은 아래 나열된 `CRT_*` 상수 중 하나여야 합니다. *mode*는 아래 나열된 `CRTDBG_*` 상수 중 하나여야 합니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.CrtSetReportFile(*type*, *file*)**
  [`CrtSetReportMode()`](#msvcrt.CrtSetReportMode "msvcrt.CrtSetReportMode")를 사용하여 [`CRTDBG_MODE_FILE`](#msvcrt.CRTDBG_MODE_FILE "msvcrt.CRTDBG_MODE_FILE")을 지정한 후, 메시지 텍스트를 받을 파일 핸들을 지정할 수 있습니다. *type*은 아래 나열된 `CRT_*` 상수 중 하나여야 합니다. *file*은 지정하려는 파일 핸들이어야 합니다. [파이썬의 디버그 빌드](../using/configure.md#debug-build)에서만 사용할 수 있습니다.

**msvcrt.CRT_WARN**
  즉각적인 주의가 필요하지 않은 경고, 메시지, 정보.

**msvcrt.CRT_ERROR**
  즉각적인 주의가 필요한 에러, 복구할 수 없는 문제, 이슈.

**msvcrt.CRT_ASSERT**
  어서션 실패.

**msvcrt.CRTDBG_MODE_DEBUG**
  메시지를 디버거의 출력 창에 씁니다.

**msvcrt.CRTDBG_MODE_FILE**
  메시지를 사용자가 제공한 파일 핸들에 씁니다. 대상으로 사용할 특정 파일이나 스트림을 정의하려면 [`CrtSetReportFile()`](#msvcrt.CrtSetReportFile "msvcrt.CrtSetReportFile")을 호출해야 합니다.

**msvcrt.CRTDBG_MODE_WNDW**
  `Abort`, `Retry`, `Ignore` 버튼과 함께 메시지를 표시하는 메시지 상자를 만듭니다.

**msvcrt.CRTDBG_REPORT_MODE**
  지정된 *type*의 현재 *mode*를 반환합니다.

**msvcrt.CRT_ASSEMBLY_VERSION**
  `crtassem.h` 헤더 파일에서 가져온 CRT 어셈블리 버전.

**msvcrt.VC_ASSEMBLY_PUBLICKEYTOKEN**
  `crtassem.h` 헤더 파일에서 가져온 VC 어셈블리 공개 키 토큰.

**msvcrt.LIBRARIES_ASSEMBLY_NAME_PREFIX**
  `crtassem.h` 헤더 파일에서 가져온 라이브러리 어셈블리 이름 접두사.
