<!-- 원문: https://man7.org/linux/man-pages/man7/inotify.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# inotify(7)

## 이름

inotify - 파일 시스템 이벤트 모니터링

## 설명

*inotify* API는 파일 시스템 이벤트를 모니터링하는 메커니즘을 제공합니다. inotify는 개별 파일을 모니터링하거나 디렉터리를 모니터링하는 데 사용할 수 있습니다. 디렉터리를 모니터링하면 inotify는 디렉터리 자체와 디렉터리 안의 파일에 대한 이벤트를 반환합니다.

이 API에는 다음 시스템 콜을 사용합니다.

-   [inotify_init(2)](https://man7.org/linux/man-pages/man2/inotify_init.2.html)은 inotify 인스턴스를 만들고 그 inotify 인스턴스를 가리키는 파일 디스크립터를 반환합니다. 더 최근의 [inotify_init1(2)](https://man7.org/linux/man-pages/man2/inotify_init1.2.html)은 [inotify_init(2)](https://man7.org/linux/man-pages/man2/inotify_init.2.html)과 같지만, 일부 추가 기능을 사용할 수 있게 하는 *flags* 인수가 있습니다.

-   [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)는 inotify 인스턴스와 연관된 "감시 목록"을 조작합니다. 감시 목록의 각 항목("감시")은 파일이나 디렉터리의 경로 이름과, 그 경로 이름이 가리키는 파일에 대해 커널이 모니터링해야 하는 이벤트의 집합을 지정합니다. [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)는 새 감시 항목을 만들거나 기존 감시를 수정합니다. 각 감시에는 고유한 "감시 디스크립터"가 있으며, 이는 감시가 생성될 때 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)가 반환하는 정수입니다.

-   모니터링되는 파일과 디렉터리에 이벤트가 발생하면, 그 이벤트는 [read(2)](read.2.md)를 사용해 inotify 파일 디스크립터에서 읽을 수 있는 구조화된 데이터로 애플리케이션에 제공됩니다(아래 참고).

-   [inotify_rm_watch(2)](https://man7.org/linux/man-pages/man2/inotify_rm_watch.2.html)는 inotify 감시 목록에서 항목을 제거합니다.

-   inotify 인스턴스를 가리키는 모든 파일 디스크립터가 ([close(2)](close.2.md)를 사용해) 닫히면, 기반 객체와 그 자원은 커널이 재사용할 수 있도록 해제되며 연관된 모든 감시가 자동으로 해제됩니다.

주의 깊게 프로그래밍하면 애플리케이션은 inotify를 사용해 파일 시스템 객체 집합의 상태를 효율적으로 모니터링하고 캐시할 수 있습니다. 하지만 견고한 애플리케이션은 모니터링 로직의 버그나 아래에서 설명하는 종류의 경쟁 때문에 캐시가 파일 시스템 상태와 일치하지 않게 될 수 있다는 점을 고려해야 합니다. 일관성 검사를 어느 정도 수행하고, 불일치가 감지되면 캐시를 다시 구축하는 것이 아마도 현명합니다.

### inotify 파일 디스크립터에서 이벤트 읽기

어떤 이벤트가 발생했는지 확인하기 위해 애플리케이션은 inotify 파일 디스크립터에서 [read(2)](read.2.md)합니다. 지금까지 발생한 이벤트가 없으면, 블로킹 파일 디스크립터라고 가정할 때 [read(2)](read.2.md)는 이벤트가 하나 이상 발생할 때까지 블록됩니다(시그널에 의해 중단되는 경우는 예외이며, 이때 호출은 `EINTR` 오류로 실패합니다. [signal(7)](signal.7.md) 참고).

성공한 각 [read(2)](read.2.md)는 다음 구조체가 하나 이상 들어 있는 버퍼를 반환합니다.

```c
struct inotify_event {
    int      wd;       /* Watch descriptor */
    uint32_t mask;     /* Mask describing event */
    uint32_t cookie;   /* Unique cookie associating related
                          events (for rename(2)) */
    uint32_t len;      /* Size of name field */
    char     name[];   /* Optional null-terminated name */
};
```

`wd`는 이 이벤트가 발생한 감시를 식별합니다. 이전의 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html) 호출이 반환한 감시 디스크립터 중 하나입니다.

`mask`에는 발생한 이벤트를 설명하는 비트가 들어 있습니다(아래 참고).

`cookie`는 관련된 이벤트를 연결하는 고유한 정수입니다. 현재 이는 이름 변경 이벤트에만 사용되며, 애플리케이션이 그 결과로 생긴 `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트 쌍을 연결할 수 있게 합니다. 다른 모든 이벤트 유형의 경우 `cookie`는 0으로 설정됩니다.

`name` 필드는 감시되는 디렉터리 안의 파일에 대한 이벤트가 반환될 때만 존재하며, 감시되는 디렉터리 안의 파일 이름을 식별합니다. 이 파일 이름은 널로 끝나며, 이후의 읽기를 적절한 주소 경계에 정렬하기 위해 널 바이트('\\0')가 더 들어 있을 수 있습니다.

`len` 필드는 널 바이트를 포함해 `name`에 있는 모든 바이트를 셉니다. 따라서 각 `inotify_event` 구조체의 길이는 `sizeof(struct inotify_event)+len`입니다.

[read(2)](read.2.md)에 제공한 버퍼가 다음 이벤트에 대한 정보를 반환하기에 너무 작을 때의 동작은 커널 버전에 따라 다릅니다. 2.6.21 이전 커널에서는 [read(2)](read.2.md)가 0을 반환하고, 커널 2.6.21부터는 [read(2)](read.2.md)가 `EINVAL` 오류로 실패합니다. 다음 크기의 버퍼를 지정하면

```text
sizeof(struct inotify_event) + NAME_MAX + 1
```

이벤트를 하나 이상 읽기에 충분합니다.

### inotify 이벤트

[inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)의 `mask` 인수와, inotify 파일 디스크립터를 [read(2)](read.2.md)할 때 반환되는 `inotify_event` 구조체의 `mask` 필드는 모두 inotify 이벤트를 식별하는 비트 마스크입니다. 다음 비트는 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)를 호출할 때 `mask`에 지정할 수 있으며, [read(2)](read.2.md)가 반환하는 `mask` 필드에 반환될 수 있습니다.

-   `IN_ACCESS` (+)

    파일에 접근했습니다(예: [read(2)](read.2.md), [execve(2)](execve.2.md)).

-   `IN_ATTRIB` (\*)

    메타데이터가 변경되었습니다. 예를 들어 권한(예: [chmod(2)](https://man7.org/linux/man-pages/man2/chmod.2.html)), 타임스탬프(예: [utimensat(2)](https://man7.org/linux/man-pages/man2/utimensat.2.html)), 확장 속성([setxattr(2)](https://man7.org/linux/man-pages/man2/setxattr.2.html)), 링크 수(Linux 2.6.25부터. 예: [link(2)](https://man7.org/linux/man-pages/man2/link.2.html)의 대상과 [unlink(2)](https://man7.org/linux/man-pages/man2/unlink.2.html)), 사용자/그룹 ID(예: [chown(2)](https://man7.org/linux/man-pages/man2/chown.2.html))가 있습니다.

-   `IN_CLOSE_WRITE` (+)

    쓰기용으로 열린 파일이 닫혔습니다.

-   `IN_CLOSE_NOWRITE` (\*)

    쓰기용으로 열리지 않은 파일이나 디렉터리가 닫혔습니다.

-   `IN_CREATE` (+)

    감시되는 디렉터리에 파일/디렉터리가 생성되었습니다(예: [open(2)](open.2.md) `O_CREAT`, [mkdir(2)](https://man7.org/linux/man-pages/man2/mkdir.2.html), [link(2)](https://man7.org/linux/man-pages/man2/link.2.html), [symlink(2)](https://man7.org/linux/man-pages/man2/symlink.2.html), UNIX 도메인 소켓에 대한 [bind(2)](https://man7.org/linux/man-pages/man2/bind.2.html)).

-   `IN_DELETE` (+)

    감시되는 디렉터리에서 파일/디렉터리가 삭제되었습니다.

-   `IN_DELETE_SELF`

    감시되는 파일/디렉터리 자체가 삭제되었습니다. (이 이벤트는 객체가 다른 파일 시스템으로 이동할 때도 발생합니다. [mv(1)](https://man7.org/linux/man-pages/man1/mv.1.html)는 사실상 파일을 다른 파일 시스템으로 복사한 다음 원래 파일 시스템에서 삭제하기 때문입니다.) 또한 이후 그 감시 디스크립터에 대해 `IN_IGNORED` 이벤트가 생성됩니다.

-   `IN_MODIFY` (+)

    파일이 수정되었습니다(예: [write(2)](write.2.md), [truncate(2)](https://man7.org/linux/man-pages/man2/truncate.2.html)).

-   `IN_MOVE_SELF`

    감시되는 파일/디렉터리 자체가 이동했습니다.

-   `IN_MOVED_FROM` (+)

    파일 이름이 변경될 때 이전 파일 이름이 들어 있는 디렉터리에 대해 생성됩니다.

-   `IN_MOVED_TO` (+)

    파일 이름이 변경될 때 새 파일 이름이 들어 있는 디렉터리에 대해 생성됩니다.

-   `IN_OPEN` (\*)

    파일이나 디렉터리가 열렸습니다.

inotify 모니터링은 inode를 기반으로 합니다. 파일을 모니터링할 때(파일이 들어 있는 디렉터리를 모니터링할 때는 제외), (같은 디렉터리나 다른 디렉터리에 있는) 파일에 대한 어떤 링크에서 일어난 활동에 대해서도 이벤트가 생성될 수 있습니다.

디렉터리를 모니터링할 때는 다음과 같습니다.

-   위에서 별표(\*)로 표시된 이벤트는 디렉터리 자체와 디렉터리 안의 객체 모두에 대해 발생할 수 있습니다.

-   더하기 기호(+)로 표시된 이벤트는 디렉터리 안의 객체에 대해서만 발생합니다(디렉터리 자체에 대해서는 발생하지 않음).

*참고*: 디렉터리를 모니터링할 때, 모니터링되는 디렉터리 밖에 있는 경로 이름(즉, 링크)을 통해 이벤트가 수행되면 디렉터리 안의 파일에 대한 이벤트가 생성되지 않습니다.

감시되는 디렉터리 안의 객체에 대해 이벤트가 생성되면, 반환된 `inotify_event` 구조체의 `name` 필드가 디렉터리 안에 있는 파일의 이름을 식별합니다.

`IN_ALL_EVENTS` 매크로는 위의 모든 이벤트의 비트 마스크로 정의되어 있습니다. 이 매크로는 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)를 호출할 때 `mask` 인수로 사용할 수 있습니다.

두 가지 편의 매크로가 추가로 정의되어 있습니다.

-   `IN_MOVE`

    `IN_MOVED_FROM | IN_MOVED_TO`와 같습니다.

-   `IN_CLOSE`

    `IN_CLOSE_WRITE | IN_CLOSE_NOWRITE`와 같습니다.

[inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)를 호출할 때 `mask`에 다음 비트를 추가로 지정할 수 있습니다.

-   `IN_DONT_FOLLOW`(Linux 2.6.15부터)

    *pathname*이 심볼릭 링크이면 역참조하지 않습니다.

-   `IN_EXCL_UNLINK`(Linux 2.6.36부터)

    기본적으로 디렉터리의 자식에 대한 이벤트를 감시할 때, 자식이 디렉터리에서 unlink된 뒤에도 그 자식에 대한 이벤트가 생성됩니다. 이는 일부 애플리케이션에 관심 없는 이벤트를 대량으로 발생시킬 수 있습니다(예: 많은 애플리케이션이 이름을 즉시 unlink하는 임시 파일을 만드는 `/tmp`를 감시하는 경우). `IN_EXCL_UNLINK`를 지정하면 기본 동작이 바뀌어, 감시되는 디렉터리에서 unlink된 자식에 대해서는 이벤트가 생성되지 않습니다.

-   `IN_MASK_ADD`

    *pathname*에 해당하는 파일 시스템 객체에 대한 감시 인스턴스가 이미 있으면, (마스크를 대체하는 대신) `mask`의 이벤트를 감시 마스크에 추가(OR)합니다. `IN_MASK_CREATE`도 지정하면 `EINVAL` 오류가 발생합니다.

-   `IN_ONESHOT`

    *pathname*에 해당하는 파일 시스템 객체를 이벤트 하나에 대해 모니터링한 다음 감시 목록에서 제거합니다.

-   `IN_ONLYDIR`(Linux 2.6.15부터)

    *pathname*이 디렉터리인 경우에만 감시합니다. *pathname*이 디렉터리가 아니면 `ENOTDIR` 오류가 발생합니다. 이 플래그를 사용하면 애플리케이션은 모니터링되는 객체가 디렉터리임을 경쟁 없이 보장할 수 있습니다.

-   `IN_MASK_CREATE`(Linux 4.18부터)

    *pathname*에 연관된 감시가 아직 없는 경우에만 감시합니다. *pathname*이 이미 감시되고 있으면 `EEXIST` 오류가 발생합니다.

    이 플래그를 사용하면 애플리케이션은 새 감시가 기존 감시를 수정하지 않도록 보장할 수 있습니다. 여러 경로가 같은 inode를 가리킬 수 있고, 이 플래그 없이 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)를 여러 번 호출하면 기존 감시 마스크를 덮어쓸 수 있으므로 이는 유용합니다.

[read(2)](read.2.md)가 반환하는 `mask` 필드에는 다음 비트가 설정될 수 있습니다.

-   `IN_IGNORED`

    감시가 명시적으로([inotify_rm_watch(2)](https://man7.org/linux/man-pages/man2/inotify_rm_watch.2.html)) 또는 자동으로(파일이 삭제되었거나 파일 시스템이 마운트 해제됨) 제거되었습니다. "버그"도 참고하세요.

-   `IN_ISDIR`

    이 이벤트의 대상이 디렉터리입니다.

-   `IN_Q_OVERFLOW`

    이벤트 큐가 오버플로했습니다(이 이벤트의 `wd`는 -1입니다).

-   `IN_UNMOUNT`

    감시되는 객체가 들어 있는 파일 시스템이 마운트 해제되었습니다. 또한 이후 그 감시 디스크립터에 대해 `IN_IGNORED` 이벤트가 생성됩니다.

### 예

애플리케이션이 디렉터리 *dir*과 파일 `dir/myfile`의 모든 이벤트를 감시하고 있다고 가정합시다. 아래 예는 이 두 객체에 대해 생성되는 일부 이벤트를 보여 줍니다.

-   fd = open("dir/myfile", O_RDWR);

    *dir*과 `dir/myfile` 모두에 대해 `IN_OPEN` 이벤트를 생성합니다.

-   read(fd, buf, count);

    *dir*과 `dir/myfile` 모두에 대해 `IN_ACCESS` 이벤트를 생성합니다.

-   write(fd, buf, count);

    *dir*과 `dir/myfile` 모두에 대해 `IN_MODIFY` 이벤트를 생성합니다.

-   fchmod(fd, mode);

    *dir*과 `dir/myfile` 모두에 대해 `IN_ATTRIB` 이벤트를 생성합니다.

-   close(fd);

    *dir*과 `dir/myfile` 모두에 대해 `IN_CLOSE_WRITE` 이벤트를 생성합니다.

애플리케이션이 디렉터리 `dir1`과 `dir2`, 그리고 파일 `dir1/myfile`을 감시하고 있다고 가정합시다. 다음 예는 생성될 수 있는 일부 이벤트를 보여 줍니다.

-   link("dir1/myfile", "dir2/new");

    *myfile*에 대해 `IN_ATTRIB` 이벤트를, `dir2`에 대해 `IN_CREATE` 이벤트를 생성합니다.

-   rename("dir1/myfile", "dir2/myfile");

    `dir1`에 대해 `IN_MOVED_FROM` 이벤트를, `dir2`에 대해 `IN_MOVED_TO` 이벤트를, *myfile*에 대해 `IN_MOVE_SELF` 이벤트를 생성합니다. `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트는 `cookie` 값이 같습니다.

`dir1/xx`와 `dir2/yy`가 같은 파일에 대한 (유일한) 링크이고, 애플리케이션이 `dir1`, `dir2`, `dir1/xx`, `dir2/yy`를 감시하고 있다고 가정합시다. 다음 호출을 아래 순서대로 실행하면 다음 이벤트가 생성됩니다.

-   unlink("dir2/yy");

    *xx*에 대해 (링크 수가 바뀌므로) `IN_ATTRIB` 이벤트를, `dir2`에 대해 `IN_DELETE` 이벤트를 생성합니다.

-   unlink("dir1/xx");

    *xx*에 대해 `IN_ATTRIB`, `IN_DELETE_SELF`, `IN_IGNORED` 이벤트를, `dir1`에 대해 `IN_DELETE` 이벤트를 생성합니다.

애플리케이션이 디렉터리 *dir*과 (빈) 디렉터리 `dir/subdir`을 감시하고 있다고 가정합시다. 다음 예는 생성될 수 있는 일부 이벤트를 보여 줍니다.

-   mkdir("dir/new", mode);

    *dir*에 대해 `IN_CREATE | IN_ISDIR` 이벤트를 생성합니다.

-   rmdir("dir/subdir");

    *subdir*에 대해 `IN_DELETE_SELF`와 `IN_IGNORED` 이벤트를, *dir*에 대해 `IN_DELETE | IN_ISDIR` 이벤트를 생성합니다.

### /proc 인터페이스

다음 인터페이스를 사용해 inotify가 소비하는 커널 메모리의 양을 제한할 수 있습니다.

-   `/proc/sys/fs/inotify/max_queued_events`

    이 파일의 값은 애플리케이션이 [inotify_init(2)](https://man7.org/linux/man-pages/man2/inotify_init.2.html)을 호출할 때, 해당 inotify 인스턴스의 대기열에 넣을 수 있는 이벤트 수의 상한을 설정하는 데 사용됩니다. 이 제한을 넘는 이벤트는 버려지지만 `IN_Q_OVERFLOW` 이벤트는 항상 생성됩니다.

-   `/proc/sys/fs/inotify/max_user_instances`

    실제 사용자 ID별로 생성할 수 있는 inotify 인스턴스 수의 상한을 지정합니다.

-   `/proc/sys/fs/inotify/max_user_watches`

    실제 사용자 ID별로 생성할 수 있는 감시 수의 상한을 지정합니다.

## 버전

inotify는 Linux 커널 2.6.13에 병합되었습니다. 필요한 라이브러리 인터페이스는 glibc 버전 2.4에 추가되었습니다. (`IN_DONT_FOLLOW`, `IN_MASK_ADD`, `IN_ONLYDIR`은 glibc 버전 2.5에 추가되었습니다.)

## 표준 준수

inotify API는 Linux 고유입니다.

## 참고 사항

inotify 파일 디스크립터는 [select(2)](select.2.md), [poll(2)](poll.2.md), [epoll(7)](epoll.7.md)을 사용해 모니터링할 수 있습니다. 이벤트를 사용할 수 있으면 파일 디스크립터가 읽을 수 있는 상태로 표시됩니다.

Linux 2.6.25부터 inotify 파일 디스크립터에 시그널 기반 I/O 알림을 사용할 수 있습니다. [fcntl(2)](https://man7.org/linux/man-pages/man2/fcntl.2.html)에 있는 (`O_ASYNC` 플래그를 설정하기 위한) `F_SETFL`, `F_SETOWN`, `F_SETSIG`에 대한 논의를 참고하세요. 시그널 핸들러에 전달되는 `siginfo_t` 구조체([sigaction(2)](https://man7.org/linux/man-pages/man2/sigaction.2.html)에 설명됨)에는 다음 필드가 설정됩니다. `si_fd`는 inotify 파일 디스크립터 번호로, `si_signo`는 시그널 번호로, `si_code`는 `POLL_IN`으로 설정되고, `si_band`에는 `POLLIN`이 설정됩니다.

inotify 파일 디스크립터에 연속으로 생성된 출력 inotify 이벤트가 동일하면(`wd`, `mask`, `cookie`, `name`이 같으면), 이전 이벤트를 아직 읽지 않은 경우 단일 이벤트로 합쳐집니다(단, "버그" 참고). 이는 이벤트 큐에 필요한 커널 메모리의 양을 줄이지만, 애플리케이션이 inotify를 사용해 파일 이벤트의 수를 신뢰성 있게 셀 수 없다는 의미이기도 합니다.

inotify 파일 디스크립터에서 읽어 반환되는 이벤트는 순서가 있는 큐를 이룹니다. 따라서 예를 들어 한 디렉터리에서 다른 디렉터리로 이름을 변경할 때, inotify 파일 디스크립터에 이벤트가 올바른 순서로 생성된다는 것이 보장됩니다.

inotify 파일 디스크립터를 통해 모니터링되는 감시 디스크립터의 집합은 프로세스의 `/proc/[pid]/fdinfo` 디렉터리에 있는 해당 inotify 파일 디스크립터의 항목을 통해 볼 수 있습니다. 자세한 내용은 [proc(5)](proc.5.md)을 참고하세요. `FIONREAD` [ioctl(2)](https://man7.org/linux/man-pages/man2/ioctl.2.html)은 inotify 파일 디스크립터에서 읽을 수 있는 바이트 수를 반환합니다.

### 제한 사항과 주의 사항

inotify API는 inotify 이벤트를 트리거한 사용자나 프로세스에 대한 정보를 제공하지 않습니다. 특히 inotify를 통해 이벤트를 모니터링하는 프로세스가 자신이 트리거한 이벤트와 다른 프로세스가 트리거한 이벤트를 구분할 쉬운 방법이 없습니다.

inotify는 사용자 공간 프로그램이 파일 시스템 API를 통해 트리거하는 이벤트만 보고합니다. 그 결과 네트워크 파일 시스템에서 발생하는 원격 이벤트는 포착하지 못합니다. (애플리케이션이 그런 이벤트를 포착하려면 파일 시스템 폴링으로 대체해야 합니다.) 또한 `/proc`, `/sys`, `/dev/pts` 같은 다양한 의사 파일 시스템은 inotify로 모니터링할 수 없습니다.

inotify API는 [mmap(2)](mmap.2.md), [msync(2)](https://man7.org/linux/man-pages/man2/msync.2.html), [munmap(2)](mmap.2.md) 때문에 발생할 수 있는 파일 접근과 수정을 보고하지 않습니다.

inotify API는 영향을 받은 파일을 파일 이름으로 식별합니다. 하지만 애플리케이션이 inotify 이벤트를 처리할 때는 파일 이름이 이미 삭제되었거나 변경되었을 수 있습니다.

inotify API는 감시 디스크립터를 통해 이벤트를 식별합니다. 감시 디스크립터와 경로 이름 사이의 매핑이 필요하다면 이를 캐시하는 것은 애플리케이션의 책임입니다. 디렉터리 이름 변경이 캐시된 여러 경로 이름에 영향을 줄 수 있다는 점에 주의하세요.

디렉터리의 inotify 모니터링은 재귀적이지 않습니다. 디렉터리 아래의 하위 디렉터리를 모니터링하려면 추가 감시를 만들어야 합니다. 큰 디렉터리 트리에서는 상당한 시간이 걸릴 수 있습니다.

디렉터리 하위 트리 전체를 모니터링하는 중에 그 트리에 새 하위 디렉터리가 생성되거나 기존 디렉터리가 이름 변경으로 그 트리에 들어오면, 새 하위 디렉터리에 대한 감시를 만들 때쯤에는 하위 디렉터리 안에 새 파일(과 하위 디렉터리)이 이미 존재할 수 있다는 점에 주의하세요. 따라서 감시를 추가한 직후 하위 디렉터리의 내용을 스캔하고, 원한다면 그 안에 있는 모든 하위 디렉터리에 대한 감시를 재귀적으로 추가하는 것이 좋습니다.

이벤트 큐가 오버플로할 수 있다는 점에 유의하세요. 이 경우 이벤트가 손실됩니다. 견고한 애플리케이션은 이벤트가 손실될 가능성을 적절히 처리해야 합니다. 예를 들어 애플리케이션 캐시의 일부 또는 전부를 다시 구축해야 할 수 있습니다. (단순하지만 비용이 클 수 있는 한 가지 방법은 inotify 파일 디스크립터를 닫고, 캐시를 비우고, 새 inotify 파일 디스크립터를 만든 다음, 모니터링할 객체에 대한 감시와 캐시 항목을 다시 만드는 것입니다.)

모니터링되는 디렉터리 위에 파일 시스템이 마운트되면 이벤트가 생성되지 않으며, 새 마운트 지점 바로 아래에 있는 객체에 대한 이벤트도 생성되지 않습니다. 이후 파일 시스템이 마운트 해제되면, 그 뒤로 디렉터리와 그 안에 있는 객체에 대한 이벤트가 생성됩니다.

### rename() 이벤트 처리

위에서 언급했듯이 [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html)이 생성하는 `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트 쌍은 공유하는 cookie 값을 통해 짝지을 수 있습니다. 하지만 짝짓는 작업에는 몇 가지 어려움이 있습니다.

이 두 이벤트는 inotify 파일 디스크립터에서 읽을 때 제공되는 이벤트 스트림에서 보통 연속으로 나타납니다. 하지만 이는 보장되지 않습니다. 여러 프로세스가 모니터링되는 객체에 대한 이벤트를 트리거하고 있으면, (드물게) `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트 사이에 임의의 수의 다른 이벤트가 나타날 수 있습니다. 또한 이벤트 쌍이 큐에 원자적으로 삽입된다는 보장도 없습니다. `IN_MOVED_FROM`은 나타났지만 `IN_MOVED_TO`는 아직 나타나지 않은 짧은 간격이 있을 수 있습니다.

따라서 [rename(2)](https://man7.org/linux/man-pages/man2/rename.2.html)이 생성한 `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트 쌍을 짝짓는 것에는 본질적으로 경쟁이 있습니다. (객체의 이름이 모니터링되는 디렉터리 밖으로 변경되면 `IN_MOVED_TO` 이벤트가 아예 없을 수도 있다는 점을 잊지 마세요.) 휴리스틱 방법(예: 이벤트가 항상 연속이라고 가정)을 사용하면 대부분의 경우 짝을 맞출 수 있지만, 일부 경우를 놓칠 수밖에 없으며 이때 애플리케이션은 `IN_MOVED_FROM`과 `IN_MOVED_TO` 이벤트를 서로 관련 없는 것으로 인식하게 됩니다. 그 결과 감시 디스크립터를 소멸시키고 다시 만들면, 그 감시 디스크립터는 보류 중인 이벤트의 감시 디스크립터와 일치하지 않게 됩니다. (이 시나리오를 처리하는 데에는 inotify 파일 디스크립터를 다시 만들고 캐시를 다시 구축하는 것이 유용할 수 있습니다.)

애플리케이션은 `IN_MOVED_FROM` 이벤트가 현재 [read(2)](read.2.md) 호출이 반환한 버퍼에 들어갈 수 있는 마지막 이벤트였고, 함께 오는 `IN_MOVED_TO` 이벤트는 다음 [read(2)](read.2.md)에서만 가져올 수 있는 가능성도 고려해야 합니다. 이 다음 읽기는 `IN_MOVED_FROM`+`IN_MOVED_TO` 이벤트 쌍의 삽입이 원자적이지 않다는 점과 `IN_MOVED_TO` 이벤트가 없을 수도 있다는 점을 감안해 (짧은) 시간 제한을 두고 해야 합니다.

## 버그

Linux 3.19 이전에는 [fallocate(2)](https://man7.org/linux/man-pages/man2/fallocate.2.html)가 inotify 이벤트를 만들지 않았습니다. Linux 3.19부터 [fallocate(2)](https://man7.org/linux/man-pages/man2/fallocate.2.html) 호출은 `IN_MODIFY` 이벤트를 생성합니다.

2.6.16 이전 커널에서는 `IN_ONESHOT` `mask` 플래그가 작동하지 않습니다.

원래 설계되고 구현된 대로라면, `IN_ONESHOT` 플래그는 이벤트 하나가 발생한 뒤 감시가 제거될 때 `IN_IGNORED` 이벤트를 생성하지 않았습니다. 하지만 다른 변경의 의도치 않은 결과로, Linux 2.6.36부터 이 경우 `IN_IGNORED` 이벤트가 생성됩니다.

커널 2.6.25 이전에는, 연속된 동일한 이벤트를 합치도록 의도된 커널 코드(즉, 이전 이벤트를 아직 읽지 않았다면 가장 최근 이벤트 두 개를 합칠 수 있음)가 대신 가장 최근 이벤트를 읽지 않은 *가장 오래된* 이벤트와 합칠 수 있는지 확인했습니다.

[inotify_rm_watch(2)](https://man7.org/linux/man-pages/man2/inotify_rm_watch.2.html)를 호출해(또는 감시 파일이 삭제되거나 그것이 들어 있는 파일 시스템이 마운트 해제되어) 감시 디스크립터가 제거되면, 그 감시 디스크립터에 대해 읽지 않은 보류 중인 이벤트는 계속 읽을 수 있습니다. 이후 [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html)로 감시 디스크립터를 할당할 때 커널은 가능한 감시 디스크립터의 범위(0부터 `INT_MAX`까지)를 증가하는 방향으로 순환합니다. 사용하지 않는 감시 디스크립터를 할당할 때, 그 감시 디스크립터 번호에 대해 읽지 않은 보류 중인 이벤트가 inotify 큐에 있는지는 확인하지 않습니다. 따라서 감시 디스크립터 번호의 이전 사용에 대한 읽지 않은 보류 이벤트가 있는데도 그 감시 디스크립터가 다시 할당될 수 있으며, 그 결과 애플리케이션이 그 이벤트를 읽고 새로 재활용된 감시 디스크립터와 연관된 파일에 속하는 것으로 해석할 수 있습니다. 실제로 이 버그를 만날 가능성은 매우 낮을 수 있습니다. 애플리케이션이 `INT_MAX`개의 감시 디스크립터를 순환하고, 큐에 읽지 않은 이벤트를 남겨 둔 채 그 감시 디스크립터를 해제한 다음, 그 감시 디스크립터를 재활용해야 하기 때문입니다. 이런 이유로, 그리고 실제 애플리케이션에서 이 버그가 발생했다는 보고가 없었기 때문에, Linux 3.15 기준으로 이 잠재적 버그를 없애기 위한 커널 변경은 아직 이루어지지 않았습니다.

## 예제

다음 프로그램은 inotify API의 사용법을 보여 줍니다. 이 프로그램은 명령줄 인수로 전달된 디렉터리를 표시하고 `IN_OPEN`, `IN_CLOSE_NOWRITE`, `IN_CLOSE_WRITE` 유형의 이벤트를 기다립니다.

다음 출력은 파일 `/home/user/temp/foo`를 편집하고 디렉터리 `/tmp`를 나열하는 동안 기록한 것입니다. 파일과 디렉터리가 열리기 전에 `IN_OPEN` 이벤트가 발생했습니다. 파일이 닫힌 뒤 `IN_CLOSE_WRITE` 이벤트가 발생했습니다. 디렉터리가 닫힌 뒤 `IN_CLOSE_NOWRITE` 이벤트가 발생했습니다. 사용자가 ENTER 키를 누르자 프로그램 실행이 끝났습니다.

### 출력 예

```text
$ ./a.out /tmp /home/user/temp
Press enter key to terminate.
Listening for events.
IN_OPEN: /home/user/temp/foo [file]
IN_CLOSE_WRITE: /home/user/temp/foo [file]
IN_OPEN: /tmp/ [directory]
IN_CLOSE_NOWRITE: /tmp/ [directory]

Listening for events stopped.
```

### 프로그램 소스

```c
#include <errno.h>
#include <poll.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/inotify.h>
#include <unistd.h>
#include <string.h>

/* Read all available inotify events from the file descriptor 'fd'.
   wd is the table of watch descriptors for the directories in argv.
   argc is the length of wd and argv.
   argv is the list of watched directories.
   Entry 0 of wd and argv is unused. */

static void
handle_events(int fd, int *wd, int argc, char* argv[])
{
    /* Some systems cannot read integer variables if they are not
       properly aligned. On other systems, incorrect alignment may
       decrease performance. Hence, the buffer used for reading from
       the inotify file descriptor should have the same alignment as
       struct inotify_event. */

    char buf[4096]
        __attribute__ ((aligned(__alignof__(struct inotify_event))));
    const struct inotify_event *event;
    ssize_t len;

    /* Loop while events can be read from inotify file descriptor. */

    for (;;) {

        /* Read some events. */

        len = read(fd, buf, sizeof(buf));
        if (len == -1 && errno != EAGAIN) {
            perror("read");
            exit(EXIT_FAILURE);
        }

        /* If the nonblocking read() found no events to read, then
           it returns -1 with errno set to EAGAIN. In that case,
           we exit the loop. */

        if (len <= 0)
            break;

        /* Loop over all events in the buffer. */

        for (char *ptr = buf; ptr < buf + len;
                ptr += sizeof(struct inotify_event) + event->len) {

            event = (const struct inotify_event *) ptr;

            /* Print event type. */

            if (event->mask & IN_OPEN)
                printf("IN_OPEN: ");
            if (event->mask & IN_CLOSE_NOWRITE)
                printf("IN_CLOSE_NOWRITE: ");
            if (event->mask & IN_CLOSE_WRITE)
                printf("IN_CLOSE_WRITE: ");

            /* Print the name of the watched directory. */

            for (int i = 1; i < argc; ++i) {
                if (wd[i] == event->wd) {
                    printf("%s/", argv[i]);
                    break;
                }
            }

            /* Print the name of the file. */

            if (event->len)
                printf("%s", event->name);

            /* Print type of filesystem object. */

            if (event->mask & IN_ISDIR)
                printf(" [directory]\n");
            else
                printf(" [file]\n");
        }
    }
}

int
main(int argc, char* argv[])
{
    char buf;
    int fd, i, poll_num;
    int *wd;
    nfds_t nfds;
    struct pollfd fds[2];

    if (argc < 2) {
        printf("Usage: %s PATH [PATH ...]\n", argv[0]);
        exit(EXIT_FAILURE);
    }

    printf("Press ENTER key to terminate.\n");

    /* Create the file descriptor for accessing the inotify API. */

    fd = inotify_init1(IN_NONBLOCK);
    if (fd == -1) {
        perror("inotify_init1");
        exit(EXIT_FAILURE);
    }

    /* Allocate memory for watch descriptors. */

    wd = calloc(argc, sizeof(int));
    if (wd == NULL) {
        perror("calloc");
        exit(EXIT_FAILURE);
    }

    /* Mark directories for events
       - file was opened
       - file was closed */

    for (i = 1; i < argc; i++) {
        wd[i] = inotify_add_watch(fd, argv[i],
                                  IN_OPEN | IN_CLOSE);
        if (wd[i] == -1) {
            fprintf(stderr, "Cannot watch '%s': %s\n",
                    argv[i], strerror(errno));
            exit(EXIT_FAILURE);
        }
    }

    /* Prepare for polling. */

    nfds = 2;

    fds[0].fd = STDIN_FILENO;       /* Console input */
    fds[0].events = POLLIN;

    fds[1].fd = fd;                 /* Inotify input */
    fds[1].events = POLLIN;

    /* Wait for events and/or terminal input. */

    printf("Listening for events.\n");
    while (1) {
        poll_num = poll(fds, nfds, -1);
        if (poll_num == -1) {
            if (errno == EINTR)
                continue;
            perror("poll");
            exit(EXIT_FAILURE);
        }

        if (poll_num > 0) {

            if (fds[0].revents & POLLIN) {

                /* Console input is available. Empty stdin and quit. */

                while (read(STDIN_FILENO, &buf, 1) > 0 && buf != '\n')
                    continue;
                break;
            }

            if (fds[1].revents & POLLIN) {

                /* Inotify events are available. */

                handle_events(fd, wd, argc, argv);
            }
        }
    }

    printf("Listening for events stopped.\n");

    /* Close inotify file descriptor. */

    close(fd);

    free(wd);
    exit(EXIT_SUCCESS);
}
```

## 함께 보기

[inotifywait(1)](https://man7.org/linux/man-pages/man1/inotifywait.1.html), [inotifywatch(1)](https://man7.org/linux/man-pages/man1/inotifywatch.1.html), [inotify_add_watch(2)](https://man7.org/linux/man-pages/man2/inotify_add_watch.2.html), [inotify_init(2)](https://man7.org/linux/man-pages/man2/inotify_init.2.html), [inotify_init1(2)](https://man7.org/linux/man-pages/man2/inotify_init1.2.html), [inotify_rm_watch(2)](https://man7.org/linux/man-pages/man2/inotify_rm_watch.2.html), [read(2)](read.2.md), [stat(2)](https://man7.org/linux/man-pages/man2/stat.2.html), [fanotify(7)](https://man7.org/linux/man-pages/man7/fanotify.7.html)

Linux 커널 소스 트리의 `Documentation/filesystems/inotify.txt`

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
inotify(7) 2021-03-22
https://man7.org/linux/man-pages/man7/inotify.7.html

Copyright (C) 2006, 2014 Michael Kerrisk <mtk.manpages@gmail.com>
Copyright (C) 2014 Heinrich Schuchardt <xypron.glpk@gmx.de>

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
