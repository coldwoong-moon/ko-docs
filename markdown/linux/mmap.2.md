<!-- 원문: https://man7.org/linux/man-pages/man2/mmap.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# mmap(2)

## 이름

mmap, munmap - 파일이나 장치를 메모리에 매핑하거나 매핑을 해제합니다

## 개요

```c
#include <sys/mman.h>

void *mmap(void *addr, size_t length
", int " prot ", int " flags ,
           int fd, off_t offset);
int munmap(void *addr, size_t length);
```

기능 테스트 매크로 요구 사항에 대한 정보는 "참고 사항"을 참고하세요.

## 설명

`mmap()`은 호출한 프로세스의 가상 주소 공간에 새 매핑을 만듭니다. 새 매핑의 시작 주소는 `addr`에 지정합니다. `length` 인수는 매핑의 길이를 지정합니다(0보다 커야 함).

`addr`이 NULL이면 매핑을 만들 (페이지에 정렬된) 주소를 커널이 선택합니다. 이는 새 매핑을 만드는 가장 이식성 있는 방법입니다. `addr`이 NULL이 아니면 커널은 이를 매핑을 배치할 위치에 대한 힌트로 받아들입니다. Linux에서 커널은 가까운 페이지 경계(단, 항상 `/proc/sys/vm/mmap_min_addr`에 지정된 값 이상)를 골라 그곳에 매핑을 만들려고 시도합니다. 그곳에 이미 다른 매핑이 있으면 커널은 힌트에 의존할 수도 있고 의존하지 않을 수도 있는 새 주소를 고릅니다. 새 매핑의 주소는 호출의 결과로 반환됩니다.

익명 매핑(아래의 `MAP_ANONYMOUS` 참고)과 대비되는 파일 매핑의 내용은 파일 디스크립터 `fd`가 가리키는 파일(또는 다른 객체)의 오프셋 `offset`에서 시작하는 `length`바이트로 초기화됩니다. `offset`은 `sysconf(_SC_PAGE_SIZE)`가 반환하는 페이지 크기의 배수여야 합니다.

`mmap()` 호출이 반환된 뒤에는 매핑을 무효화하지 않고 파일 디스크립터 `fd`를 즉시 닫을 수 있습니다.

*prot* 인수는 원하는 매핑의 메모리 보호를 설명합니다(파일의 열기 모드와 충돌하면 안 됩니다). `PROT_NONE`이거나 다음 플래그 중 하나 이상을 비트 OR한 것입니다.

-   `PROT_EXEC`

    페이지를 실행할 수 있습니다.

-   `PROT_READ`

    페이지를 읽을 수 있습니다.

-   `PROT_WRITE`

    페이지에 쓸 수 있습니다.

-   `PROT_NONE`

    페이지에 접근할 수 없습니다.

### flags 인수

*flags* 인수는 매핑에 대한 갱신이 같은 영역을 매핑한 다른 프로세스에 보이는지, 그리고 갱신이 기반 파일까지 전달되는지를 결정합니다. 이 동작은 *flags*에 다음 값 중 정확히 하나를 포함해 결정합니다.

-   `MAP_SHARED`

    이 매핑을 공유합니다. 매핑에 대한 갱신은 같은 영역을 매핑한 다른 프로세스에 보이며, (파일 기반 매핑의 경우) 기반 파일까지 전달됩니다. (갱신이 기반 파일로 전달되는 시점을 정밀하게 제어하려면 [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html)를 사용해야 합니다.)

-   `MAP_SHARED_VALIDATE`(Linux 4.15부터)

    이 플래그는 `MAP_SHARED`와 같은 동작을 제공하지만, `MAP_SHARED` 매핑이 *flags*의 알 수 없는 플래그를 무시한다는 점이 다릅니다. 이와 달리 `MAP_SHARED_VALIDATE`를 사용해 매핑을 만들면 커널은 전달된 모든 플래그가 알려진 것인지 확인하고, 알 수 없는 플래그가 있으면 `EOPNOTSUPP` 오류로 매핑에 실패합니다. 이 매핑 유형은 일부 매핑 플래그(예: `MAP_SYNC`)를 사용하는 데에도 필요합니다.

-   `MAP_PRIVATE`

    비공개 쓰기 시 복사(copy-on-write) 매핑을 만듭니다. 매핑에 대한 갱신은 같은 파일을 매핑한 다른 프로세스에 보이지 않으며, 기반 파일까지 전달되지 않습니다. `mmap()` 호출 후 파일에 이루어진 변경이 매핑된 영역에 보이는지는 명시되어 있지 않습니다.

`MAP_SHARED`와 `MAP_PRIVATE`은 모두 POSIX.1-2001과 POSIX.1-2008에 설명되어 있습니다. `MAP_SHARED_VALIDATE`는 Linux 확장입니다.

또한 다음 값 중 0개 이상을 *flags*에 OR할 수 있습니다.

-   `MAP_32BIT`(Linux 2.4.20, 2.6부터)

    매핑을 프로세스 주소 공간의 처음 2기가바이트 안에 배치합니다. 이 플래그는 x86-64에서 64비트 프로그램에 대해서만 지원됩니다. 일부 초기 64비트 프로세서에서 컨텍스트 전환 성능을 개선할 수 있도록, 스레드 스택을 메모리의 처음 2GB 안 어딘가에 할당할 수 있게 하려고 추가되었습니다. 현대의 x86-64 프로세서에는 더 이상 이 성능 문제가 없으므로 그런 시스템에서는 이 플래그를 사용할 필요가 없습니다. `MAP_FIXED`가 설정되어 있으면 `MAP_32BIT` 플래그는 무시됩니다.

-   `MAP_ANON`

    `MAP_ANONYMOUS`의 동의어이며, 다른 구현과의 호환성을 위해 제공됩니다.

-   `MAP_ANONYMOUS`

    매핑이 어떤 파일에도 기반하지 않으며, 그 내용은 0으로 초기화됩니다. `fd` 인수는 무시됩니다. 하지만 일부 구현은 `MAP_ANONYMOUS`(또는 `MAP_ANON`)를 지정할 때 `fd`가 -1이어야 하므로, 이식 가능한 애플리케이션은 이를 보장해야 합니다. `offset` 인수는 0이어야 합니다. `MAP_ANONYMOUS`를 `MAP_SHARED`와 함께 사용하는 것은 Linux에서 커널 2.4부터만 지원됩니다.

-   `MAP_DENYWRITE`

    이 플래그는 무시됩니다. (오래전, 즉 Linux 2.0 이하에서는 기반 파일에 쓰려는 시도가 `ETXTBSY`로 실패해야 함을 알렸습니다. 하지만 이는 서비스 거부 공격의 원인이 되었습니다.)

-   `MAP_EXECUTABLE`

    이 플래그는 무시됩니다.

-   `MAP_FILE`

    호환성 플래그입니다. 무시됩니다.

-   `MAP_FIXED`

    `addr`을 힌트로 해석하지 않고 정확히 그 주소에 매핑을 배치합니다. `addr`은 적절히 정렬되어 있어야 합니다. 대부분의 아키텍처에서는 페이지 크기의 배수이면 충분하지만, 일부 아키텍처는 추가 제약을 둘 수 있습니다. `addr`과 `length`로 지정한 메모리 영역이 기존 매핑의 페이지와 겹치면 기존 매핑의 겹치는 부분은 폐기됩니다. 지정한 주소를 사용할 수 없으면 `mmap()`이 실패합니다.

    이식성을 지향하는 소프트웨어는 프로세스 메모리 매핑의 정확한 배치가 커널 버전, C 라이브러리 버전, 운영 체제 릴리스에 따라 크게 바뀔 수 있다는 점을 염두에 두고 `MAP_FIXED` 플래그를 주의해서 사용해야 합니다. *"참고 사항"에 있는 이 플래그에 대한 논의를 주의 깊게 읽으세요!*

-   `MAP_FIXED_NOREPLACE`(Linux 4.17부터)

    이 플래그는 `addr` 적용과 관련해 `MAP_FIXED`와 비슷한 동작을 제공하지만, `MAP_FIXED_NOREPLACE`는 기존에 매핑된 범위를 절대 덮어쓰지 않는다는 점이 다릅니다. 요청한 범위가 기존 매핑과 충돌하면 이 호출은 `EEXIST.` 오류로 실패합니다. 따라서 이 플래그는 (다른 스레드에 대해) 원자적으로 주소 범위의 매핑을 시도하는 방법으로 사용할 수 있습니다. 한 스레드는 성공하고 나머지는 모두 실패를 보고합니다.

    `MAP_FIXED_NOREPLACE` 플래그를 인식하지 못하는 오래된 커널은 일반적으로 (기존 매핑과의 충돌을 감지하면) "`MAP_FIXED`가 아닌" 유형의 동작으로 대체한다는 점에 유의하세요. 즉, 요청한 주소와 다른 주소를 반환합니다. 따라서 하위 호환되는 소프트웨어는 반환된 주소를 요청한 주소와 비교해 확인해야 합니다.

-   `MAP_GROWSDOWN`

    이 플래그는 스택에 사용됩니다. 매핑이 메모리에서 아래쪽으로 확장되어야 함을 커널 가상 메모리 시스템에 알립니다. 반환 주소는 프로세스의 가상 주소 공간에 실제로 생성된 메모리 영역보다 한 페이지 낮습니다. 매핑 아래의 "보호(guard)" 페이지에 있는 주소를 건드리면 매핑이 한 페이지만큼 커집니다. 이 확장은 매핑이 그 아래에 있는 다음 매핑의 상단에서 한 페이지 이내까지 커질 때까지 반복될 수 있으며, 그 시점에 "보호" 페이지를 건드리면 `SIGSEGV` 시그널이 발생합니다.

-   `MAP_HUGETLB`(Linux 2.6.32부터)

    "거대(huge)" 페이지를 사용해 매핑을 할당합니다. 자세한 정보는 Linux 커널 소스 파일 `Documentation/admin-guide/mm/hugetlbpage.rst`와 아래의 "참고 사항"을 참고하세요.

-   `MAP_HUGE_2MB`, `MAP_HUGE_1GB`(Linux 3.8부터)

    여러 hugetlb 페이지 크기를 지원하는 시스템에서 다른 hugetlb 페이지 크기(각각 2MB와 1GB)를 선택하기 위해 `MAP_HUGETLB`와 함께 사용합니다.

    더 일반적으로, 원하는 거대 페이지 크기는 오프셋 `MAP_HUGE_SHIFT`에 있는 6비트에 원하는 페이지 크기의 밑이 2인 로그를 인코딩해 구성할 수 있습니다. (이 비트 필드의 값이 0이면 기본 거대 페이지 크기가 제공됩니다. 기본 거대 페이지 크기는 `/proc/meminfo`가 노출하는 *Hugepagesize* 필드로 알아낼 수 있습니다.) 따라서 위의 두 상수는 다음과 같이 정의됩니다.

    ```text
    #define MAP_HUGE_2MB    (21 << MAP_HUGE_SHIFT)
    #define MAP_HUGE_1GB    (30 << MAP_HUGE_SHIFT)
    ```

    시스템이 지원하는 거대 페이지 크기의 범위는 `/sys/kernel/mm/hugepages`의 하위 디렉터리를 나열해 알아낼 수 있습니다.

-   `MAP_LOCKED`(Linux 2.5.37부터)

    매핑된 영역을 [mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html)과 같은 방식으로 잠그도록 표시합니다. 이 구현은 전체 범위를 채우려고(미리 폴트하려고) 시도하지만, 이것이 실패해도 `mmap()` 호출은 `ENOMEM`으로 실패하지 않습니다. 따라서 나중에 메이저 폴트가 발생할 수 있습니다. 즉, 의미가 [mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html)만큼 강하지 않습니다. 매핑을 초기화한 뒤에 메이저 폴트를 허용할 수 없으면 `mmap()`과 [mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html)을 함께 사용해야 합니다. 오래된 커널에서는 `MAP_LOCKED` 플래그가 무시됩니다.

-   `MAP_NONBLOCK`(Linux 2.5.46부터)

    이 플래그는 `MAP_POPULATE`와 함께 사용할 때만 의미가 있습니다. 미리 읽기를 수행하지 않고, 이미 RAM에 있는 페이지에 대해서만 페이지 테이블 항목을 만듭니다. Linux 2.6.23부터 이 플래그는 `MAP_POPULATE`가 아무 일도 하지 않게 합니다. 언젠가 `MAP_POPULATE`와 `MAP_NONBLOCK`의 조합이 다시 구현될 수도 있습니다.

-   `MAP_NORESERVE`

    이 매핑을 위한 스왑 공간을 예약하지 않습니다. 스왑 공간이 예약되면 매핑을 수정할 수 있다는 보장을 얻습니다. 스왑 공간이 예약되지 않으면, 사용할 수 있는 물리 메모리가 없을 때 쓰기에서 `SIGSEGV`를 받을 수 있습니다. [proc(5)](proc.5.md)에 있는 `/proc/sys/vm/overcommit_memory` 파일에 대한 논의도 참고하세요. 2.6 이전 커널에서는 이 플래그가 비공개 쓰기 가능 매핑에만 효과가 있었습니다.

-   `MAP_POPULATE`(Linux 2.5.46부터)

    매핑의 페이지 테이블을 채웁니다(미리 폴트합니다). 파일 매핑의 경우 이로 인해 파일 미리 읽기가 일어납니다. 이는 나중에 페이지 폴트로 인한 블로킹을 줄이는 데 도움이 됩니다. 매핑을 채울 수 없는 경우(예: `MAP_HUGETLB`를 사용할 때 매핑된 거대 페이지 수의 제한 때문에)에도 `mmap()` 호출은 실패하지 않습니다. `MAP_POPULATE`는 비공개 매핑에 대해서는 Linux 2.6.23부터만 지원됩니다.

-   `MAP_STACK`(Linux 2.6.27부터)

    프로세스나 스레드 스택에 적합한 주소에 매핑을 할당합니다.

    이 플래그는 현재 Linux에서 아무 동작도 하지 않습니다. 하지만 이 플래그를 사용하면, 앞으로 이 플래그가 구현될 경우 애플리케이션이 투명하게 지원을 받도록 할 수 있습니다. 따라서 일부 아키텍처가 (나중에) 스택 할당에 특별한 처리를 요구할 수 있다는 점을 고려해 glibc 스레딩 구현에서 사용됩니다. 이 플래그를 사용하는 또 다른 이유는 이식성입니다. `MAP_STACK`은 다른 일부 시스템(예: 일부 BSD)에 존재하며 효과가 있습니다.

-   `MAP_SYNC`(Linux 4.15부터)

    이 플래그는 `MAP_SHARED_VALIDATE` 매핑 유형에서만 사용할 수 있습니다. `MAP_SHARED` 유형의 매핑은 이 플래그를 조용히 무시합니다. 이 플래그는 DAX(영구 메모리의 직접 매핑)를 지원하는 파일에 대해서만 지원됩니다. 다른 파일의 경우 이 플래그로 매핑을 만들면 `EOPNOTSUPP` 오류가 발생합니다.

    이 플래그가 있는 공유 파일 매핑은, 어떤 메모리가 프로세스의 주소 공간에 쓰기 가능하게 매핑되어 있는 동안에는 시스템이 충돌하거나 재부팅된 뒤에도 같은 파일의 같은 오프셋에서 그 메모리가 보인다는 것을 보장합니다. 적절한 CPU 명령어와 함께 사용하면 이런 매핑의 사용자는 데이터 수정을 영구적으로 만드는 더 효율적인 방법을 얻게 됩니다.

-   `MAP_UNINITIALIZED`(Linux 2.6.33부터)

    익명 페이지를 지우지 않습니다. 이 플래그는 임베디드 장치에서 성능을 개선하기 위한 것입니다. 이 플래그는 커널이 `CONFIG_MMAP_ALLOW_UNINITIALIZED` 옵션으로 구성된 경우에만 적용됩니다. 보안에 미치는 영향 때문에 이 옵션은 보통 임베디드 장치(즉, 사용자 메모리의 내용을 완전히 제어할 수 있는 장치)에서만 활성화됩니다.

위 플래그 중 `MAP_FIXED`만 POSIX.1-2001과 POSIX.1-2008에 명시되어 있습니다. 하지만 대부분의 시스템은 `MAP_ANONYMOUS`(또는 그 동의어 `MAP_ANON`)도 지원합니다.

### munmap()

`munmap()` 시스템 콜은 지정한 주소 범위의 매핑을 삭제하고, 이후 그 범위 안의 주소를 참조하면 잘못된 메모리 참조가 발생하게 합니다. 이 영역은 프로세스가 종료될 때도 자동으로 매핑이 해제됩니다. 반면 파일 디스크립터를 닫아도 영역의 매핑은 해제되지 않습니다.

주소 `addr`은 페이지 크기의 배수여야 합니다(하지만 `length`는 그럴 필요가 없습니다). 지정한 범위의 일부가 들어 있는 모든 페이지의 매핑이 해제되며, 이후 이 페이지들을 참조하면 `SIGSEGV`가 발생합니다. 지정한 범위에 매핑된 페이지가 없어도 오류가 아닙니다.

## 반환 값

성공하면 `mmap()`은 매핑된 영역에 대한 포인터를 반환합니다. 오류가 발생하면 값 `MAP_FAILED`(즉, `(void *) -1`)가 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

성공하면 `munmap()`은 0을 반환합니다. 실패하면 -1을 반환하고, 오류를 나타내도록 `errno`가 (아마도 `EINVAL`로) 설정됩니다.

## 오류

-   `EACCES`

    파일 디스크립터가 일반 파일이 아닌 파일을 가리킵니다. 또는 파일 매핑을 요청했지만 `fd`가 읽기용으로 열려 있지 않습니다. 또는 `MAP_SHARED`를 요청했고 `PROT_WRITE`가 설정되어 있지만 `fd`가 읽기/쓰기(`O_RDWR`) 모드로 열려 있지 않습니다. 또는 `PROT_WRITE`가 설정되어 있지만 파일이 추가 전용입니다.

-   `EAGAIN`

    파일이 잠겨 있거나, 너무 많은 메모리가 잠겨 있습니다([setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고).

-   `EBADF`

    `fd`가 유효한 파일 디스크립터가 아닙니다(그리고 `MAP_ANONYMOUS`가 설정되지 않았습니다).

-   `EEXIST`

    *flags*에 `MAP_FIXED_NOREPLACE`가 지정되었고, `addr`과 `length`가 나타내는 범위가 기존 매핑과 충돌합니다.

-   `EINVAL`

    `addr`, `length` 또는 `offset`이 적절하지 않습니다(예: 너무 크거나 페이지 경계에 정렬되어 있지 않음).

-   `EINVAL`

    (Linux 2.6.12부터) `length`가 0이었습니다.

-   `EINVAL`

    *flags*에 `MAP_PRIVATE`, `MAP_SHARED`, `MAP_SHARED_VALIDATE` 중 어느 것도 들어 있지 않았습니다.

-   `ENFILE`

    열린 파일의 총수에 대한 시스템 전체 제한에 도달했습니다.

-   `ENODEV`

    지정한 파일의 기반 파일 시스템이 메모리 매핑을 지원하지 않습니다.

-   `ENOMEM`

    사용할 수 있는 메모리가 없습니다.

-   `ENOMEM`

    프로세스의 최대 매핑 수를 초과하게 됩니다. 이 오류는 `munmap()`에서도 기존 매핑의 중간에 있는 영역의 매핑을 해제할 때 발생할 수 있습니다. 매핑이 해제되는 영역의 양쪽에 더 작은 매핑 두 개가 생기기 때문입니다.

-   `ENOMEM`

    (Linux 4.7부터) [getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html)에 설명된 프로세스의 `RLIMIT_DATA` 제한을 초과하게 됩니다.

-   `EOVERFLOW`

    32비트 아키텍처에서 대용량 파일 확장을 함께 사용하는 경우(즉, 64비트 `off_t`를 사용하는 경우), `length`에 사용되는 페이지 수와 `offset`에 사용되는 페이지 수를 더한 값이 *unsigned long*(32비트)을 오버플로하게 됩니다.

-   `EPERM`

    *prot* 인수가 `PROT_EXEC`를 요청하지만, 매핑된 영역이 no-exec로 마운트된 파일 시스템의 파일에 속합니다.

-   `EPERM`

    파일 봉인(seal)에 의해 작업이 금지되었습니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.

-   `EPERM`

    `MAP_HUGETLB` 플래그가 지정되었지만, 호출자에게 특권이 없었고(`CAP_IPC_LOCK` 기능 권한이 없었고) `sysctl_hugetlb_shm_group` 그룹의 구성원이 아닙니다. `/proc/sys/vm/sysctl_hugetlb_shm_group`의 설명을 참고하세요.

-   `ETXTBSY`

    `MAP_DENYWRITE`가 설정되었지만 `fd`로 지정한 객체가 쓰기용으로 열려 있습니다.

매핑된 영역을 사용하면 다음 시그널이 발생할 수 있습니다.

-   `SIGSEGV`

    읽기 전용으로 매핑된 영역에 쓰기를 시도했습니다.

-   `SIGBUS`

    매핑된 파일의 끝을 넘어서는 버퍼 페이지에 접근을 시도했습니다. 크기가 페이지 크기의 배수가 아닌 매핑된 파일의 끝에 해당하는 페이지의 바이트를 어떻게 처리하는지에 대한 설명은 "참고 사항"을 참고하세요.

## 속성

이 절에서 사용하는 용어에 대한 설명은 [attributes(7)](https://man7.org/linux/man-pages/man7/attributes.7.html)를 참고하세요.

| 인터페이스 | 속성 | 값 |
| --- | --- | --- |
| `mmap()`, `munmap()` | 스레드 안전성 | MT-Safe |

## 표준 준수

POSIX.1-2001, POSIX.1-2008, SVr4, 4.4BSD.

`mmap()`, [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html), `munmap()`을 사용할 수 있는 POSIX 시스템에서는 `<unistd.h>`에 `_POSIX_MAPPED_FILES`가 0보다 큰 값으로 정의되어 있습니다. ([sysconf(3)](https://man7.org/linux/man-pages/man3/sysconf.3.html)도 참고하세요.)

## 참고 사항

`mmap()`으로 매핑된 메모리는 [fork(2)](fork.2.md)를 거쳐도 같은 속성으로 유지됩니다.

파일은 페이지 크기의 배수로 매핑됩니다. 크기가 페이지 크기의 배수가 아닌 파일의 경우, 매핑 끝에 있는 부분 페이지의 나머지 바이트는 매핑될 때 0으로 채워지며, 그 영역에 대한 수정은 파일에 기록되지 않습니다. 매핑의 기반 파일 크기를 변경했을 때 파일에 추가되거나 제거된 영역에 해당하는 페이지에 미치는 효과는 명시되어 있지 않습니다.

일부 하드웨어 아키텍처(예: i386)에서는 `PROT_WRITE`가 `PROT_READ`를 의미합니다. `PROT_READ`가 `PROT_EXEC`를 의미하는지는 아키텍처에 따라 다릅니다. 이식 가능한 프로그램은 새 매핑에 있는 코드를 실행하려면 항상 `PROT_EXEC`를 설정해야 합니다.

매핑을 만드는 이식성 있는 방법은 `addr`을 0(NULL)으로 지정하고 *flags*에서 `MAP_FIXED`를 생략하는 것입니다. 이 경우 시스템이 매핑의 주소를 선택합니다. 주소는 기존 매핑과 충돌하지 않도록 선택되며 0이 되지 않습니다. `MAP_FIXED` 플래그를 지정하고 `addr`이 0(NULL)이면 매핑된 주소는 0(NULL)이 됩니다.

특정 *flags* 상수는 적절한 기능 테스트 매크로가 (기본적으로 정의되는 경우를 포함해) 정의된 경우에만 정의됩니다. glibc 2.19 이상에서는 `_DEFAULT_SOURCE`, glibc 2.19 이하에서는 `_BSD_SOURCE` 또는 `_SVID_SOURCE`입니다. (`_GNU_SOURCE`를 사용해도 충분하며, 이 플래그들은 모두 Linux 고유이므로 그 매크로를 구체적으로 요구하는 편이 더 논리적이었을 것입니다.) 관련 플래그는 `MAP_32BIT`, `MAP_ANONYMOUS`(와 동의어 `MAP_ANON`), `MAP_DENYWRITE`, `MAP_EXECUTABLE`, `MAP_FILE`, `MAP_GROWSDOWN`, `MAP_HUGETLB`, `MAP_LOCKED`, `MAP_NONBLOCK`, `MAP_NORESERVE`, `MAP_POPULATE`, `MAP_STACK`입니다.

애플리케이션은 [mincore(2)](https://man7.org/linux/man-pages/man2/mincore.2.html)를 사용해 매핑의 어느 페이지가 현재 버퍼/페이지 캐시에 상주하는지 알아낼 수 있습니다.

### MAP_FIXED를 안전하게 사용하기

`MAP_FIXED`를 안전하게 사용하는 유일한 방법은 `addr`과 `length`로 지정한 주소 범위가 이전에 다른 매핑을 사용해 예약된 경우입니다. 그렇지 않으면 `MAP_FIXED`의 사용은 위험합니다. 기존 매핑을 강제로 제거하므로 멀티스레드 프로세스가 자신의 주소 공간을 쉽게 손상시킬 수 있기 때문입니다.

예를 들어 스레드 A가 `MAP_FIXED`를 사용해 매핑할 수 있는 미사용 주소 범위를 찾으려고 `/proc/<pid>/maps`를 살펴보는 동안, 스레드 B가 동시에 같은 주소 범위의 일부 또는 전부를 획득한다고 가정합시다. 스레드 A가 이후 `mmap(MAP_FIXED)`를 사용하면 사실상 스레드 B가 만든 매핑을 덮어쓰게 됩니다. 이 시나리오에서 스레드 B가 매핑을 직접 만들 필요는 없습니다. 내부적으로 [dlopen(3)](https://man7.org/linux/man-pages/man3/dlopen.3.html)을 사용해 다른 공유 라이브러리를 적재하는 라이브러리 호출을 하기만 해도 충분합니다. [dlopen(3)](https://man7.org/linux/man-pages/man3/dlopen.3.html) 호출은 라이브러리를 프로세스의 주소 공간에 매핑합니다. 게다가 거의 모든 라이브러리 호출은 이 기법을 사용하거나 단순히 메모리를 할당해 주소 공간에 메모리 매핑을 추가하는 방식으로 구현될 수 있습니다. 예로는 [brk(2)](https://man7.org/linux/man-pages/man2/brk.2.html), [malloc(3)](https://man7.org/linux/man-pages/man3/malloc.3.html), [pthread_create(3)](https://man7.org/linux/man-pages/man3/pthread_create.3.html), PAM 라이브러리 <http://www.linux-pam.org>가 있습니다.

Linux 4.17부터 멀티스레드 프로그램은 기존 매핑으로 예약되지 않은 고정 주소에 매핑을 만들려고 할 때 `MAP_FIXED_NOREPLACE` 플래그를 사용해 위에서 설명한 위험을 피할 수 있습니다.

### 파일 기반 매핑의 타임스탬프 변경

파일 기반 매핑의 경우, 매핑된 파일의 `st_atime` 필드는 `mmap()`과 그에 해당하는 매핑 해제 사이의 어느 시점에나 갱신될 수 있습니다. 아직 갱신되지 않았다면 매핑된 페이지를 처음 참조할 때 이 필드가 갱신됩니다.

`PROT_WRITE`와 `MAP_SHARED`로 매핑된 파일의 `st_ctime`과 `st_mtime` 필드는 매핑된 영역에 쓴 뒤, 그리고 이후에 `MS_SYNC`나 `MS_ASYNC` 플래그를 사용한 [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html)가 있다면 그 전에 갱신됩니다.

### 거대 페이지(Huge TLB) 매핑

거대 페이지를 사용하는 매핑의 경우 `mmap()`과 `munmap()`의 인수에 대한 요구 사항이 시스템 고유 페이지 크기를 사용하는 매핑의 요구 사항과 약간 다릅니다.

`mmap()`의 경우 `offset`은 기반 거대 페이지 크기의 배수여야 합니다. 시스템은 `length`를 기반 거대 페이지 크기의 배수가 되도록 자동으로 정렬합니다.

`munmap()`의 경우 `addr`과 `length`는 모두 기반 거대 페이지 크기의 배수여야 합니다.

### C 라이브러리와 커널의 차이

이 페이지는 glibc `mmap()` 래퍼 함수가 제공하는 인터페이스를 설명합니다. 원래 이 함수는 같은 이름의 시스템 콜을 호출했습니다. 커널 2.4부터 그 시스템 콜은 [mmap2(2)](https://man7.org/linux/man-pages/man2/mmap2.2.html)로 대체되었으며, 오늘날 glibc `mmap()` 래퍼 함수는 적절히 조정된 `offset` 값으로 [mmap2(2)](https://man7.org/linux/man-pages/man2/mmap2.2.html)를 호출합니다.

## 버그

Linux에는 위의 `MAP_NORESERVE`에서 암시한 것과 같은 보장이 없습니다. 기본적으로 시스템의 메모리가 부족해지면 어떤 프로세스든 언제라도 종료될 수 있습니다.

2.6.7 이전 커널에서 `MAP_POPULATE` 플래그는 *prot*가 `PROT_NONE`으로 지정된 경우에만 효과가 있습니다.

SUSv3는 `length`가 0이면 `mmap()`이 실패해야 한다고 명시합니다. 하지만 2.6.12 이전 커널에서는 이 경우 `mmap()`이 성공했습니다. 매핑은 생성되지 않고 호출은 `addr`을 반환했습니다. 커널 2.6.12부터 이 경우 `mmap()`은 `EINVAL` 오류로 실패합니다.

POSIX는 시스템이 객체 끝에 있는 부분 페이지를 항상 0으로 채워야 하며, 객체의 끝을 넘어선 수정 사항을 절대 기록하지 않는다고 명시합니다. Linux에서는 객체의 끝 뒤에 있는 그런 부분 페이지에 데이터를 쓰면, 파일을 닫고 매핑을 해제한 뒤에도 데이터가 페이지 캐시에 남습니다. 또한 데이터가 파일 자체에 기록되는 일은 없지만 이후의 매핑에서 수정된 내용이 보일 수 있습니다. 경우에 따라 매핑을 해제하기 전에 [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html)를 호출해 이를 해결할 수 있습니다. 하지만 [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html)에서는(예: [shm_overview(7)](https://man7.org/linux/man-pages/man7/shm_overview.7.html)에 문서화된 POSIX 공유 메모리 인터페이스를 사용할 때) 이 방법이 통하지 않습니다.

## 예제

다음 프로그램은 첫 번째 명령줄 인수에 지정한 파일의 일부를 표준 출력으로 출력합니다. 출력할 바이트 범위는 두 번째와 세 번째 명령줄 인수의 오프셋과 길이 값으로 지정합니다. 이 프로그램은 파일의 필요한 페이지에 대한 메모리 매핑을 만든 다음 [write(2)](write.2.md)를 사용해 원하는 바이트를 출력합니다.

### 프로그램 소스

```c
#include <sys/mman.h>
#include <sys/stat.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

#define handle_error(msg) \
    do { perror(msg); exit(EXIT_FAILURE); } while (0)

int
main(int argc, char *argv[])
{
    char *addr;
    int fd;
    struct stat sb;
    off_t offset, pa_offset;
    size_t length;
    ssize_t s;

    if (argc < 3 || argc > 4) {
        fprintf(stderr, "%s file offset [length]\n", argv[0]);
        exit(EXIT_FAILURE);
    }

    fd = open(argv[1], O_RDONLY);
    if (fd == -1)
        handle_error("open");

    if (fstat(fd, &sb) == -1)           /* To obtain file size */
        handle_error("fstat");

    offset = atoi(argv[2]);
    pa_offset = offset & ~(sysconf(_SC_PAGE_SIZE) - 1);
        /* offset for mmap() must be page aligned */

    if (offset >= sb.st_size) {
        fprintf(stderr, "offset is past end of file\n");
        exit(EXIT_FAILURE);
    }

    if (argc == 4) {
        length = atoi(argv[3]);
        if (offset + length > sb.st_size)
            length = sb.st_size - offset;
                /* Can't display bytes past end of file */

    } else {    /* No length arg ==> display to end of file */
        length = sb.st_size - offset;
    }

    addr = mmap(NULL, length + offset - pa_offset, PROT_READ,
                MAP_PRIVATE, fd, pa_offset);
    if (addr == MAP_FAILED)
        handle_error("mmap");

    s = write(STDOUT_FILENO, addr + offset - pa_offset, length);
    if (s != length) {
        if (s == -1)
            handle_error("write");

        fprintf(stderr, "partial write");
        exit(EXIT_FAILURE);
    }

    munmap(addr, length + offset - pa_offset);
    close(fd);

    exit(EXIT_SUCCESS);
}
```

## 함께 보기

[ftruncate(2)](https://man7.org/linux/man-pages/man2/ftruncate.2.html), [getpagesize(2)](https://man7.org/linux/man-pages/man2/getpagesize.2.html), [memfd_create(2)](https://man7.org/linux/man-pages/man2/memfd_create.2.html), [mincore(2)](https://man7.org/linux/man-pages/man2/mincore.2.html), [mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html), [mmap2(2)](https://man7.org/linux/man-pages/man2/mmap2.2.html), [mprotect(2)](https://man7.org/linux/man-pages/man2/mprotect.2.html), [mremap(2)](https://man7.org/linux/man-pages/man2/mremap.2.html), [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html), [remap_file_pages(2)](https://man7.org/linux/man-pages/man2/remap_file_pages.2.html), [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html), [shmat(2)](https://man7.org/linux/man-pages/man2/shmat.2.html), [userfaultfd(2)](https://man7.org/linux/man-pages/man2/userfaultfd.2.html), [shm_open(3)](https://man7.org/linux/man-pages/man3/shm_open.3.html), [shm_overview(7)](https://man7.org/linux/man-pages/man7/shm_overview.7.html)

[proc(5)](proc.5.md)에 있는 다음 파일의 설명: `/proc/[pid]/maps`, `/proc/[pid]/map_files`, `/proc/[pid]/smaps`.

B.O. Gallmeister, POSIX.4, O'Reilly, 128–129쪽 및 389–391쪽.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
mmap(2) 2021-03-22
https://man7.org/linux/man-pages/man2/mmap.2.html

Copyright (C) 1996 Andries Brouwer <aeb@cwi.nl>
and Copyright (C) 2006, 2007 Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified 1997-01-31 by Eric S. Raymond <esr@thyrsus.com>
Modified 2000-03-25 by Jim Van Zandt <jrv@vanzandt.mv.com>
Modified 2001-10-04 by John Levon <moz@compsoc.man.ac.uk>
Modified 2003-02-02 by Andi Kleen <ak@muc.de>
Modified 2003-05-21 by Michael Kerrisk <mtk.manpages@gmail.com>
MAP_LOCKED works from 2.5.37
Modified 2004-06-17 by Michael Kerrisk <mtk.manpages@gmail.com>
Modified 2004-09-11 by aeb
Modified 2004-12-08, from Eric Estievenart <eric.estievenart@free.fr>
Modified 2004-12-08, mtk, formatting tidy-ups
Modified 2006-12-04, mtk, various parts rewritten
2007-07-10, mtk, Added an example program.
2008-11-18, mtk, document MAP_STACK
```
