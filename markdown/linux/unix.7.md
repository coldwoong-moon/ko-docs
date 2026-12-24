<!-- 원문: https://man7.org/linux/man-pages/man7/unix.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# unix(7)

## 이름

unix - 로컬 프로세스 간 통신을 위한 소켓

## 개요

```c
#include <sys/socket.h>
#include <sys/un.h>

unix_socket = socket(AF_UNIX, type, 0);
error = socketpair(AF_UNIX, type, 0, int *sv);
```

## 설명

`AF_UNIX`(`AF_LOCAL`이라고도 함) 소켓 패밀리는 같은 시스템에 있는 프로세스 사이에서 효율적으로 통신하는 데 사용됩니다. 전통적으로 UNIX 도메인 소켓은 이름이 없거나, (소켓 유형으로 표시된) 파일 시스템 경로 이름에 바인드될 수 있습니다. Linux는 파일 시스템과 독립적인 추상 네임스페이스도 지원합니다.

UNIX 도메인에서 유효한 소켓 유형은 다음과 같습니다. `SOCK_STREAM`은 스트림 지향 소켓입니다. `SOCK_DGRAM`은 메시지 경계를 보존하는 데이터그램 지향 소켓입니다(대부분의 UNIX 구현에서처럼 UNIX 도메인 데이터그램 소켓은 항상 신뢰할 수 있으며 데이터그램의 순서를 바꾸지 않습니다). (Linux 2.6.4부터) `SOCK_SEQPACKET`은 연결 지향이고, 메시지 경계를 보존하며, 보낸 순서대로 메시지를 전달하는 순차 패킷 소켓입니다.

UNIX 도메인 소켓은 보조 데이터를 사용해 파일 디스크립터나 프로세스 자격 증명을 다른 프로세스에 전달하는 것을 지원합니다.

### 주소 형식

UNIX 도메인 소켓 주소는 다음 구조체로 표현됩니다.

```c
struct sockaddr_un {
    sa_family_t sun_family;               /* AF_UNIX */
    char        sun_path[108];            /* Pathname */
};
```

`sun_family` 필드에는 항상 `AF_UNIX`가 들어 있습니다. Linux에서 `sun_path`의 크기는 108바이트입니다. 아래의 "참고 사항"도 참고하세요.

여러 시스템 콜(예: [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html))은 `sockaddr_un` 인수를 입력으로 받습니다. 다른 일부 시스템 콜(예: [getsockname(2)](https://man7.org/linux/man-pages/man2/getsockname.2.html), [getpeername(2)](https://man7.org/linux/man-pages/man2/getpeername.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html))은 이 유형의 인수를 반환합니다.

`sockaddr_un` 구조체에서는 세 가지 유형의 주소가 구분됩니다.

-   *pathname*: UNIX 도메인 소켓은 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 사용해 널로 끝나는 파일 시스템 경로 이름에 바인드할 수 있습니다. 경로 이름 소켓의 주소가 (위에서 언급한 시스템 콜 중 하나에 의해) 반환되면 그 길이는 다음과 같고,

    ```text
    offsetof(struct sockaddr_un, sun_path) + strlen(sun_path) + 1
    ```

    `sun_path`에는 널로 끝나는 경로 이름이 들어 있습니다. (Linux에서 위의 `offsetof()` 표현식은 `sizeof(sa_family_t)`와 같은 값이 되지만, 다른 일부 구현은 `sun_path` 앞에 다른 필드를 포함하므로 `offsetof()` 표현식이 주소 구조체의 크기를 더 이식성 있게 나타냅니다.)

    경로 이름 소켓에 대한 자세한 내용은 아래를 참고하세요.

-   *unnamed*: [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)를 사용해 경로 이름에 바인드하지 않은 스트림 소켓에는 이름이 없습니다. 마찬가지로 [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html)로 만든 두 소켓에도 이름이 없습니다. 이름 없는 소켓의 주소가 반환되면 그 길이는 `sizeof(sa_family_t)`이며, `sun_path`를 검사해서는 안 됩니다.

-   *abstract*: 추상 소켓 주소는 `sun_path[0]`이 널 바이트('\\0')라는 사실로 (경로 이름 소켓과) 구분됩니다. 이 네임스페이스에서 소켓의 주소는 주소 구조체의 지정된 길이에 포함되는 `sun_path`의 추가 바이트로 주어집니다. (이름에 있는 널 바이트는 특별한 의미가 없습니다.) 이 이름은 파일 시스템 경로 이름과 아무 관련이 없습니다. 추상 소켓의 주소가 반환되면 반환된 *addrlen*은 `sizeof(sa_family_t)`보다 크고(즉, 2보다 크고), 소켓의 이름은 `sun_path`의 처음 `(addrlen - sizeof(sa_family_t))`바이트에 들어 있습니다.

### 경로 이름 소켓

소켓을 경로 이름에 바인드할 때는 이식성을 극대화하고 코딩을 쉽게 하기 위해 몇 가지 규칙을 지켜야 합니다.

-   `sun_path`의 경로 이름은 널로 끝나야 합니다.

-   종료 널 바이트를 포함한 경로 이름의 길이는 `sun_path`의 크기를 초과하지 않아야 합니다.

-   이를 감싸는 `sockaddr_un` 구조체를 설명하는 *addrlen* 인수의 값은 최소한 다음과 같아야 합니다.

    ```text
    offsetof(struct sockaddr_un, sun_path)+strlen(addr.sun_path)+1
    ```

    또는 더 간단히 *addrlen*을 `sizeof(struct sockaddr_un)`으로 지정할 수 있습니다.

위 규칙을 따르지 않는 UNIX 도메인 소켓 주소를 처리하는 방식은 구현마다 차이가 있습니다. 예를 들어 일부(전부는 아님) 구현은 제공된 `sun_path`에 널 종료 문자가 없으면 이를 덧붙입니다.

이식 가능한 애플리케이션을 작성할 때는 일부 구현의 `sun_path`가 92바이트로 짧다는 점을 염두에 두세요.

여러 시스템 콜([accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [getsockname(2)](https://man7.org/linux/man-pages/man2/getsockname.2.html), [getpeername(2)](https://man7.org/linux/man-pages/man2/getpeername.2.html))은 소켓 주소 구조체를 반환합니다. UNIX 도메인 소켓에 적용할 때, 호출에 제공하는 값-결과 인수 *addrlen*은 위와 같이 초기화해야 합니다. 반환될 때 이 인수는 주소 구조체의 *실제* 크기를 나타내도록 설정됩니다. 호출자는 이 인수에 반환된 값을 확인해야 합니다. 출력값이 입력값을 초과하면 `sun_path`에 널 종료 문자가 있다는 보장이 없습니다. ("버그"를 참고하세요.)

### 경로 이름 소켓의 소유권과 권한

Linux 구현에서 경로 이름 소켓은 자신이 있는 디렉터리의 권한을 따릅니다. 프로세스에 소켓을 만들 디렉터리에 대한 쓰기 및 검색(실행) 권한이 없으면 새 소켓을 만들 수 없습니다.

Linux에서 스트림 소켓 객체에 연결하려면 그 소켓에 대한 쓰기 권한이 필요하며, 데이터그램 소켓에 데이터그램을 보낼 때도 마찬가지로 그 소켓에 대한 쓰기 권한이 필요합니다. POSIX는 소켓 파일에 대한 권한의 효과를 언급하지 않으며, 일부 시스템(예: 오래된 BSD)에서는 소켓 권한이 무시됩니다. 이식 가능한 프로그램은 보안을 위해 이 기능에 의존하지 않아야 합니다.

새 소켓을 만들 때 소켓 파일의 소유자와 그룹은 일반적인 규칙에 따라 설정됩니다. 소켓 파일에는 프로세스 [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)로 꺼진 것을 제외한 모든 권한이 활성화됩니다.

경로 이름 소켓의 소유자, 그룹, 권한은 ([chown(2)](https://man7.org/linux/man-pages/man2/chown.2.html)과 [chmod(2)](https://man7.org/linux/man-pages/man2/chmod.2.html)를 사용해) 변경할 수 있습니다.

### 추상 소켓

소켓 권한은 추상 소켓에는 의미가 없습니다. 프로세스 [umask(2)](https://man7.org/linux/man-pages/man2/umask.2.html)는 추상 소켓을 바인드할 때 효과가 없으며, ([fchown(2)](https://man7.org/linux/man-pages/man2/fchown.2.html)과 [fchmod(2)](https://man7.org/linux/man-pages/man2/fchmod.2.html)를 통해) 객체의 소유권과 권한을 변경해도 소켓의 접근성에 영향을 주지 않습니다.

추상 소켓은 소켓에 대한 열린 참조가 모두 닫히면 자동으로 사라집니다.

추상 소켓 네임스페이스는 이식성이 없는 Linux 확장입니다.

### 소켓 옵션

역사적인 이유로 이 소켓 옵션들은 `AF_UNIX` 고유인데도 `SOL_SOCKET` 유형으로 지정합니다. 소켓 패밀리로 `SOL_SOCKET`을 지정해 [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)로 설정하고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)로 읽을 수 있습니다.

-   `SO_PASSCRED`

    이 소켓 옵션을 활성화하면 이후 받는 각 메시지의 `SCM_CREDENTIALS ancillary` 메시지로 보내는 프로세스의 자격 증명을 받게 됩니다. 반환되는 자격 증명은 보내는 쪽이 `SCM_CREDENTIALS`를 사용해 지정한 것이거나, 보내는 쪽이 `SCM_CREDENTIALS` 보조 데이터를 지정하지 않은 경우 보내는 쪽의 PID, 실제 사용자 ID, 실제 그룹 ID가 포함된 기본값입니다.

    이 옵션이 설정되어 있고 소켓이 아직 연결되지 않았으면, 추상 네임스페이스에 고유한 이름이 자동으로 생성됩니다.

    [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)의 인수로 주어지고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 결과로 반환되는 값은 정수 불리언 플래그입니다.

-   `SO_PASSSEC`

    상대 소켓의 SELinux 보안 레이블을 `SCM_SECURITY` 유형의 보조 메시지로 받을 수 있게 합니다(아래 참고).

    [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)의 인수로 주어지고 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 결과로 반환되는 값은 정수 불리언 플래그입니다.

    `SO_PASSSEC` 옵션은 Linux 2.6.18부터 UNIX 도메인 데이터그램 소켓에 지원되며, UNIX 도메인 스트림 소켓에 대한 지원은 Linux 4.2에서 추가되었습니다.

-   `SO_PEEK_OFF`

    [socket(7)](socket.7.md)을 참고하세요.

-   `SO_PEERCRED`

    이 읽기 전용 소켓 옵션은 이 소켓에 연결된 상대 프로세스의 자격 증명을 반환합니다. 반환되는 자격 증명은 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)나 [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html)를 호출한 시점에 유효했던 것입니다.

    [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 인수는 *ucred* 구조체에 대한 포인터입니다. `<sys/socket.h>`에서 이 구조체의 정의를 얻으려면 `_GNU_SOURCE` 기능 테스트 매크로를 정의하세요.

    이 옵션은 연결된 `AF_UNIX` 스트림 소켓과, [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html)를 사용해 만든 `AF_UNIX` 스트림 및 데이터그램 소켓 쌍에만 사용할 수 있습니다.

-   `SO_PEERSEC`

    이 읽기 전용 소켓 옵션은 이 소켓에 연결된 상대 소켓의 보안 컨텍스트를 반환합니다. 기본적으로 이는 정책이나 필요한 권한이 있는 프로세스가 재정의하지 않는 한, 상대 소켓을 만든 프로세스의 보안 컨텍스트와 같습니다.

    [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)의 인수는 보안 컨텍스트 문자열이 복사될, 지정된 바이트 길이의 버퍼에 대한 포인터입니다. 버퍼 길이가 보안 컨텍스트 문자열의 길이보다 작으면 [getsockopt(2)](https://man7.org/linux/man-pages/man2/getsockopt.2.html)은 -1을 반환하고, `errno`를 `ERANGE`로 설정하며, *optlen*을 통해 필요한 길이를 반환합니다. 호출자는 처음에 버퍼에 최소 `NAME_MAX`바이트를 할당해야 하지만, 이것으로 충분하다는 보장은 없습니다. 버퍼 크기를 반환된 길이로 조정하고 다시 시도해야 할 수 있습니다.

    보안 컨텍스트 문자열은 반환된 길이에 종료 널 문자를 포함할 수 있지만, 그렇다는 보장은 없습니다. 보안 컨텍스트 "foo"는 길이가 3인 {'f','o','o'}나 길이가 4인 {'f','o','o','\\0'}으로 표현될 수 있으며, 이 둘은 서로 바꿔 쓸 수 있는 것으로 간주됩니다. 이 문자열은 출력 가능하고, 끝이 아닌 곳에 널 문자가 들어 있지 않으며, 인코딩은 명시되어 있지 않습니다(특히 ASCII나 UTF-8이라는 보장이 없습니다).

    `AF_UNIX` 주소 패밀리의 소켓에 대한 이 옵션의 사용은 연결된 스트림 소켓의 경우 Linux 2.6.2부터 지원되며, Linux 4.18부터는 [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html)를 사용해 만든 스트림 및 데이터그램 소켓 쌍에도 지원됩니다.

### 자동 바인드 기능

[bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html) 호출이 *addrlen*을 `sizeof(sa_family_t)`로 지정하거나, 주소에 명시적으로 바인드되지 않은 소켓에 `SO_PASSCRED` 소켓 옵션이 지정되면, 소켓은 추상 주소에 자동으로 바인드됩니다. 이 주소는 널 바이트와 그 뒤에 오는 문자 집합 `[0-9a-f]`의 5바이트로 구성됩니다. 따라서 자동 바인드 주소는 2^20개로 제한됩니다. (자동 바인드 기능이 추가된 Linux 2.1.15부터는 8바이트가 사용되었으므로 제한은 자동 바인드 주소 2^32개였습니다. 5바이트로의 변경은 Linux 2.3.15에서 이루어졌습니다.)

### 소켓 API

다음 문단에서는 Linux의 UNIX 도메인 소켓에 대한 소켓 API의 도메인별 세부 사항과 지원되지 않는 기능을 설명합니다.

UNIX 도메인 소켓은 대역 외 데이터([send(2)](https://man7.org/linux/man-pages/man2/send.2.html)와 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)의 `MSG_OOB` 플래그)의 전송을 지원하지 않습니다.

[send(2)](https://man7.org/linux/man-pages/man2/send.2.html)의 `MSG_MORE` 플래그는 UNIX 도메인 소켓에서 지원되지 않습니다.

Linux 3.4 이전에는 UNIX 도메인 소켓에서 [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html)의 *flags* 인수에 `MSG_TRUNC`를 사용하는 것이 지원되지 않았습니다.

`SO_SNDBUF` 소켓 옵션은 UNIX 도메인 소켓에 효과가 있지만, `SO_RCVBUF` 옵션은 효과가 없습니다. 데이터그램 소켓의 경우 `SO_SNDBUF` 값은 나가는 데이터그램의 크기에 상한을 둡니다. 이 제한은 두 배로 늘린([socket(7)](socket.7.md) 참고) 옵션 값에서 오버헤드에 사용되는 32바이트를 뺀 값으로 계산됩니다.

### 보조 메시지

보조 데이터는 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)와 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)를 사용해 보내고 받습니다. 역사적인 이유로 아래에 나열된 보조 메시지 유형은 `AF_UNIX` 고유인데도 `SOL_SOCKET` 유형으로 지정합니다. 이를 보내려면 struct *cmsghdr*의 `cmsg_level` 필드를 `SOL_SOCKET`으로, `cmsg_type` 필드를 해당 유형으로 설정합니다. 자세한 내용은 [cmsg(3)](https://man7.org/linux/man-pages/man3/cmsg.3.html)를 참고하세요.

-   `SCM_RIGHTS`

    열린 파일 디스크립터의 집합을 보내거나 다른 프로세스에서 받습니다. 데이터 부분에는 파일 디스크립터의 정수 배열이 들어 있습니다.

    흔히 이 작업을 다른 프로세스에 "파일 디스크립터를 전달한다"고 합니다. 하지만 더 정확히 말하면 전달되는 것은 열린 파일 기술에 대한 참조이며([open(2)](open.2.md) 참고), 받는 프로세스에서는 다른 파일 디스크립터 번호가 사용될 가능성이 큽니다. 의미상 이 작업은 파일 디스크립터를 다른 프로세스의 파일 디스크립터 테이블로 복제([dup(2)](https://man7.org/linux/man-pages/man2/dup.2.html))하는 것과 같습니다.

    파일 디스크립터가 들어 있는 보조 데이터를 받는 데 사용한 버퍼가 너무 작으면(또는 없으면), 보조 데이터는 잘리고(또는 폐기되고) 초과한 파일 디스크립터는 받는 프로세스에서 자동으로 닫힙니다.

    보조 데이터로 받은 파일 디스크립터의 수 때문에 프로세스가 `RLIMIT_NOFILE` 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)을 초과하게 되면, 초과한 파일 디스크립터는 받는 프로세스에서 자동으로 닫힙니다.

    커널 상수 `SCM_MAX_FD`는 배열에 있는 파일 디스크립터 수의 제한을 정의합니다. 이 제한보다 큰 배열을 보내려고 하면 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)가 `EINVAL` 오류로 실패합니다. `SCM_MAX_FD`의 값은 253입니다(2.6.38 이전 커널에서는 255).

-   `SCM_CREDENTIALS`

    UNIX 자격 증명을 보내거나 받습니다. 이는 인증에 사용할 수 있습니다. 자격 증명은 *struct ucred* 보조 메시지로 전달됩니다. 이 구조체는 `<sys/socket.h>`에 다음과 같이 정의되어 있습니다.

    ```c
    struct ucred {
        pid_t pid;    /* Process ID of the sending process */
        uid_t uid;    /* User ID of the sending process */
        gid_t gid;    /* Group ID of the sending process */
    };
    ```

    glibc 2.8부터 이 구조체의 정의를 얻으려면 (*어떤* 헤더 파일이든 포함하기 전에) `_GNU_SOURCE` 기능 테스트 매크로를 정의해야 합니다.

    보내는 쪽이 지정한 자격 증명은 커널이 확인합니다. 특권 프로세스는 자신의 것과 일치하지 않는 값을 지정할 수 있습니다. 보내는 쪽은 자신의 프로세스 ID(`CAP_SYS_ADMIN` 기능 권한이 있는 경우는 예외이며, 이때는 기존의 어떤 프로세스의 PID든 지정할 수 있음), 자신의 실제 사용자 ID, 유효 사용자 ID 또는 저장된 set-user-ID(`CAP_SETUID`가 있는 경우는 예외), 그리고 자신의 실제 그룹 ID, 유효 그룹 ID 또는 저장된 set-group-ID(`CAP_SETGID`가 있는 경우는 예외)를 지정해야 합니다.

    *struct ucred* 메시지를 받으려면 소켓에서 `SO_PASSCRED` 옵션을 활성화해야 합니다.

-   `SCM_SECURITY`

    상대 소켓의 SELinux 보안 컨텍스트(보안 레이블)를 받습니다. 받은 보조 데이터는 보안 컨텍스트가 들어 있는, 널로 끝나는 문자열입니다. 받는 쪽은 이 데이터를 위해 보조 메시지의 데이터 부분에 최소 `NAME_MAX`바이트를 할당해야 합니다.

    보안 컨텍스트를 받으려면 소켓에서 `SO_PASSSEC` 옵션을 활성화해야 합니다(위 참고).

[sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)로 보조 데이터를 보낼 때, 보내는 메시지에는 위의 각 유형의 항목을 하나씩만 포함할 수 있습니다.

보조 데이터를 보낼 때는 실제 데이터를 최소 1바이트 보내야 합니다. Linux에서 UNIX 도메인 스트림 소켓을 통해 보조 데이터를 성공적으로 보내려면 이것이 필수입니다. UNIX 도메인 데이터그램 소켓을 통해 보조 데이터를 보낼 때는 Linux에서 실제 데이터를 함께 보낼 필요가 없습니다. 하지만 이식 가능한 애플리케이션은 데이터그램 소켓을 통해 보조 데이터를 보낼 때도 실제 데이터를 최소 1바이트 포함해야 합니다.

스트림 소켓에서 받을 때 보조 데이터는 받는 데이터에 대해 일종의 장벽을 이룹니다. 예를 들어 보내는 쪽이 다음과 같이 전송한다고 가정합시다.

1.  4바이트의 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), 보조 데이터 없음.

2.  1바이트의 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), 보조 데이터 있음.

3.  4바이트의 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), 보조 데이터 없음.

이제 받는 쪽이 각각 20바이트 크기의 버퍼로 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html) 호출을 수행한다고 가정합시다. 첫 번째 호출은 두 번째 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html) 호출이 보낸 보조 데이터와 함께 5바이트의 데이터를 받습니다. 다음 호출은 나머지 4바이트의 데이터를 받습니다.

들어오는 보조 데이터를 받기 위해 할당한 공간이 너무 작으면, 보조 데이터는 제공된 버퍼에 들어갈 수 있는 헤더 수만큼으로 잘립니다(또는 `SCM_RIGHTS` 파일 디스크립터 목록의 경우 파일 디스크립터 목록이 잘릴 수 있습니다). 들어오는 보조 데이터를 위한 버퍼를 제공하지 않으면(즉, [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)에 제공한 *msghdr* 구조체의 `msg_control` 필드가 NULL이면) 들어오는 보조 데이터는 폐기됩니다. 두 경우 모두 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)가 반환하는 `msg.msg_flags` 값에 `MSG_CTRUNC` 플래그가 설정됩니다.

### ioctl

다음 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 호출은 `value`에 정보를 반환합니다. 올바른 구문은 다음과 같습니다.

```c
int value;
error = ioctl(unix_socket, ioctl_type, &value);
```

`ioctl_type`은 다음 중 하나일 수 있습니다.

-   `SIOCINQ`

    `SOCK_STREAM` 소켓의 경우 이 호출은 수신 버퍼에 있는 읽지 않은 바이트 수를 반환합니다. 소켓이 LISTEN 상태이면 안 되며, 그렇지 않으면 오류(`EINVAL`)가 반환됩니다. `SIOCINQ`는 `<linux/sockios.h>`에 정의되어 있습니다. 대신 `<sys/ioctl.h>`에 정의된 동의어 `FIONREAD`를 사용할 수 있습니다. `SOCK_DGRAM` 소켓의 경우 반환되는 값은 인터넷 도메인 데이터그램 소켓과 같습니다. [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html)를 참고하세요.

## 오류

-   `EADDRINUSE`

    지정한 로컬 주소가 이미 사용 중이거나 파일 시스템 소켓 객체가 이미 존재합니다.

-   `EBADF`

    이 오류는 UNIX 도메인 소켓을 통해 파일 디스크립터를 보조 데이터로 보낼 때(위의 `SCM_RIGHTS` 설명 참고) [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)에서 발생할 수 있으며, 보내는 파일 디스크립터 번호가 유효하지 않음(예: 열린 파일 디스크립터가 아님)을 나타냅니다.

-   `ECONNREFUSED`

    [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)에 지정한 원격 주소가 수신 대기 중인 소켓이 아니었습니다. 이 오류는 대상 경로 이름이 소켓이 아닌 경우에도 발생할 수 있습니다.

-   `ECONNRESET`

    원격 소켓이 예기치 않게 닫혔습니다.

-   `EFAULT`

    사용자 메모리 주소가 유효하지 않았습니다.

-   `EINVAL`

    잘못된 인수가 전달되었습니다. 흔한 원인은 전달된 주소의 `sun_type` 필드에 값 `AF_UNIX`를 지정하지 않았거나, 소켓이 적용한 작업에 유효하지 않은 상태였던 것입니다.

-   `EISCONN`

    이미 연결된 소켓에 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)를 호출했거나, 연결된 소켓에 대상 주소를 지정했습니다.

-   `ENOENT`

    [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html)에 지정한 원격 주소의 경로 이름이 존재하지 않았습니다.

-   `ENOMEM`

    메모리가 부족합니다.

-   `ENOTCONN`

    소켓 작업에 대상 주소가 필요하지만 소켓이 연결되어 있지 않습니다.

-   `EOPNOTSUPP`

    스트림 지향이 아닌 소켓에 스트림 작업을 호출했거나 대역 외 데이터 옵션을 사용하려고 했습니다.

-   `EPERM`

    보내는 쪽이 *struct ucred*에 유효하지 않은 자격 증명을 전달했습니다.

-   `EPIPE`

    스트림 소켓에서 원격 소켓이 닫혔습니다. 활성화되어 있으면 `SIGPIPE`도 전송됩니다. [send(2)](https://man7.org/linux/man-pages/man2/send.2.html)나 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)에 `MSG_NOSIGNAL` 플래그를 전달하면 이를 피할 수 있습니다.

-   `EPROTONOSUPPORT`

    전달된 프로토콜이 `AF_UNIX`가 아닙니다.

-   `EPROTOTYPE`

    원격 소켓이 로컬 소켓 유형과 일치하지 않습니다(`SOCK_DGRAM` 대 `SOCK_STREAM`).

-   `ESOCKTNOSUPPORT`

    알 수 없는 소켓 유형입니다.

-   `ESRCH`

    자격 증명이 들어 있는 보조 메시지(`SCM_CREDENTIALS`)를 보내는 동안, 호출자가 기존의 어떤 프로세스와도 일치하지 않는 PID를 지정했습니다.

-   `ETOOMANYREFS`

    이 오류는 UNIX 도메인 소켓을 통해 파일 디스크립터를 보조 데이터로 보낼 때(위의 `SCM_RIGHTS` 설명 참고) [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)에서 발생할 수 있습니다. "전송 중(in-flight)"인 파일 디스크립터의 수가 `RLIMIT_NOFILE` 자원 제한을 초과하고 호출자에게 `CAP_SYS_RESOURCE` 기능 권한이 없는 경우에 발생합니다. 전송 중인 파일 디스크립터란 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)를 사용해 보냈지만 받는 프로세스에서 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html)를 사용해 아직 받아들이지 않은 것입니다.

    이 오류는 메인라인 Linux 4.5부터(그리고 수정 사항이 백포트된 일부 이전 커널 버전에서) 진단됩니다. 이전 커널 버전에서는 각 파일 디스크립터를 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)로 보낸 다음, `RLIMIT_NOFILE` 자원 제한에 포함되지 않도록 그 파일 디스크립터를 닫는 방법으로 파일 디스크립터를 무제한으로 전송 중 상태에 둘 수 있었습니다.

다른 오류는 일반 소켓 계층이나, 파일 시스템 소켓 객체를 생성하는 동안 파일 시스템에서 발생할 수 있습니다. 자세한 내용은 해당 매뉴얼 페이지를 참고하세요.

## 버전

`SCM_CREDENTIALS`와 추상 네임스페이스는 Linux 2.2에서 도입되었으며 이식 가능한 프로그램에서는 사용하지 않아야 합니다. (일부 BSD 계열 시스템도 자격 증명 전달을 지원하지만 구현 세부 사항이 다릅니다.)

## 참고 사항

파일 이름이 있는 소켓에 바인드하면 파일 시스템에 소켓이 생성되며, 더 이상 필요하지 않을 때 호출자가 ([unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html)를 사용해) 삭제해야 합니다. 일반적인 UNIX의 닫힌 뒤 제거 의미가 적용됩니다. 소켓은 언제든지 unlink할 수 있으며, 마지막 참조가 닫힐 때 파일 시스템에서 최종적으로 제거됩니다.

`SOCK_STREAM` 소켓을 통해 파일 디스크립터나 자격 증명을 전달하려면, 같은 [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html)나 [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html) 호출에서 보조 데이터가 아닌 데이터를 최소 1바이트 보내거나 받아야 합니다.

UNIX 도메인 스트림 소켓은 대역 외 데이터라는 개념을 지원하지 않습니다.

## 버그

Linux는 소켓을 주소에 바인드할 때 `sun_path`에 널 종료 문자가 제공되지 않으면 이를 덧붙이는 구현 중 하나입니다. 대부분의 경우 이는 문제가 되지 않습니다. 소켓 주소를 가져오면 소켓을 바인드할 때 제공한 것보다 1바이트 길어집니다. 하지만 혼란스러운 동작이 생길 수 있는 경우가 하나 있습니다. 소켓을 바인드할 때 널이 아닌 바이트 108개를 제공하면, 널 종료 문자가 추가되면서 경로 이름의 길이가 `sizeof(sun_path)`를 넘게 됩니다. 결과적으로 (예를 들어 [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html)를 통해) 소켓 주소를 가져올 때, 가져오는 호출의 입력 *addrlen* 인수를 `sizeof(struct sockaddr_un)`으로 지정하면 반환된 주소 구조체의 `sun_path`에는 널 종료 문자가 *없습니다*.

또한 일부 구현은 소켓을 바인드할 때 널 종료 문자를 요구하지 않으며(`sun_path`의 길이를 결정하는 데 *addrlen* 인수를 사용함), 이런 구현에서 소켓 주소를 가져오면 `sun_path`에 널 종료 문자가 없습니다.

소켓 주소를 가져오는 애플리케이션은 경로 이름에 있는 유효한 바이트 수가 다음과 같다는 사실을 지켜, `sun_path`에 널 종료 문자가 없을 가능성을 (이식성 있게) 처리하도록 작성할 수 있습니다.

```text
strnlen(addr.sun_path, addrlen - offsetof(sockaddr_un, sun_path))
```

아니면 애플리케이션은 가져오기 전에 0으로 채운 `sizeof(struct sockaddr_un)+1` 크기의 버퍼를 할당해 소켓 주소를 가져올 수 있습니다. 가져오는 호출은 *addrlen*을 `sizeof(struct sockaddr_un)`으로 지정할 수 있으며, 추가된 0 바이트가 `sun_path`에 반환되는 문자열에 널 종료 문자가 있음을 보장합니다.

```c
void *addrp;

addrlen = sizeof(struct sockaddr_un);
addrp = malloc(addrlen + 1);
if (addrp == NULL)
    /* Handle error */ ;
memset(addrp, 0, addrlen + 1);

if (getsockname(sfd, (struct sockaddr *) addrp, &addrlen)) == -1)
    /* handle error */ ;

printf("sun_path = %s\n", ((struct sockaddr_un *) addrp)->sun_path);
```

경로 이름 소켓을 *만드는* 애플리케이션이 위의 *경로 이름 소켓*에서 설명한 규칙을 따른다는 것이 보장되면 이런 번잡함을 피할 수 있습니다.

## 예제

다음 코드는 로컬 프로세스 간 통신에 순차 패킷 소켓을 사용하는 방법을 보여 줍니다. 두 프로그램으로 구성됩니다. 서버 프로그램은 클라이언트 프로그램의 연결을 기다립니다. 클라이언트는 각 명령줄 인수를 별도의 메시지로 보냅니다. 서버는 들어오는 메시지를 정수로 취급해 더합니다. 클라이언트는 명령 문자열 "END"를 보냅니다. 서버는 클라이언트가 보낸 정수의 합이 들어 있는 메시지를 돌려보냅니다. 클라이언트는 합을 출력하고 종료합니다. 서버는 다음 클라이언트가 연결하기를 기다립니다. 서버를 중지하려면 명령줄 인수 "DOWN"을 지정해 클라이언트를 호출합니다.

다음 출력은 서버를 백그라운드에서 실행하고 클라이언트를 반복해서 실행하는 동안 기록한 것입니다. 서버 프로그램의 실행은 "DOWN" 명령을 받으면 끝납니다.

### 출력 예

```text
$ ./server &
[1] 25887
$ ./client 3 4
Result = 7
$ ./client 11 -5
Result = 6
$ ./client DOWN
Result = 0
[1]+  Done                    ./server
$
```

### 프로그램 소스

```c
/*
 * File connection.h
 */

#define SOCKET_NAME "/tmp/9Lq7BNBnBycd6nxy.socket"
#define BUFFER_SIZE 12

/*
 * File server.c
 */

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/un.h>
#include <unistd.h>
#include "connection.h"

int
main(int argc, char *argv[])
{
    struct sockaddr_un name;
    int down_flag = 0;
    int ret;
    int connection_socket;
    int data_socket;
    int result;
    char buffer[BUFFER_SIZE];

    /* Create local socket. */

    connection_socket = socket(AF_UNIX, SOCK_SEQPACKET, 0);
    if (connection_socket == -1) {
        perror("socket");
        exit(EXIT_FAILURE);
    }

    /*
     * For portability clear the whole structure, since some
     * implementations have additional (nonstandard) fields in
     * the structure.
     */

    memset(&name, 0, sizeof(name));

    /* Bind socket to socket name. */

    name.sun_family = AF_UNIX;
    strncpy(name.sun_path, SOCKET_NAME, sizeof(name.sun_path) - 1);

    ret = bind(connection_socket, (const struct sockaddr *) &name,
               sizeof(name));
    if (ret == -1) {
        perror("bind");
        exit(EXIT_FAILURE);
    }

    /*
     * Prepare for accepting connections. The backlog size is set
     * to 20. So while one request is being processed other requests
     * can be waiting.
     */

    ret = listen(connection_socket, 20);
    if (ret == -1) {
        perror("listen");
        exit(EXIT_FAILURE);
    }

    /* This is the main loop for handling connections. */

    for (;;) {

        /* Wait for incoming connection. */

        data_socket = accept(connection_socket, NULL, NULL);
        if (data_socket == -1) {
            perror("accept");
            exit(EXIT_FAILURE);
        }

        result = 0;
        for (;;) {

            /* Wait for next data packet. */

            ret = read(data_socket, buffer, sizeof(buffer));
            if (ret == -1) {
                perror("read");
                exit(EXIT_FAILURE);
            }

            /* Ensure buffer is 0-terminated. */

            buffer[sizeof(buffer) - 1] = 0;

            /* Handle commands. */

            if (!strncmp(buffer, "DOWN", sizeof(buffer))) {
                down_flag = 1;
                break;
            }

            if (!strncmp(buffer, "END", sizeof(buffer))) {
                break;
            }

            /* Add received summand. */

            result += atoi(buffer);
        }

        /* Send result. */

        sprintf(buffer, "%d", result);
        ret = write(data_socket, buffer, sizeof(buffer));
        if (ret == -1) {
            perror("write");
            exit(EXIT_FAILURE);
        }

        /* Close socket. */

        close(data_socket);

        /* Quit on DOWN command. */

        if (down_flag) {
            break;
        }
    }

    close(connection_socket);

    /* Unlink the socket. */

    unlink(SOCKET_NAME);

    exit(EXIT_SUCCESS);
}

/*
 * File client.c
 */

#include <errno.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <sys/un.h>
#include <unistd.h>
#include "connection.h"

int
main(int argc, char *argv[])
{
    struct sockaddr_un addr;
    int ret;
    int data_socket;
    char buffer[BUFFER_SIZE];

    /* Create local socket. */

    data_socket = socket(AF_UNIX, SOCK_SEQPACKET, 0);
    if (data_socket == -1) {
        perror("socket");
        exit(EXIT_FAILURE);
    }

    /*
     * For portability clear the whole structure, since some
     * implementations have additional (nonstandard) fields in
     * the structure.
     */

    memset(&addr, 0, sizeof(addr));

    /* Connect socket to socket address. */

    addr.sun_family = AF_UNIX;
    strncpy(addr.sun_path, SOCKET_NAME, sizeof(addr.sun_path) - 1);

    ret = connect(data_socket, (const struct sockaddr *) &addr,
                   sizeof(addr));
    if (ret == -1) {
        fprintf(stderr, "The server is down.\n");
        exit(EXIT_FAILURE);
    }

    /* Send arguments. */

    for (int i = 1; i < argc; ++i) {
        ret = write(data_socket, argv[i], strlen(argv[i]) + 1);
        if (ret == -1) {
            perror("write");
            break;
        }
    }

    /* Request result. */

    strcpy(buffer, "END");
    ret = write(data_socket, buffer, strlen(buffer) + 1);
    if (ret == -1) {
        perror("write");
        exit(EXIT_FAILURE);
    }

    /* Receive result. */

    ret = read(data_socket, buffer, sizeof(buffer));
    if (ret == -1) {
        perror("read");
        exit(EXIT_FAILURE);
    }

    /* Ensure buffer is 0-terminated. */

    buffer[sizeof(buffer) - 1] = 0;

    printf("Result = %s\n", buffer);

    /* Close socket. */

    close(data_socket);

    exit(EXIT_SUCCESS);
}
```

`SCM_RIGHTS`의 사용 예는 [cmsg(3)](https://man7.org/linux/man-pages/man3/cmsg.3.html)와 [seccomp_unotify(2)](https://man7.org/linux/man-pages/man2/seccomp_unotify.2.html)를 참고하세요.

## 함께 보기

[recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html), [socket(2)](https://man7.org/linux/man-pages/man2/socket.2.html), [socketpair(2)](https://man7.org/linux/man-pages/man2/socketpair.2.html), [cmsg(3)](https://man7.org/linux/man-pages/man3/cmsg.3.html), [capabilities(7)](capabilities.7.md), [credentials(7)](credentials.7.md), [socket(7)](socket.7.md), [udp(7)](https://man7.org/linux/man-pages/man7/udp.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
unix(7) 2021-03-22
https://man7.org/linux/man-pages/man7/unix.7.html

This man page is Copyright (C) 1999 Andi Kleen <ak@muc.de>,
Copyright (C) 2008-2014, Michael Kerrisk <mtk.manpages@gmail.com>,
and Copyright (C) 2016, Heinrich Schuchardt <xypron.glpk@gmx.de>

%%%LICENSE_START(VERBATIM_ONE_PARA)
Permission is granted to distribute possibly modified copies
of this page provided the header is included verbatim,
and in case of nontrivial modification author and date
of the modification is added to the header.
%%%LICENSE_END

Modified, 2003-12-02, Michael Kerrisk, <mtk.manpages@gmail.com>
Modified, 2003-09-23, Adam Langley
Modified, 2004-05-27, Michael Kerrisk, <mtk.manpages@gmail.com>
Added SOCK_SEQPACKET
2008-05-27, mtk, Provide a clear description of the three types of
    address that can appear in the sockaddr_un structure: pathname,
    unnamed, and abstract.
```
