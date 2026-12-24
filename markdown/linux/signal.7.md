<!-- 원문: https://man7.org/linux/man-pages/man7/signal.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# signal(7)

## 이름

signal - 시그널의 개요

## 설명

Linux는 POSIX 신뢰성 있는 시그널(이하 "표준 시그널")과 POSIX 실시간 시그널을 모두 지원합니다.

### 시그널 처리 방식

각 시그널에는 현재 *처리 방식*(disposition)이 있으며, 이는 시그널이 전달되었을 때 프로세스가 어떻게 동작하는지를 결정합니다.

아래 표의 "동작" 열에 있는 항목은 각 시그널의 기본 처리 방식을 다음과 같이 나타냅니다.

-   Term

    기본 동작은 프로세스를 종료하는 것입니다.

-   Ign

    기본 동작은 시그널을 무시하는 것입니다.

-   Core

    기본 동작은 프로세스를 종료하고 코어를 덤프하는 것입니다([core(5)](https://man7.org/linux/man-pages/man5/core.5.html) 참고).

-   Stop

    기본 동작은 프로세스를 정지하는 것입니다.

-   Cont

    기본 동작은 프로세스가 현재 정지되어 있으면 계속 실행하는 것입니다.

프로세스는 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)이나 [signal(2)](https://man7.org/linux/man-pages/man2/signal.2.html)을 사용해 시그널의 처리 방식을 변경할 수 있습니다. (시그널 핸들러를 설정할 때는 후자의 이식성이 더 낮습니다. 자세한 내용은 [signal(2)](https://man7.org/linux/man-pages/man2/signal.2.html)을 참고하세요.) 이 시스템 콜들을 사용해 프로세스는 시그널이 전달될 때 다음 동작 중 하나가 일어나도록 선택할 수 있습니다. 기본 동작을 수행하거나, 시그널을 무시하거나, 시그널이 전달될 때 자동으로 호출되는 프로그래머 정의 함수인 *시그널 핸들러*로 시그널을 잡을 수 있습니다.

기본적으로 시그널 핸들러는 일반 프로세스 스택에서 호출됩니다. 시그널 핸들러가 대체 스택을 사용하도록 할 수도 있습니다. 그 방법과 이것이 유용한 경우에 대한 설명은 [sigaltstack(2)](https://man7.org/linux/man-pages/man2/sigaltstack.2.html)을 참고하세요.

시그널 처리 방식은 프로세스별 속성입니다. 멀티스레드 애플리케이션에서 특정 시그널의 처리 방식은 모든 스레드에서 같습니다.

[fork(2)](fork.2.md)로 만들어진 자식은 부모의 시그널 처리 방식의 사본을 상속합니다. [execve(2)](execve.2.md) 중에는 처리되는 시그널의 처리 방식이 기본값으로 재설정되고, 무시되는 시그널의 처리 방식은 변경되지 않습니다.

### 시그널 보내기

다음 시스템 콜과 라이브러리 함수를 사용하면 호출자가 시그널을 보낼 수 있습니다.

-   [raise(3)](https://man7.org/linux/man-pages/man3/raise.3.html)

    호출한 스레드에 시그널을 보냅니다.

-   [kill(2)](kill.2.md)

    지정한 프로세스, 지정한 프로세스 그룹의 모든 구성원, 또는 시스템의 모든 프로세스에 시그널을 보냅니다.

-   [pidfd_send_signal(2)](https://man7.org/linux/man-pages/man2/pidfd_send_signal.2.html)

    PID 파일 디스크립터로 식별되는 프로세스에 시그널을 보냅니다.

-   [killpg(3)](https://man7.org/linux/man-pages/man3/killpg.3.html)

    지정한 프로세스 그룹의 모든 구성원에 시그널을 보냅니다.

-   [pthread_kill(3)](https://man7.org/linux/man-pages/man3/pthread_kill.3.html)

    호출자와 같은 프로세스에 있는 지정한 POSIX 스레드에 시그널을 보냅니다.

-   [tgkill(2)](https://man7.org/linux/man-pages/man2/tgkill.2.html)

    특정 프로세스 안의 지정한 스레드에 시그널을 보냅니다. ([pthread_kill(3)](https://man7.org/linux/man-pages/man3/pthread_kill.3.html)을 구현하는 데 사용되는 시스템 콜입니다.)

-   [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html)

    지정한 프로세스에 부가 데이터와 함께 실시간 시그널을 보냅니다.

### 시그널이 잡힐 때까지 기다리기

다음 시스템 콜은 시그널이 잡힐 때까지(또는 처리되지 않은 시그널이 프로세스를 종료할 때까지) 호출한 스레드의 실행을 중단합니다.

-   [pause(2)](https://man7.org/linux/man-pages/man2/pause.2.html)

    임의의 시그널이 잡힐 때까지 실행을 중단합니다.

-   [sigsuspend(2)](https://man7.org/linux/man-pages/man2/sigsuspend.2.html)

    시그널 마스크(아래 참고)를 일시적으로 변경하고, 마스크되지 않은 시그널 중 하나가 잡힐 때까지 실행을 중단합니다.

### 시그널을 동기적으로 받기

시그널 핸들러로 시그널을 비동기적으로 잡는 대신 시그널을 동기적으로 받을 수 있습니다. 즉, 시그널이 전달될 때까지 실행을 블록하고, 시그널이 전달되면 커널이 시그널에 대한 정보를 호출자에게 반환합니다. 일반적인 방법은 두 가지입니다.

-   [sigwaitinfo(2)](https://man7.org/linux/man-pages/man2/sigwaitinfo.2.html), [sigtimedwait(2)](https://man7.org/linux/man-pages/man2/sigtimedwait.2.html), [sigwait(3)](https://man7.org/linux/man-pages/man3/sigwait.3.html)는 지정한 집합의 시그널 중 하나가 전달될 때까지 실행을 중단합니다. 이 호출들은 각각 전달된 시그널에 대한 정보를 반환합니다.

-   [signalfd(2)](https://man7.org/linux/man-pages/man2/signalfd.2.html)는 호출자에게 전달된 시그널에 대한 정보를 읽는 데 사용할 수 있는 파일 디스크립터를 반환합니다. 이 파일 디스크립터에 대한 [read(2)](read.2.md)는 [signalfd(2)](https://man7.org/linux/man-pages/man2/signalfd.2.html) 호출에서 지정한 집합의 시그널 중 하나가 호출자에게 전달될 때까지 블록됩니다. [read(2)](read.2.md)가 반환하는 버퍼에는 시그널을 설명하는 구조체가 들어 있습니다.

### 시그널 마스크와 보류 중인 시그널

시그널은 *차단*될 수 있으며, 이는 나중에 차단이 해제될 때까지 전달되지 않는다는 뜻입니다. 시그널이 발생한 시점과 전달되는 시점 사이에 그 시그널은 *보류 중*이라고 합니다.

프로세스의 각 스레드에는 독립적인 *시그널 마스크*가 있으며, 이는 스레드가 현재 차단하고 있는 시그널 집합을 나타냅니다. 스레드는 [pthread_sigmask(3)](https://man7.org/linux/man-pages/man3/pthread_sigmask.3.html)를 사용해 자신의 시그널 마스크를 조작할 수 있습니다. 전통적인 단일 스레드 애플리케이션에서는 [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)를 사용해 시그널 마스크를 조작할 수 있습니다.

[fork(2)](fork.2.md)로 만들어진 자식은 부모의 시그널 마스크의 사본을 상속합니다. 시그널 마스크는 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

시그널은 프로세스를 대상으로 하거나 스레드를 대상으로 할 수 있습니다. 프로세스 대상 시그널은 프로세스 전체를 대상으로 하는(따라서 프로세스 전체에 대해 보류되는) 시그널입니다. 시그널은 하드웨어 예외 이외의 이유로 커널이 발생시켰거나 [kill(2)](kill.2.md)이나 [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html)를 사용해 전송되었기 때문에 프로세스 대상일 수 있습니다. 스레드 대상 시그널은 특정 스레드를 대상으로 하는 시그널입니다. 시그널은 하드웨어 예외를 일으킨 특정 기계어 명령을 실행한 결과로 발생했거나(예: 잘못된 메모리 접근에 대한 `SIGSEGV`, 수학 오류에 대한 `SIGFPE`), [tgkill(2)](https://man7.org/linux/man-pages/man2/tgkill.2.html)이나 [pthread_kill(3)](https://man7.org/linux/man-pages/man3/pthread_kill.3.html) 같은 인터페이스를 사용해 특정 스레드를 대상으로 보냈기 때문에 스레드 대상일 수 있습니다.

프로세스 대상 시그널은 현재 그 시그널을 차단하지 않은 스레드 중 아무 스레드에나 전달될 수 있습니다. 둘 이상의 스레드가 시그널을 차단하지 않았다면 커널은 시그널을 전달할 스레드를 임의로 선택합니다.

스레드는 [sigpending(2)](https://man7.org/linux/man-pages/man2/sigpending.2.html)을 사용해 현재 자신에게 보류 중인 시그널 집합을 얻을 수 있습니다. 이 집합은 보류 중인 프로세스 대상 시그널 집합과 호출한 스레드에 보류 중인 시그널 집합의 합집합으로 이루어집니다.

[fork(2)](fork.2.md)로 만들어진 자식은 처음에 보류 중인 시그널 집합이 비어 있습니다. 보류 중인 시그널 집합은 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

### 시그널 핸들러의 실행

커널 모드에서 사용자 모드 실행으로 전환될 때마다(예: 시스템 콜에서 반환하거나 스레드를 CPU에 스케줄링할 때), 커널은 프로세스가 시그널 핸들러를 설정한 차단되지 않은 시그널이 보류 중인지 확인합니다. 보류 중인 그런 시그널이 있으면 다음 단계가 진행됩니다.

1.  커널은 시그널 핸들러를 실행하는 데 필요한 준비 단계를 수행합니다.

    -   (a) 시그널을 보류 중인 시그널 집합에서 제거합니다.

    -   (b) 시그널 핸들러가 `SA_ONSTACK` 플래그를 지정한 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 호출로 설치되었고 스레드가 ([sigaltstack(2)](https://man7.org/linux/man-pages/man2/sigaltstack.2.html)을 사용해) 대체 시그널 스택을 정의했다면, 그 스택을 설치합니다.

    -   (c) 시그널과 관련된 여러 컨텍스트를 스택에 만든 특별한 프레임에 저장합니다. 저장되는 정보는 다음과 같습니다.

        -   프로그램 카운터 레지스터(즉, 시그널 핸들러가 반환될 때 실행해야 하는 메인 프로그램의 다음 명령 주소)

        -   중단된 프로그램을 재개하는 데 필요한 아키텍처별 레지스터 상태

        -   스레드의 현재 시그널 마스크

        -   스레드의 대체 시그널 스택 설정

        (시그널 핸들러가 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) `SA_SIGINFO` 플래그를 사용해 설치되었다면, 위의 정보는 시그널 핸들러의 세 번째 인수가 가리키는 `ucontext_t` 객체를 통해 접근할 수 있습니다.)

    -   (d) [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)로 핸들러를 등록할 때 `act->sa_mask`에 지정한 시그널을 스레드의 시그널 마스크에 추가합니다. 핸들러를 등록할 때 `SA_NODEFER`를 지정하지 않았다면 전달되는 시그널도 시그널 마스크에 추가합니다. 따라서 핸들러가 실행되는 동안 이 시그널들은 차단됩니다.

2.  커널은 스택에 시그널 핸들러의 프레임을 구성합니다. 커널은 스레드의 프로그램 카운터가 시그널 핸들러 함수의 첫 명령을 가리키도록 설정하고, 그 함수의 반환 주소가 시그널 트램펄린이라고 하는 사용자 공간 코드([sigreturn(2)](https://man7.org/linux/man-pages/man2/sigreturn.2.html)에서 설명)를 가리키도록 구성합니다.

3.  커널은 제어를 사용자 공간으로 다시 넘기고, 시그널 핸들러 함수의 시작 부분에서 실행이 시작됩니다.

4.  시그널 핸들러가 반환되면 제어가 시그널 트램펄린 코드로 넘어갑니다.

5.  시그널 트램펄린은 [sigreturn(2)](https://man7.org/linux/man-pages/man2/sigreturn.2.html)을 호출합니다. 이 시스템 콜은 1단계에서 만든 스택 프레임의 정보를 사용해 스레드를 시그널 핸들러가 호출되기 전의 상태로 복원합니다. 이 과정에서 스레드의 시그널 마스크와 대체 시그널 스택 설정도 복원됩니다. [sigreturn(2)](https://man7.org/linux/man-pages/man2/sigreturn.2.html) 호출이 완료되면 커널은 제어를 사용자 공간으로 다시 넘기고, 스레드는 시그널 핸들러에 의해 중단된 지점에서 실행을 다시 시작합니다.

시그널 핸들러가 반환되지 않으면(예: [siglongjmp(3)](https://man7.org/linux/man-pages/man3/siglongjmp.3.html)를 사용해 핸들러 밖으로 제어를 넘기거나, 핸들러가 [execve(2)](execve.2.md)로 새 프로그램을 실행하는 경우) 마지막 단계가 수행되지 않는다는 점에 유의하세요. 특히 이런 경우에 시그널 핸들러에 진입할 때 차단된 시그널의 차단을 해제하려면, ([sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html)를 사용해) 시그널 마스크의 상태를 복원하는 것은 프로그래머의 책임입니다. ([siglongjmp(3)](https://man7.org/linux/man-pages/man3/siglongjmp.3.html)는 대응하는 [sigsetjmp(3)](https://man7.org/linux/man-pages/man3/sigsetjmp.3.html) 호출에서 지정한 *savesigs* 값에 따라 시그널 마스크를 복원할 수도 있고 하지 않을 수도 있습니다.)

커널의 관점에서 시그널 핸들러 코드의 실행은 다른 사용자 공간 코드의 실행과 완전히 같습니다. 즉, 커널은 스레드가 현재 시그널 핸들러 안에서 실행 중임을 나타내는 특별한 상태 정보를 기록하지 않습니다. 필요한 모든 상태 정보는 사용자 공간 레지스터와 사용자 공간 스택에 유지됩니다. 따라서 중첩된 시그널 핸들러를 호출할 수 있는 깊이는 사용자 공간 스택(그리고 합리적인 소프트웨어 설계!)에 의해서만 제한됩니다.

### 표준 시그널

Linux는 아래에 나열된 표준 시그널을 지원합니다. 표의 두 번째 열은 시그널을 명시한 표준(있는 경우)을 나타냅니다. "P1990"은 시그널이 원래의 POSIX.1-1990 표준에 설명되어 있음을 나타내고, "P2001"은 시그널이 SUSv2와 POSIX.1-2001에서 추가되었음을 나타냅니다.

| 시그널 | 표준 | 동작 | 설명 |
| --- | --- | --- | --- |
| SIGABRT | P1990 | Core | [abort(3)](https://man7.org/linux/man-pages/man3/abort.3.html)의 중단 시그널 |
| SIGALRM | P1990 | Term | [alarm(2)](https://man7.org/linux/man-pages/man2/alarm.2.html)의 타이머 시그널 |
| SIGBUS | P2001 | Core | 버스 오류(잘못된 메모리 접근) |
| SIGCHLD | P1990 | Ign | 자식이 정지되었거나 종료됨 |
| SIGCLD | - | Ign | `SIGCHLD`와 같은 의미 |
| SIGCONT | P1990 | Cont | 정지되어 있으면 계속 실행 |
| SIGEMT | - | Term | 에뮬레이터 트랩 |
| SIGFPE | P1990 | Core | 부동소수점 예외 |
| SIGHUP | P1990 | Term | 제어 터미널에서 연결 끊김 감지 또는 제어 프로세스의 종료 |
| SIGILL | P1990 | Core | 잘못된 명령 |
| SIGINFO | - |  | `SIGPWR`과 같은 의미 |
| SIGINT | P1990 | Term | 키보드 인터럽트 |
| SIGIO | - | Term | 이제 I/O 가능(4.2BSD) |
| SIGIOT | - | Core | IOT 트랩. `SIGABRT`와 같은 의미 |
| SIGKILL | P1990 | Term | 강제 종료 시그널 |
| SIGLOST | - | Term | 파일 잠금 상실(사용되지 않음) |
| SIGPIPE | P1990 | Term | 깨진 파이프: 읽는 쪽이 없는 파이프에 쓰기. [pipe(7)](pipe.7.md) 참고 |
| SIGPOLL | P2001 | Term | 폴링 가능한 이벤트(Sys V). `SIGIO`와 같은 의미 |
| SIGPROF | P2001 | Term | 프로파일링 타이머 만료 |
| SIGPWR | - | Term | 전원 장애(System V) |
| SIGQUIT | P1990 | Core | 키보드 종료(quit) |
| SIGSEGV | P1990 | Core | 잘못된 메모리 참조 |
| SIGSTKFLT | - | Term | 보조 프로세서의 스택 오류(사용되지 않음) |
| SIGSTOP | P1990 | Stop | 프로세스 정지 |
| SIGTSTP | P1990 | Stop | 터미널에서 정지 입력 |
| SIGSYS | P2001 | Core | 잘못된 시스템 콜(SVr4). [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html)도 참고 |
| SIGTERM | P1990 | Term | 종료 시그널 |
| SIGTRAP | P2001 | Core | 추적/중단점 트랩 |
| SIGTTIN | P1990 | Stop | 백그라운드 프로세스의 터미널 입력 |
| SIGTTOU | P1990 | Stop | 백그라운드 프로세스의 터미널 출력 |
| SIGUNUSED | - | Core | `SIGSYS`와 같은 의미 |
| SIGURG | P2001 | Ign | 소켓의 긴급 상황(4.2BSD) |
| SIGUSR1 | P1990 | Term | 사용자 정의 시그널 1 |
| SIGUSR2 | P1990 | Term | 사용자 정의 시그널 2 |
| SIGVTALRM | P2001 | Term | 가상 알람 시계(4.2BSD) |
| SIGXCPU | P2001 | Core | CPU 시간 제한 초과(4.2BSD). [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고 |
| SIGXFSZ | P2001 | Core | 파일 크기 제한 초과(4.2BSD). [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html) 참고 |
| SIGWINCH | - | Ign | 창 크기 조정 시그널(4.3BSD, Sun) |

`SIGKILL`과 `SIGSTOP` 시그널은 잡거나 차단하거나 무시할 수 없습니다.

Linux 2.2까지는 `SIGSYS`, `SIGXCPU`, `SIGXFSZ`와 (SPARC와 MIPS 이외의 아키텍처에서) `SIGBUS`의 기본 동작이 (코어 덤프 없이) 프로세스를 종료하는 것이었습니다. (다른 일부 UNIX 시스템에서는 `SIGXCPU`와 `SIGXFSZ`의 기본 동작이 코어 덤프 없이 프로세스를 종료하는 것입니다.) Linux 2.4는 이 시그널들에 대한 POSIX.1-2001 요구 사항을 따르며, 코어 덤프와 함께 프로세스를 종료합니다.

`SIGEMT`는 POSIX.1-2001에 명시되어 있지 않지만 대부분의 다른 UNIX 시스템에 있으며, 그곳에서 기본 동작은 일반적으로 코어 덤프와 함께 프로세스를 종료하는 것입니다.

`SIGPWR`(POSIX.1-2001에 명시되어 있지 않음)은 이 시그널이 있는 다른 UNIX 시스템에서 일반적으로 기본적으로 무시됩니다.

`SIGIO`(POSIX.1-2001에 명시되어 있지 않음)는 다른 여러 UNIX 시스템에서 기본적으로 무시됩니다.

### 표준 시그널의 대기열 및 전달 의미

한 프로세스에 여러 표준 시그널이 보류 중이면 시그널이 전달되는 순서는 명시되어 있지 않습니다.

표준 시그널은 대기열에 쌓이지 않습니다. 어떤 표준 시그널이 차단된 동안 그 시그널이 여러 번 발생하면, 시그널의 인스턴스 하나만 보류 중으로 표시됩니다(그리고 차단이 해제되면 시그널은 한 번만 전달됩니다). 표준 시그널이 이미 보류 중인 경우, 같은 시그널의 후속 인스턴스가 도착해도 그 시그널과 연관된 `siginfo_t` 구조체([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 참고)는 덮어쓰이지 않습니다. 따라서 프로세스는 시그널의 첫 번째 인스턴스와 연관된 정보를 받습니다.

### 표준 시그널의 번호

각 시그널의 숫자 값은 아래 표에 나와 있습니다. 표에서 보듯이 많은 시그널은 아키텍처에 따라 숫자 값이 다릅니다. 표의 각 행에서 첫 번째 숫자 값은 x86, ARM, 그 밖의 대부분의 아키텍처에서의 시그널 번호이고, 두 번째 값은 Alpha와 SPARC, 세 번째 값은 MIPS, 마지막 값은 PARISC의 시그널 번호입니다. 대시(-)는 해당 아키텍처에 시그널이 없음을 나타냅니다.

| 시그널 | x86/ARM, 대부분의 다른 아키텍처 | Alpha/ SPARC | MIPS | PARISC | 참고 |
| --- | --- | --- | --- | --- | --- |
| SIGHUP | 1 | 1 | 1 | 1 |  |
| SIGINT | 2 | 2 | 2 | 2 |  |
| SIGQUIT | 3 | 3 | 3 | 3 |  |
| SIGILL | 4 | 4 | 4 | 4 |  |
| SIGTRAP | 5 | 5 | 5 | 5 |  |
| SIGABRT | 6 | 6 | 6 | 6 |  |
| SIGIOT | 6 | 6 | 6 | 6 |  |
| SIGBUS | 7 | 10 | 10 | 10 |  |
| SIGEMT | - | 7 | 7 | - |  |
| SIGFPE | 8 | 8 | 8 | 8 |  |
| SIGKILL | 9 | 9 | 9 | 9 |  |
| SIGUSR1 | 10 | 30 | 16 | 16 |  |
| SIGSEGV | 11 | 11 | 11 | 11 |  |
| SIGUSR2 | 12 | 31 | 17 | 17 |  |
| SIGPIPE | 13 | 13 | 13 | 13 |  |
| SIGALRM | 14 | 14 | 14 | 14 |  |
| SIGTERM | 15 | 15 | 15 | 15 |  |
| SIGSTKFLT | 16 | - | - | 7 |  |
| SIGCHLD | 17 | 20 | 18 | 18 |  |
| SIGCLD | - | - | 18 | - |  |
| SIGCONT | 18 | 19 | 25 | 26 |  |
| SIGSTOP | 19 | 17 | 23 | 24 |  |
| SIGTSTP | 20 | 18 | 24 | 25 |  |
| SIGTTIN | 21 | 21 | 26 | 27 |  |
| SIGTTOU | 22 | 22 | 27 | 28 |  |
| SIGURG | 23 | 16 | 21 | 29 |  |
| SIGXCPU | 24 | 24 | 30 | 12 |  |
| SIGXFSZ | 25 | 25 | 31 | 30 |  |
| SIGVTALRM | 26 | 26 | 28 | 20 |  |
| SIGPROF | 27 | 27 | 29 | 21 |  |
| SIGWINCH | 28 | 28 | 20 | 23 |  |
| SIGIO | 29 | 23 | 22 | 22 |  |
| SIGPOLL |  |  |  |  | SIGIO와 같음 |
| SIGPWR | 30 | 29/- | 19 | 19 |  |
| SIGINFO | - | 29/- | - | - |  |
| SIGLOST | - | -/29 | - | - |  |
| SIGSYS | 31 | 12 | 12 | 31 |  |
| SIGUNUSED | 31 | - | - | 31 |  |

다음 사항에 유의하세요.

-   `SIGUNUSED`가 정의된 곳에서는 `SIGSYS`와 같은 의미입니다. glibc 2.26부터 `SIGUNUSED`는 어떤 아키텍처에서도 더 이상 정의되지 않습니다.

-   시그널 29는 Alpha에서는 `SIGINFO`/`SIGPWR`(같은 값의 동의어)이지만 SPARC에서는 `SIGLOST`입니다.

### 실시간 시그널

버전 2.2부터 Linux는 원래 POSIX.1b 실시간 확장에 정의된(그리고 지금은 POSIX.1-2001에 포함된) 실시간 시그널을 지원합니다. 지원되는 실시간 시그널의 범위는 `SIGRTMIN`과 `SIGRTMAX` 매크로로 정의됩니다. POSIX.1-2001은 구현이 최소 `_POSIX_RTSIG_MAX`(8)개의 실시간 시그널을 지원할 것을 요구합니다.

Linux 커널은 32부터 64까지 번호가 매겨진 33개의 서로 다른 실시간 시그널을 지원합니다. 하지만 glibc POSIX 스레드 구현은 내부적으로 두 개(NPTL) 또는 세 개(LinuxThreads)의 실시간 시그널을 사용하며([pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html) 참고), `SIGRTMIN`의 값을 그에 맞게(34 또는 35로) 조정합니다. 사용 가능한 실시간 시그널의 범위는 glibc 스레딩 구현에 따라 달라지고(이러한 차이는 사용 가능한 커널과 glibc에 따라 런타임에 발생할 수 있음) 실제로 실시간 시그널의 범위는 UNIX 시스템마다 다르므로, 프로그램은 *하드코딩된 번호로 실시간 시그널을 참조해서는 안 되며*, 대신 항상 `SIGRTMIN`+n 표기법으로 실시간 시그널을 참조하고 `SIGRTMIN`+n이 `SIGRTMAX`를 초과하지 않는지 적절한 (런타임) 검사를 포함해야 합니다.

표준 시그널과 달리 실시간 시그널에는 미리 정의된 의미가 없습니다. 실시간 시그널 전체를 애플리케이션에서 정의한 목적으로 사용할 수 있습니다.

처리되지 않은 실시간 시그널의 기본 동작은 시그널을 받은 프로세스를 종료하는 것입니다.

실시간 시그널은 다음과 같은 점에서 구별됩니다.

1.  실시간 시그널의 여러 인스턴스가 대기열에 쌓일 수 있습니다. 반면 표준 시그널이 현재 차단된 동안 그 시그널의 여러 인스턴스가 전달되면, 인스턴스 하나만 대기열에 들어갑니다.

2.  시그널을 [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html)로 보내면 부가 값(정수 또는 포인터)을 시그널과 함께 보낼 수 있습니다. 받는 프로세스가 [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)에 `SA_SIGINFO` 플래그를 사용해 이 시그널의 핸들러를 설정하면, 핸들러의 두 번째 인수로 전달된 `siginfo_t` 구조체의 `si_value` 필드를 통해 이 데이터를 얻을 수 있습니다. 또한 이 구조체의 `si_pid`와 `si_uid` 필드를 사용해 시그널을 보낸 프로세스의 PID와 실제 사용자 ID를 얻을 수 있습니다.

3.  실시간 시그널은 보장된 순서로 전달됩니다. 같은 유형의 여러 실시간 시그널은 보낸 순서대로 전달됩니다. 서로 다른 실시간 시그널이 한 프로세스에 전송되면 번호가 가장 낮은 시그널부터 전달됩니다. (즉, 번호가 낮은 시그널의 우선순위가 가장 높습니다.) 반면 한 프로세스에 여러 표준 시그널이 보류 중이면 전달되는 순서는 명시되어 있지 않습니다.

한 프로세스에 표준 시그널과 실시간 시그널이 모두 보류 중일 때 어느 것이 먼저 전달되는지 POSIX는 명시하지 않습니다. Linux는 다른 많은 구현과 마찬가지로 이 경우 표준 시그널에 우선순위를 줍니다.

POSIX에 따르면 구현은 한 프로세스에 최소 `_POSIX_SIGQUEUE_MAX`(32)개의 실시간 시그널이 대기열에 쌓이는 것을 허용해야 합니다. 하지만 Linux는 다르게 동작합니다. 2.6.7까지의 커널에서 Linux는 모든 프로세스의 대기열에 쌓인 실시간 시그널 수에 시스템 전체 제한을 부과합니다. 이 제한은 `/proc/sys/kernel/rtsig-max` 파일을 통해 볼 수 있고 (특권이 있으면) 변경할 수 있습니다. 관련 파일인 `/proc/sys/kernel/rtsig-nr`을 사용하면 현재 대기열에 있는 실시간 시그널의 수를 알 수 있습니다. Linux 2.6.8에서 이 `/proc` 인터페이스들은 대기열에 쌓인 시그널의 사용자별 제한을 지정하는 `RLIMIT_SIGPENDING` 자원 제한으로 대체되었습니다. 자세한 내용은 [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html)을 참고하세요.

실시간 시그널이 추가되면서 시그널 집합 구조체(`sigset_t`)를 32비트에서 64비트로 넓혀야 했습니다. 그 결과 여러 시스템 콜이 더 큰 시그널 집합을 지원하는 새 시스템 콜로 대체되었습니다. 이전 시스템 콜과 새 시스템 콜은 다음과 같습니다.

| Linux 2.0 이하 | Linux 2.2 이상 |
| --- | --- |
| [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) | [rt_sigaction(2)](https://man7.org/linux/man-pages/man2/rt_sigaction.2.html) |
| [sigpending(2)](https://man7.org/linux/man-pages/man2/sigpending.2.html) | [rt_sigpending(2)](https://man7.org/linux/man-pages/man2/rt_sigpending.2.html) |
| [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html) | [rt_sigprocmask(2)](https://man7.org/linux/man-pages/man2/rt_sigprocmask.2.html) |
| [sigreturn(2)](https://man7.org/linux/man-pages/man2/sigreturn.2.html) | [rt_sigreturn(2)](https://man7.org/linux/man-pages/man2/rt_sigreturn.2.html) |
| [sigsuspend(2)](https://man7.org/linux/man-pages/man2/sigsuspend.2.html) | [rt_sigsuspend(2)](https://man7.org/linux/man-pages/man2/rt_sigsuspend.2.html) |
| [sigtimedwait(2)](https://man7.org/linux/man-pages/man2/sigtimedwait.2.html) | [rt_sigtimedwait(2)](https://man7.org/linux/man-pages/man2/rt_sigtimedwait.2.html) |

### 시그널 핸들러에 의한 시스템 콜과 라이브러리 함수의 중단

시스템 콜이나 라이브러리 함수 호출이 블록된 동안 시그널 핸들러가 호출되면 다음 중 하나가 일어납니다.

-   시그널 핸들러가 반환된 뒤 호출이 자동으로 다시 시작됩니다. 또는

-   호출이 `EINTR` 오류로 실패합니다.

이 두 동작 중 어느 것이 일어나는지는 인터페이스와, 시그널 핸들러가 `SA_RESTART` 플래그를 사용해 설정되었는지([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html) 참고)에 따라 달라집니다. 세부 사항은 UNIX 시스템마다 다르며, 아래에서는 Linux의 세부 사항을 설명합니다.

다음 인터페이스 중 하나에 대한 블록된 호출이 시그널 핸들러에 의해 중단되면, `SA_RESTART` 플래그가 사용된 경우 시그널 핸들러가 반환된 뒤 호출이 자동으로 다시 시작됩니다. 그렇지 않으면 호출은 `EINTR` 오류로 실패합니다.

-   "느린" 장치에 대한 [read(2)](read.2.md), [readv(2)](https://man7.org/linux/man-pages/man2/readv.2.html), [write(2)](write.2.md), [writev(2)](https://man7.org/linux/man-pages/man2/writev.2.html), [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 호출. "느린" 장치는 터미널, 파이프, 소켓처럼 I/O 호출이 무기한 블록될 수 있는 장치입니다. 느린 장치에 대한 I/O 호출이 시그널 핸들러에 의해 중단되는 시점까지 이미 일부 데이터를 전송했다면, 호출은 성공 상태(보통 전송된 바이트 수)를 반환합니다. 이 정의에 따르면 (로컬) 디스크는 느린 장치가 아니라는 점에 유의하세요. 디스크 장치에 대한 I/O 작업은 시그널에 의해 중단되지 않습니다.

-   블록될 수 있는 경우의 [open(2)](open.2.md)(예: FIFO를 열 때. [fifo(7)](https://man7.org/linux/man-pages/man7/fifo.7.html) 참고).

-   [wait(2)](wait.2.md), [wait3(2)](https://man7.org/linux/man-pages/man2/wait3.2.html), [wait4(2)](https://man7.org/linux/man-pages/man2/wait4.2.html), [waitid(2)](wait.2.md), [waitpid(2)](wait.2.md).

-   소켓 인터페이스: [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [recvmmsg(2)](https://man7.org/linux/man-pages/man2/recvmmsg.2.html), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html). 단, 소켓에 시간 제한이 설정된 경우는 제외합니다(아래 참고).

-   파일 잠금 인터페이스: [flock(2)](https://man7.org/linux/man-pages/man2/flock.2.html)과 [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `F_SETLKW` 및 `F_OFD_SETLKW` 작업

-   POSIX 메시지 큐 인터페이스: [mq_receive(3)](https://man7.org/linux/man-pages/man3/mq_receive.3.html), [mq_timedreceive(3)](https://man7.org/linux/man-pages/man3/mq_timedreceive.3.html), [mq_send(3)](https://man7.org/linux/man-pages/man3/mq_send.3.html), [mq_timedsend(3)](https://man7.org/linux/man-pages/man3/mq_timedsend.3.html).

-   [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html) `FUTEX_WAIT`(Linux 2.6.22부터. 그 이전에는 항상 `EINTR`로 실패했습니다).

-   [getrandom(2)](https://man7.org/linux/man-pages/man2/getrandom.2.html).

-   [pthread_mutex_lock(3)](https://man7.org/linux/man-pages/man3/pthread_mutex_lock.3.html), [pthread_cond_wait(3)](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3.html) 및 관련 API.

-   [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html) `FUTEX_WAIT_BITSET`.

-   POSIX 세마포어 인터페이스: [sem_wait(3)](https://man7.org/linux/man-pages/man3/sem_wait.3.html)와 [sem_timedwait(3)](https://man7.org/linux/man-pages/man3/sem_timedwait.3.html)(Linux 2.6.22부터. 그 이전에는 항상 `EINTR`로 실패했습니다).

-   [inotify(7)](inotify.7.md) 파일 디스크립터에 대한 [read(2)](read.2.md)(Linux 3.8부터. 그 이전에는 항상 `EINTR`로 실패했습니다).

다음 인터페이스는 `SA_RESTART`의 사용 여부와 관계없이 시그널 핸들러에 의해 중단된 뒤 절대 다시 시작되지 않습니다. 시그널 핸들러에 의해 중단되면 항상 `EINTR` 오류로 실패합니다.

-   [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 소켓에 시간 제한(`SO_RCVTIMEO`)을 설정한 경우의 "입력" 소켓 인터페이스: [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [recvmmsg(2)](https://man7.org/linux/man-pages/man2/recvmmsg.2.html)(NULL이 아닌 *timeout* 인수를 사용한 경우도 해당), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html).

-   [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 소켓에 시간 제한(`SO_RCVTIMEO`)을 설정한 경우의 "출력" 소켓 인터페이스: [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html).

-   시그널을 기다리는 데 사용하는 인터페이스: [pause(2)](https://man7.org/linux/man-pages/man2/pause.2.html), [sigsuspend(2)](https://man7.org/linux/man-pages/man2/sigsuspend.2.html), [sigtimedwait(2)](https://man7.org/linux/man-pages/man2/sigtimedwait.2.html), [sigwaitinfo(2)](https://man7.org/linux/man-pages/man2/sigwaitinfo.2.html).

-   파일 디스크립터 다중화 인터페이스: [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html), [epoll_pwait(2)](https://man7.org/linux/man-pages/man2/epoll_pwait.2.html), [poll(2)](poll.2.md), [ppoll(2)](poll.2.md), [select(2)](select.2.md), [pselect(2)](select.2.md).

-   System V IPC 인터페이스: [msgrcv(2)](https://man7.org/linux/man-pages/man2/msgrcv.2.html), [msgsnd(2)](https://man7.org/linux/man-pages/man2/msgsnd.2.html), [semop(2)](https://man7.org/linux/man-pages/man2/semop.2.html), [semtimedop(2)](https://man7.org/linux/man-pages/man2/semtimedop.2.html).

-   수면 인터페이스: [clock_nanosleep(2)](https://man7.org/linux/man-pages/man2/clock_nanosleep.2.html), [nanosleep(2)](https://man7.org/linux/man-pages/man2/nanosleep.2.html), [usleep(3)](https://man7.org/linux/man-pages/man3/usleep.3.html).

-   [io_getevents(2)](https://man7.org/linux/man-pages/man2/io_getevents.2.html).

[sleep(3)](https://man7.org/linux/man-pages/man3/sleep.3.html) 함수도 핸들러에 의해 중단되면 절대 다시 시작되지 않지만, 남은 수면 시간(초)을 반환해 성공으로 끝납니다.

특정 상황에서는 [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html) 사용자 공간 알림 기능 때문에, 그렇지 않았다면 `SA_RESTART`로 다시 시작되지 않았을 시스템 콜이 다시 시작될 수 있습니다. 자세한 내용은 [seccomp_unotify(2)](https://man7.org/linux/man-pages/man2/seccomp_unotify.2.html)를 참고하세요.

### 정지 시그널에 의한 시스템 콜과 라이브러리 함수의 중단

Linux에서는 시그널 핸들러가 없더라도, 프로세스가 정지 시그널 중 하나로 정지되었다가 `SIGCONT`로 재개된 뒤 일부 블로킹 인터페이스가 `EINTR` 오류로 실패할 수 있습니다. 이 동작은 POSIX.1에서 승인하지 않은 것이며 다른 시스템에서는 발생하지 않습니다.

이 동작을 보이는 Linux 인터페이스는 다음과 같습니다.

-   [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 소켓에 시간 제한(`SO_RCVTIMEO`)을 설정한 경우의 "입력" 소켓 인터페이스: [accept(2)](https://man7.org/linux/man-pages/man2/accept.2.html), [recv(2)](https://man7.org/linux/man-pages/man2/recv.2.html), [recvfrom(2)](https://man7.org/linux/man-pages/man2/recvfrom.2.html), [recvmmsg(2)](https://man7.org/linux/man-pages/man2/recvmmsg.2.html)(NULL이 아닌 *timeout* 인수를 사용한 경우도 해당), [recvmsg(2)](https://man7.org/linux/man-pages/man2/recvmsg.2.html).

-   [setsockopt(2)](https://man7.org/linux/man-pages/man2/setsockopt.2.html)을 사용해 소켓에 시간 제한(`SO_RCVTIMEO`)을 설정한 경우의 "출력" 소켓 인터페이스: 송신 시간 제한(`SO_SNDTIMEO`)이 설정된 경우의 [connect(2)](https://man7.org/linux/man-pages/man2/connect.2.html), [send(2)](https://man7.org/linux/man-pages/man2/send.2.html), [sendto(2)](https://man7.org/linux/man-pages/man2/sendto.2.html), [sendmsg(2)](https://man7.org/linux/man-pages/man2/sendmsg.2.html).

-   [epoll_wait(2)](https://man7.org/linux/man-pages/man2/epoll_wait.2.html), [epoll_pwait(2)](https://man7.org/linux/man-pages/man2/epoll_pwait.2.html).

-   [semop(2)](https://man7.org/linux/man-pages/man2/semop.2.html), [semtimedop(2)](https://man7.org/linux/man-pages/man2/semtimedop.2.html).

-   [sigtimedwait(2)](https://man7.org/linux/man-pages/man2/sigtimedwait.2.html), [sigwaitinfo(2)](https://man7.org/linux/man-pages/man2/sigwaitinfo.2.html).

-   Linux 3.7 이하: [inotify(7)](inotify.7.md) 파일 디스크립터에 대한 [read(2)](read.2.md)

-   Linux 2.6.21 이하: [futex(2)](https://man7.org/linux/man-pages/man2/futex.2.html) `FUTEX_WAIT`, [sem_timedwait(3)](https://man7.org/linux/man-pages/man3/sem_timedwait.3.html), [sem_wait(3)](https://man7.org/linux/man-pages/man3/sem_wait.3.html).

-   Linux 2.6.8 이하: [msgrcv(2)](https://man7.org/linux/man-pages/man2/msgrcv.2.html), [msgsnd(2)](https://man7.org/linux/man-pages/man2/msgsnd.2.html).

-   Linux 2.4 이하: [nanosleep(2)](https://man7.org/linux/man-pages/man2/nanosleep.2.html).

## 표준 준수

별도로 언급한 것을 제외하고 POSIX.1을 따릅니다.

## 참고 사항

비동기 시그널 안전 함수에 대한 설명은 [signal-safety(7)](https://man7.org/linux/man-pages/man7/signal-safety.7.html)를 참고하세요.

`/proc/[pid]/task/[tid]/status` 파일에는 스레드가 차단하거나(`SigBlk`), 잡거나(`SigCgt`), 무시하는(`SigIgn`) 시그널을 보여 주는 여러 필드가 있습니다. (잡거나 무시하는 시그널 집합은 프로세스의 모든 스레드에서 같습니다.) 다른 필드는 스레드를 대상으로 하는 보류 중인 시그널 집합(`SigPnd`)과 프로세스 전체를 대상으로 하는 보류 중인 시그널 집합(`ShdPnd`)을 보여 줍니다. `/proc/[pid]/status`의 대응하는 필드는 메인 스레드의 정보를 보여 줍니다. 자세한 내용은 [proc(5)](proc.5.md)을 참고하세요.

## 버그

하드웨어 예외의 결과로 전달될 수 있는 시그널은 `SIGBUS`, `SIGEMT`, `SIGFPE`, `SIGILL`, `SIGSEGV`, `SIGTRAP`의 여섯 가지입니다. 어떤 하드웨어 예외에 대해 이 시그널들 중 어느 것이 전달되는지는 문서화되어 있지 않으며 항상 이치에 맞는 것도 아닙니다.

예를 들어 한 CPU 아키텍처에서 `SIGSEGV`를 전달하게 하는 잘못된 메모리 접근이 다른 아키텍처에서는 `SIGBUS`를 전달하게 할 수 있으며, 그 반대도 가능합니다.

또 다른 예로, 금지된 인수(3이나 128 이외의 모든 숫자)와 함께 x86 `int` 명령을 사용하면, `SIGILL`이 더 이치에 맞는데도 CPU가 금지된 연산을 커널에 보고하는 방식 때문에 `SIGSEGV`가 전달됩니다.

## 함께 보기

[kill(1)](https://man7.org/linux/man-pages/man1/kill.1.html), [clone(2)](clone.2.md), [getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html), [kill(2)](kill.2.md), [pidfd_send_signal(2)](https://man7.org/linux/man-pages/man2/pidfd_send_signal.2.html), [restart_syscall(2)](https://man7.org/linux/man-pages/man2/restart_syscall.2.html), [rt_sigqueueinfo(2)](https://man7.org/linux/man-pages/man2/rt_sigqueueinfo.2.html), [setitimer(2)](https://man7.org/linux/man-pages/man2/setitimer.2.html), [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html), [sgetmask(2)](https://man7.org/linux/man-pages/man2/sgetmask.2.html), [sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html), [sigaltstack(2)](https://man7.org/linux/man-pages/man2/sigaltstack.2.html), [signal(2)](https://man7.org/linux/man-pages/man2/signal.2.html), [signalfd(2)](https://man7.org/linux/man-pages/man2/signalfd.2.html), [sigpending(2)](https://man7.org/linux/man-pages/man2/sigpending.2.html), [sigprocmask(2)](https://man7.org/linux/man-pages/man2/sigprocmask.2.html), [sigreturn(2)](https://man7.org/linux/man-pages/man2/sigreturn.2.html), [sigsuspend(2)](https://man7.org/linux/man-pages/man2/sigsuspend.2.html), [sigwaitinfo(2)](https://man7.org/linux/man-pages/man2/sigwaitinfo.2.html), [abort(3)](https://man7.org/linux/man-pages/man3/abort.3.html), [bsd_signal(3)](https://man7.org/linux/man-pages/man3/bsd_signal.3.html), [killpg(3)](https://man7.org/linux/man-pages/man3/killpg.3.html), [longjmp(3)](https://man7.org/linux/man-pages/man3/longjmp.3.html), [pthread_sigqueue(3)](https://man7.org/linux/man-pages/man3/pthread_sigqueue.3.html), [raise(3)](https://man7.org/linux/man-pages/man3/raise.3.html), [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html), [sigset(3)](https://man7.org/linux/man-pages/man3/sigset.3.html), [sigsetops(3)](https://man7.org/linux/man-pages/man3/sigsetops.3.html), [sigvec(3)](https://man7.org/linux/man-pages/man3/sigvec.3.html), [sigwait(3)](https://man7.org/linux/man-pages/man3/sigwait.3.html), [strsignal(3)](https://man7.org/linux/man-pages/man3/strsignal.3.html), [swapcontext(3)](https://man7.org/linux/man-pages/man3/swapcontext.3.html), [sysv_signal(3)](https://man7.org/linux/man-pages/man3/sysv_signal.3.html), [core(5)](https://man7.org/linux/man-pages/man5/core.5.html), [proc(5)](proc.5.md), [nptl(7)](https://man7.org/linux/man-pages/man7/nptl.7.html), [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html), [sigevent(7)](https://man7.org/linux/man-pages/man7/sigevent.7.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
signal(7) 2021-03-22
https://man7.org/linux/man-pages/man7/signal.7.html

Copyright (c) 1993 by Thomas Koenig (ig25@rz.uni-karlsruhe.de)
and Copyright (c) 2002, 2006, 2020 by Michael Kerrisk <mtk.manpages@gmail.com>
and Copyright (c) 2008 Linux Foundation, written by Michael Kerrisk
    <mtk.manpages@gmail.com>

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

Modified Sat Jul 24 17:34:08 1993 by Rik Faith (faith@cs.unc.edu)
Modified Sun Jan  7 01:41:27 1996 by Andries Brouwer (aeb@cwi.nl)
Modified Sun Apr 14 12:02:29 1996 by Andries Brouwer (aeb@cwi.nl)
Modified Sat Nov 13 16:28:23 1999 by Andries Brouwer (aeb@cwi.nl)
Modified 10 Apr 2002, by Michael Kerrisk <mtk.manpages@gmail.com>
Modified  7 Jun 2002, by Michael Kerrisk <mtk.manpages@gmail.com>
Added information on real-time signals
Modified 13 Jun 2002, by Michael Kerrisk <mtk.manpages@gmail.com>
Noted that SIGSTKFLT is in fact unused
2004-12-03, Modified mtk, added notes on RLIMIT_SIGPENDING
2006-04-24, mtk, Added text on changing signal dispositions,
        signal mask, and pending signals.
2008-07-04, mtk:
    Added section on system call restarting (SA_RESTART)
    Added section on stop/cont signals interrupting syscalls.
2008-10-05, mtk: various additions
```
