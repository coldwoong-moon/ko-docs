<!-- 원문: https://docs.python.org/3.15/library/getpass.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `getpass` — 이식성 있는 암호 입력

**소스 코드:** [Lib/getpass.py](https://github.com/python/cpython/tree/3.15/Lib/getpass.py)

---

[가용성](intro.md#availability): not WASI.

이 모듈은 웹어셈블리에서 작동하지 않거나 제공되지 않습니다. 자세한 내용은 [웹어셈블리 플랫폼](intro.md#wasm-availability)을 참조하세요.

`getpass` 모듈은 두 함수를 제공합니다:

**getpass.getpass(*prompt='Password: '*, *stream=None*, *, *echo_char=None*)**
  에코 없이 사용자에게 암호를 묻습니다. 사용자는 *prompt* 문자열을 사용하여 프롬프트 됩니다. 기본값은 `'Password: '`입니다. 유닉스에서 프롬프트는 필요하다면 replace 에러 처리기를 사용하여 파일류 객체 *stream*에 기록됩니다. *stream*는 제어 터미널(`/dev/tty`)이나 사용할 수 없으면 `sys.stderr`를 기본값으로 사용합니다 (이 인자는 윈도우에서 무시됩니다).

  *echo_char* 인자는 입력하는 동안 사용자 입력이 표시되는 방식을 제어합니다. *echo_char*가 `None`(기본값)이면, 입력은 숨겨진 상태로 유지됩니다. 그렇지 않으면, *echo_char*는 인쇄할 수 있는 단일 ASCII 문자여야 하며 입력된 각 문자는 이 문자로 치환됩니다. 예를 들어, `echo_char='*'`는 실제 입력 대신 별표를 표시합니다.

  에코 없는 입력을 사용할 수 없으면, [`getpass()`](#getpass.getpass "getpass.getpass")는 *stream*에 경고 메시지를 인쇄하고 [`sys.stdin`](sys.md#sys.stdin "sys.stdin")에서 읽으며 [`GetPassWarning`](#getpass.GetPassWarning "getpass.GetPassWarning")을 발행하는 것으로 대체합니다.

  참고

  IDLE 안에서 [`getpass()`](#getpass.getpass "getpass.getpass")를 호출하면, 입력은 idle 창 자체가 아니라 IDLE을 시작한 터미널에서 이루어질 수 있습니다.

  참고

  유닉스 시스템에서, *echo_char*가 설정되면, 터미널은 *[비정규 모드](https://manpages.debian.org/termios(3)#Canonical_and_noncanonical_mode)*로 작동하도록 구성됩니다. 일반적인 터미널 제어 문자가 지원됩니다:

  - `Ctrl`+`A` - 커서를 줄의 시작으로 이동
  - `Ctrl`+`E` - 커서를 줄의 끝으로 이동
  - `Ctrl`+`K` - 커서에서 줄의 끝까지 잘라내기(삭제)
  - `Ctrl`+`U` - 줄 전체 잘라내기(삭제)
  - `Ctrl`+`W` - 이전 단어 지우기
  - `Ctrl`+`V` - 다음 문자를 문자 그대로 삽입 (인용)
  - `Backspace`/`DEL` - 커서 앞의 문자 삭제

  이 단축키들은 termios 설정에서 터미널에 구성된 제어 문자 매핑을 읽어 작동합니다.

  버전 3.14에서 변경: 키보드 피드백을 위한 *echo_char* 매개변수가 추가되었습니다.

  버전 3.15에서 변경: 유닉스에서 비어 있지 않은 *echo_char*를 사용할 때, 이제 키보드 단축키(커서 이동과 줄 편집을 포함합니다)가 터미널의 제어 문자 구성을 사용하여 올바르게 처리됩니다.

**exception getpass.GetPassWarning**
  패스워드 입력이 에코 될 때 방출되는 [`UserWarning`](../builtins/exceptions.md#UserWarning "UserWarning") 서브 클래스.

**getpass.getuser()**
  사용자의 “로그인 이름”을 반환합니다.

  이 함수는 환경 변수 `LOGNAME`, `USER`, `LNAME` 및 `USERNAME`를 순서대로 검사하고, 비어 있지 않은 문자열로 설정된 첫 번째 값을 반환합니다. 아무것도 설정되지 않았으면, [`pwd`](pwd.md#module-pwd "pwd: The password database (getpwnam() and friends).") 모듈을 지원하는 시스템에서는 암호 데이터베이스의 로그인 이름이 반환되고, 그렇지 않으면 [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  일반적으로, 이 함수는 [`os.getlogin()`](os.md#os.getlogin "os.getlogin")보다 선호됩니다.

  버전 3.13에서 변경: 이전에는 [`OSError`](../builtins/exceptions.md#OSError "OSError") 외에도 다양한 예외가 발생했습니다.
