<!-- 원문: https://man7.org/linux/man-pages/man2/execve.2.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# execve(2)

## 이름

execve - 프로그램을 실행합니다

## 개요

```c
#include <unistd.h>

int execve(const char *pathname, char *const argv[],
           char *const envp[]);
```

## 설명

`execve()`는 `pathname`이 가리키는 프로그램을 실행합니다. 그러면 호출한 프로세스가 현재 실행 중인 프로그램이 새로 초기화된 스택, 힙, (초기화된 및 초기화되지 않은) 데이터 세그먼트를 가진 새 프로그램으로 대체됩니다.

`pathname`은 바이너리 실행 파일이거나 다음 형식의 줄로 시작하는 스크립트여야 합니다.

```text
#!interpreter [optional-arg]
```

후자의 경우에 대한 자세한 내용은 아래의 "인터프리터 스크립트"를 참고하세요.

`argv`는 새 프로그램에 명령줄 인수로 전달되는, 문자열을 가리키는 포인터의 배열입니다. 관례상 이 문자열 중 첫 번째(즉, `argv[0]`)에는 실행되는 파일과 연관된 파일 이름이 들어 있어야 합니다. `argv` 배열은 NULL 포인터로 끝나야 합니다. (따라서 새 프로그램에서 `argv[argc]`는 NULL입니다.)

`envp`는 새 프로그램의 환경으로 전달되는, 관례상 `key=value` 형식인 문자열을 가리키는 포인터의 배열입니다. `envp` 배열은 NULL 포인터로 끝나야 합니다.

새 프로그램의 main 함수가 다음과 같이 정의되어 있으면 인수 벡터와 환경에 접근할 수 있습니다.

```c
int main(int argc, char *argv[], char *envp[])
```

하지만 main 함수에 세 번째 인수를 사용하는 것은 POSIX.1에 명시되어 있지 않다는 점에 유의하세요. POSIX.1에 따르면 환경에는 외부 변수 [environ(7)](environ.7.md)을 통해 접근해야 합니다.

`execve()`는 성공하면 반환되지 않으며, 호출한 프로세스의 텍스트, 초기화된 데이터, 초기화되지 않은 데이터(bss), 스택은 새로 적재된 프로그램의 내용에 따라 덮어쓰입니다.

현재 프로그램이 ptrace되고 있으면, `execve()`가 성공한 뒤 그 프로그램에 `SIGTRAP` 시그널이 전송됩니다.

`pathname`이 가리키는 프로그램 파일에 set-user-ID 비트가 설정되어 있으면, 호출한 프로세스의 유효 사용자 ID가 프로그램 파일 소유자의 ID로 변경됩니다. 마찬가지로 프로그램 파일에 set-group-ID 비트가 설정되어 있으면, 호출한 프로세스의 유효 그룹 ID가 프로그램 파일의 그룹으로 설정됩니다.

다음 중 하나라도 참이면 앞에서 언급한 유효 ID의 변환이 수행되지 *않습니다*(즉, set-user-ID와 set-group-ID 비트가 무시됩니다).

-   호출한 스레드에 `no_new_privs` 속성이 설정되어 있습니다([prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) 참고).

-   기반 파일 시스템이 *nosuid*([mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html)의 `MS_NOSUID` 플래그)로 마운트되어 있습니다. 또는

-   호출한 프로세스가 ptrace되고 있습니다.

위 조건 중 하나라도 참이면 프로그램 파일의 기능 권한([capabilities(7)](capabilities.7.md) 참고)도 무시됩니다.

프로세스의 유효 사용자 ID는 저장된 set-user-ID로 복사됩니다. 마찬가지로 유효 그룹 ID는 저장된 set-group-ID로 복사됩니다. 이 복사는 set-user-ID와 set-group-ID 모드 비트로 인한 유효 ID 변경이 일어난 뒤에 이루어집니다.

프로세스의 실제 UID와 실제 GID, 그리고 보조 그룹 ID는 `execve()` 호출로 변경되지 않습니다.

실행 파일이 공유 라이브러리 스텁이 들어 있는 a.out 동적 링크 바이너리 실행 파일이면, 실행이 시작될 때 Linux 동적 링커 [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)가 호출되어 필요한 공유 객체를 메모리로 가져오고 실행 파일을 그것들과 링크합니다.

실행 파일이 동적으로 링크된 ELF 실행 파일이면, PT_INTERP 세그먼트에 지정된 인터프리터를 사용해 필요한 공유 객체를 적재합니다. glibc와 링크된 바이너리의 경우 이 인터프리터는 일반적으로 `/lib/ld-linux.so.2`입니다([ld-linux.so(8)](https://man7.org/linux/man-pages/man8/ld-linux.so.8.html) 참고).

### 프로세스 속성에 미치는 영향

다음을 제외한 모든 프로세스 속성은 `execve()` 중에 유지됩니다.

-   잡고 있던 모든 시그널의 처리 방식이 기본값으로 재설정됩니다([signal(7)](signal.7.md)).

-   대체 시그널 스택은 유지되지 않습니다([sigaltstack(2)](https://man7.org/linux/man-pages/man2/sigaltstack.2.html)).

-   메모리 매핑은 유지되지 않습니다([mmap(2)](mmap.2.md)).

-   연결된 System V 공유 메모리 세그먼트가 분리됩니다([shmat(2)](https://man7.org/linux/man-pages/man2/shmat.2.html)).

-   POSIX 공유 메모리 영역의 매핑이 해제됩니다([shm_open(3)](https://man7.org/linux/man-pages/man3/shm_open.3.html)).

-   열린 POSIX 메시지 큐 디스크립터가 닫힙니다([mq_overview(7)](https://man7.org/linux/man-pages/man7/mq_overview.7.html)).

-   열린 POSIX 이름 있는 세마포어가 닫힙니다([sem_overview(7)](https://man7.org/linux/man-pages/man7/sem_overview.7.html)).

-   POSIX 타이머는 유지되지 않습니다([timer_create(2)](https://man7.org/linux/man-pages/man2/timer_create.2.html)).

-   열린 디렉터리 스트림이 닫힙니다([opendir(3)](https://man7.org/linux/man-pages/man3/opendir.3.html)).

-   메모리 잠금은 유지되지 않습니다([mlock(2)](https://man7.org/linux/man-pages/man2/mlock.2.html), [mlockall(2)](https://man7.org/linux/man-pages/man2/mlockall.2.html)).

-   종료 핸들러는 유지되지 않습니다([atexit(3)](https://man7.org/linux/man-pages/man3/atexit.3.html), [on_exit(3)](https://man7.org/linux/man-pages/man3/on_exit.3.html)).

-   부동소수점 환경이 기본값으로 재설정됩니다([fenv(3)](https://man7.org/linux/man-pages/man3/fenv.3.html) 참고).

앞 목록의 프로세스 속성은 모두 POSIX.1에 명시되어 있습니다. 다음 Linux 고유 프로세스 속성도 `execve()` 중에 유지되지 않습니다.

-   프로세스의 "dumpable" 속성이 값 1로 설정됩니다. 단, set-user-ID 프로그램, set-group-ID 프로그램, 기능 권한이 있는 프로그램을 실행하는 경우에는 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)의 `PR_SET_DUMPABLE`에서 설명하는 상황에서 dumpable 플래그가 대신 `/proc/sys/fs/suid_dumpable`의 값으로 재설정될 수 있습니다. "dumpable" 속성이 변경되면 [proc(5)](proc.5.md)에 설명된 대로 프로세스의 `/proc/[pid]` 디렉터리에 있는 파일의 소유권이 *root:root*로 바뀔 수 있다는 점에 유의하세요.

-   [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_KEEPCAPS` 플래그가 지워집니다.

-   (Linux 2.4.36 / 2.6.23부터) set-user-ID나 set-group-ID 프로그램을 실행하는 경우, [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_PDEATHSIG` 플래그로 설정한 부모 종료 시그널이 지워집니다.

-   [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html) `PR_SET_NAME`으로 설정한(그리고 `ps -o comm`으로 표시되는) 프로세스 이름이 새 실행 파일의 이름으로 재설정됩니다.

-   `SECBIT_KEEP_CAPS` *securebits* 플래그가 지워집니다. [capabilities(7)](capabilities.7.md)를 참고하세요.

-   종료 시그널이 `SIGCHLD`로 재설정됩니다([clone(2)](clone.2.md) 참고).

-   파일 디스크립터 테이블의 공유가 해제되어 [clone(2)](clone.2.md)의 `CLONE_FILES` 플래그 효과가 취소됩니다.

다음 사항도 유의하세요.

-   호출한 스레드를 제외한 모든 스레드는 `execve()` 중에 소멸됩니다. 뮤텍스, 조건 변수, 그 밖의 pthreads 객체는 유지되지 않습니다.

-   프로그램이 시작될 때 `setlocale(LC_ALL, "C")`에 해당하는 것이 실행됩니다.

-   POSIX.1은 무시되거나 기본값으로 설정된 모든 시그널의 처리 방식이 변경되지 않는다고 명시합니다. POSIX.1은 한 가지 예외를 명시합니다. `SIGCHLD`가 무시되고 있으면 구현은 처리 방식을 변경하지 않고 두거나 기본값으로 재설정할 수 있습니다. Linux는 전자를 따릅니다.

-   미완료 비동기 I/O 작업은 모두 취소됩니다([aio_read(3)](https://man7.org/linux/man-pages/man3/aio_read.3.html), [aio_write(3)](https://man7.org/linux/man-pages/man3/aio_write.3.html)).

-   `execve()` 중의 기능 권한 처리에 대해서는 [capabilities(7)](capabilities.7.md)를 참고하세요.

-   기본적으로 파일 디스크립터는 `execve()`를 거쳐도 열린 상태로 유지됩니다. close-on-exec로 표시된 파일 디스크립터는 닫힙니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `FD_CLOEXEC` 설명을 참고하세요. (파일 디스크립터가 닫히면 이 프로세스가 기반 파일에 대해 얻은 모든 레코드 잠금이 해제됩니다. 자세한 내용은 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)을 참고하세요.) POSIX.1에 따르면, 성공적인 `execve()` 뒤에 파일 디스크립터 0, 1, 2가 닫히게 되고 실행된 파일에 set-user-ID나 set-group-ID 모드 비트가 설정되어 있어 프로세스가 특권을 얻게 되는 경우, 시스템은 이 파일 디스크립터 각각에 대해 명시되지 않은 파일을 열 수 있습니다. 일반적인 원칙으로, 특권이 있든 없든 이식 가능한 프로그램은 이 세 파일 디스크립터가 `execve()`를 거친 뒤 닫힌 상태로 유지된다고 가정할 수 없습니다.

### 인터프리터 스크립트

인터프리터 스크립트는 실행 권한이 활성화되어 있고 첫 줄이 다음 형식인 텍스트 파일입니다.

```text
#!interpreter [optional-arg]
```

*interpreter*는 실행 파일의 유효한 경로 이름이어야 합니다.

`execve()`의 `pathname` 인수가 인터프리터 스크립트를 지정하면, *interpreter*가 다음 인수로 호출됩니다.

```text
interpreter [optional-arg] pathname arg...
```

여기서 `pathname`은 `execve()`의 첫 번째 인수로 지정한 파일의 경로 이름이고, `arg...`는 `argv[1]`부터 시작해 `execve()`의 `argv` 인수가 가리키는 일련의 단어입니다. `execve()` 호출에 전달된 `argv[0]`을 얻을 방법은 없다는 점에 유의하세요.

이식성을 위해 `optional-arg`는 없거나 단일 단어로 지정해야 합니다(즉, 공백이 들어 있으면 안 됩니다). 아래의 "참고 사항"을 참고하세요.

Linux 2.6.28부터 커널은 스크립트의 인터프리터 자체가 스크립트인 것을 허용합니다. 이는 최대 네 번까지 재귀적으로 허용되므로, 인터프리터는 스크립트에 의해 해석되는 스크립트일 수 있으며 그런 식으로 계속될 수 있습니다.

### 인수와 환경의 크기 제한

대부분의 UNIX 구현은 새 프로그램에 전달할 수 있는 명령줄 인수(`argv`)와 환경(`envp`) 문자열의 전체 크기에 어떤 제한을 둡니다. POSIX.1은 구현이 `ARG_MAX` 상수(`<limits.h>`에 정의되거나 런타임에 `sysconf(_SC_ARG_MAX)` 호출로 사용할 수 있음)를 사용해 이 제한을 알릴 수 있게 합니다.

2.6.23 이전 커널의 Linux에서는 환경과 인수 문자열을 저장하는 데 사용하는 메모리가 32페이지(커널 상수 `MAX_ARG_PAGES`로 정의)로 제한되었습니다. 페이지 크기가 4kB인 아키텍처에서 이는 최대 크기 128kB에 해당합니다.

커널 2.6.23 이상에서 대부분의 아키텍처는 `execve()` 호출 시점에 적용 중인 소프트 `RLIMIT_STACK` 자원 제한([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)에서 도출된 크기 제한을 지원합니다. (메모리 관리 장치가 없는 아키텍처는 예외입니다. 이들은 커널 2.6.23 이전에 적용되던 제한을 유지합니다.) 이 변경으로 프로그램은 훨씬 더 큰 인수 목록과 환경 목록을 가질 수 있습니다. 이 아키텍처들에서 전체 크기는 허용된 스택 크기의 1/4로 제한됩니다. (1/4 제한을 두면 새 프로그램이 항상 어느 정도의 스택 공간을 가지게 됩니다.) 또한 전체 크기는 커널 상수 `_STK_LIM`(8MiB) 값의 3/4으로 제한됩니다. Linux 2.6.25부터 커널은 이 크기 제한에 32페이지의 하한도 두므로, `RLIMIT_STACK`이 매우 낮게 설정되어 있어도 애플리케이션은 최소한 Linux 2.6.22 이하가 제공하던 만큼의 인수 및 환경 공간을 가지는 것이 보장됩니다. (Linux 2.6.23과 2.6.24에서는 이 보장이 제공되지 않았습니다.) 또한 문자열당 제한은 32페이지(커널 상수 `MAX_ARG_STRLEN`)이고, 문자열의 최대 수는 0x7FFFFFFF입니다.

## 반환 값

성공하면 `execve()`는 반환되지 않습니다. 오류가 발생하면 -1이 반환되고, 오류를 나타내도록 `errno`가 설정됩니다.

## 오류

-   `E2BIG`

    환경(`envp`)과 인수 목록(`argv`)의 총 바이트 수가 너무 큽니다.

-   `EACCES`

    `pathname`의 경로 접두사 구성 요소나 스크립트 인터프리터의 이름에 대한 검색 권한이 거부되었습니다. ([path_resolution(7)](path_resolution.7.md)도 참고하세요.)

-   `EACCES`

    파일이나 스크립트 인터프리터가 일반 파일이 아닙니다.

-   `EACCES`

    파일이나 스크립트 또는 ELF 인터프리터에 대한 실행 권한이 거부되었습니다.

-   `EACCES`

    파일 시스템이 *noexec*로 마운트되어 있습니다.

-   `EAGAIN`(Linux 3.1부터)

    호출자가 `set*uid`() 호출 중 하나를 사용해 실제 UID를 변경한 뒤 `RLIMIT_NPROC` 자원 제한([setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고)을 초과했으며, 지금도 여전히 초과하고 있습니다. 이 오류에 대한 더 자세한 설명은 "참고 사항"을 참고하세요.

-   `EFAULT`

    `pathname`이나 벡터 `argv` 또는 `envp`에 있는 포인터 중 하나가 접근 가능한 주소 공간 밖을 가리킵니다.

-   `EINVAL`

    ELF 실행 파일에 PT_INTERP 세그먼트가 둘 이상 있습니다(즉, 둘 이상의 인터프리터를 지정하려고 했습니다).

-   `EIO`

    I/O 오류가 발생했습니다.

-   `EISDIR`

    ELF 인터프리터가 디렉터리입니다.

-   `ELIBBAD`

    ELF 인터프리터가 인식할 수 있는 형식이 아닙니다.

-   `ELOOP`

    `pathname`이나 스크립트 또는 ELF 인터프리터의 이름을 해석하는 동안 너무 많은 심볼릭 링크를 만났습니다.

-   `ELOOP`

    재귀적으로 스크립트를 해석하는 동안 최대 재귀 제한에 도달했습니다(위의 "인터프리터 스크립트" 참고). Linux 3.8 이전에는 이 경우에 발생하는 오류가 `ENOEXEC`였습니다.

-   `EMFILE`

    열린 파일 디스크립터 수에 대한 프로세스별 제한에 도달했습니다.

-   `ENAMETOOLONG`

    `pathname`이 너무 깁니다.

-   `ENFILE`

    열린 파일의 총수에 대한 시스템 전체 제한에 도달했습니다.

-   `ENOENT`

    파일 `pathname`이나 스크립트 또는 ELF 인터프리터가 존재하지 않습니다.

-   `ENOEXEC`

    실행 파일이 인식할 수 있는 형식이 아니거나, 잘못된 아키텍처용이거나, 실행할 수 없음을 의미하는 다른 형식 오류가 있습니다.

-   `ENOMEM`

    사용 가능한 커널 메모리가 부족합니다.

-   `ENOTDIR`

    `pathname`의 경로 접두사 구성 요소나 스크립트 또는 ELF 인터프리터의 구성 요소가 디렉터리가 아닙니다.

-   `EPERM`

    파일 시스템이 *nosuid*로 마운트되어 있고, 사용자가 슈퍼유저가 아니며, 파일에 set-user-ID나 set-group-ID 비트가 설정되어 있습니다.

-   `EPERM`

    프로세스가 추적되고 있고, 사용자가 슈퍼유저가 아니며, 파일에 set-user-ID나 set-group-ID 비트가 설정되어 있습니다.

-   `EPERM`

    "기능 권한을 모르는(capability-dumb)" 애플리케이션이 실행 파일이 부여한 허용 기능 권한 전체를 얻지 못하게 됩니다. [capabilities(7)](capabilities.7.md)를 참고하세요.

-   `ETXTBSY`

    지정한 실행 파일이 하나 이상의 프로세스에 의해 쓰기용으로 열려 있습니다.

## 표준 준수

POSIX.1-2001, POSIX.1-2008, SVr4, 4.3BSD. POSIX는 #! 동작을 문서화하지 않지만, 이 동작은 다른 UNIX 시스템에도 (약간의 차이와 함께) 존재합니다.

## 참고 사항

`execve()`(와 [exec(3)](https://man7.org/linux/man-pages/man3/exec.3.html)에 설명된 관련 함수)를 "*새* 프로세스를 실행한다"(또는 비슷하게) 설명하는 것을 가끔 볼 수 있습니다. 이는 매우 오해하기 쉬운 설명입니다. 새 프로세스는 없으며, 호출한 프로세스의 많은 속성(특히 PID)은 변경되지 않습니다. `execve()`가 하는 일은 기존 프로세스(호출한 프로세스)가 새 프로그램을 실행하게 하는 것뿐입니다.

set-user-ID 프로세스와 set-group-ID 프로세스는 [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)할 수 없습니다.

파일 시스템을 *nosuid*로 마운트한 결과는 Linux 커널 버전에 따라 다릅니다. 일부 버전은 사용자가 이미 가지고 있지 않은 권한을 주게 되는 경우 set-user-ID 및 set-group-ID 실행 파일의 실행을 거부하고(`EPERM`을 반환하고), 일부 버전은 set-user-ID와 set-group-ID 비트를 무시하고 성공적으로 `exec()`합니다.

Linux에서는 `argv`와 `envp`를 NULL로 지정할 수 있습니다. 두 경우 모두 널 포인터 하나가 들어 있는 목록에 대한 포인터로 인수를 지정하는 것과 같은 효과가 있습니다. **비표준이고 이식성이 없는 이 잘못된 기능을 이용하지 마세요!** 다른 많은 UNIX 시스템에서는 `argv`를 NULL로 지정하면 오류(`EFAULT`)가 발생합니다. *일부* 다른 UNIX 시스템은 `envp==NULL`인 경우를 Linux와 같게 처리합니다.

POSIX.1에 따르면 [sysconf(3)](https://man7.org/linux/man-pages/man3/sysconf.3.html)이 반환하는 값은 프로세스의 수명 동안 변하지 않아야 합니다. 하지만 Linux 2.6.23부터 `RLIMIT_STACK` 자원 제한이 바뀌면, 명령줄 인수와 환경 변수를 저장하는 공간에 대한 제한이 바뀌었다는 사실을 반영해 `_SC_ARG_MAX`가 보고하는 값도 바뀝니다.

`execve()`가 실패하는 대부분의 경우 제어가 원래 실행 이미지로 돌아가며, `execve()`를 호출한 쪽이 오류를 처리할 수 있습니다. 하지만 (드물게, 일반적으로 자원 고갈로 인해) 돌이킬 수 없는 지점을 지난 뒤에 실패가 발생할 수 있습니다. 원래 실행 이미지는 해체되었지만 새 이미지를 완전히 만들 수 없는 경우입니다. 이런 경우 커널은 `SIGSEGV`(Linux 3.17까지는 `SIGKILL`) 시그널로 프로세스를 종료합니다.

### 인터프리터 스크립트

커널은 스크립트 시작 부분의 "#!" 문자 뒤에 오는 텍스트에 최대 길이를 부과하며, 제한을 넘는 문자는 무시됩니다. Linux 5.1 이전에는 제한이 127자입니다. Linux 5.1부터 제한은 255자입니다.

인터프리터 스크립트의 `optional-arg` 인수의 의미는 구현마다 다릅니다. Linux에서는 *interpreter* 이름 뒤에 오는 전체 문자열이 인터프리터에 단일 인수로 전달되며, 이 문자열에는 공백이 포함될 수 있습니다. 하지만 다른 일부 시스템에서는 동작이 다릅니다. 일부 시스템은 첫 번째 공백을 `optional-arg`의 끝으로 사용합니다. 일부 시스템에서는 인터프리터 스크립트가 여러 인수를 가질 수 있으며, `optional-arg`의 공백은 인수를 구분하는 데 사용됩니다.

Linux는 (대부분의 다른 현대 UNIX 시스템과 마찬가지로) 스크립트의 set-user-ID와 set-group-ID 비트를 무시합니다.

### execve()와 EAGAIN

`execve()`를 호출할 때 (Linux 3.1부터) 발생할 수 있는 `EAGAIN` 오류에 대한 더 자세한 설명은 다음과 같습니다.

`EAGAIN` 오류는 *앞선* [setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html), [setreuid(2)](https://man7.org/linux/man-pages/man2/setreuid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html) 호출로 프로세스의 실제 사용자 ID가 변경되었고, 그 변경으로 프로세스가 `RLIMIT_NPROC` 자원 제한을 초과하게 되었을 때(즉, 새 실제 UID에 속하는 프로세스의 수가 자원 제한을 초과할 때) 발생할 수 있습니다. Linux 2.6.0부터 3.0까지는 이로 인해 `set*uid`() 호출이 실패했습니다. (2.6 이전에는 사용자 ID를 변경한 프로세스에 자원 제한이 부과되지 않았습니다.)

Linux 3.1부터 방금 설명한 상황에서 `set*uid`() 호출이 더 이상 실패하지 않습니다. 버그가 있는 애플리케이션이 반환 상태를 확인하지 않고, 호출자에게 root 특권이 있으면 호출이 항상 성공한다고 가정해 보안 허점으로 이어지는 경우가 너무 많았기 때문입니다. 대신 이제 `set*uid`() 호출은 실제 UID를 성공적으로 변경하지만, 커널은 `RLIMIT_NPROC` 자원 제한이 초과되었음을 기록하기 위해 `PF_NPROC_EXCEEDED`라는 내부 플래그를 설정합니다. `PF_NPROC_EXCEEDED` 플래그가 설정되어 있고 이후의 `execve()` 호출 시점에 자원 제한이 여전히 초과되어 있으면, 그 호출은 `EAGAIN` 오류로 실패합니다. 이 커널 로직은 흔히 쓰이는 특권 데몬의 작업 흐름, 즉 [fork(2)](fork.2.md) + `set*uid`() + `execve()`에서 `RLIMIT_NPROC` 자원 제한이 여전히 적용되도록 합니다.

`execve()` 호출 시점에 자원 제한이 더 이상 초과되어 있지 않으면(`set*uid`() 호출과 `execve()` 호출 사이에 이 실제 UID에 속하는 다른 프로세스가 종료되었기 때문), `execve()` 호출은 성공하고 커널은 `PF_NPROC_EXCEEDED` 프로세스 플래그를 지웁니다. 이 프로세스의 이후 [fork(2)](fork.2.md) 호출이 성공해도 플래그가 지워집니다.

### 역사적 사항

UNIX V6에서 `exec()` 호출의 인수 목록은 0으로 끝났지만, *main*의 인수 목록은 -1로 끝났습니다. 따라서 이 인수 목록을 이후의 `exec()` 호출에 직접 사용할 수 없었습니다. UNIX V7부터는 둘 다 NULL입니다.

## 예제

다음 프로그램은 아래의 두 번째 프로그램이 exec하도록 만들어졌습니다. 이 프로그램은 명령줄 인수를 한 줄에 하나씩 그대로 출력합니다.

```c
/* myecho.c */

#include <stdio.h>
#include <stdlib.h>

int
main(int argc, char *argv[])
{
    for (int j = 0; j < argc; j++)
        printf("argv[%d]: %s\n", j, argv[j]);

    exit(EXIT_SUCCESS);
}
```

이 프로그램은 명령줄 인수에 이름이 지정된 프로그램을 exec하는 데 사용할 수 있습니다.

```c
/* execve.c */

#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>

int
main(int argc, char *argv[])
{
    char *newargv[] = { NULL, "hello", "world", NULL };
    char *newenviron[] = { NULL };

    if (argc != 2) {
        fprintf(stderr, "Usage: %s <file-to-exec>\n", argv[0]);
        exit(EXIT_FAILURE);
    }

    newargv[0] = argv[1];

    execve(argv[1], newargv, newenviron);
    perror("execve");   /* execve() returns only on error */
    exit(EXIT_FAILURE);
}
```

두 번째 프로그램을 사용해 첫 번째 프로그램을 다음과 같이 exec할 수 있습니다.

```text
$ cc myecho.c -o myecho
$ cc execve.c -o execve
$ ./execve ./myecho
argv[0]: ./myecho
argv[1]: hello
argv[2]: world
```

이 프로그램들을 사용해 스크립트 인터프리터의 사용법을 보여 줄 수도 있습니다. 이를 위해 "인터프리터"가 *myecho* 프로그램인 스크립트를 만듭니다.

```text
$ cat > script
#!./myecho script-arg
^D
$ chmod +x script
```

그런 다음 프로그램을 사용해 스크립트를 exec할 수 있습니다.

```text
$ ./execve ./script
argv[0]: ./myecho
argv[1]: script-arg
argv[2]: ./script
argv[3]: hello
argv[4]: world
```

## 함께 보기

[chmod(2)](https://man7.org/linux/man-pages/man2/chmod.2.html), [execveat(2)](https://man7.org/linux/man-pages/man2/execveat.2.html), [fork(2)](fork.2.md), [get_robust_list(2)](https://man7.org/linux/man-pages/man2/get_robust_list.2.html), [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html), [exec(3)](https://man7.org/linux/man-pages/man3/exec.3.html), [fexecve(3)](https://man7.org/linux/man-pages/man3/fexecve.3.html), [getauxval(3)](https://man7.org/linux/man-pages/man3/getauxval.3.html), [getopt(3)](https://man7.org/linux/man-pages/man3/getopt.3.html), [system(3)](https://man7.org/linux/man-pages/man3/system.3.html), [capabilities(7)](capabilities.7.md), [credentials(7)](credentials.7.md), [environ(7)](environ.7.md), [path_resolution(7)](path_resolution.7.md), [ld.so(8)](https://man7.org/linux/man-pages/man8/ld.so.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
execve(2) 2021-08-27
https://man7.org/linux/man-pages/man2/execve.2.html

Copyright (c) 1992 Drew Eckhardt (drew@cs.colorado.edu), March 28, 1992
and Copyright (c) 2006 Michael Kerrisk <mtk.manpages@gmail.com>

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

Modified by Michael Haardt <michael@moria.de>
Modified 1993-07-21 by Rik Faith <faith@cs.unc.edu>
Modified 1994-08-21 by Michael Chastain <mec@shell.portal.com>:
Modified 1997-01-31 by Eric S. Raymond <esr@thyrsus.com>
Modified 1999-11-12 by Urs Thuermann <urs@isnogud.escape.de>
Modified 2004-06-23 by Michael Kerrisk <mtk.manpages@gmail.com>
2006-09-04 Michael Kerrisk <mtk.manpages@gmail.com>
    Added list of process attributes that are not preserved on exec().
2007-09-14 Ollie Wild <aaw@google.com>, mtk
    Add text describing limits on command-line arguments + environment
```
