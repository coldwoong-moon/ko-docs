<!-- 원문: https://man7.org/linux/man-pages/man2/open.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# open(2)

## 이름

open, openat, creat - 파일을 열고 필요하면 생성합니다

## 개요

```c
#include <fcntl.h>

int open(const char *pathname, int flags);
int open(const char *pathname, int flags, mode_t mode);

int creat(const char *pathname, mode_t mode);

int openat(int dirfd, const char *pathname, int flags);
int openat(int dirfd, const char *pathname, int flags
", mode_t " mode );

/* Documented separately, in openat2(2): */
int openat2(int dirfd, const char *pathname,
            const struct open_how *how, size_t size);
```

glibc의 기능 테스트 매크로 요구 사항([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고)은 다음과 같습니다.

`openat()`:

```text
Since glibc 2.10:
    _POSIX_C_SOURCE >= 200809L
Before glibc 2.10:
    _ATFILE_SOURCE
```

## 설명

`open()` 시스템 콜은 `pathname`이 지정하는 파일을 엽니다. 지정한 파일이 존재하지 않으면 (`flags`에 `O_CREAT`가 지정된 경우) `open()`이 선택적으로 파일을 생성할 수 있습니다.

`open()`의 반환값은 파일 디스크립터입니다. 이는 프로세스의 열린 파일 디스크립터 테이블에 있는 항목에 대한 인덱스인 작은 음이 아닌 정수입니다. 파일 디스크립터는 이후의 시스템 콜([read(2)](read.2.md), [write(2)](write.2.md), [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 등)에서 열린 파일을 가리키는 데 사용됩니다. 성공한 호출이 반환하는 파일 디스크립터는 프로세스에서 현재 열려 있지 않은 가장 낮은 번호의 파일 디스크립터입니다.

기본적으로 새 파일 디스크립터는 [execve(2)](execve.2.md)를 거쳐도 열린 상태로 유지되도록 설정됩니다(즉, [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)에 설명된 `FD_CLOEXEC` 파일 디스크립터 플래그가 처음에 비활성화되어 있습니다). 아래에서 설명하는 `O_CLOEXEC` 플래그를 사용해 이 기본값을 변경할 수 있습니다. 파일 오프셋은 파일의 시작으로 설정됩니다([lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html) 참고).

`open()` 호출은 시스템 전체의 열린 파일 테이블에 있는 항목인 새 *열린 파일 기술*을 만듭니다. 열린 파일 기술은 파일 오프셋과 파일 상태 플래그(아래 참고)를 기록합니다. 파일 디스크립터는 열린 파일 기술에 대한 참조입니다. 이후 `pathname`이 제거되거나 다른 파일을 가리키도록 수정되어도 이 참조는 영향을 받지 않습니다. 열린 파일 기술에 대한 자세한 내용은 "참고 사항"을 참고하세요.

인수 `flags`에는 다음 *접근 모드* 중 하나가 포함되어야 합니다. `O_RDONLY`, `O_WRONLY` 또는 `O_RDWR`. 이들은 각각 파일을 읽기 전용, 쓰기 전용, 읽기/쓰기로 열도록 요청합니다.

또한 0개 이상의 파일 생성 플래그와 파일 상태 플래그를 `flags`에 비트 *OR*할 수 있습니다. *파일 생성 플래그*는 `O_CLOEXEC`, `O_CREAT`, `O_DIRECTORY`, `O_EXCL`, `O_NOCTTY`, `O_NOFOLLOW`, `O_TMPFILE`, `O_TRUNC`입니다. *파일 상태 플래그*는 아래에 나열된 나머지 모든 플래그입니다. 이 두 플래그 그룹의 차이는, 파일 생성 플래그는 열기 작업 자체의 의미에 영향을 주는 반면 파일 상태 플래그는 이후 I/O 작업의 의미에 영향을 준다는 것입니다. 파일 상태 플래그는 가져올 수 있고 (경우에 따라) 수정할 수 있습니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

파일 생성 플래그와 파일 상태 플래그의 전체 목록은 다음과 같습니다.

-   `O_APPEND`

    파일을 추가 모드로 엽니다. 각 [write(2)](write.2.md) 전에 [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html)을 사용한 것처럼 파일 오프셋이 파일의 끝에 위치합니다. 파일 오프셋의 수정과 쓰기 작업은 단일 원자적 단계로 수행됩니다.

    둘 이상의 프로세스가 한 파일에 동시에 데이터를 추가하면, NFS 파일 시스템에서 `O_APPEND`가 파일 손상으로 이어질 수 있습니다. NFS가 파일에 추가하는 것을 지원하지 않으므로 클라이언트 커널이 이를 흉내 내야 하는데, 경쟁 조건 없이는 그렇게 할 수 없기 때문입니다.

-   `O_ASYNC`

    시그널 기반 I/O를 활성화합니다. 이 파일 디스크립터에서 입력이나 출력이 가능해지면 시그널(기본값은 `SIGIO`이지만 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 통해 변경할 수 있음)을 생성합니다. 이 기능은 터미널, 의사 터미널, 소켓, 그리고 (Linux 2.6부터) 파이프와 FIFO에서만 사용할 수 있습니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요. 아래의 "버그"도 참고하세요.

-   `O_CLOEXEC`(Linux 2.6.23부터)

    새 파일 디스크립터의 close-on-exec 플래그를 활성화합니다. 이 플래그를 지정하면 프로그램은 `FD_CLOEXEC` 플래그를 설정하기 위한 추가 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETFD` 작업을 피할 수 있습니다.

    일부 멀티스레드 프로그램에서는 이 플래그의 사용이 필수적이라는 점에 유의하세요. 별도의 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_SETFD` 작업을 사용해 `FD_CLOEXEC` 플래그를 설정하는 것으로는, 한 스레드가 파일 디스크립터를 열고 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용해 close-on-exec 플래그를 설정하려는 것과 동시에 다른 스레드가 [fork(2)](fork.2.md)와 [execve(2)](execve.2.md)를 하는 경쟁 조건을 피하기에 충분하지 않기 때문입니다. 실행 순서에 따라 이 경쟁으로 인해 `open()`이 반환한 파일 디스크립터가 [fork(2)](fork.2.md)로 생성된 자식 프로세스가 실행하는 프로그램에 의도치 않게 누출될 수 있습니다. (이런 종류의 경쟁은 원칙적으로 close-on-exec 플래그를 설정해야 하는 파일 디스크립터를 만드는 모든 시스템 콜에서 가능하며, 다른 여러 Linux 시스템 콜은 이 문제를 다루기 위해 `O_CLOEXEC` 플래그에 해당하는 것을 제공합니다.)

-   `O_CREAT`

    `pathname`이 존재하지 않으면 일반 파일로 생성합니다.

    새 파일의 소유자(사용자 ID)는 프로세스의 유효 사용자 ID로 설정됩니다.

    새 파일의 그룹 소유권(그룹 ID)은 프로세스의 유효 그룹 ID(System V 의미) 또는 부모 디렉터리의 그룹 ID(BSD 의미)로 설정됩니다. Linux에서 이 동작은 부모 디렉터리에 set-group-ID 모드 비트가 설정되어 있는지에 따라 다릅니다. 그 비트가 설정되어 있으면 BSD 의미가 적용되고, 그렇지 않으면 System V 의미가 적용됩니다. 일부 파일 시스템의 경우 동작은 [mount(8)](https://man7.org/linux/man-pages/man8/mount.8.html)에 설명된 *bsdgroups*와 *sysvgroups* 마운트 옵션에 따라서도 달라집니다.

    `mode` 인수는 새 파일을 생성할 때 적용할 파일 모드 비트를 지정합니다. `flags`에 `O_CREAT`도 `O_TMPFILE`도 지정하지 않으면 `mode`는 무시됩니다(따라서 0으로 지정하거나 그냥 생략할 수 있습니다). `flags`에 `O_CREAT`나 `O_TMPFILE`을 지정하면 `mode` 인수를 `반드시` 제공해야 합니다. 제공하지 않으면 스택에 있는 임의의 바이트가 파일 모드로 적용됩니다.

    유효 모드는 일반적인 방식으로 프로세스의 *umask*에 의해 수정됩니다. 기본 ACL이 없으면 생성된 파일의 모드는 `(mode & ~umask)`입니다.

    `mode`는 새로 생성된 파일에 대한 이후의 접근에만 적용된다는 점에 유의하세요. 읽기 전용 파일을 생성하는 `open()` 호출이 읽기/쓰기 파일 디스크립터를 반환할 수도 있습니다.

    `mode`에는 다음 기호 상수가 제공됩니다.

    -   `S_IRWXU`

        00700 사용자(파일 소유자)에게 읽기, 쓰기, 실행 권한이 있습니다

    -   `S_IRUSR`

        00400 사용자에게 읽기 권한이 있습니다

    -   `S_IWUSR`

        00200 사용자에게 쓰기 권한이 있습니다

    -   `S_IXUSR`

        00100 사용자에게 실행 권한이 있습니다

    -   `S_IRWXG`

        00070 그룹에 읽기, 쓰기, 실행 권한이 있습니다

    -   `S_IRGRP`

        00040 그룹에 읽기 권한이 있습니다

    -   `S_IWGRP`

        00020 그룹에 쓰기 권한이 있습니다

    -   `S_IXGRP`

        00010 그룹에 실행 권한이 있습니다

    -   `S_IRWXO`

        00007 기타 사용자에게 읽기, 쓰기, 실행 권한이 있습니다

    -   `S_IROTH`

        00004 기타 사용자에게 읽기 권한이 있습니다

    -   `S_IWOTH`

        00002 기타 사용자에게 쓰기 권한이 있습니다

    -   `S_IXOTH`

        00001 기타 사용자에게 실행 권한이 있습니다

    POSIX에 따르면 `mode`에 다른 비트가 설정되었을 때의 효과는 명시되어 있지 않습니다. Linux에서는 `mode`에서 다음 비트도 적용됩니다.

    -   `S_ISUID`

        0004000 set-user-ID 비트

    -   `S_ISGID`

        0002000 set-group-ID 비트([inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html) 참고).

    -   `S_ISVTX`

        0001000 스티키 비트([inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html) 참고).

-   `O_DIRECT`(Linux 2.4.10부터)

    이 파일에 대한 I/O의 캐시 효과를 최소화하려고 합니다. 일반적으로 이는 성능을 떨어뜨리지만, 애플리케이션이 자체 캐싱을 하는 경우와 같은 특수한 상황에서 유용합니다. 파일 I/O는 사용자 공간 버퍼와 직접 이루어집니다. `O_DIRECT` 플래그 자체는 데이터를 동기적으로 전송하려고 노력하지만, `O_SYNC` 플래그처럼 데이터와 필요한 메타데이터가 전송된다는 보장은 하지 않습니다. 동기 I/O를 보장하려면 `O_DIRECT`에 더해 `O_SYNC`를 사용해야 합니다. 추가 논의는 아래의 "참고 사항"을 참고하세요.

    블록 장치에 대한 의미상 비슷한(그러나 사용 중단된) 인터페이스는 [raw(8)](https://man7.org/linux/man-pages/man8/raw.8.html)에 설명되어 있습니다.

-   `O_DIRECTORY`

    `pathname`이 디렉터리가 아니면 열기가 실패하게 합니다. 이 플래그는 FIFO나 테이프 장치에 [opendir(3)](https://man7.org/linux/man-pages/man3/opendir.3.html)을 호출할 때의 서비스 거부 문제를 피하기 위해 커널 버전 2.1.126에서 추가되었습니다.

-   `O_DSYNC`

    파일에 대한 쓰기 작업은 동기화된 I/O *데이터* 무결성 완료의 요구 사항에 따라 완료됩니다.

    [write(2)](write.2.md)(와 비슷한 것)가 반환될 때는 출력 데이터가, 그 데이터를 가져오는 데 필요한 모든 파일 메타데이터와 함께 기반 하드웨어로 전송된 상태입니다(즉, 각 [write(2)](write.2.md) 뒤에 [fdatasync(2)](https://man7.org/linux/man-pages/man2/fdatasync.2.html) 호출이 이어진 것과 같습니다). *아래의 "참고 사항"을 참고하세요*.

-   `O_EXCL`

    이 호출이 파일을 생성하도록 보장합니다. 이 플래그를 `O_CREAT`와 함께 지정했는데 `pathname`이 이미 존재하면 `open()`은 `EEXIST` 오류로 실패합니다.

    이 두 플래그를 지정하면 심볼릭 링크를 따라가지 않습니다. `pathname`이 심볼릭 링크이면 그것이 어디를 가리키는지와 관계없이 `open()`이 실패합니다.

    일반적으로 `O_CREAT` 없이 사용하면 `O_EXCL`의 동작은 정의되지 않습니다. 한 가지 예외가 있습니다. Linux 2.6 이상에서는 `pathname`이 블록 장치를 가리키면 `O_CREAT` 없이 `O_EXCL`을 사용할 수 있습니다. 블록 장치가 시스템에서 사용 중이면(예: 마운트됨) `open()`은 `EBUSY` 오류로 실패합니다.

    NFS에서 `O_EXCL`은 커널 2.6 이상에서 NFSv3 이상을 사용할 때만 지원됩니다. `O_EXCL` 지원이 제공되지 않는 NFS 환경에서, 잠금 작업을 수행하기 위해 이 플래그에 의존하는 프로그램에는 경쟁 조건이 생깁니다. 잠금 파일을 사용해 원자적 파일 잠금을 수행하면서 `O_EXCL`에 대한 NFS 지원에 의존하지 않아야 하는 이식 가능한 프로그램은, 같은 파일 시스템에 고유한 파일을 만들고(예: 호스트 이름과 PID를 포함) [link(2)](https://man7.org/linux/man-pages/man2/link.2.html)를 사용해 잠금 파일에 대한 링크를 만들 수 있습니다. [link(2)](https://man7.org/linux/man-pages/man2/link.2.html)가 0을 반환하면 잠금에 성공한 것입니다. 그렇지 않으면 고유한 파일에 [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)을 사용해 링크 수가 2로 증가했는지 확인합니다. 그 경우에도 잠금에 성공한 것입니다.

-   `O_LARGEFILE`

    (LFS) 크기를 `off_t`로 표현할 수 없는(그러나 `off64_t`로는 표현할 수 있는) 파일을 열 수 있게 합니다. 이 정의를 얻으려면 (*어떤* 헤더 파일이든 포함하기 전에) `_LARGEFILE64_SOURCE` 매크로를 정의해야 합니다. 32비트 시스템에서 큰 파일에 접근하는 권장 방법은 (`O_LARGEFILE`을 사용하는 대신) `_FILE_OFFSET_BITS` 기능 테스트 매크로를 64로 설정하는 것입니다([feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html) 참고).

-   `O_NOATIME`(Linux 2.6.8부터)

    파일을 [read(2)](read.2.md)할 때 파일의 마지막 접근 시간(inode의 `st_atime`)을 갱신하지 않습니다.

    이 플래그는 다음 조건 중 하나가 참인 경우에만 사용할 수 있습니다.

    -   프로세스의 유효 UID가 파일의 소유자 UID와 일치합니다.

    -   호출한 프로세스가 자신의 사용자 네임스페이스에서 `CAP_FOWNER` 기능 권한을 가지고 있고, 파일의 소유자 UID에 대한 매핑이 그 네임스페이스에 있습니다.

    이 플래그는 색인 또는 백업 프로그램에서 사용하기 위한 것으로, 이런 프로그램에서 사용하면 디스크 활동의 양을 크게 줄일 수 있습니다. 이 플래그가 모든 파일 시스템에서 효과가 있는 것은 아닙니다. 한 예로 서버가 접근 시간을 유지하는 NFS가 있습니다.

-   `O_NOCTTY`

    `pathname`이 터미널 장치를 가리키는 경우([tty(4)](https://man7.org/linux/man-pages/man4/tty.4.html) 참고), 프로세스에 제어 터미널이 없더라도 그 장치는 프로세스의 제어 터미널이 되지 않습니다.

-   `O_NOFOLLOW`

    `pathname`의 마지막 구성 요소(즉, basename)가 심볼릭 링크이면 열기가 `ELOOP` 오류로 실패합니다. 경로 이름의 앞쪽 구성 요소에 있는 심볼릭 링크는 여전히 따라갑니다. (이 경우 발생할 수 있는 `ELOOP` 오류는, 경로 이름의 접두사 부분에 있는 구성 요소를 해석하는 동안 심볼릭 링크가 너무 많이 발견되어 열기가 실패하는 경우와 구별할 수 없다는 점에 유의하세요.)

    이 플래그는 FreeBSD 확장으로, 버전 2.1.126에서 Linux에 추가되었으며 이후 POSIX.1-2008에서 표준화되었습니다.

    아래의 `O_PATH`도 참고하세요.

-   `O_NONBLOCK` 또는 `O_NDELAY`

    가능하면 파일을 논블로킹 모드로 엽니다. `open()`과, 반환되는 파일 디스크립터에 대한 이후의 I/O 작업은 모두 호출한 프로세스를 기다리게 하지 않습니다.

    이 플래그의 설정은 [poll(2)](poll.2.md), [select(2)](select.2.md), [epoll(7)](epoll.7.md) 등의 동작에 영향을 주지 않는다는 점에 유의하세요. 이런 인터페이스는 파일 디스크립터가 "준비"되었는지, 즉 `O_NONBLOCK` 플래그가 *지워진* 상태로 파일 디스크립터에 수행하는 I/O 작업이 블록되지 않는지를 호출자에게 알려 줄 뿐이기 때문입니다.

    이 플래그는 일반 파일과 블록 장치에는 효과가 없다는 점에 유의하세요. 즉, `O_NONBLOCK`이 설정되어 있는지와 관계없이 장치 활동이 필요하면 I/O 작업이 (잠시) 블록됩니다. `O_NONBLOCK` 의미가 언젠가 구현될 수 있으므로, 애플리케이션은 일반 파일과 블록 장치에 이 플래그를 지정할 때 블로킹 동작에 의존하지 않아야 합니다.

    FIFO(이름 있는 파이프)의 처리에 대해서는 [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html)도 참고하세요. 강제 파일 잠금 및 파일 임대와 함께 사용할 때 `O_NONBLOCK`의 효과에 대한 논의는 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

-   `O_PATH`(Linux 2.6.39부터)

    두 가지 용도, 즉 파일 시스템 트리에서 위치를 나타내는 용도와 순수하게 파일 디스크립터 수준에서 동작하는 작업을 수행하는 용도로 사용할 수 있는 파일 디스크립터를 얻습니다. 파일 자체는 열리지 않으며, 다른 파일 작업(예: [read(2)](read.2.md), [write(2)](write.2.md), [fchmod(2)](https://man7.org/linux/man-pages/man2/fchmod.2.html), [fchown(2)](https://man7.org/linux/man-pages/man2/fchown.2.html), [fgetxattr(2)](https://man7.org/linux/man-pages/man2/fgetxattr.2.html), [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html), [mmap(2)](mmap.2.md))은 `EBADF` 오류로 실패합니다.

    그 결과로 얻은 파일 디스크립터에는 다음 작업을 수행*할 수 있습니다*.

    -   [close(2)](close.2.md).

    -   파일 디스크립터가 디렉터리를 가리키는 경우 [fchdir(2)](https://man7.org/linux/man-pages/man2/fchdir.2.html)(Linux 3.5부터).

    -   [fstat(2)](https://man7.org/linux/man-pages/man2/fstat.2.html)(Linux 3.6부터).

    -   [fstatfs(2)](https://man7.org/linux/man-pages/man2/fstatfs.2.html)(Linux 3.12부터).

    -   파일 디스크립터 복제([dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_DUPFD` 등).

    -   파일 디스크립터 플래그 가져오기와 설정([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_GETFD`와 `F_SETFD`).

    -   [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) `F_GETFL` 작업을 사용해 열린 파일 상태 플래그 가져오기. 반환되는 플래그에는 `O_PATH` 비트가 포함됩니다.

    -   `openat()`과 다른 "\*at()" 시스템 콜의 `dirfd` 인수로 파일 디스크립터 전달. 여기에는 파일이 디렉터리가 아니더라도 `AT_EMPTY_PATH`를 사용하는(또는 procfs를 통해 `AT_SYMLINK_FOLLOW`를 사용하는) [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html)가 포함됩니다.

    -   UNIX 도메인 소켓을 통해 다른 프로세스로 파일 디스크립터 전달([unix(7)](unix.7.md)의 `SCM_RIGHTS` 참고).

    `flags`에 `O_PATH`를 지정하면 `O_CLOEXEC`, `O_DIRECTORY`, `O_NOFOLLOW`가 아닌 플래그 비트는 무시됩니다.

    `O_PATH` 플래그로 파일이나 디렉터리를 여는 데에는 객체 자체에 대한 권한이 필요하지 않습니다(하지만 경로 접두사에 있는 디렉터리에 대한 실행 권한은 필요합니다). 이후의 작업에 따라 적절한 파일 권한에 대한 확인이 수행될 수 있습니다(예: [fchdir(2)](https://man7.org/linux/man-pages/man2/fchdir.2.html)에는 파일 디스크립터 인수가 가리키는 디렉터리에 대한 실행 권한이 필요합니다). 이와 달리 `O_RDONLY` 플래그로 파일 시스템 객체를 열어 참조를 얻으려면, 이후의 작업(예: [fchdir(2)](https://man7.org/linux/man-pages/man2/fchdir.2.html), [fstat(2)](https://man7.org/linux/man-pages/man2/fstat.2.html))에 객체에 대한 읽기 권한이 필요하지 않더라도 호출자에게 객체에 대한 읽기 권한이 있어야 합니다.

    `pathname`이 심볼릭 링크이고 `O_NOFOLLOW` 플래그도 지정하면, 호출은 심볼릭 링크를 가리키는 파일 디스크립터를 반환합니다. 이 파일 디스크립터는 빈 경로 이름과 함께 [fchownat(2)](https://man7.org/linux/man-pages/man2/fchownat.2.html), [fstatat(2)](https://man7.org/linux/man-pages/man2/fstatat.2.html), [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html), [readlinkat(2)](https://man7.org/linux/man-pages/man2/readlinkat.2.html) 호출의 `dirfd` 인수로 사용해, 호출이 심볼릭 링크에 대해 동작하게 할 수 있습니다.

    `pathname`이 아직 트리거되지 않아 다른 파일 시스템이 마운트되어 있지 않은 자동 마운트 지점을 가리키면, 호출은 마운트를 트리거하지 않고 자동 마운트 디렉터리를 가리키는 파일 디스크립터를 반환합니다. 그런 다음 [fstatfs(2)](https://man7.org/linux/man-pages/man2/fstatfs.2.html)를 사용해 그것이 실제로 트리거되지 않은 자동 마운트 지점인지 확인할 수 있습니다(`.f_type == AUTOFS_SUPER_MAGIC`).

    일반 파일에 대한 `O_PATH`의 한 가지 용도는 POSIX.1의 `O_EXEC` 기능에 해당하는 것을 제공하는 것입니다. 이를 통해 실행 권한은 있지만 읽기 권한은 없는 파일을 연 다음, 다음과 비슷한 단계로 그 파일을 실행할 수 있습니다.

    ```c
    char buf[PATH_MAX];
    fd = open("some_prog", O_PATH);
    snprintf(buf, PATH_MAX, "/proc/self/fd/%d", fd);
    execl(buf, "some_prog", (char *) NULL);
    ```

    `O_PATH` 파일 디스크립터는 [fexecve(3)](https://man7.org/linux/man-pages/man3/fexecve.3.html)의 인수로도 전달할 수 있습니다.

-   `O_SYNC`

    파일에 대한 쓰기 작업은 (`O_DSYNC`가 제공하는 동기화된 I/O *데이터* 무결성 완료와 달리) 동기화된 I/O *파일* 무결성 완료의 요구 사항에 따라 완료됩니다.

    [write(2)](write.2.md)(또는 비슷한 것)가 반환될 때는 출력 데이터와 연관된 파일 메타데이터가 기반 하드웨어로 전송된 상태입니다(즉, 각 [write(2)](write.2.md) 뒤에 [fsync(2)](https://man7.org/linux/man-pages/man2/fsync.2.html) 호출이 이어진 것과 같습니다). *아래의 "참고 사항"을 참고하세요*.

-   `O_TMPFILE`(Linux 3.11부터)

    이름 없는 임시 일반 파일을 생성합니다. `pathname` 인수는 디렉터리를 지정합니다. 이름 없는 inode가 그 디렉터리의 파일 시스템에 생성됩니다. 파일에 이름을 부여하지 않는 한, 그 결과로 생긴 파일에 쓴 모든 내용은 마지막 파일 디스크립터가 닫힐 때 사라집니다.

    `O_TMPFILE`은 `O_RDWR`이나 `O_WRONLY` 중 하나와 함께, 그리고 선택적으로 `O_EXCL`과 함께 지정해야 합니다. `O_EXCL`을 지정하지 않으면 [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html)를 사용해 임시 파일을 파일 시스템에 링크하여 영구적으로 만들 수 있습니다. 다음과 같은 코드를 사용합니다.

    ```c
    char path[PATH_MAX];
    fd = open("/path/to/dir", O_TMPFILE | O_RDWR,
                            S_IRUSR | S_IWUSR);

    /* File I/O on 'fd'... */

    linkat(fd, "", AT_FDCWD, "/path/for/file", AT_EMPTY_PATH);

    /* If the caller doesn't have the CAP_DAC_READ_SEARCH
       capability (needed to use AT_EMPTY_PATH with linkat(2)),
       and there is a proc(5) filesystem mounted, then the
       linkat(2) call above can be replaced with:

    snprintf(path, PATH_MAX,  "/proc/self/fd/%d", fd);
    linkat(AT_FDCWD, path, AT_FDCWD, "/path/for/file",
                            AT_SYMLINK_FOLLOW);
    */
    ```

    이 경우 `O_CREAT`와 마찬가지로 `open()`의 `mode` 인수가 파일 권한 모드를 결정합니다.

    `O_EXCL`을 `O_TMPFILE`과 함께 지정하면 위의 방식으로 임시 파일을 파일 시스템에 링크할 수 없게 됩니다. (이 경우 `O_EXCL`의 의미는 다른 경우의 `O_EXCL`의 의미와 다르다는 점에 유의하세요.)

    `O_TMPFILE`의 주요 사용 사례는 두 가지입니다.

    -   개선된 [tmpfile(3)](https://man7.org/linux/man-pages/man3/tmpfile.3.html) 기능: (1) 닫으면 자동으로 삭제되고, (2) 어떤 경로 이름을 통해서도 접근할 수 없으며, (3) 심볼릭 링크 공격의 대상이 되지 않고, (4) 호출자가 고유한 이름을 고안할 필요가 없는 임시 파일을 경쟁 없이 생성합니다.

    -   처음에는 보이지 않는 파일을 생성한 다음 데이터를 채우고 적절한 파일 시스템 속성을 갖도록 조정한 뒤([fchown(2)](https://man7.org/linux/man-pages/man2/fchown.2.html), [fchmod(2)](https://man7.org/linux/man-pages/man2/fchmod.2.html), [fsetxattr(2)](https://man7.org/linux/man-pages/man2/fsetxattr.2.html) 등), 완전히 구성된 상태로 (위에서 설명한 대로 [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html)를 사용해) 파일 시스템에 원자적으로 링크합니다.

    `O_TMPFILE`은 기반 파일 시스템의 지원이 필요하며, Linux 파일 시스템 중 일부만 이를 지원합니다. 초기 구현에서는 ext2, ext3, ext4, UDF, Minix, tmpfs 파일 시스템에서 지원되었습니다. 이후 다른 파일 시스템에 대한 지원이 다음과 같이 추가되었습니다. XFS(Linux 3.15), Btrfs(Linux 3.16), F2FS(Linux 3.16), ubifs(Linux 4.9).

-   `O_TRUNC`

    파일이 이미 존재하고 일반 파일이며 접근 모드가 쓰기를 허용하면(즉, `O_RDWR`이나 `O_WRONLY`이면) 파일의 길이가 0으로 잘립니다. 파일이 FIFO나 터미널 장치 파일이면 `O_TRUNC` 플래그는 무시됩니다. 그 밖의 경우 `O_TRUNC`의 효과는 명시되어 있지 않습니다.

### creat()

`creat()` 호출은 `flags`를 `O_CREAT|O_WRONLY|O_TRUNC`로 하여 `open()`을 호출하는 것과 같습니다.

### openat()

`openat()` 시스템 콜은 여기에서 설명하는 차이점을 제외하면 `open()`과 정확히 같은 방식으로 동작합니다.

`dirfd` 인수는 `pathname` 인수와 함께 다음과 같이 사용됩니다.

-   `pathname`에 지정한 경로 이름이 절대 경로이면 `dirfd`는 무시됩니다.

-   `pathname`에 지정한 경로 이름이 상대 경로이고 `dirfd`가 특수 값 `AT_FDCWD`이면, `pathname`은 (`open()`처럼) 호출한 프로세스의 현재 작업 디렉터리를 기준으로 해석됩니다.

-   `pathname`에 지정한 경로 이름이 상대 경로이면, (상대 경로 이름에 대해 `open()`이 하는 것처럼 호출한 프로세스의 현재 작업 디렉터리를 기준으로 하는 대신) 파일 디스크립터 `dirfd`가 가리키는 디렉터리를 기준으로 해석됩니다. 이 경우 `dirfd`는 읽기용으로(`O_RDONLY`) 또는 `O_PATH` 플래그를 사용해 연 디렉터리여야 합니다.

`pathname`에 지정한 경로 이름이 상대 경로이고 `dirfd`가 유효한 파일 디스크립터가 아니면 오류(`EBADF`)가 발생합니다. (`dirfd`에 유효하지 않은 파일 디스크립터 번호를 지정하는 것은 `pathname`이 절대 경로임을 보장하는 수단으로 사용할 수 있습니다.)

### openat2(2)

[openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html) 시스템 콜은 `openat()`의 확장이며 `openat()` 기능의 상위 집합을 제공합니다. 이는 [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html)에 별도로 문서화되어 있습니다.

## 반환 값

성공하면 `open()`, `openat()`, `creat()`는 새 파일 디스크립터(음이 아닌 정수)를 반환합니다. 오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

`open()`, `openat()`, `creat()`는 다음 오류로 실패할 수 있습니다.

-   `EACCES`

    요청한 파일 접근이 허용되지 않거나, `pathname`의 경로 접두사에 있는 디렉터리 중 하나에 대한 검색 권한이 거부되었거나, 파일이 아직 존재하지 않고 부모 디렉터리에 대한 쓰기 접근이 허용되지 않습니다. ([path_resolution(7)](path_resolution.7.md)도 참고하세요.)

-   `EACCES`

    `O_CREAT`가 지정되었고, `protected_fifos`나 `protected_regular` sysctl이 활성화되어 있으며, 파일이 이미 존재하고 FIFO 또는 일반 파일이며, 파일의 소유자가 현재 사용자도 파일이 있는 디렉터리의 소유자도 아니고, 파일이 있는 디렉터리가 모든 사용자나 그룹이 쓸 수 있으면서 스티키 비트가 설정되어 있습니다. 자세한 내용은 [proc(5)](proc.5.md)의 `/proc/sys/fs/protected_fifos`와 `/proc/sys/fs/protected_regular` 설명을 참고하세요.

-   `EBADF`

    (`openat()`) `pathname`이 상대 경로이지만 `dirfd`가 `AT_FDCWD`도 유효한 파일 디스크립터도 아닙니다.

-   `EBUSY`

    `flags`에 `O_EXCL`이 지정되었고 `pathname`이 시스템에서 사용 중인(예: 마운트된) 블록 장치를 가리킵니다.

-   `EDQUOT`

    `O_CREAT`가 지정되었고, 파일이 존재하지 않으며, 파일 시스템의 디스크 블록이나 inode에 대한 사용자의 할당량이 소진되었습니다.

-   `EEXIST`

    `pathname`이 이미 존재하고 `O_CREAT`와 `O_EXCL`이 사용되었습니다.

-   `EFAULT`

    `pathname`이 접근 가능한 주소 공간 밖을 가리킵니다.

-   `EFBIG`

    `EOVERFLOW`를 참고하세요.

-   `EINTR`

    느린 장치(예: FIFO. [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html) 참고)의 열기가 완료되기를 기다리며 블록된 동안 호출이 시그널 핸들러에 의해 중단되었습니다. [signal(7)](signal.7.md)을 참고하세요.

-   `EINVAL`

    파일 시스템이 `O_DIRECT` 플래그를 지원하지 않습니다. 자세한 정보는 `NOTES`를 참고하세요.

-   `EINVAL`

    `flags`에 유효하지 않은 값이 있습니다.

-   `EINVAL`

    `flags`에 `O_TMPFILE`이 지정되었지만 `O_WRONLY`도 `O_RDWR`도 지정되지 않았습니다.

-   `EINVAL`

    `flags`에 `O_CREAT`가 지정되었고 새 파일의 `pathname`의 마지막 구성 요소("basename")가 유효하지 않습니다(예: 기반 파일 시스템이 허용하지 않는 문자가 들어 있음).

-   `EINVAL`

    `pathname`의 마지막 구성 요소("basename")가 유효하지 않습니다(예: 기반 파일 시스템이 허용하지 않는 문자가 들어 있음).

-   `EISDIR`

    `pathname`이 디렉터리를 가리키고, 요청한 접근에 쓰기가 포함되어 있습니다(즉, `O_WRONLY`나 `O_RDWR`이 설정됨).

-   `EISDIR`

    `pathname`이 기존 디렉터리를 가리키고 `flags`에 `O_TMPFILE`과 `O_WRONLY` 또는 `O_RDWR` 중 하나가 지정되었지만, 이 커널 버전은 `O_TMPFILE` 기능을 제공하지 않습니다.

-   `ELOOP`

    `pathname`을 해석하는 동안 너무 많은 심볼릭 링크를 만났습니다.

-   `ELOOP`

    `pathname`이 심볼릭 링크였고, `flags`에 `O_NOFOLLOW`가 지정되었지만 `O_PATH`는 지정되지 않았습니다.

-   `EMFILE`

    열린 파일 디스크립터 수에 대한 프로세스별 제한에 도달했습니다([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)의 `RLIMIT_NOFILE` 설명 참고).

-   `ENAMETOOLONG`

    `pathname`이 너무 깁니다.

-   `ENFILE`

    열린 파일의 총수에 대한 시스템 전체 제한에 도달했습니다.

-   `ENODEV`

    `pathname`이 장치 특수 파일을 가리키고 해당하는 장치가 존재하지 않습니다. (이는 Linux 커널 버그입니다. 이 상황에서는 `ENXIO`를 반환해야 합니다.)

-   `ENOENT`

    `O_CREAT`가 설정되지 않았고 지정한 이름의 파일이 존재하지 않습니다.

-   `ENOENT`

    `pathname`의 디렉터리 구성 요소가 존재하지 않거나 끊어진 심볼릭 링크입니다.

-   `ENOENT`

    `pathname`이 존재하지 않는 디렉터리를 가리키고 `flags`에 `O_TMPFILE`과 `O_WRONLY` 또는 `O_RDWR` 중 하나가 지정되었지만, 이 커널 버전은 `O_TMPFILE` 기능을 제공하지 않습니다.

-   `ENOMEM`

    지정한 파일이 FIFO이지만, 파이프의 메모리 할당에 대한 사용자별 하드 제한에 도달했고 호출자에게 특권이 없어 FIFO 버퍼의 메모리를 할당할 수 없습니다. [pipe(7)](pipe.7.md)를 참고하세요.

-   `ENOMEM`

    사용 가능한 커널 메모리가 부족합니다.

-   `ENOSPC`

    `pathname`을 생성하려고 했지만 `pathname`이 있는 장치에 새 파일을 위한 공간이 없습니다.

-   `ENOTDIR`

    `pathname`에서 디렉터리로 사용된 구성 요소가 실제로는 디렉터리가 아니거나, `O_DIRECTORY`가 지정되었지만 `pathname`이 디렉터리가 아니었습니다.

-   `ENOTDIR`

    (`openat()`) `pathname`이 상대 경로 이름이고 `dirfd`가 디렉터리가 아닌 파일을 가리키는 파일 디스크립터입니다.

-   `ENXIO`

    `O_NONBLOCK` \| `O_WRONLY`가 설정되어 있고, 지정한 파일이 FIFO이며, 그 FIFO를 읽기용으로 연 프로세스가 없습니다.

-   `ENXIO`

    파일이 장치 특수 파일이고 해당하는 장치가 존재하지 않습니다.

-   `ENXIO`

    파일이 UNIX 도메인 소켓입니다.

-   `EOPNOTSUPP`

    `pathname`이 있는 파일 시스템이 `O_TMPFILE`을 지원하지 않습니다.

-   `EOVERFLOW`

    `pathname`이 너무 커서 열 수 없는 일반 파일을 가리킵니다. 여기서 일반적인 시나리오는 32비트 플랫폼에서 `-D_FILE_OFFSET_BITS=64` 없이 컴파일한 애플리케이션이 크기가 `(1<<31)-1`바이트를 초과하는 파일을 열려고 한 것입니다. 위의 `O_LARGEFILE`도 참고하세요. 이는 POSIX.1이 명시하는 오류입니다. 2.6.24 이전 커널에서 Linux는 이 경우 `EFBIG` 오류를 냈습니다.

-   `EPERM`

    `O_NOATIME` 플래그가 지정되었지만, 호출자의 유효 사용자 ID가 파일의 소유자와 일치하지 않았고 호출자에게 특권이 없었습니다.

-   `EPERM`

    파일 봉인(seal)에 의해 작업이 금지되었습니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

-   `EROFS`

    `pathname`이 읽기 전용 파일 시스템에 있는 파일을 가리키고 쓰기 접근이 요청되었습니다.

-   `ETXTBSY`

    `pathname`이 현재 실행 중인 실행 이미지를 가리키고 쓰기 접근이 요청되었습니다.

-   `ETXTBSY`

    `pathname`이 현재 스왑 파일로 사용 중인 파일을 가리키고 `O_TRUNC` 플래그가 지정되었습니다.

-   `ETXTBSY`

    `pathname`이 현재 커널이 (예: 모듈/펌웨어 적재를 위해) 읽고 있는 파일을 가리키고 쓰기 접근이 요청되었습니다.

-   `EWOULDBLOCK`

    `O_NONBLOCK` 플래그가 지정되었고, 파일에 호환되지 않는 임대가 걸려 있었습니다([fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 참고).

## 버전

`openat()`은 커널 2.6.16에서 Linux에 추가되었으며, 라이브러리 지원은 glibc 버전 2.4에 추가되었습니다.

## 표준 준수

`open()`, `creat()` SVr4, 4.3BSD, POSIX.1-2001, POSIX.1-2008.

`openat()`: POSIX.1-2008.

[openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html)는 Linux 고유입니다.

`O_DIRECT`, `O_NOATIME`, `O_PATH`, `O_TMPFILE` 플래그는 Linux 고유입니다. 이들의 정의를 얻으려면 `_GNU_SOURCE`를 정의해야 합니다.

`O_CLOEXEC`, `O_DIRECTORY`, `O_NOFOLLOW` 플래그는 POSIX.1-2001에는 명시되어 있지 않지만 POSIX.1-2008에는 명시되어 있습니다. glibc 2.12부터는 `_POSIX_C_SOURCE`를 200809L 이상의 값으로 정의하거나 `_XOPEN_SOURCE`를 700 이상의 값으로 정의해 이들의 정의를 얻을 수 있습니다. glibc 2.11 이하에서는 `_GNU_SOURCE`를 정의해 정의를 얻습니다.

[feature_test_macros(7)](https://man7.org/linux/man-pages/man7/feature_test_macros.7.html)에 언급된 것처럼 `_POSIX_C_SOURCE`, `_XOPEN_SOURCE`, `_GNU_SOURCE` 같은 기능 테스트 매크로는 *어떤* 헤더 파일이든 포함하기 전에 정의해야 합니다.

## 참고 사항

Linux에서 `O_NONBLOCK` 플래그는 파일을 열고 싶지만 반드시 읽거나 쓸 의도가 있는 것은 아닌 경우에 사용되기도 합니다. 예를 들어 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)에 사용할 파일 디스크립터를 얻기 위해 장치를 여는 데 사용할 수 있습니다.

`O_RDONLY | O_TRUNC`의 (정의되지 않은) 효과는 구현마다 다릅니다. 많은 시스템에서 파일이 실제로 잘립니다.

`open()`은 장치 특수 파일을 열 수 있지만 `creat()`는 이를 생성할 수 없다는 점에 유의하세요. 대신 [mknod(2)](https://man7.org/linux/man-pages/man2/mknod.2.html)를 사용하세요.

파일이 새로 생성되면 파일의 `st_atime`, `st_ctime`, `st_mtime` 필드(각각 마지막 접근 시간, 마지막 상태 변경 시간, 마지막 수정 시간. [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html) 참고)가 현재 시간으로 설정되며, 부모 디렉터리의 `st_ctime`과 `st_mtime` 필드도 마찬가지입니다. 그렇지 않고 파일이 `O_TRUNC` 플래그 때문에 수정되면, 파일의 `st_ctime`과 `st_mtime` 필드가 현재 시간으로 설정됩니다.

`/proc/[pid]/fd` 디렉터리의 파일은 PID가 `pid`인 프로세스의 열린 파일 디스크립터를 보여 줍니다. `/proc/[pid]/fdinfo` 디렉터리의 파일은 이 파일 디스크립터에 대한 더 많은 정보를 보여 줍니다. 이 두 디렉터리에 대한 자세한 내용은 [proc(5)](proc.5.md)을 참고하세요.

Linux 헤더 파일 `<asm/fcntl.h>`는 `O_ASYNC`를 정의하지 않습니다. 대신 (BSD에서 유래한) 동의어 `FASYNC`가 정의되어 있습니다.

### 열린 파일 기술

열린 파일 기술(open file description)이라는 용어는 POSIX가 시스템 전체의 열린 파일 테이블에 있는 항목을 가리키는 데 사용하는 용어입니다. 다른 맥락에서 이 객체는 "열린 파일 객체", "파일 핸들", "열린 파일 테이블 항목" 또는 커널 개발자의 용어로 *struct file* 등 다양하게 불립니다.

([dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html) 등을 사용해) 파일 디스크립터를 복제하면, 복제본은 원래 파일 디스크립터와 같은 열린 파일 기술을 가리키며, 따라서 두 파일 디스크립터는 파일 오프셋과 파일 상태 플래그를 공유합니다. 이런 공유는 프로세스 사이에서도 일어날 수 있습니다. [fork(2)](fork.2.md)로 생성된 자식 프로세스는 부모의 파일 디스크립터 복제본을 상속하며, 이 복제본은 같은 열린 파일 기술을 가리킵니다.

파일을 `open()`할 때마다 새 열린 파일 기술이 만들어집니다. 따라서 한 파일 inode에 해당하는 열린 파일 기술이 여러 개 있을 수 있습니다.

Linux에서는 [kcmp(2)](https://man7.org/linux/man-pages/man2/kcmp.2.html) `KCMP_FILE` 작업을 사용해 (같은 프로세스나 서로 다른 두 프로세스에 있는) 두 파일 디스크립터가 같은 열린 파일 기술을 가리키는지 검사할 수 있습니다.

### 동기화된 I/O

POSIX.1-2008의 "동기화된 I/O" 옵션은 동기화된 I/O의 여러 변형을 명시하고, 동작을 제어하기 위한 `open()` 플래그 `O_SYNC`, `O_DSYNC`, `O_RSYNC`를 명시합니다. 구현은 이 옵션을 지원하는지와 관계없이 최소한 일반 파일에 대한 `O_SYNC`의 사용을 지원해야 합니다.

Linux는 `O_SYNC`와 `O_DSYNC`를 구현하지만 `O_RSYNC`는 구현하지 않습니다. 다소 부정확하게도 glibc는 `O_RSYNC`를 `O_SYNC`와 같은 값으로 정의합니다. (`O_RSYNC`는 HP PA-RISC의 Linux 헤더 파일 `<asm/fcntl.h>`에 정의되어 있지만 사용되지 않습니다.)

`O_SYNC`는 동기화된 I/O *파일* 무결성 완료를 제공합니다. 이는 쓰기 작업이 데이터와 연관된 모든 메타데이터를 기반 하드웨어로 플러시한다는 의미입니다. `O_DSYNC`는 동기화된 I/O *데이터* 무결성 완료를 제공합니다. 이는 쓰기 작업이 데이터를 기반 하드웨어로 플러시하지만, 메타데이터 갱신은 이후의 읽기 작업이 성공적으로 완료되는 데 필요한 것만 플러시한다는 의미입니다. 데이터 무결성 완료는 파일 무결성 완료의 보장이 필요하지 않은 애플리케이션에 필요한 디스크 작업의 수를 줄일 수 있습니다.

두 완료 유형의 차이를 이해하기 위해 파일 메타데이터 두 가지, 즉 파일의 마지막 수정 타임스탬프(`st_mtime`)와 파일 길이를 생각해 봅시다. 모든 쓰기 작업은 파일의 마지막 수정 타임스탬프를 갱신하지만, 파일의 끝에 데이터를 추가하는 쓰기만 파일 길이를 변경합니다. 읽기가 성공적으로 완료되도록 보장하는 데 마지막 수정 타임스탬프는 필요하지 않지만 파일 길이는 필요합니다. 따라서 `O_DSYNC`는 파일 길이 메타데이터에 대한 갱신의 플러시만 보장합니다(반면 `O_SYNC`는 마지막 수정 타임스탬프 메타데이터도 항상 플러시합니다).

Linux 2.6.33 이전에 Linux는 `open()`에 대해 `O_SYNC` 플래그만 구현했습니다. 하지만 이 플래그를 지정했을 때 대부분의 파일 시스템은 실제로 동기화된 I/O *데이터* 무결성 완료에 해당하는 것을 제공했습니다(즉, `O_SYNC`는 실제로 `O_DSYNC`에 해당하는 것으로 구현되었습니다).

Linux 2.6.33부터 제대로 된 `O_SYNC` 지원이 제공됩니다. 하지만 하위 바이너리 호환성을 보장하기 위해 `O_DSYNC`는 과거의 `O_SYNC`와 같은 값으로 정의되었고, `O_SYNC`는 `O_DSYNC` 플래그 값을 포함하는 새로운 (2비트) 플래그 값으로 정의되었습니다. 이렇게 하면 새 헤더로 컴파일한 애플리케이션이 2.6.33 이전 커널에서 최소한 `O_DSYNC` 의미를 얻도록 보장됩니다.

### C 라이브러리와 커널의 차이

버전 2.26부터 `open()`의 glibc 래퍼 함수는 커널의 `open()` 시스템 콜 대신 `openat()` 시스템 콜을 사용합니다. 특정 아키텍처에서는 2.26 이전의 glibc 버전에서도 마찬가지입니다.

### NFS

NFS의 기반이 되는 프로토콜에는 부적절한 점이 많으며, 무엇보다 `O_SYNC`와 `O_NDELAY`에 영향을 줍니다.

UID 매핑이 활성화된 NFS 파일 시스템에서는 `open()`이 파일 디스크립터를 반환하더라도 예를 들어 [read(2)](read.2.md) 요청이 `EACCES`로 거부될 수 있습니다. 클라이언트는 권한을 확인해 `open()`을 수행하지만, UID 매핑은 읽기와 쓰기 요청 시 서버가 수행하기 때문입니다.

### FIFO

FIFO의 읽기 쪽이나 쓰기 쪽을 열면 (다른 프로세스나 스레드가) 다른 쪽도 열 때까지 블록됩니다. 자세한 내용은 [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html)를 참고하세요.

### 파일 접근 모드

`flags`에 지정할 수 있는 다른 값과 달리, *접근 모드* 값 `O_RDONLY`, `O_WRONLY`, `O_RDWR`은 개별 비트를 지정하지 않습니다. 대신 `flags`의 하위 두 비트를 정의하며, 각각 0, 1, 2로 정의되어 있습니다. 다시 말해 `O_RDONLY | O_WRONLY` 조합은 논리적 오류이며, `O_RDWR`과 같은 의미가 결코 아닙니다.

Linux는 `flags`에서 특수한 비표준 접근 모드 3(이진수 11)을 다음 의미로 예약합니다. 파일에 대한 읽기 및 쓰기 권한을 확인하고, 읽기나 쓰기에 사용할 수 없는 파일 디스크립터를 반환합니다. 이 비표준 접근 모드는 일부 Linux 드라이버에서 장치별 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업에만 사용할 파일 디스크립터를 반환하는 데 사용됩니다.

### openat()과 다른 "디렉터리 파일 디스크립터" API의 근거

`openat()`과, 디렉터리 파일 디스크립터 인수를 받는 다른 시스템 콜 및 라이브러리 함수(즉, [execveat(2)](https://man7.org/linux/man-pages/man2/execveat.2.html), [faccessat(2)](https://man7.org/linux/man-pages/man2/faccessat.2.html), [fanotify_mark(2)](https://man7.org/linux/man-pages/man2/fanotify_mark.2.html), [fchmodat(2)](https://man7.org/linux/man-pages/man2/fchmodat.2.html), [fchownat(2)](https://man7.org/linux/man-pages/man2/fchownat.2.html), [fspick(2)](https://man7.org/linux/man-pages/man2/fspick.2.html), [fstatat(2)](https://man7.org/linux/man-pages/man2/fstatat.2.html), [futimesat(2)](https://man7.org/linux/man-pages/man2/futimesat.2.html), [linkat(2)](https://man7.org/linux/man-pages/man2/linkat.2.html), [mkdirat(2)](https://man7.org/linux/man-pages/man2/mkdirat.2.html), [mknodat(2)](https://man7.org/linux/man-pages/man2/mknodat.2.html), [mount_setattr(2)](https://man7.org/linux/man-pages/man2/mount_setattr.2.html), [move_mount(2)](https://man7.org/linux/man-pages/man2/move_mount.2.html), [name_to_handle_at(2)](https://man7.org/linux/man-pages/man2/name_to_handle_at.2.html), [open_tree(2)](https://man7.org/linux/man-pages/man2/open_tree.2.html), [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html), [readlinkat(2)](https://man7.org/linux/man-pages/man2/readlinkat.2.html), [renameat(2)](https://man7.org/linux/man-pages/man2/renameat.2.html), [renameat2(2)](https://man7.org/linux/man-pages/man2/renameat2.2.html), [statx(2)](https://man7.org/linux/man-pages/man2/statx.2.html), [symlinkat(2)](https://man7.org/linux/man-pages/man2/symlinkat.2.html), [unlinkat(2)](https://man7.org/linux/man-pages/man2/unlinkat.2.html), [utimensat(2)](https://man7.org/linux/man-pages/man2/utimensat.2.html), [mkfifoat(3)](https://man7.org/linux/man-pages/man3/mkfifoat.3.html), [scandirat(3)](https://man7.org/linux/man-pages/man3/scandirat.3.html))는 이전에 있던 오래된 인터페이스의 두 가지 문제를 해결합니다. 여기서는 `openat()` 호출을 기준으로 설명하지만, 다른 인터페이스의 근거도 비슷합니다.

첫째, `openat()`을 사용하면 애플리케이션이 `open()`으로 현재 작업 디렉터리가 아닌 디렉터리에 있는 파일을 열 때 발생할 수 있는 경쟁 조건을 피할 수 있습니다. 이 경쟁 조건은 `open()`에 지정한 디렉터리 접두사의 일부 구성 요소가 `open()` 호출과 병렬로 변경될 수 있다는 사실에서 비롯됩니다. 예를 들어 파일 `dir1/dir2/xxx`가 존재하면 파일 `dir1/dir2/xxx.dep`을 생성하려 한다고 가정합시다. 문제는 존재 확인과 파일 생성 단계 사이에 `dir1`이나 `dir2`(심볼릭 링크일 수 있음)가 다른 위치를 가리키도록 수정될 수 있다는 것입니다. 이런 경쟁은 대상 디렉터리의 파일 디스크립터를 연 다음, 그 파일 디스크립터를 (예를 들어) [fstatat(2)](https://man7.org/linux/man-pages/man2/fstatat.2.html)과 `openat()`의 `dirfd` 인수로 지정해 피할 수 있습니다. `dirfd` 파일 디스크립터의 사용에는 다른 이점도 있습니다.

-   파일 디스크립터는 디렉터리의 이름이 변경되더라도 그 디렉터리에 대한 안정적인 참조입니다.

-   열린 파일 디스크립터는 프로세스의 현재 작업 디렉터리가 파일 시스템에 있을 때와 마찬가지로 기반 파일 시스템이 마운트 해제되는 것을 막습니다.

둘째, `openat()`을 사용하면 애플리케이션이 유지하는 파일 디스크립터를 통해 스레드별 "현재 작업 디렉터리"를 구현할 수 있습니다. (이 기능은 `/proc/self/fd/`dirfd의 사용에 기반한 요령으로도 얻을 수 있지만 효율이 떨어집니다.)

이 API들의 `dirfd` 인수는 `open()`이나 `openat()`을 사용해 (`O_RDONLY`나 `O_PATH` 플래그로) 디렉터리를 열어 얻을 수 있습니다. 또는 [opendir(3)](https://man7.org/linux/man-pages/man3/opendir.3.html)을 사용해 만든 디렉터리 스트림에 [dirfd(3)](https://man7.org/linux/man-pages/man3/dirfd.3.html)를 적용해 그런 파일 디스크립터를 얻을 수 있습니다.

이 API들에 `AT_FDCWD`인 `dirfd` 인수를 지정하거나 지정한 경로 이름이 절대 경로이면, 해당하는 기존 API와 같은 방식으로 경로 이름 인수를 처리합니다. 하지만 이 경우 여러 API에는 해당하는 기존 API로는 사용할 수 없는 기능에 접근하게 해 주는 `flags` 인수가 있습니다.

### O_DIRECT

`O_DIRECT` 플래그는 사용자 공간 버퍼의 길이와 주소, 그리고 I/O의 파일 오프셋에 정렬 제한을 둘 수 있습니다. Linux에서 정렬 제한은 파일 시스템과 커널 버전에 따라 다르며 아예 없을 수도 있습니다. 하지만 현재 애플리케이션이 특정 파일이나 파일 시스템에 대한 이런 제한을 알아낼 수 있는, 파일 시스템에 독립적인 인터페이스는 없습니다. 일부 파일 시스템은 이를 위한 자체 인터페이스를 제공합니다. 예를 들어 [xfsctl(3)](https://man7.org/linux/man-pages/man3/xfsctl.3.html)의 `XFS_IOC_DIOINFO` 작업이 있습니다.

Linux 2.4에서는 전송 크기, 사용자 버퍼의 정렬, 파일 오프셋이 모두 파일 시스템의 논리 블록 크기의 배수여야 합니다. Linux 2.6.0부터는 기반 스토리지의 논리 블록 크기(일반적으로 512바이트)에 정렬하면 충분합니다. 논리 블록 크기는 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) `BLKSSZGET` 작업을 사용하거나 셸에서 다음 명령을 사용해 확인할 수 있습니다.

```text
blockdev --getss
```

메모리 버퍼가 비공개 매핑(즉, [mmap(2)](mmap.2.md) `MAP_PRIVATE` 플래그로 만든 모든 매핑. 힙에 할당된 메모리와 정적으로 할당된 버퍼가 포함됨)이면 `O_DIRECT` I/O를 [fork(2)](fork.2.md) 시스템 콜과 동시에 실행해서는 안 됩니다. 비동기 I/O 인터페이스를 통해 제출했든 프로세스의 다른 스레드에서 제출했든, 그런 I/O는 모두 [fork(2)](fork.2.md)를 호출하기 전에 완료되어야 합니다. 그렇게 하지 않으면 부모와 자식 프로세스에서 데이터 손상과 정의되지 않은 동작이 발생할 수 있습니다. 이 제한은 `O_DIRECT` I/O의 메모리 버퍼를 [shmat(2)](https://man7.org/linux/man-pages/man2/shmat.2.html)이나 `MAP_SHARED` 플래그를 사용한 [mmap(2)](mmap.2.md)으로 만든 경우에는 적용되지 않습니다. 또한 [madvise(2)](https://man7.org/linux/man-pages/man2/madvise.2.html)로 메모리 버퍼에 `MADV_DONTFORK`를 권고해 [fork(2)](fork.2.md) 뒤에 자식이 그 버퍼를 사용할 수 없도록 한 경우에도 적용되지 않습니다.

`O_DIRECT` 플래그는 SGI IRIX에서 도입되었으며, 그곳에서는 Linux 2.4와 비슷한 정렬 제한이 있습니다. IRIX에는 적절한 정렬과 크기를 조회하는 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html) 호출도 있습니다. FreeBSD 4.x는 같은 이름의 플래그를 도입했지만 정렬 제한은 없습니다.

Linux에서 `O_DIRECT` 지원은 커널 버전 2.4.10에 추가되었습니다. 더 오래된 Linux 커널은 이 플래그를 그냥 무시합니다. 일부 파일 시스템은 이 플래그를 구현하지 않을 수 있으며, 그 경우 이 플래그를 사용하면 `open()`이 `EINVAL` 오류로 실패합니다.

애플리케이션은 같은 파일에, 특히 같은 파일의 겹치는 바이트 영역에 `O_DIRECT`와 일반 I/O를 섞어 사용하지 않아야 합니다. 이 상황에서 파일 시스템이 일관성 문제를 올바르게 처리하더라도, 전체 I/O 처리량은 어느 한 모드만 사용할 때보다 느릴 가능성이 큽니다. 마찬가지로 애플리케이션은 파일의 [mmap(2)](mmap.2.md)과 같은 파일에 대한 직접 I/O를 섞어 사용하지 않아야 합니다.

NFS에서 `O_DIRECT`의 동작은 로컬 파일 시스템과 다릅니다. 오래된 커널이나 특정 방식으로 구성된 커널은 이 조합을 지원하지 않을 수 있습니다. NFS 프로토콜은 이 플래그를 서버에 전달하는 것을 지원하지 않으므로, `O_DIRECT` I/O는 클라이언트에서만 페이지 캐시를 우회합니다. 서버는 여전히 I/O를 캐시할 수 있습니다. 클라이언트는 `O_DIRECT`의 동기 의미를 보존하기 위해 서버에 I/O를 동기로 만들도록 요청합니다. 일부 서버는 이런 상황에서, 특히 I/O 크기가 작으면 성능이 좋지 않습니다. 일부 서버는 I/O가 안정적인 스토리지에 도달했다고 클라이언트에 거짓으로 알리도록 구성될 수도 있습니다. 이는 서버의 전원 장애 시 데이터 무결성에 어느 정도 위험을 감수하는 대신 성능 저하를 피합니다. Linux NFS 클라이언트는 `O_DIRECT` I/O에 정렬 제한을 두지 않습니다.

요약하면 `O_DIRECT`는 주의해서 사용해야 하는 잠재적으로 강력한 도구입니다. 애플리케이션은 `O_DIRECT`의 사용을 기본적으로 비활성화된 성능 옵션으로 취급하는 것이 좋습니다.

## 버그

현재 `open()`을 호출할 때 `O_ASYNC`를 지정해 시그널 기반 I/O를 활성화할 수는 없습니다. 이 플래그를 활성화하려면 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 사용하세요.

커널이 `O_TMPFILE` 기능을 지원하는지 확인하려면 두 가지 오류 코드 `EISDIR`과 `ENOENT`를 확인해야 합니다.

`flags`에 `O_CREAT`와 `O_DIRECTORY`를 모두 지정했고 `pathname`이 지정하는 파일이 존재하지 않으면, `open()`은 일반 파일을 생성합니다(즉, `O_DIRECTORY`는 무시됩니다).

## 함께 보기

[chmod(2)](https://man7.org/linux/man-pages/man2/chmod.2.html), [chown(2)](https://man7.org/linux/man-pages/man2/chown.2.html), [close(2)](close.2.md), [dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html), [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html), [link(2)](https://man7.org/linux/man-pages/man2/link.2.html), [lseek(2)](https://man7.org/linux/man-pages/man2/lseek.2.html), [mknod(2)](https://man7.org/linux/man-pages/man2/mknod.2.html), [mmap(2)](mmap.2.md), [mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html), [open_by_handle_at(2)](https://man7.org/linux/man-pages/man2/open_by_handle_at.2.html), [openat2(2)](https://man7.org/linux/man-pages/man2/openat2.2.html), [read(2)](read.2.md), [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html), [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html), [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html), [write(2)](write.2.md), [fopen(3)](https://man7.org/linux/man-pages/man3/fopen.3.html), [acl(5)](https://man7.org/linux/man-pages/man5/acl.5.html), [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html), [inode(7)](https://man7.org/linux/man-pages/man7/inode.7.html), [path_resolution(7)](path_resolution.7.md), [symlink(7)](https://man7.org/linux/man-pages/man7/symlink.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
open(2) 2021-08-27
https://man7.org/linux/man-pages/man2/open.2.html

This manpage is Copyright (C) 1992 Drew Eckhardt;
and Copyright (C) 1993 Michael Haardt, Ian Jackson.
and Copyright (C) 2008 Greg Banks
and Copyright (C) 2006, 2008, 2013, 2014 Michael Kerrisk <mtk.manpages@gmail.com>

%%%LICENSE_START(VERBATIM)
Permission is granted to make and distribute verbatim copies of this
manual provided the copyright notice and this permission notice are
preserved on all copies.

Permission is granted to copy and distribute modified versions of this
manual under the conditions for verbatim copying, provided that the
entire resulting derived work is distributed under the terms of a
permission notice identical to this one.

Since the Linux kernel and libraries are constantly changing, this
manual page may be incorrect or out-of-date.  The author(s) assume no
responsibility for errors or omissions, or for damages resulting from
the use of the information contained herein.  The author(s) may not
have taken the same level of care in the production of this manual,
which is licensed free of charge, as they might when working
professionally.

Formatted or processed versions of this manual, if unaccompanied by
the source, must acknowledge the copyright and authors of this work.
%%%LICENSE_END

Modified 1993-07-21 by Rik Faith <faith@cs.unc.edu>
Modified 1994-08-21 by Michael Haardt
Modified 1996-04-13 by Andries Brouwer <aeb@cwi.nl>
Modified 1996-05-13 by Thomas Koenig
Modified 1996-12-20 by Michael Haardt
Modified 1999-02-19 by Andries Brouwer <aeb@cwi.nl>
Modified 1998-11-28 by Joseph S. Myers <jsm28@hermes.cam.ac.uk>
Modified 1999-06-03 by Michael Haardt
Modified 2002-05-07 by Michael Kerrisk <mtk.manpages@gmail.com>
Modified 2004-06-23 by Michael Kerrisk <mtk.manpages@gmail.com>
2004-12-08, mtk, reordered flags list alphabetically
2004-12-08, Martin Pool <mbp@sourcefrog.net> (& mtk), added O_NOATIME
2007-09-18, mtk, Added description of O_CLOEXEC + other minor edits
2008-01-03, mtk, with input from Trond Myklebust
    <trond.myklebust@fys.uio.no> and Timo Sirainen <tss@iki.fi>
    Rewrite description of O_EXCL.
2008-01-11, Greg Banks <gnb@melbourne.sgi.com>: add more detail
    on O_DIRECT.
2008-02-26, Michael Haardt: Reorganized text for O_CREAT and mode

FIXME . Apr 08: The next POSIX revision has O_EXEC, O_SEARCH, and
O_TTYINIT.  Eventually these may need to be documented.  --mtk
```
