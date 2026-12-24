<!-- 원문: https://docs.python.org/3.15/library/termios.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `termios` — POSIX 스타일 tty 제어

---

이 모듈은 tty I/O 제어를 위한 POSIX 호출에 대한 인터페이스를 제공합니다. 이 호출에 대한 자세한 설명은 *[termios(3)](https://manpages.debian.org/termios(3))* 유닉스 매뉴얼 페이지를 참조하십시오. 설치 중에 구성된 POSIX *termios* 스타일 tty I/O 제어를 지원하는 유닉스 버전에서만 사용할 수 있습니다.

[가용성](intro.md#availability): Unix.

이 모듈의 모든 함수는 첫 번째 인자로 파일 기술자 *fd*를 받아들입니다. `sys.stdin.fileno()`에 의해 반환된 것과 같은 정수 파일 기술자이거나, `sys.stdin` 자체와 같은 [파일 객체](../glossary.md#term-file-object) 일 수 있습니다.

이 모듈은 여기에 제공된 함수로 작업하는 데 필요한 모든 상수도 정의합니다; 이것들은 C에 있는 것들과 같은 이름을 가집니다. 이 터미널 제어 인터페이스의 사용에 대한 자세한 내용은 시스템 설명서를 참조하십시오.

모듈은 다음 함수를 정의합니다:

**termios.tcgetattr(*fd*)**
  파일 기술자 *fd*의 tty 어트리뷰트를 포함하는 리스트를 다음과 같이 반환합니다: `[iflag, oflag, cflag, lflag, ispeed, ospeed, cc]`. 여기서 *cc*는 tty 특수 문자의 리스트입니다 (각각 길이가 1인 문자열입니다. 다만 인덱스가 [`VMIN`](#termios.VMIN "termios.VMIN")과 [`VTIME`](#termios.VTIME "termios.VTIME")인 항목은 예외로, 이 필드가 정의될 때 정수입니다). 플래그와 속도의 해석과 *cc* 배열의 인덱싱은 `termios` 모듈에 정의된 기호 상수를 사용하여 이루어져야 합니다.

  **termios.VMIN**

  **termios.VTIME**
    비정규 읽기를 제어하는 *cc* 배열의 인덱스: 각각 읽을 최소 문자 수와 10분의 1초 단위의 시간제한입니다.

**termios.tcsetattr(*fd*, *when*, *attributes*)**
  파일 기술자 *fd*에 대한 tty 어트리뷰트를 *attributes*로 설정합니다. *attributes*는 [`tcgetattr()`](#termios.tcgetattr "termios.tcgetattr")에 의해 반환된 것과 같은 리스트입니다. *when* 인자는 언제 어트리뷰트가 변경되는지를 결정합니다:

  **termios.TCSANOW**
    어트리뷰트를 즉시 변경합니다.

  **termios.TCSADRAIN**
    계류 중인 모든 출력을 전송한 후에 어트리뷰트를 변경합니다.

  **termios.TCSAFLUSH**
    계류 중인 모든 출력을 전송하고 계류 중인 모든 입력을 버린 후에 어트리뷰트를 변경합니다.

**termios.tcsendbreak(*fd*, *duration*)**
  파일 기술자 *fd*에 브레이크(break)를 보냅니다. 0 *duration*은 0.25–0.5 초 동안 브레이크를 보냅니다; 0이 아닌 *duration*은 시스템 종속적인 의미가 있습니다.

**termios.tcdrain(*fd*)**
  파일 기술자 *fd*에 기록된 모든 출력이 전송될 때까지 기다립니다.

**termios.tcflush(*fd*, *queue*)**
  파일 기술자 *fd*에 계류 중인 데이터를 버립니다. *queue* 선택기는 어떤 큐인지를 지정합니다: 입력 큐는 [`TCIFLUSH`](#termios.TCIFLUSH "termios.TCIFLUSH"), 출력 큐는 [`TCOFLUSH`](#termios.TCOFLUSH "termios.TCOFLUSH") 또는 두 큐 모두는 [`TCIOFLUSH`](#termios.TCIOFLUSH "termios.TCIOFLUSH").

  **termios.TCIFLUSH**

  **termios.TCOFLUSH**

  **termios.TCIOFLUSH**
    *queue* 선택자의 값: 각각 입력 큐, 출력 큐 또는 두 큐 모두입니다.

**termios.tcflow(*fd*, *action*)**
  파일 기술자 *fd*에서 입력 또는 출력을 일시 중단하거나 다시 시작합니다. *action* 인자는 출력을 일시 중단하는 [`TCOOFF`](#termios.TCOOFF "termios.TCOOFF"), 출력을 다시 시작하는 [`TCOON`](#termios.TCOON "termios.TCOON"), 입력을 일시 중단하는 [`TCIOFF`](#termios.TCIOFF "termios.TCIOFF") 또는 입력을 다시 시작하는 [`TCION`](#termios.TCION "termios.TCION")이 될 수 있습니다.

  **termios.TCOOFF**

  **termios.TCOON**

  **termios.TCIOFF**

  **termios.TCION**
    *action* 인자의 값: 각각 출력 일시 중단, 출력 다시 시작, 입력 일시 중단 또는 입력 다시 시작입니다.

**termios.tcgetwinsize(*fd*)**
  파일 기술자 *fd*의 tty 창 크기를 포함하는 튜플 `(ws_row, ws_col)`을 반환합니다. [`termios.TIOCGWINSZ`](#termios.TIOCGWINSZ "termios.TIOCGWINSZ")나 [`termios.TIOCGSIZE`](#termios.TIOCGSIZE "termios.TIOCGSIZE")가 필요합니다.

  버전 3.11에 추가.

  **termios.TIOCGWINSZ**

  **termios.TIOCGSIZE**
    tty 창 크기를 조회하기 위한 `ioctl()` 요청. 모든 플랫폼에서 정의되지는 않습니다. [`tcgetwinsize()`](#termios.tcgetwinsize "termios.tcgetwinsize")에는 이 중 적어도 하나가 필요합니다.

**termios.tcsetwinsize(*fd*, *winsize*)**
  [`tcgetwinsize()`](#termios.tcgetwinsize "termios.tcgetwinsize")가 반환하는 것과 같은 두 항목 튜플 `(ws_row, ws_col)`인 *winsize*로 파일 기술자 *fd*의 tty 창 크기를 설정합니다. 쌍 ([`termios.TIOCGWINSZ`](#termios.TIOCGWINSZ "termios.TIOCGWINSZ"), [`termios.TIOCSWINSZ`](#termios.TIOCSWINSZ "termios.TIOCSWINSZ")); ([`termios.TIOCGSIZE`](#termios.TIOCGSIZE "termios.TIOCGSIZE"), [`termios.TIOCSSIZE`](#termios.TIOCSSIZE "termios.TIOCSSIZE")) 중 적어도 하나가 정의되어 있어야 합니다.

  버전 3.11에 추가.

  **termios.TIOCSWINSZ**

  **termios.TIOCSSIZE**
    tty 창 크기를 설정하기 위한 `ioctl()` 요청. 모든 플랫폼에서 정의되지는 않습니다. 필요한 쌍은 [`tcsetwinsize()`](#termios.tcsetwinsize "termios.tcsetwinsize")를 참조하세요.

더 보기

**모듈 [`tty`](tty.md#module-tty "tty: Utility functions that perform common terminal control operations.")**
  공통 터미널 제어 연산을 위한 편리 함수.

## 예제

이것은 에코가 꺼진 상태에서 암호를 묻는 함수입니다. 별도의 [`tcgetattr()`](#termios.tcgetattr "termios.tcgetattr") 호출과 [`try`](../reference/compound_stmts.md#try) … [`finally`](../reference/compound_stmts.md#finally) 문을 사용하여 이전 tty 어트리뷰트가 어떤 일이 발생하든 정확하게 복원되도록 하는 것에 유의하십시오:

```python
def getpass(prompt="Password: "):
    import termios, sys
    fd = sys.stdin.fileno()
    old = termios.tcgetattr(fd)
    new = termios.tcgetattr(fd)
    new[3] = new[3] & ~termios.ECHO          # lflags
    try:
        termios.tcsetattr(fd, termios.TCSADRAIN, new)
        passwd = input(prompt)
    finally:
        termios.tcsetattr(fd, termios.TCSADRAIN, old)
    return passwd
```
