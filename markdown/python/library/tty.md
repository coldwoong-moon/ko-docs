<!-- 원문: https://docs.python.org/3.15/library/tty.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `tty` — 터미널 제어 함수

**소스 코드:** [Lib/tty.py](https://github.com/python/cpython/tree/3.15/Lib/tty.py)

---

`tty` 모듈은 tty를 cbreak 모드와 raw 모드로 전환하는 함수를 정의합니다.

[가용성](intro.md#availability): Unix.

[`termios`](termios.md#module-termios "termios: POSIX style tty control.") 모듈이 필요하기 때문에 유닉스에서만 작동합니다.

`tty` 모듈은 다음 함수를 정의합니다:

**tty.cfmakeraw(*mode*)**
  [`termios.tcgetattr()`](termios.md#termios.tcgetattr "termios.tcgetattr")이 반환하는 것과 같은 리스트인 tty 어트리뷰트 리스트 *mode*를 raw 모드인 tty의 어트리뷰트 리스트로 변환합니다.

  버전 3.12에 추가.

**tty.cfmakecbreak(*mode*)**
  [`termios.tcgetattr()`](termios.md#termios.tcgetattr "termios.tcgetattr")이 반환하는 것과 같은 리스트인 tty 어트리뷰트 리스트 *mode*를 cbreak 모드인 tty의 어트리뷰트 리스트로 변환합니다.

  이것은 *mode*에서 `ECHO`와 `ICANON` 로컬 모드 플래그를 지울 뿐만 아니라, 지연 없이 최소 입력을 1바이트로 설정합니다.

  버전 3.12에 추가.

  버전 3.12.2에서 변경: `ICRNL` 플래그는 더는 지워지지 않습니다. 이것은 리눅스와 macOS의 `stty cbreak` 동작 및 [`setcbreak()`](#tty.setcbreak "tty.setcbreak")가 역사적으로 해 온 것과 일치합니다.

**tty.setraw(*fd*, *when=termios.TCSAFLUSH*)**
  파일 기술자 *fd*의 모드를 raw로 변경합니다. *when*이 생략되면, 기본값은 [`termios.TCSAFLUSH`](termios.md#termios.TCSAFLUSH "termios.TCSAFLUSH")이며 [`termios.tcsetattr()`](termios.md#termios.tcsetattr "termios.tcsetattr")로 전달됩니다. *fd*를 raw 모드로 설정하기 전에 [`termios.tcgetattr()`](termios.md#termios.tcgetattr "termios.tcgetattr")의 반환값을 보관합니다; 이 값을 반환합니다.

  버전 3.12에서 변경: 반환 값은 이제 `None` 대신 원래의 tty 어트리뷰트입니다.

**tty.setcbreak(*fd*, *when=termios.TCSAFLUSH*)**
  파일 기술자 *fd*의 모드를 cbreak로 변경합니다. *when*이 생략되면, 기본값은 [`termios.TCSAFLUSH`](termios.md#termios.TCSAFLUSH "termios.TCSAFLUSH")이며 [`termios.tcsetattr()`](termios.md#termios.tcsetattr "termios.tcsetattr")로 전달됩니다. *fd*를 cbreak 모드로 설정하기 전에 [`termios.tcgetattr()`](termios.md#termios.tcgetattr "termios.tcgetattr")의 반환값을 보관합니다; 이 값을 반환합니다.

  이것은 `ECHO`와 `ICANON` 로컬 모드 플래그를 지울 뿐만 아니라, 지연 없이 최소 입력을 1바이트로 설정합니다.

  버전 3.12에서 변경: 반환 값은 이제 `None` 대신 원래의 tty 어트리뷰트입니다.

  버전 3.12.2에서 변경: `ICRNL` 플래그는 더는 지워지지 않습니다. 이것은 파이썬 3.11 이하의 동작을 복원하며, 리눅스, macOS 및 BSD가 cbreak 모드에 대해 `stty(1)` 매뉴얼 페이지에서 설명하는 것과도 일치합니다.

더 보기

**모듈 [`termios`](termios.md#module-termios "termios: POSIX style tty control.")**
  저수준 터미널 제어 인터페이스.
