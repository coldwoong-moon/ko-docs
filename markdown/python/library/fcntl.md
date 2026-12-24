<!-- 원문: https://docs.python.org/3.15/library/fcntl.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `fcntl` — `fcntl`과 `ioctl` 시스템 호출

---

이 모듈은 파일 기술자에 대한 파일과 I/O 제어를 수행합니다. `fcntl()`과 `ioctl()` 유닉스 루틴에 대한 인터페이스입니다. 자세한 설명은 *[fcntl(2)](https://manpages.debian.org/fcntl(2))*과 *[ioctl(2)](https://manpages.debian.org/ioctl(2))* 유닉스 매뉴얼 페이지를 참조하십시오.

[가용성](intro.md#availability): Unix, not WASI.

이 모듈의 모든 함수는 첫 번째 인자로 파일 기술자 *fd*를 받아들입니다. 이것은 `sys.stdin.fileno()`에 의해 반환된 것과 같은 정수 파일 기술자이거나 `sys.stdin` 자체와 같은 [`io.IOBase`](io.md#io.IOBase "io.IOBase") 객체일 수 있습니다. 이 객체는 실제 파일 기술자를 반환하는 [`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno")를 제공합니다.

버전 3.3에서 변경: 이 모듈의 연산은 [`IOError`](../builtins/exceptions.md#IOError "IOError")를 발생시켰는데, 이제는 [`OSError`](../builtins/exceptions.md#OSError "OSError")를 발생시킵니다.

버전 3.8에서 변경: `fcntl` 모듈에는 이제 [`os.memfd_create()`](os.md#os.memfd_create "os.memfd_create") 파일 기술자를 봉인(seal)하기 위한 `F_ADD_SEALS`, `F_GET_SEALS` 및 `F_SEAL_*` 상수가 포함됩니다.

버전 3.9에서 변경: macOS에서, `fcntl` 모듈은 파일 기술자에서 파일의 경로를 얻는 `F_GETPATH` 상수를 노출합니다. 리눅스(>=3.15)에서, `fcntl` 모듈은 열린 파일 기술 록(open file description locks)으로 작업할 때 사용되는 `F_OFD_GETLK`, `F_OFD_SETLK` 및 `F_OFD_SETLKW` 상수를 노출합니다.

버전 3.10에서 변경: 리눅스 >= 2.6.11에서, `fcntl` 모듈은 `F_GETPIPE_SZ`와 `F_SETPIPE_SZ` 상수를 노출합니다. 이는 각각 파이프의 크기를 확인하고 수정할 수 있도록 합니다.

버전 3.11에서 변경: FreeBSD에서, `fcntl` 모듈은 `F_DUP2FD`와 `F_DUP2FD_CLOEXEC` 상수를 노출합니다. 이는 파일 기술자를 복제할 수 있도록 하며, 후자는 추가로 `FD_CLOEXEC` 플래그를 설정합니다.

버전 3.12에서 변경: 리눅스 >= 4.5에서, `fcntl` 모듈은 `FICLONE`과 `FICLONERANGE` 상수를 노출합니다. 이는 일부 파일 시스템(예를 들어, btrfs, OCFS2 및 XFS)에서 참조 링크(reflink)를 통해 한 파일의 일부 데이터를 다른 파일과 공유할 수 있도록 합니다. 이 동작을 일반적으로 “기록 중 복사(copy-on-write)”라고 합니다.

버전 3.13에서 변경: 리눅스 >= 2.6.32에서, `fcntl` 모듈은 `F_GETOWN_EX`, `F_SETOWN_EX`, `F_OWNER_TID`, `F_OWNER_PID`, `F_OWNER_PGRP` 상수를 노출합니다. 이는 I/O 가용성 시그널을 특정 스레드, 프로세스 또는 프로세스 그룹으로 보낼 수 있도록 합니다. 리눅스 >= 4.13에서, `fcntl` 모듈은 `F_GET_RW_HINT`, `F_SET_RW_HINT`, `F_GET_FILE_RW_HINT`, `F_SET_FILE_RW_HINT`, `RWH_WRITE_LIFE_*` 상수를 노출합니다. 이는 주어진 아이노드에 대한 쓰기나 특정 열린 파일 설명을 통한 쓰기의 상대적인 예상 수명을 커널에 알릴 수 있도록 합니다. 리눅스 >= 5.1과 NetBSD에서, `fcntl` 모듈은 `F_ADD_SEALS`와 `F_GET_SEALS` 연산에 사용하기 위한 `F_SEAL_FUTURE_WRITE` 상수를 노출합니다. FreeBSD에서, `fcntl` 모듈은 `F_READAHEAD`, `F_ISUNIONSTACK`, `F_KINFO` 상수를 노출합니다. macOS와 FreeBSD에서, `fcntl` 모듈은 `F_RDAHEAD` 상수를 노출합니다. NetBSD와 AIX에서, `fcntl` 모듈은 `F_CLOSEM` 상수를 노출합니다. NetBSD에서, `fcntl` 모듈은 `F_MAXFD` 상수를 노출합니다. macOS와 NetBSD에서, `fcntl` 모듈은 `F_GETNOSIGPIPE`와 `F_SETNOSIGPIPE` 상수를 노출합니다.

버전 3.14에서 변경: 리눅스 >= 6.1에서, `fcntl` 모듈은 같은 파일을 가리키는 파일 기술자를 조회하기 위한 `F_DUPFD_QUERY`를 노출합니다.

이 모듈은 다음 함수를 정의합니다:

**fcntl.fcntl(*fd*, *cmd*, *arg=0*, */*)**
  파일 기술자 *fd*([`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드를 제공하는 파일 객체도 허용됩니다)에 *cmd* 연산을 수행합니다. *cmd*에 사용되는 값은 운영 체제에 따라 다르며, 관련 C 헤더 파일에서 사용되는 것과 같은 이름을 사용하는 `fcntl` 모듈의 상수로 제공됩니다. *arg* 인자는 정수 값, [바이트열류 객체](../glossary.md#term-bytes-like-object), 문자열 중 하나가 될 수 있습니다. *arg*의 형과 크기는 관련 C 설명서에 지정된 연산의 인자의 형 및 크기와 일치해야 합니다.

  *arg*가 정수이면, 함수는 C `fcntl()` 호출의 정수 반환 값을 반환합니다.

  인자가 바이트열류 객체이면, 예를 들어 [`struct.pack()`](struct.md#struct.pack "struct.pack")으로 만든 바이너리 구조체를 나타냅니다. 문자열 값은 UTF-8 인코딩을 사용하여 바이너리로 인코딩됩니다. 바이너리 데이터는 버퍼로 복사되고 그 주소가 C `fcntl()` 호출로 전달됩니다. 호출이 성공한 후의 반환 값은 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체로 변환된 버퍼의 내용입니다. 반환된 객체의 길이는 *arg* 인자의 길이와 같습니다.

  `fcntl()` 호출이 실패하면, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생합니다.

  참고

  *arg*의 형이나 크기가 연산의 인자의 형이나 크기와 일치하지 않으면(예를 들어, 포인터가 예상될 때 정수가 전달되거나, 운영 체제가 버퍼에 반환한 정보가 *arg*의 크기보다 크면), 세그먼테이션 위반이나 더 미묘한 데이터 손상이 발생할 가능성이 가장 큽니다.

  인자 `fd`, `cmd`, `arg`로 [감사 이벤트](sys.md#auditing) `fcntl.fcntl`을 발생시킵니다.

  버전 3.14에서 변경: [`bytes`](../builtins/stdtypes.md#bytes "bytes")뿐만 아니라 임의의 [바이트열류 객체](../glossary.md#term-bytes-like-object)에 대한 지원이 추가되었습니다.

  버전 3.15에서 변경: 바이트열류 객체의 크기는 더는 1024바이트로 제한되지 않습니다.

**fcntl.ioctl(*fd*, *request*, *arg=0*, *mutate_flag=True*, */*)**
  이 함수는 인자 처리가 훨씬 더 복잡하다는 점을 제외하면, [`fcntl()`](#fcntl.fcntl "fcntl.fcntl") 함수와 같습니다.

  *request* 매개변수는 플랫폼에 따라 32비트나 64비트에 맞는 값으로 제한됩니다. *request* 인자로 사용할 수 있는 추가적인 관심 상수들은 관련 C 헤더 파일에서 사용되는 것과 같은 이름으로 [`termios`](termios.md#module-termios "termios: POSIX style tty control.") 모듈에서 찾을 수 있습니다.

  매개변수 *arg*는 정수, [바이트열류 객체](../glossary.md#term-bytes-like-object), 문자열 중 하나가 될 수 있습니다. *arg*의 형과 크기는 관련 C 설명서에 지정된 연산의 인자의 형 및 크기와 일치해야 합니다.

  *arg*가 읽기-쓰기 버퍼 인터페이스를 지원하지 않거나 *mutate_flag*가 거짓이면, 동작은 [`fcntl()`](#fcntl.fcntl "fcntl.fcntl") 함수와 같습니다.

  *arg*가 ([`bytearray`](../builtins/stdtypes.md#bytearray "bytearray")처럼) 읽기-쓰기 버퍼 인터페이스를 지원하고 *mutate_flag*가 참(기본값)이면, 버퍼는 (사실상) 하부 `ioctl()` 시스템 호출로 전달되고, 후자의 반환 코드는 호출하는 파이썬으로 다시 전달되며, 버퍼의 새 내용은 `ioctl()`의 동작을 반영합니다. 이것은 약간 단순화한 것인데, 제공된 버퍼의 길이가 1024바이트보다 작으면 먼저 1024바이트 길이의 정적 버퍼로 복사된 다음 `ioctl()`로 전달되고 제공된 버퍼로 다시 복사되기 때문입니다.

  `ioctl()` 호출이 실패하면, [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외가 발생합니다.

  참고

  *arg*의 형이나 크기가 연산의 인자의 형이나 크기와 일치하지 않으면(예를 들어, 포인터가 예상될 때 정수가 전달되거나, 운영 체제가 버퍼에 반환한 정보가 *arg*의 크기보다 크면), 세그먼테이션 위반이나 더 미묘한 데이터 손상이 발생할 가능성이 가장 큽니다.

  예제:

  ```python
  >>> import array, fcntl, struct, termios, os
  >>> os.getpgrp()
  13341
  >>> struct.unpack('h', fcntl.ioctl(0, termios.TIOCGPGRP, "  "))[0]
  13341
  >>> buf = array.array('h', [0])
  >>> fcntl.ioctl(0, termios.TIOCGPGRP, buf, 1)
  0
  >>> buf
  array('h', [13341])
  ```

  인자 `fd`, `request`, `arg`로 [감사 이벤트](sys.md#auditing) `fcntl.ioctl`을 발생시킵니다.

  버전 3.14에서 변경: 시스템 호출 중에는 GIL이 항상 해제됩니다. EINTR로 실패한 시스템 호출은 자동으로 다시 시도됩니다.

  버전 3.15에서 변경: 변경되지 않는 바이트열류 객체의 크기는 더는 1024바이트로 제한되지 않습니다.

**fcntl.flock(*fd*, *operation*, */*)**
  파일 기술자 *fd*([`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드를 제공하는 파일 객체도 허용됩니다)에 대한 잠금 연산 *operation*을 수행합니다. 자세한 내용은 유닉스 매뉴얼 *[flock(2)](https://manpages.debian.org/flock(2))*를 참조하십시오. (일부 시스템에서는, 이 함수가 `fcntl()`를 사용하여 에뮬레이트됩니다.)

  `flock()` 호출이 실패하면, [`OSError`](../builtins/exceptions.md#OSError "OSError") 예외가 발생합니다.

  인자 `fd`, `operation`으로 [감사 이벤트](sys.md#auditing) `fcntl.flock`을 발생시킵니다.

**fcntl.lockf(*fd*, *cmd*, *len=0*, *start=0*, *whence=0*, */*)**
  이것은 본질에서 [`fcntl()`](#fcntl.fcntl "fcntl.fcntl") 잠금 호출에 대한 래퍼입니다. *fd*는 잠그거나 잠금 해제할 파일의 파일 기술자이고 ([`fileno()`](io.md#io.IOBase.fileno "io.IOBase.fileno") 메서드를 제공하는 파일 객체도 허용됩니다), *cmd*는 다음 값 중 하나입니다:

  **fcntl.LOCK_UN**
    기존 잠금 해제.

  **fcntl.LOCK_SH**
    공유 잠금 획득.

  **fcntl.LOCK_EX**
    배타적 잠금 획득.

  **fcntl.LOCK_NB**
    다른 세 개의 `LOCK_*` 상수와 비트별 OR 하여 요청을 비 블로킹으로 만듭니다.

  `LOCK_NB`가 사용되고 잠금을 얻을 수 없을 때, [`OSError`](../builtins/exceptions.md#OSError "OSError")가 발생하고 *errno* 어트리뷰트가 [`EACCES`](errno.md#errno.EACCES "errno.EACCES")나 [`EAGAIN`](errno.md#errno.EAGAIN "errno.EAGAIN")으로 설정됩니다 (운영 체제에 따라 다릅니다; 이식성을 위해서 두 값을 모두 확인하십시오). 적어도 일부 시스템에서, `LOCK_EX`는 파일 기술자가 쓰기 위해 열린 파일을 참조할 때만 사용할 수 있습니다.

  *len*은 잠글 바이트 수, *start*는 *whence*가 정의하는 기준으로 잠금이 시작되는 바이트 오프셋이며 *whence*는 [`io.IOBase.seek()`](io.md#io.IOBase.seek "io.IOBase.seek")에서와 같은데, 구체적으로 다음과 같습니다:

  - `0` – 파일의 시작에 상대적 ([`os.SEEK_SET`](os.md#os.SEEK_SET "os.SEEK_SET"))
  - `1` – 현재 버퍼 위치에 상대적 ([`os.SEEK_CUR`](os.md#os.SEEK_CUR "os.SEEK_CUR"))
  - `2` – 파일의 끝에 상대적 ([`os.SEEK_END`](os.md#os.SEEK_END "os.SEEK_END"))

  *start*의 기본값은 파일 시작 부분에서 시작한다는 의미인 0입니다. *len*의 기본값은 파일 끝까지 잠그는 것을 의미하는 0입니다. *whence*의 기본값도 0입니다.

  인자 `fd`, `cmd`, `len`, `start`, `whence`로 [감사 이벤트](sys.md#auditing) `fcntl.lockf`를 발생시킵니다.

예제 (모두 SVR4 호환 시스템에서):

```python
import struct, fcntl, os

f = open(...)
rv = fcntl.fcntl(f, fcntl.F_SETFL, os.O_NDELAY)

lockdata = struct.pack('hhllhh', fcntl.F_WRLCK, 0, 0, 0, 0, 0)
rv = fcntl.fcntl(f, fcntl.F_SETLKW, lockdata)
```

첫 번째 예제에서 반환 값 변수 *rv*는 정숫값을 저장합니다; 두 번째 예제에서는 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 저장합니다. *lockdata* 변수에 대한 구조체 배치는 시스템 종속적입니다 — 그래서 [`flock()`](#fcntl.flock "fcntl.flock") 호출을 사용하는 것이 더 좋을 수 있습니다.

더 보기

**모듈 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")**
  잠금 플래그 [`O_SHLOCK`](os.md#os.O_SHLOCK "os.O_SHLOCK")과 [`O_EXLOCK`](os.md#os.O_EXLOCK "os.O_EXLOCK")이 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈에 있으면 (BSD에만 해당합니다), [`os.open()`](os.md#os.open "os.open") 함수는 [`lockf()`](#fcntl.lockf "fcntl.lockf")와 [`flock()`](#fcntl.flock "fcntl.flock") 함수의 대안을 제공합니다.
