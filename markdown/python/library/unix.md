<!-- 원문: https://docs.python.org/3.15/library/unix.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 유닉스 특정 서비스

이 장에서 설명하는 모듈은 유닉스 운영 체제(혹은 때에 따라 일부 혹은 많은 변종)에 고유한 기능에 대한 인터페이스를 제공합니다. 다음은 개요입니다:

- [`shlex` — 간단한 어휘 분석](shlex.md)
  - [shlex 객체](shlex.md#shlex-objects)
  - [구문 분석 규칙](shlex.md#parsing-rules)
  - [셸과의 호환성 향상](shlex.md#improved-compatibility-with-shells)
- [`posix` — 가장 일반적인 POSIX 시스템 호출](posix.md)
  - [대용량 파일 지원](posix.md#large-file-support)
  - [주목할만한 모듈 내용](posix.md#notable-module-contents)
- [`pwd` — 암호 데이터베이스](pwd.md)
- [`grp` — 그룹 데이터베이스](grp.md)
- [`termios` — POSIX 스타일 tty 제어](termios.md)
  - [예제](termios.md#example)
- [`tty` — 터미널 제어 함수](tty.md)
- [`pty` — 의사 터미널 유틸리티](pty.md)
  - [예제](pty.md#example)
- [`fcntl` — `fcntl`과 `ioctl` 시스템 호출](fcntl.md)
- [`resource` — 자원 사용 정보](resource.md)
  - [자원 제한](resource.md#resource-limits)
  - [자원 사용량](resource.md#resource-usage)
- [`syslog` — 유닉스 syslog 라이브러리 루틴](syslog.md)
  - [예제](syslog.md#examples)
    - [간단한 예제](syslog.md#simple-example)
