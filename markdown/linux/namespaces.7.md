<!-- 원문: https://man7.org/linux/man-pages/man7/namespaces.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# namespaces(7)

## 이름

namespaces - Linux 네임스페이스의 개요

## 설명

네임스페이스는 전역 시스템 자원을 추상화로 감싸, 네임스페이스 안의 프로세스에게 전역 자원의 격리된 자체 인스턴스를 가지고 있는 것처럼 보이게 합니다. 전역 자원에 대한 변경은 네임스페이스에 속한 다른 프로세스에게는 보이지만 그 밖의 프로세스에게는 보이지 않습니다. 네임스페이스의 한 가지 용도는 컨테이너를 구현하는 것입니다.

이 페이지는 여러 네임스페이스 유형에 대한 정보를 안내하고, 연관된 `/proc` 파일을 설명하고, 네임스페이스를 다루는 API를 요약합니다.

### 네임스페이스 유형

다음 표는 Linux에서 사용할 수 있는 네임스페이스 유형을 보여 줍니다. 표의 두 번째 열은 여러 API에서 네임스페이스 유형을 지정하는 데 사용하는 플래그 값을 보여 줍니다. 세 번째 열은 네임스페이스 유형에 대한 세부 정보를 제공하는 매뉴얼 페이지입니다. 마지막 열은 네임스페이스 유형이 격리하는 자원의 요약입니다.

| 네임스페이스 | 플래그 | 페이지 | 격리 대상 |
| --- | --- | --- | --- |
| Cgroup | CLONE_NEWCGROUP | [cgroup_namespaces(7)](https://man7.org/linux/man-pages/man7/cgroup_namespaces.7.html) | cgroup 루트 디렉터리 |
| IPC | CLONE_NEWIPC | [ipc_namespaces(7)](https://man7.org/linux/man-pages/man7/ipc_namespaces.7.html) | System V IPC, POSIX 메시지 큐 |
| Network | CLONE_NEWNET | [network_namespaces(7)](https://man7.org/linux/man-pages/man7/network_namespaces.7.html) | 네트워크 장치, 스택, 포트 등 |
| Mount | CLONE_NEWNS | [mount_namespaces(7)](https://man7.org/linux/man-pages/man7/mount_namespaces.7.html) | 마운트 지점 |
| PID | CLONE_NEWPID | [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html) | 프로세스 ID |
| Time | CLONE_NEWTIME | [time_namespaces(7)](https://man7.org/linux/man-pages/man7/time_namespaces.7.html) | 부팅 시계와 단조 시계 |
| User | CLONE_NEWUSER | [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html) | 사용자 ID와 그룹 ID |
| UTS | CLONE_NEWUTS | [uts_namespaces(7)](https://man7.org/linux/man-pages/man7/uts_namespaces.7.html) | 호스트 이름과 NIS 도메인 이름 |

### 네임스페이스 API

아래에서 설명하는 여러 `/proc` 파일과 함께, 네임스페이스 API에는 다음 시스템 콜이 포함됩니다.

-   [clone(2)](clone.2.md)

    [clone(2)](clone.2.md) 시스템 콜은 새 프로세스를 만듭니다. 호출의 *flags* 인수에 위에 나열된 `CLONE_NEW*` 플래그를 하나 이상 지정하면, 플래그마다 새 네임스페이스가 만들어지고 자식 프로세스는 그 네임스페이스들의 구성원이 됩니다. (이 시스템 콜은 네임스페이스와 관련 없는 여러 기능도 구현합니다.)

-   [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)

    [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html) 시스템 콜을 사용하면 호출한 프로세스가 기존 네임스페이스에 들어갈 수 있습니다. 들어갈 네임스페이스는 아래에서 설명하는 `/proc/[pid]/ns` 파일 중 하나를 가리키는 파일 디스크립터로 지정합니다.

-   [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)

    [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html) 시스템 콜은 호출한 프로세스를 새 네임스페이스로 옮깁니다. 호출의 *flags* 인수에 위에 나열된 `CLONE_NEW*` 플래그를 하나 이상 지정하면, 플래그마다 새 네임스페이스가 만들어지고 호출한 프로세스는 그 네임스페이스들의 구성원이 됩니다. (이 시스템 콜은 네임스페이스와 관련 없는 여러 기능도 구현합니다.)

-   [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)

    여러 [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html) 작업을 사용하면 네임스페이스에 대한 정보를 알아낼 수 있습니다. 이 작업들은 [ioctl_ns(2)](https://man7.org/linux/man-pages/man2/ioctl_ns.2.html)에 설명되어 있습니다.

[clone(2)](clone.2.md)과 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)를 사용해 새 네임스페이스를 만들려면 대부분의 경우 `CAP_SYS_ADMIN` 기능 권한이 필요합니다. 새 네임스페이스에서 만든 쪽은 이후 그 네임스페이스에서 만들어지거나 그 네임스페이스에 들어오는 다른 프로세스에게 보이는 전역 자원을 변경할 힘을 가지기 때문입니다. 사용자 네임스페이스는 예외입니다. Linux 3.8부터 사용자 네임스페이스를 만드는 데는 특권이 필요하지 않습니다.

### /proc/\[pid\]/ns/ 디렉터리

각 프로세스에는 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)로 조작할 수 있는 네임스페이스마다 항목이 하나씩 들어 있는 `/proc/[pid]/ns/` 하위 디렉터리가 있습니다.

```text
$ ls -l /proc/$$/ns | awk '{print $1, $9, $10, $11}'
total 0
lrwxrwxrwx. cgroup -> cgroup:[4026531835]
lrwxrwxrwx. ipc -> ipc:[4026531839]
lrwxrwxrwx. mnt -> mnt:[4026531840]
lrwxrwxrwx. net -> net:[4026531969]
lrwxrwxrwx. pid -> pid:[4026531836]
lrwxrwxrwx. pid_for_children -> pid:[4026531834]
lrwxrwxrwx. time -> time:[4026531834]
lrwxrwxrwx. time_for_children -> time:[4026531834]
lrwxrwxrwx. user -> user:[4026531837]
lrwxrwxrwx. uts -> uts:[4026531838]
```

이 디렉터리의 파일 중 하나를 파일 시스템의 다른 곳에 바인드 마운트([mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html) 참고)하면, 현재 네임스페이스에 있는 모든 프로세스가 종료되더라도 `pid`로 지정한 프로세스의 해당 네임스페이스가 살아 있게 됩니다.

이 디렉터리의 파일 중 하나(또는 이 파일 중 하나에 바인드 마운트된 파일)를 열면 `pid`로 지정한 프로세스의 해당 네임스페이스에 대한 파일 핸들이 반환됩니다. 이 파일 디스크립터가 열려 있는 한, 네임스페이스의 모든 프로세스가 종료되더라도 네임스페이스는 살아 있습니다. 파일 디스크립터를 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html)에 전달할 수 있습니다.

Linux 3.7 이하에서 이 파일들은 하드 링크로 보였습니다. Linux 3.8부터는 심볼릭 링크로 나타납니다. 두 프로세스가 같은 네임스페이스에 있으면 두 프로세스의 `/proc/[pid]/ns/xxx` 심볼릭 링크의 장치 ID와 아이노드 번호가 같습니다. 애플리케이션은 [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html)이 반환하는 `stat.st_dev`와 `stat.st_ino` 필드를 사용해 이를 확인할 수 있습니다. 이 심볼릭 링크의 내용은 다음 예제처럼 네임스페이스 유형과 아이노드 번호가 들어 있는 문자열입니다.

```text
$ readlink /proc/$$/ns/uts
uts:[4026531838]
```

이 하위 디렉터리의 심볼릭 링크는 다음과 같습니다.

-   `/proc/[pid]/ns/cgroup`(Linux 4.6부터)

    이 파일은 프로세스의 cgroup 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/ipc`(Linux 3.0부터)

    이 파일은 프로세스의 IPC 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/mnt`(Linux 3.8부터)

    이 파일은 프로세스의 마운트 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/net`(Linux 3.0부터)

    이 파일은 프로세스의 네트워크 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/pid`(Linux 3.8부터)

    이 파일은 프로세스의 PID 네임스페이스에 대한 핸들입니다. 이 핸들은 프로세스의 수명 동안 바뀌지 않습니다(즉, 프로세스가 속한 PID 네임스페이스는 절대 바뀌지 않습니다).

-   `/proc/[pid]/ns/pid_for_children`(Linux 4.12부터)

    이 파일은 이 프로세스가 만드는 자식 프로세스의 PID 네임스페이스에 대한 핸들입니다. 이는 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)와 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html) 호출([pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html) 참고)의 결과로 바뀔 수 있으므로, 이 파일은 `/proc/[pid]/ns/pid`와 다를 수 있습니다. 심볼릭 링크는 네임스페이스에서 첫 번째 자식 프로세스가 만들어진 뒤에야 값을 가집니다. (그 전에는 심볼릭 링크에 대한 [readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)가 빈 버퍼를 반환합니다.)

-   `/proc/[pid]/ns/time`(Linux 5.6부터)

    이 파일은 프로세스의 시간 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/time_for_children`(Linux 5.6부터)

    이 파일은 이 프로세스가 만드는 자식 프로세스의 시간 네임스페이스에 대한 핸들입니다. 이는 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)와 [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html) 호출([time_namespaces(7)](https://man7.org/linux/man-pages/man7/time_namespaces.7.html) 참고)의 결과로 바뀔 수 있으므로, 이 파일은 `/proc/[pid]/ns/time`과 다를 수 있습니다.

-   `/proc/[pid]/ns/user`(Linux 3.8부터)

    이 파일은 프로세스의 사용자 네임스페이스에 대한 핸들입니다.

-   `/proc/[pid]/ns/uts`(Linux 3.0부터)

    이 파일은 프로세스의 UTS 네임스페이스에 대한 핸들입니다.

이 심볼릭 링크들을 역참조하거나 읽는([readlink(2)](https://man7.org/linux/man-pages/man2/readlink.2.html)) 권한은 ptrace 접근 모드 `PTRACE_MODE_READ_FSCREDS` 검사로 결정됩니다. [ptrace(2)](https://man7.org/linux/man-pages/man2/ptrace.2.html)를 참고하세요.

### /proc/sys/user 디렉터리

`/proc/sys/user` 디렉터리(Linux 4.9부터 있음)의 파일은 만들 수 있는 여러 유형의 네임스페이스 수에 대한 제한을 나타냅니다. 파일은 다음과 같습니다.

-   `max_cgroup_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 cgroup 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_ipc_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 ipc 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_mnt_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 마운트 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_net_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 네트워크 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_pid_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 PID 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_time_namespaces`(Linux 5.7부터)

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 시간 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_user_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 사용자 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

-   `max_uts_namespaces`

    이 파일의 값은 사용자 네임스페이스에서 만들 수 있는 uts 네임스페이스 수에 대한 사용자별 제한을 정의합니다.

이 파일들에 대한 다음 세부 사항에 유의하세요.

-   이 파일들의 값은 특권 프로세스가 수정할 수 있습니다.

-   이 파일들이 나타내는 값은 파일을 여는 프로세스가 있는 사용자 네임스페이스의 제한입니다.

-   제한은 사용자별로 적용됩니다. 같은 사용자 네임스페이스의 각 사용자는 정의된 제한까지 네임스페이스를 만들 수 있습니다.

-   제한은 UID 0을 포함한 모든 사용자에게 적용됩니다.

-   이 제한은 적용될 수 있는 다른 네임스페이스별 제한(예: PID 네임스페이스와 사용자 네임스페이스의 제한)에 더해 적용됩니다.

-   이 제한에 걸리면 [clone(2)](clone.2.md)과 [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html)는 `ENOSPC` 오류로 실패합니다.

-   초기 사용자 네임스페이스에서 이 파일들 각각의 기본값은 만들 수 있는 스레드 수 제한(`/proc/sys/kernel/threads-max`)의 절반입니다. 모든 하위 사용자 네임스페이스에서 각 파일의 기본값은 `MAXINT`입니다.

-   네임스페이스가 만들어지면 그 객체는 조상 네임스페이스에도 집계됩니다. 더 정확히는 다음과 같습니다.

    -   각 사용자 네임스페이스에는 만든 사용자의 UID가 있습니다.

    -   네임스페이스가 만들어지면 각 조상 사용자 네임스페이스에서 만든 사용자의 UID에 집계되며, 커널은 조상 네임스페이스에서 만든 사용자의 UID에 대한 해당 네임스페이스 제한을 초과하지 않도록 합니다.

    -   앞에서 언급한 점 때문에, 새 사용자 네임스페이스를 만드는 것을 현재 사용자 네임스페이스에서 시행 중인 제한을 벗어나는 수단으로 사용할 수 없습니다.

### 네임스페이스의 수명

다른 요인이 없다면, 네임스페이스는 네임스페이스의 마지막 프로세스가 종료되거나 네임스페이스를 떠날 때 자동으로 해체됩니다. 하지만 구성원 프로세스가 없더라도 네임스페이스를 계속 존재하게 할 수 있는 다른 요인이 여러 가지 있습니다. 이러한 요인은 다음과 같습니다.

-   해당 `/proc/[pid]/ns/*` 파일에 대한 열린 파일 디스크립터나 바인드 마운트가 있습니다.

-   네임스페이스가 계층적이며(즉, PID 네임스페이스나 사용자 네임스페이스이며) 자식 네임스페이스가 있습니다.

-   하나 이상의 비사용자 네임스페이스를 소유한 사용자 네임스페이스입니다.

-   PID 네임스페이스이며, `/proc/[pid]/ns/pid_for_children` 심볼릭 링크를 통해 그 네임스페이스를 참조하는 프로세스가 있습니다.

-   시간 네임스페이스이며, `/proc/[pid]/ns/time_for_children` 심볼릭 링크를 통해 그 네임스페이스를 참조하는 프로세스가 있습니다.

-   IPC 네임스페이스이며, 해당하는 *mqueue* 파일 시스템 마운트([mq_overview(7)](https://man7.org/linux/man-pages/man7/mq_overview.7.html) 참고)가 이 네임스페이스를 참조합니다.

-   PID 네임스페이스이며, 해당하는 [proc(5)](proc.5.md) 파일 시스템 마운트가 이 네임스페이스를 참조합니다.

## 예제

[clone(2)](clone.2.md)과 [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)를 참고하세요.

## 함께 보기

[nsenter(1)](https://man7.org/linux/man-pages/man1/nsenter.1.html), [readlink(1)](https://man7.org/linux/man-pages/man1/readlink.1.html), [unshare(1)](https://man7.org/linux/man-pages/man1/unshare.1.html), [clone(2)](clone.2.md), [ioctl_ns(2)](https://man7.org/linux/man-pages/man2/ioctl_ns.2.html), [setns(2)](https://man7.org/linux/man-pages/man2/setns.2.html), [unshare(2)](https://man7.org/linux/man-pages/man2/unshare.2.html), [proc(5)](proc.5.md), [capabilities(7)](capabilities.7.md), [cgroup_namespaces(7)](https://man7.org/linux/man-pages/man7/cgroup_namespaces.7.html), [cgroups(7)](cgroups.7.md), [credentials(7)](credentials.7.md), [ipc_namespaces(7)](https://man7.org/linux/man-pages/man7/ipc_namespaces.7.html), [network_namespaces(7)](https://man7.org/linux/man-pages/man7/network_namespaces.7.html), [pid_namespaces(7)](https://man7.org/linux/man-pages/man7/pid_namespaces.7.html), [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html), [uts_namespaces(7)](https://man7.org/linux/man-pages/man7/uts_namespaces.7.html), [lsns(8)](https://man7.org/linux/man-pages/man8/lsns.8.html), [switch_root(8)](https://man7.org/linux/man-pages/man8/switch_root.8.html)

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
namespaces(7) 2021-08-27
https://man7.org/linux/man-pages/man7/namespaces.7.html

Copyright (c) 2013, 2016, 2017 by Michael Kerrisk <mtk.manpages@gmail.com>
and Copyright (c) 2012 by Eric W. Biederman <ebiederm@xmission.com>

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
```
