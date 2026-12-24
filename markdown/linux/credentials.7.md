<!-- 원문: https://man7.org/linux/man-pages/man7/credentials.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# credentials(7)

## 이름

credentials - 프로세스 식별자

## 설명

### 프로세스 ID(PID)

각 프로세스에는 [fork(2)](fork.2.md)로 프로세스가 만들어질 때 할당되는 고유한 음이 아닌 정수 식별자가 있습니다. 프로세스는 [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html)를 사용해 자신의 PID를 얻을 수 있습니다. PID는 `pid_t` 타입(`<sys/types.h>`에 정의됨)으로 나타냅니다.

PID는 여러 시스템 콜에서 호출의 영향을 받는 프로세스를 식별하는 데 사용됩니다. 예를 들면 [kill(2)](kill.2.md), [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html), [setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html), [setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html), [setsid(2)](https://man7.org/linux/man-pages/man2/setsid.2.html), [sigqueue(3)](https://man7.org/linux/man-pages/man3/sigqueue.3.html), [waitpid(2)](wait.2.md)가 있습니다.

프로세스의 PID는 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

### 부모 프로세스 ID(PPID)

프로세스의 부모 프로세스 ID는 [fork(2)](fork.2.md)를 사용해 이 프로세스를 만든 프로세스를 식별합니다. 프로세스는 [getppid(2)](https://man7.org/linux/man-pages/man2/getppid.2.html)를 사용해 자신의 PPID를 얻을 수 있습니다. PPID는 `pid_t` 타입으로 나타냅니다.

프로세스의 PPID는 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

### 프로세스 그룹 ID와 세션 ID

각 프로세스에는 세션 ID와 프로세스 그룹 ID가 있으며, 둘 다 `pid_t` 타입으로 나타냅니다. 프로세스는 [getsid(2)](https://man7.org/linux/man-pages/man2/getsid.2.html)를 사용해 자신의 세션 ID를, [getpgrp(2)](https://man7.org/linux/man-pages/man2/getpgrp.2.html)를 사용해 자신의 프로세스 그룹 ID를 얻을 수 있습니다.

[fork(2)](fork.2.md)로 만들어진 자식은 부모의 세션 ID와 프로세스 그룹 ID를 상속합니다. 프로세스의 세션 ID와 프로세스 그룹 ID는 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

세션과 프로세스 그룹은 셸 작업 제어를 지원하기 위해 고안된 추상화입니다. 프로세스 그룹("작업"이라고도 함)은 같은 프로세스 그룹 ID를 공유하는 프로세스의 모음입니다. 셸은 단일 명령이나 파이프라인을 실행하는 데 사용하는 프로세스들을 위해 새 프로세스 그룹을 만듭니다(예: "ls \| wc" 명령을 실행하려고 만든 두 프로세스는 같은 프로세스 그룹에 들어갑니다). 프로세스가 속한 그룹은 [setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html)를 사용해 설정할 수 있습니다. 프로세스 ID가 프로세스 그룹 ID와 같은 프로세스가 그 그룹의 *프로세스 그룹 리더*입니다.

세션은 같은 세션 ID를 공유하는 프로세스의 모음입니다. 프로세스 그룹의 모든 구성원은 세션 ID도 같습니다(즉, 프로세스 그룹의 모든 구성원은 항상 같은 세션에 속하므로, 세션과 프로세스 그룹은 프로세스의 엄격한 2단계 계층 구조를 이룹니다). 프로세스가 [setsid(2)](https://man7.org/linux/man-pages/man2/setsid.2.html)를 호출하면 새 세션이 만들어지며, 새 세션의 세션 ID는 [setsid(2)](https://man7.org/linux/man-pages/man2/setsid.2.html)를 호출한 프로세스의 PID와 같습니다. 세션을 만든 프로세스를 *세션 리더*라고 합니다.

세션의 모든 프로세스는 *제어 터미널*을 공유합니다. 제어 터미널은 세션 리더가 처음 터미널을 열 때 설정됩니다([open(2)](open.2.md)을 호출할 때 `O_NOCTTY` 플래그를 지정하지 않은 경우). 터미널은 최대 하나의 세션에 대해서만 제어 터미널이 될 수 있습니다.

세션의 작업 중 최대 하나만 *포그라운드 작업*이 될 수 있으며, 세션의 다른 작업은 *백그라운드 작업*입니다. 포그라운드 작업만 터미널에서 읽을 수 있습니다. 백그라운드의 프로세스가 터미널에서 읽으려고 하면 그 프로세스 그룹에 `SIGTTIN` 시그널이 전송되어 작업이 중단됩니다. 터미널에 `TOSTOP` 플래그가 설정되어 있으면([termios(3)](https://man7.org/linux/man-pages/man3/termios.3.html) 참고) 포그라운드 작업만 터미널에 쓸 수 있습니다. 백그라운드 작업이 쓰면 `SIGTTOU` 시그널이 발생해 작업이 중단됩니다. 시그널을 발생시키는 터미널 키(예: 보통 control-C인 *인터럽트* 키)를 누르면 포그라운드 작업의 프로세스에 시그널이 전송됩니다.

[kill(2)](kill.2.md), [killpg(3)](https://man7.org/linux/man-pages/man3/killpg.3.html), [getpriority(2)](https://man7.org/linux/man-pages/man2/getpriority.2.html), [setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html), [ioprio_get(2)](https://man7.org/linux/man-pages/man2/ioprio_get.2.html), [ioprio_set(2)](https://man7.org/linux/man-pages/man2/ioprio_set.2.html), [waitid(2)](wait.2.md), [waitpid(2)](wait.2.md)를 비롯한 여러 시스템 콜과 라이브러리 함수는 프로세스 그룹의 모든 구성원에 대해 동작할 수 있습니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)의 `F_GETOWN`, `F_GETOWN_EX`, `F_SETOWN`, `F_SETOWN_EX` 작업에 대한 설명도 참고하세요.

### 사용자 및 그룹 식별자

각 프로세스에는 연관된 여러 사용자 ID와 그룹 ID가 있습니다. 이 ID들은 정수이며, 각각 `uid_t`와 `gid_t` 타입(`<sys/types.h>`에 정의됨)으로 나타냅니다.

Linux에서 각 프로세스에는 다음 사용자 및 그룹 식별자가 있습니다.

-   실제 사용자 ID와 실제 그룹 ID. 이 ID들은 누가 프로세스를 소유하는지를 결정합니다. 프로세스는 [getuid(2)](https://man7.org/linux/man-pages/man2/getuid.2.html)([getgid(2)](https://man7.org/linux/man-pages/man2/getgid.2.html))를 사용해 자신의 실제 사용자(그룹) ID를 얻을 수 있습니다.

-   유효 사용자 ID와 유효 그룹 ID. 이 ID들은 메시지 큐, 공유 메모리, 세마포어 같은 공유 자원에 접근할 때 프로세스가 가질 권한을 커널이 결정하는 데 사용됩니다. 대부분의 UNIX 시스템에서 이 ID들은 파일에 접근할 때의 권한도 결정합니다. 하지만 Linux는 이 작업에 아래에서 설명하는 파일 시스템 ID를 사용합니다. 프로세스는 [geteuid(2)](https://man7.org/linux/man-pages/man2/geteuid.2.html)([getegid(2)](https://man7.org/linux/man-pages/man2/getegid.2.html))를 사용해 자신의 유효 사용자(그룹) ID를 얻을 수 있습니다.

-   저장된 set-user-ID와 저장된 set-group-ID. 이 ID들은 set-user-ID와 set-group-ID 프로그램에서, 프로그램이 실행될 때 설정된 해당 유효 ID의 사본을 저장하는 데 사용됩니다([execve(2)](execve.2.md) 참고). set-user-ID 프로그램은 유효 사용자 ID를 실제 사용자 ID의 값과 저장된 set-user-ID의 값 사이에서 전환해 특권을 얻거나 버릴 수 있습니다. 이 전환은 [seteuid(2)](https://man7.org/linux/man-pages/man2/seteuid.2.html), [setreuid(2)](https://man7.org/linux/man-pages/man2/setreuid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html) 호출을 통해 이루어집니다. set-group-ID 프로그램은 [setegid(2)](https://man7.org/linux/man-pages/man2/setegid.2.html), [setregid(2)](https://man7.org/linux/man-pages/man2/setregid.2.html), [setresgid(2)](https://man7.org/linux/man-pages/man2/setresgid.2.html)를 사용해 비슷한 작업을 수행합니다. 프로세스는 [getresuid(2)](https://man7.org/linux/man-pages/man2/getresuid.2.html)([getresgid(2)](https://man7.org/linux/man-pages/man2/getresgid.2.html))를 사용해 저장된 set-user-ID(set-group-ID)를 얻을 수 있습니다.

-   파일 시스템 사용자 ID와 파일 시스템 그룹 ID(Linux 고유). 이 ID들은 아래에서 설명하는 보조 그룹 ID와 함께 파일에 접근하는 권한을 결정하는 데 사용됩니다. 자세한 내용은 [path_resolution(7)](path_resolution.7.md)을 참고하세요. 프로세스의 유효 사용자(그룹) ID가 변경될 때마다 커널은 파일 시스템 사용자(그룹) ID도 같은 값으로 자동 변경합니다. 따라서 파일 시스템 ID는 보통 해당 유효 ID와 같은 값을 가지며, 파일 권한 검사의 의미는 Linux와 다른 UNIX 시스템에서 같습니다. [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html)와 [setfsgid(2)](https://man7.org/linux/man-pages/man2/setfsgid.2.html)를 호출하면 파일 시스템 ID를 유효 ID와 다르게 만들 수 있습니다.

-   보조 그룹 ID. 파일과 다른 공유 자원에 접근할 때 권한 검사에 사용되는 추가 그룹 ID의 집합입니다. 2.6.4 이전의 Linux 커널에서는 프로세스가 최대 32개의 보조 그룹에 속할 수 있습니다. 커널 2.6.4부터는 프로세스가 최대 65536개의 보조 그룹에 속할 수 있습니다. `sysconf(_SC_NGROUPS_MAX)` 호출을 사용하면 프로세스가 속할 수 있는 보조 그룹의 수를 알 수 있습니다. 프로세스는 [getgroups(2)](https://man7.org/linux/man-pages/man2/getgroups.2.html)를 사용해 자신의 보조 그룹 ID 집합을 얻을 수 있습니다.

[fork(2)](fork.2.md)로 만들어진 자식 프로세스는 부모의 사용자 ID와 그룹 ID의 사본을 상속합니다. [execve(2)](execve.2.md) 중에 프로세스의 실제 사용자 및 그룹 ID와 보조 그룹 ID는 유지됩니다. 유효 ID와 저장된 set ID는 [execve(2)](execve.2.md)에 설명된 대로 변경될 수 있습니다.

위에서 언급한 목적 외에도 프로세스의 사용자 ID는 다른 여러 상황에서 사용됩니다.

-   시그널을 보내는 권한을 결정할 때([kill(2)](kill.2.md) 참고)

-   [setpriority(2)](https://man7.org/linux/man-pages/man2/setpriority.2.html), [sched_setaffinity(2)](https://man7.org/linux/man-pages/man2/sched_setaffinity.2.html), [sched_setscheduler(2)](https://man7.org/linux/man-pages/man2/sched_setscheduler.2.html), [sched_setparam(2)](https://man7.org/linux/man-pages/man2/sched_setparam.2.html), [sched_setattr(2)](https://man7.org/linux/man-pages/man2/sched_setattr.2.html), [ioprio_set(2)](https://man7.org/linux/man-pages/man2/ioprio_set.2.html)을 사용해 프로세스 스케줄링 매개변수(nice 값, 실시간 스케줄링 정책과 우선순위, CPU 친화도, I/O 우선순위)를 설정하는 권한을 결정할 때

-   자원 제한을 검사할 때([getrlimit(2)](https://man7.org/linux/man-pages/man2/getrlimit.2.html) 참고)

-   프로세스가 만들 수 있는 inotify 인스턴스 수의 제한을 검사할 때([inotify(7)](inotify.7.md) 참고)

### 프로세스의 사용자 및 그룹 ID 수정하기

관련 매뉴얼 페이지에 설명된 규칙에 따라, 프로세스는 다음 API를 사용해 자신의 사용자 및 그룹 ID를 수정할 수 있습니다.

-   [setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html) ([setgid(2)](https://man7.org/linux/man-pages/man2/setgid.2.html))

    프로세스의 실제(경우에 따라 유효 및 저장된 set) 사용자(그룹) ID를 수정합니다.

-   [seteuid(2)](https://man7.org/linux/man-pages/man2/seteuid.2.html) ([setegid(2)](https://man7.org/linux/man-pages/man2/setegid.2.html))

    프로세스의 유효 사용자(그룹) ID를 수정합니다.

-   [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html) ([setfsgid(2)](https://man7.org/linux/man-pages/man2/setfsgid.2.html))

    프로세스의 파일 시스템 사용자(그룹) ID를 수정합니다.

-   [setreuid(2)](https://man7.org/linux/man-pages/man2/setreuid.2.html) ([setregid(2)](https://man7.org/linux/man-pages/man2/setregid.2.html))

    프로세스의 실제 및 유효(경우에 따라 저장된 set) 사용자(그룹) ID를 수정합니다.

-   [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html) ([setresgid(2)](https://man7.org/linux/man-pages/man2/setresgid.2.html))

    프로세스의 실제, 유효, 저장된 set 사용자(그룹) ID를 수정합니다.

-   [setgroups(2)](https://man7.org/linux/man-pages/man2/setgroups.2.html)

    프로세스의 보조 그룹 목록을 수정합니다.

프로세스의 유효 사용자(그룹) ID에 대한 변경은 프로세스의 파일 시스템 사용자(그룹) ID에 자동으로 반영됩니다. 프로세스의 유효 사용자 ID나 유효 그룹 ID를 변경하면 [prctl(2)](https://man7.org/linux/man-pages/man2/prctl.2.html)에 설명된 대로 프로세스의 "dumpable" 속성에도 영향을 줄 수 있습니다.

프로세스의 사용자 및 그룹 ID를 변경하면 [capabilities(7)](capabilities.7.md)에 설명된 대로 프로세스의 기능 권한에 영향을 줄 수 있습니다.

## 표준 준수

프로세스 ID, 부모 프로세스 ID, 프로세스 그룹 ID, 세션 ID는 POSIX.1에 명시되어 있습니다. 실제, 유효, 저장된 set 사용자 및 그룹 ID와 보조 그룹 ID는 POSIX.1에 명시되어 있습니다. 파일 시스템 사용자 및 그룹 ID는 Linux 확장입니다.

## 참고 사항

`/proc/[pid]/status` 파일의 여러 필드는 위에서 설명한 프로세스 자격 증명을 보여 줍니다. 자세한 내용은 [proc(5)](proc.5.md)을 참고하세요.

POSIX 스레드 명세는 프로세스의 모든 스레드가 자격 증명을 공유할 것을 요구합니다. 하지만 커널 수준에서 Linux는 스레드마다 별도의 사용자 및 그룹 자격 증명을 유지합니다. NPTL 스레딩 구현은 사용자나 그룹 자격 증명에 대한 모든 변경(예: [setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html) 호출)이 프로세스의 모든 POSIX 스레드에 반영되도록 작업을 수행합니다. 자세한 내용은 [nptl(7)](https://man7.org/linux/man-pages/man7/nptl.7.html)을 참고하세요.

## 함께 보기

[bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html), [csh(1)](https://man7.org/linux/man-pages/man1/csh.1.html), [groups(1)](https://man7.org/linux/man-pages/man1/groups.1.html), [id(1)](https://man7.org/linux/man-pages/man1/id.1.html), [newgrp(1)](https://man7.org/linux/man-pages/man1/newgrp.1.html), [ps(1)](https://man7.org/linux/man-pages/man1/ps.1.html), [runuser(1)](https://man7.org/linux/man-pages/man1/runuser.1.html), [setpriv(1)](https://man7.org/linux/man-pages/man1/setpriv.1.html), [sg(1)](https://man7.org/linux/man-pages/man1/sg.1.html), [su(1)](https://man7.org/linux/man-pages/man1/su.1.html), [access(2)](https://man7.org/linux/man-pages/man2/access.2.html), [execve(2)](execve.2.md), [faccessat(2)](https://man7.org/linux/man-pages/man2/faccessat.2.html), [fork(2)](fork.2.md), [getgroups(2)](https://man7.org/linux/man-pages/man2/getgroups.2.html), [getpgrp(2)](https://man7.org/linux/man-pages/man2/getpgrp.2.html), [getpid(2)](https://man7.org/linux/man-pages/man2/getpid.2.html), [getppid(2)](https://man7.org/linux/man-pages/man2/getppid.2.html), [getsid(2)](https://man7.org/linux/man-pages/man2/getsid.2.html), [kill(2)](kill.2.md), [setegid(2)](https://man7.org/linux/man-pages/man2/setegid.2.html), [seteuid(2)](https://man7.org/linux/man-pages/man2/seteuid.2.html), [setfsgid(2)](https://man7.org/linux/man-pages/man2/setfsgid.2.html), [setfsuid(2)](https://man7.org/linux/man-pages/man2/setfsuid.2.html), [setgid(2)](https://man7.org/linux/man-pages/man2/setgid.2.html), [setgroups(2)](https://man7.org/linux/man-pages/man2/setgroups.2.html), [setpgid(2)](https://man7.org/linux/man-pages/man2/setpgid.2.html), [setresgid(2)](https://man7.org/linux/man-pages/man2/setresgid.2.html), [setresuid(2)](https://man7.org/linux/man-pages/man2/setresuid.2.html), [setsid(2)](https://man7.org/linux/man-pages/man2/setsid.2.html), [setuid(2)](https://man7.org/linux/man-pages/man2/setuid.2.html), [waitpid(2)](wait.2.md), [euidaccess(3)](https://man7.org/linux/man-pages/man3/euidaccess.3.html), [initgroups(3)](https://man7.org/linux/man-pages/man3/initgroups.3.html), [killpg(3)](https://man7.org/linux/man-pages/man3/killpg.3.html), [tcgetpgrp(3)](https://man7.org/linux/man-pages/man3/tcgetpgrp.3.html), [tcgetsid(3)](https://man7.org/linux/man-pages/man3/tcgetsid.3.html), [tcsetpgrp(3)](https://man7.org/linux/man-pages/man3/tcsetpgrp.3.html), [group(5)](https://man7.org/linux/man-pages/man5/group.5.html), [passwd(5)](https://man7.org/linux/man-pages/man5/passwd.5.html), [shadow(5)](https://man7.org/linux/man-pages/man5/shadow.5.html), [capabilities(7)](capabilities.7.md), [namespaces(7)](namespaces.7.md), [path_resolution(7)](path_resolution.7.md), [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html), [pthreads(7)](https://man7.org/linux/man-pages/man7/pthreads.7.html), [signal(7)](signal.7.md), [system_data_types(7)](https://man7.org/linux/man-pages/man7/system_data_types.7.html), [unix(7)](unix.7.md), [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html), [sudo(8)](https://man7.org/linux/man-pages/man8/sudo.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
credentials(7) 2020-11-01
https://man7.org/linux/man-pages/man7/credentials.7.html

Copyright (c) 2007 by Michael Kerrisk <mtk.manpages@gmail.com>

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

2007-06-13 Creation
```
