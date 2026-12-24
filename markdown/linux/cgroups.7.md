<!-- 원문: https://man7.org/linux/man-pages/man7/cgroups.7.html | Linux (man-pages) 5.13 | 라이선스: 문서별 상이 | 번역 상태: 완료 -->

# cgroups(7)

## 이름

cgroups - Linux 컨트롤 그룹

## 설명

보통 cgroup이라고 하는 컨트롤 그룹(control group)은 프로세스를 계층적인 그룹으로 구성하고, 그 그룹의 여러 유형의 자원 사용을 제한하고 모니터링할 수 있게 하는 Linux 커널 기능입니다. 커널의 cgroup 인터페이스는 cgroupfs라는 의사 파일 시스템을 통해 제공됩니다. 그룹화는 핵심 cgroup 커널 코드에 구현되어 있고, 자원 추적과 제한은 자원 유형별 서브시스템(메모리, CPU 등)의 집합에 구현되어 있습니다.

### 용어

*cgroup*은 cgroup 파일 시스템을 통해 정의된 제한이나 매개변수의 집합에 묶인 프로세스의 모음입니다.

*서브시스템*은 cgroup에 있는 프로세스의 동작을 수정하는 커널 구성 요소입니다. 여러 서브시스템이 구현되어 있어, cgroup이 사용할 수 있는 CPU 시간과 메모리의 양을 제한하고, cgroup이 사용한 CPU 시간을 집계하고, cgroup에 있는 프로세스의 실행을 동결하고 재개하는 등의 일을 할 수 있습니다. 서브시스템은 때로 *자원 컨트롤러*(또는 간단히 컨트롤러)라고도 합니다.

컨트롤러의 cgroup은 *계층 구조*로 배열됩니다. 이 계층 구조는 cgroup 파일 시스템 안에서 하위 디렉터리를 만들고, 제거하고, 이름을 바꾸어 정의합니다. 계층 구조의 각 수준에서 속성(예: 제한)을 정의할 수 있습니다. cgroup이 제공하는 제한, 제어, 집계는 일반적으로 속성이 정의된 cgroup 아래의 하위 계층 구조 전체에 효과가 있습니다. 따라서 예를 들어 계층 구조의 더 높은 수준에 있는 cgroup에 둔 제한은 자손 cgroup이 초과할 수 없습니다.

### cgroup 버전 1과 버전 2

cgroup 구현은 Linux 2.6.24에서 처음 릴리스되었습니다. 시간이 지나면서 여러 유형의 자원을 관리할 수 있도록 다양한 cgroup 컨트롤러가 추가되었습니다. 하지만 이러한 컨트롤러의 개발은 대체로 조율되지 않아, 컨트롤러 사이에 많은 불일치가 생기고 cgroup 계층 구조의 관리가 상당히 복잡해졌습니다. 이 문제에 대한 더 긴 설명은 커널 소스 파일 `Documentation/admin-guide/cgroup-v2.rst`(Linux 4.17 이하에서는 `Documentation/cgroup-v2.txt`)에서 찾을 수 있습니다.

초기 cgroup 구현(cgroup 버전 1)의 문제 때문에, Linux 3.10부터 이러한 문제를 해결하기 위한 새로운 독립적인 구현 작업이 시작되었습니다. 처음에는 실험적인 것으로 표시되고 `-o __DEVEL__sane_behavior` 마운트 옵션 뒤에 숨겨져 있던 새 버전(cgroup 버전 2)은 Linux 4.5의 릴리스와 함께 마침내 공식화되었습니다. 두 버전의 차이는 아래 본문에서 설명합니다. cgroup v1에 있는 `cgroup.sane_behavior` 파일은 이 마운트 옵션의 흔적입니다. 이 파일은 항상 "0"을 보고하며 하위 호환성을 위해서만 유지됩니다.

cgroup v2는 cgroup v1을 대체하기 위한 것이지만, 이전 시스템은 계속 존재합니다(그리고 호환성 때문에 제거될 가능성은 낮습니다). 현재 cgroup v2는 cgroup v1에서 사용할 수 있는 컨트롤러의 일부만 구현합니다. 두 시스템은 v1 컨트롤러와 v2 컨트롤러를 모두 같은 시스템에 마운트할 수 있도록 구현되어 있습니다. 따라서 예를 들어 버전 2에서 지원하는 컨트롤러를 사용하면서, 버전 2가 아직 지원하지 않는 컨트롤러는 버전 1 컨트롤러로 사용할 수 있습니다. 여기서 유일한 제한은 컨트롤러를 cgroup v1 계층 구조와 cgroup v2 계층 구조에서 동시에 사용할 수 없다는 것입니다.

## cgroup 버전 1

cgroup v1에서는 각 컨트롤러를 별도의 cgroup 파일 시스템에 마운트할 수 있으며, 이 파일 시스템은 시스템에 있는 프로세스의 자체적인 계층 구성을 제공합니다. 여러 (심지어 모든) cgroup v1 컨트롤러를 같은 cgroup 파일 시스템에 함께 마운트할 수도 있습니다. 이는 함께 마운트한 컨트롤러가 같은 프로세스 계층 구성을 관리한다는 의미입니다.

마운트된 각 계층 구조에서 디렉터리 트리는 컨트롤 그룹 계층 구조를 반영합니다. 각 컨트롤 그룹은 디렉터리로 표현되고, 그 자식 컨트롤 cgroup은 각각 자식 디렉터리로 표현됩니다. 예를 들어 `/user/joe/1.session`은 컨트롤 그룹 `1.session`을 나타내며, 이는 cgroup *joe*의 자식이고, *joe*는 `/user`의 자식입니다. 각 cgroup 디렉터리 아래에는 자원 제한과 몇 가지 일반적인 cgroup 속성을 반영하는, 읽거나 쓸 수 있는 파일 집합이 있습니다.

### 태스크(스레드)와 프로세스

cgroup v1에서는 *프로세스*와 *태스크*를 구분합니다. 이 관점에서 프로세스는 여러 태스크로 이루어질 수 있습니다(사용자 공간 관점에서는 더 흔히 스레드라고 하며, 이 매뉴얼 페이지의 나머지 부분에서도 그렇게 부릅니다). cgroup v1에서는 프로세스에 있는 스레드의 cgroup 멤버십을 독립적으로 조작할 수 있습니다.

스레드를 서로 다른 cgroup에 나눌 수 있는 cgroup v1의 기능은 어떤 경우에 문제를 일으켰습니다. 예를 들어 프로세스의 모든 스레드는 단일 주소 공간을 공유하므로 *memory* 컨트롤러에서는 의미가 없었습니다. 이러한 문제 때문에 프로세스에 있는 스레드의 cgroup 멤버십을 독립적으로 조작하는 기능은 초기 cgroup v2 구현에서 제거되었다가, 나중에 더 제한된 형태로 복원되었습니다(아래의 "스레드 모드" 설명 참고).

### v1 컨트롤러 마운트

cgroup을 사용하려면 `CONFIG_CGROUP` 옵션으로 빌드한 커널이 필요합니다. 또한 각 v1 컨트롤러에는 그 컨트롤러를 사용하기 위해 설정해야 하는 연관된 구성 옵션이 있습니다.

v1 컨트롤러를 사용하려면 cgroup 파일 시스템에 마운트해야 합니다. 이러한 마운트의 일반적인 위치는 `/sys/fs/cgroup`에 마운트된 [tmpfs(5)](https://man7.org/linux/man-pages/man5/tmpfs.5.html) 파일 시스템 아래입니다. 따라서 *cpu* 컨트롤러를 다음과 같이 마운트할 수 있습니다.

```text
mount -t cgroup -o cpu none /sys/fs/cgroup/cpu
```

여러 컨트롤러를 같은 계층 구조에 함께 마운트할 수 있습니다. 예를 들어 다음은 *cpu*와 *cpuacct* 컨트롤러를 단일 계층 구조에 함께 마운트합니다.

```text
mount -t cgroup -o cpu,cpuacct none /sys/fs/cgroup/cpu,cpuacct
```

컨트롤러를 함께 마운트하면 프로세스는 함께 마운트된 모든 컨트롤러에서 같은 cgroup에 있게 됩니다. 컨트롤러를 따로 마운트하면 프로세스가 한 컨트롤러에서는 cgroup `/foo1`에 있으면서 다른 컨트롤러에서는 `/foo2/foo3`에 있을 수 있습니다.

모든 v1 컨트롤러를 같은 계층 구조에 함께 마운트할 수 있습니다.

```text
mount -t cgroup -o all cgroup /sys/fs/cgroup
```

(`-o all`을 생략해도 같은 결과를 얻을 수 있습니다. 컨트롤러를 명시적으로 지정하지 않으면 이것이 기본값이기 때문입니다.)

같은 컨트롤러를 여러 cgroup 계층 구조에 마운트할 수는 없습니다. 예를 들어 한 계층 구조에 *cpu*와 *cpuacct* 컨트롤러를 모두 마운트하고, 다른 계층 구조에 *cpu* 컨트롤러만 마운트할 수는 없습니다. 함께 마운트한 컨트롤러의 집합이 정확히 같은 마운트를 여러 개 만들 수는 있습니다. 하지만 이 경우 결과는 같은 계층 구조의 뷰를 제공하는 여러 마운트 지점일 뿐입니다.

많은 시스템에서 v1 컨트롤러는 `/sys/fs/cgroup` 아래에 자동으로 마운트된다는 점에 유의하세요. 특히 [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 이러한 마운트를 자동으로 만듭니다.

### v1 컨트롤러 마운트 해제

마운트된 cgroup 파일 시스템은 다음 예제처럼 [umount(8)](https://man7.org/linux/man-pages/man8/umount.8.html) 명령을 사용해 마운트 해제할 수 있습니다.

```text
umount /sys/fs/cgroup/pids
```

*하지만 다음 사항에 특히 유의하세요*. cgroup 파일 시스템은 사용 중이 아닐 때, 즉 자식 cgroup이 없을 때만 마운트 해제됩니다. 그렇지 않은 경우 [umount(8)](https://man7.org/linux/man-pages/man8/umount.8.html)의 유일한 효과는 마운트를 보이지 않게 하는 것입니다. 따라서 마운트가 정말로 제거되게 하려면 먼저 모든 자식 cgroup을 제거해야 하며, 이는 다시 모든 멤버 프로세스를 그 cgroup에서 루트 cgroup으로 이동한 후에만 할 수 있습니다.

### cgroup 버전 1 컨트롤러

각 cgroup 버전 1 컨트롤러는 커널 구성 옵션(아래에 나열됨)으로 관리됩니다. 또한 cgroup 기능의 사용 가능 여부는 `CONFIG_CGROUPS` 커널 구성 옵션으로 관리됩니다.

-   *cpu*(Linux 2.6.24부터, `CONFIG_CGROUP_SCHED`)

    시스템이 바쁠 때 cgroup에 최소한의 "CPU 몫"을 보장할 수 있습니다. CPU가 바쁘지 않으면 cgroup의 CPU 사용을 제한하지 않습니다. 자세한 내용은 `Documentation/scheduler/sched-design-CFS.rst`(Linux 5.2 이하에서는 `Documentation/scheduler/sched-design-CFS.txt`)를 참고하세요.

    Linux 3.2에서 이 컨트롤러는 CPU "대역폭" 제어를 제공하도록 확장되었습니다. 커널이 `CONFIG_CFS_BANDWIDTH`로 구성되어 있으면, (cgroup 디렉터리의 파일로 정의하는) 각 스케줄링 주기 안에서 cgroup의 프로세스에 할당되는 CPU 시간의 상한을 정의할 수 있습니다. 이 상한은 CPU를 두고 다른 경쟁이 없더라도 적용됩니다. 자세한 내용은 커널 소스 파일 `Documentation/scheduler/sched-bwc.rst`(Linux 5.2 이하에서는 `Documentation/scheduler/sched-bwc.txt`)에서 찾을 수 있습니다.

-   *cpuacct*(Linux 2.6.24부터, `CONFIG_CGROUP_CPUACCT`)

    프로세스 그룹별 CPU 사용량 집계를 제공합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/cpuacct.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/cpuacct.txt`)에서 찾을 수 있습니다.

-   *cpuset*(Linux 2.6.24부터, `CONFIG_CPUSETS`)

    이 cgroup을 사용해 cgroup의 프로세스를 지정한 CPU와 NUMA 노드의 집합에 묶을 수 있습니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/cpusets.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/cpusets.txt`)에서 찾을 수 있습니다.

-   *memory*(Linux 2.6.25부터, `CONFIG_MEMCG`)

    메모리 컨트롤러는 cgroup이 사용하는 프로세스 메모리, 커널 메모리, 스왑의 보고와 제한을 지원합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/memory.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/memory.txt`)에서 찾을 수 있습니다.

-   *devices*(Linux 2.6.26부터, `CONFIG_CGROUP_DEVICE`)

    어떤 프로세스가 장치를 만들고(mknod) 읽기나 쓰기용으로 열 수 있는지 제어하는 것을 지원합니다. 정책은 허용 목록과 거부 목록으로 지정할 수 있습니다. 계층 구조가 강제되므로, 새 규칙은 대상 cgroup이나 조상 cgroup의 기존 규칙을 위반하지 않아야 합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/devices.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/devices.txt`)에서 찾을 수 있습니다.

-   *freezer*(Linux 2.6.28부터, `CONFIG_CGROUP_FREEZER`)

    *freezer* cgroup은 cgroup의 모든 프로세스를 일시 중단하고 복원(재개)할 수 있습니다. cgroup `/A`를 동결하면 그 자식, 예를 들어 `/A/B`에 있는 프로세스도 동결됩니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/freezer-subsystem.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/freezer-subsystem.txt`)에서 찾을 수 있습니다.

-   `net_cls`(Linux 2.6.29부터, `CONFIG_CGROUP_NET_CLASSID`)

    cgroup에 지정된 classid를 cgroup이 만든 네트워크 패킷에 붙입니다. 그런 다음 이 classid를 방화벽 규칙에 사용하거나 [tc(8)](https://man7.org/linux/man-pages/man8/tc.8.html)를 사용한 트래픽 셰이핑에 사용할 수 있습니다. 이는 cgroup에서 나가는 패킷에만 적용되며 cgroup에 도착하는 트래픽에는 적용되지 않습니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/net_cls.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/net_cls.txt`)에서 찾을 수 있습니다.

-   *blkio*(Linux 2.6.33부터, `CONFIG_BLK_CGROUP`)

    *blkio* cgroup은 스토리지 계층 구조의 리프 노드와 중간 노드에 스로틀링과 상한의 형태로 I/O 제어를 적용하여, 지정한 블록 장치에 대한 접근을 제어하고 제한합니다.

    두 가지 정책을 사용할 수 있습니다. 첫 번째는 CFQ로 구현된, 비례 가중치에 따른 시간 기반 디스크 분할입니다. 이는 CFQ를 사용하는 리프 노드에 적용됩니다. 두 번째는 장치의 I/O 속도 상한을 지정하는 스로틀링 정책입니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/blkio-controller.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/blkio-controller.txt`)에서 찾을 수 있습니다.

-   `perf_event`(Linux 2.6.39부터, `CONFIG_CGROUP_PERF`)

    이 컨트롤러는 cgroup으로 묶인 프로세스 집합을 *perf*로 모니터링할 수 있게 합니다.

    자세한 내용은 다음 커널 소스 파일에서 찾을 수 있습니다.

-   `net_prio`(Linux 3.3부터, `CONFIG_CGROUP_NET_PRIO`)

    cgroup에 대해 네트워크 인터페이스별로 우선순위를 지정할 수 있게 합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/net_prio.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/net_prio.txt`)에서 찾을 수 있습니다.

-   *hugetlb*(Linux 3.5부터, `CONFIG_CGROUP_HUGETLB`)

    cgroup의 거대 페이지 사용을 제한하는 것을 지원합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/hugetlb.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/hugetlb.txt`)에서 찾을 수 있습니다.

-   *pids*(Linux 4.3부터, `CONFIG_CGROUP_PIDS`)

    이 컨트롤러는 cgroup(과 그 자손)에서 만들 수 있는 프로세스의 수를 제한할 수 있게 합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/pids.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/pids.txt`)에서 찾을 수 있습니다.

-   *rdma*(Linux 4.11부터, `CONFIG_CGROUP_RDMA`)

    RDMA 컨트롤러는 cgroup별로 RDMA/IB 고유 자원의 사용을 제한할 수 있게 합니다.

    자세한 내용은 커널 소스 파일 `Documentation/admin-guide/cgroup-v1/rdma.rst`(Linux 5.2 이하에서는 `Documentation/cgroup-v1/rdma.txt`)에서 찾을 수 있습니다.

### cgroup 만들기와 프로세스 이동

cgroup 파일 시스템에는 처음에 모든 프로세스가 속하는 단일 루트 cgroup '/'가 있습니다. 새 cgroup은 cgroup 파일 시스템에 디렉터리를 만들어 만듭니다.

```text
mkdir /sys/fs/cgroup/cpu/cg1
```

이렇게 하면 비어 있는 새 cgroup이 만들어집니다.

cgroup의 `cgroup.procs` 파일에 프로세스의 PID를 써서 프로세스를 이 cgroup으로 이동할 수 있습니다.

```text
echo $$ > /sys/fs/cgroup/cpu/cg1/cgroup.procs
```

이 파일에는 한 번에 하나의 PID만 써야 합니다.

`cgroup.procs` 파일에 값 0을 쓰면, 쓰는 프로세스가 해당 cgroup으로 이동합니다.

`cgroup.procs`에 PID를 쓰면 프로세스의 모든 스레드가 한꺼번에 새 cgroup으로 이동합니다.

한 계층 구조 안에서 프로세스는 정확히 하나의 cgroup의 멤버가 될 수 있습니다. 프로세스의 PID를 `cgroup.procs` 파일에 쓰면, 그 프로세스는 이전에 속해 있던 cgroup에서 자동으로 제거됩니다.

`cgroup.procs` 파일을 읽어 cgroup의 멤버인 프로세스의 목록을 얻을 수 있습니다. 반환되는 PID 목록이 순서대로 되어 있다고 보장되지 않습니다. 중복이 없다는 보장도 없습니다. (예를 들어 목록을 읽는 동안 PID가 재활용될 수 있습니다.)

cgroup v1에서는 스레드 ID(즉, [clone(2)](clone.2.md)과 [gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html)가 반환하는 커널 스레드 ID)를 cgroup 디렉터리의 *tasks* 파일에 써서 개별 스레드를 다른 cgroup으로 이동할 수 있습니다. 이 파일을 읽어 cgroup의 멤버인 스레드의 집합을 알아낼 수 있습니다.

### cgroup 제거

cgroup을 제거하려면 먼저 자식 cgroup이 없어야 하고 (좀비가 아닌) 프로세스가 들어 있지 않아야 합니다. 그 조건을 만족하면 해당 디렉터리 경로 이름을 제거하기만 하면 됩니다. cgroup 디렉터리의 파일은 제거할 수 없으며 제거할 필요도 없다는 점에 유의하세요.

### cgroup v1 해제 알림

두 개의 파일을 사용해 cgroup이 비게 될 때 커널이 알림을 제공할지 결정할 수 있습니다. 자식 cgroup과 멤버 프로세스가 없으면 cgroup이 비어 있는 것으로 간주됩니다.

각 cgroup 계층 구조의 루트 디렉터리에 있는 특수 파일 `release_agent`를 사용해, 계층 구조의 cgroup이 비게 될 때 호출할 수 있는 프로그램의 경로 이름을 등록할 수 있습니다. `release_agent` 프로그램이 호출될 때, 새로 비게 된 cgroup의 (cgroup 마운트 지점에 상대적인) 경로 이름이 유일한 명령줄 인수로 제공됩니다. `release_agent` 프로그램은 cgroup 디렉터리를 제거하거나, 아니면 프로세스로 다시 채울 수 있습니다.

`release_agent` 파일의 기본값은 비어 있으며, 이는 해제 에이전트가 호출되지 않음을 의미합니다.

`release_agent` 파일의 내용은 cgroup 파일 시스템을 마운트할 때 마운트 옵션으로도 지정할 수 있습니다.

```text
mount -o release_agent=pathname ...
```

특정 cgroup이 비게 될 때 `release_agent` 프로그램이 호출되는지 여부는 해당 cgroup 디렉터리에 있는 `notify_on_release` 파일의 값으로 결정됩니다. 이 파일에 값 0이 들어 있으면 `release_agent` 프로그램은 호출되지 않습니다. 값 1이 들어 있으면 `release_agent` 프로그램이 호출됩니다. 루트 cgroup에서 이 파일의 기본값은 0입니다. 새 cgroup을 만들 때 이 파일의 값은 부모 cgroup의 해당 파일에서 상속됩니다.

### cgroup v1 이름 있는 계층 구조

cgroup v1에서는 연결된 컨트롤러가 없는 cgroup 계층 구조를 마운트할 수 있습니다.

```text
mount -t cgroup -o none,name=somename none /some/mount/point
```

이러한 계층 구조의 인스턴스를 여러 개 마운트할 수 있으며, 각 계층 구조에는 고유한 이름이 있어야 합니다. 이러한 계층 구조의 유일한 목적은 프로세스를 추적하는 것입니다. (아래의 해제 알림 설명을 참고하세요.) 그 예로 [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)가 서비스와 사용자 세션을 추적하는 데 사용하는 `name=systemd` cgroup 계층 구조가 있습니다.

Linux 5.0부터 (아래에서 설명하는) `cgroup_no_v1` 커널 부팅 옵션에 `cgroup_no_v1=named`를 지정해 cgroup v1 이름 있는 계층 구조를 비활성화할 수 있습니다.

## cgroup 버전 2

cgroup v2에서 마운트된 모든 컨트롤러는 단일 통합 계층 구조에 있습니다. (서로 다른) 컨트롤러를 v1과 v2 계층 구조에 동시에 마운트할 수는 있지만, 같은 컨트롤러를 v1과 v2 계층 구조 모두에 동시에 마운트할 수는 없습니다.

cgroup v2의 새로운 동작을 여기에 요약하며, 일부는 다음 하위 절에서 자세히 설명합니다.

1.  cgroup v2는 모든 컨트롤러가 마운트되는 통합 계층 구조를 제공합니다.

2.  "내부" 프로세스가 허용되지 않습니다. 루트 cgroup을 제외하고 프로세스는 리프 노드(그 자체에 자식 cgroup이 없는 cgroup)에만 있을 수 있습니다. 세부 사항은 이보다 다소 미묘하며 아래에서 설명합니다.

3.  활성 cgroup은 `cgroup.controllers`와 `cgroup.subtree_control` 파일을 통해 지정해야 합니다.

4.  *tasks* 파일이 제거되었습니다. 또한 *cpuset* 컨트롤러가 사용하는 `cgroup.clone_children` 파일이 제거되었습니다.

5.  비어 있는 cgroup을 알리는 개선된 메커니즘이 `cgroup.events` 파일로 제공됩니다.

더 많은 변경 사항은 커널 소스의 `Documentation/admin-guide/cgroup-v2.rst` 파일(Linux 4.17 이하에서는 `Documentation/cgroup-v2.txt`)을 참고하세요.

위에 나열한 새로운 동작 중 일부는 Linux 4.14에서 (아래에서 설명하는) "스레드 모드"가 추가되면서 이후 수정되었습니다.

### cgroup v2 통합 계층 구조

cgroup v1에서 서로 다른 컨트롤러를 서로 다른 계층 구조에 마운트하는 기능은 애플리케이션 설계에 큰 유연성을 주기 위한 것이었습니다. 하지만 실제로는 이 유연성이 예상보다 덜 유용했으며, 많은 경우 복잡성을 더했습니다. 따라서 cgroup v2에서는 사용할 수 있는 모든 컨트롤러가 단일 계층 구조에 마운트됩니다. 사용할 수 있는 컨트롤러는 자동으로 마운트되므로, 다음과 같은 명령으로 cgroup v2 파일 시스템을 마운트할 때 컨트롤러를 지정할 필요가 없으며 지정할 수도 없습니다.

```text
mount -t cgroup2 none /mnt/cgroup2
```

cgroup v2 컨트롤러는 현재 cgroup v1 계층 구조에 대한 마운트를 통해 사용 중이 아닌 경우에만 사용할 수 있습니다. 달리 말하면, 같은 컨트롤러를 v1 계층 구조와 통합 v2 계층 구조에서 모두 사용할 수는 없습니다. 이는 v2에서 컨트롤러를 사용하기 전에 먼저 (위에서 설명한 대로) v1 컨트롤러를 마운트 해제해야 할 수도 있다는 의미입니다. [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 기본적으로 일부 v1 컨트롤러를 많이 사용하므로, 어떤 경우에는 선택한 v1 컨트롤러를 비활성화한 상태로 시스템을 부팅하는 편이 더 간단할 수 있습니다. 이렇게 하려면 커널 부팅 명령줄에 `cgroup_no_v1=list` 옵션을 지정합니다. *list*는 비활성화할 컨트롤러 이름을 쉼표로 구분한 목록이거나, 모든 v1 컨트롤러를 비활성화하는 단어 *all*입니다. ([systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 이 상황을 올바르게 처리하여, 지정한 컨트롤러 없이 동작하는 방식으로 대체합니다.)

많은 최신 시스템에서 [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 부팅 과정 중에 `cgroup2` 파일 시스템을 `/sys/fs/cgroup/unified`에 자동으로 마운트한다는 점에 유의하세요.

### cgroup v2 마운트 옵션

cgroup v2 파일 시스템을 마운트할 때 다음 옵션(`mount -o`)을 지정할 수 있습니다.

-   *nsdelegate*(Linux 4.15부터)

    cgroup 네임스페이스를 위임 경계로 취급합니다. 자세한 내용은 아래를 참고하세요.

-   `memory_localevents`(Linux 5.2부터)

    `memory.events`가 자손 cgroup이 아니라 cgroup 자체의 통계만 표시해야 합니다. 이는 Linux 5.2 이전의 동작이었습니다. Linux 5.2부터 기본 동작은 `memory.events`에 자손 cgroup의 통계를 포함하는 것이며, 이 마운트 옵션을 사용해 기존 동작으로 되돌릴 수 있습니다. 이 옵션은 시스템 전체에 적용되며, 초기 마운트 네임스페이스에서만 마운트할 때 설정하거나 다시 마운트하여 수정할 수 있습니다. 초기 네임스페이스가 아닌 네임스페이스에서는 조용히 무시됩니다.

### cgroup v2 컨트롤러

커널 소스 파일 `Documentation/admin-guide/cgroup-v2.rst`(Linux 4.17 이하에서는 `Documentation/cgroup-v2.txt`)에 문서화된 다음 컨트롤러가 cgroup 버전 2에서 지원됩니다.

-   *cpu*(Linux 4.15부터)

    버전 1 *cpu*와 *cpuacct* 컨트롤러의 후속입니다.

-   *cpuset*(Linux 5.0부터)

    버전 1 *cpuset* 컨트롤러의 후속입니다.

-   *freezer*(Linux 5.2부터)

    버전 1 *freezer* 컨트롤러의 후속입니다.

-   *hugetlb*(Linux 5.6부터)

    버전 1 *hugetlb* 컨트롤러의 후속입니다.

-   *io*(Linux 4.5부터)

    버전 1 *blkio* 컨트롤러의 후속입니다.

-   *memory*(Linux 4.5부터)

    버전 1 *memory* 컨트롤러의 후속입니다.

-   `perf_event`(Linux 4.11부터)

    버전 1 `perf_event` 컨트롤러와 같습니다.

-   *pids*(Linux 4.5부터)

    버전 1 *pids* 컨트롤러와 같습니다.

-   *rdma*(Linux 4.11부터)

    버전 1 *rdma* 컨트롤러와 같습니다.

cgroup 버전 1의 `net_cls`와 `net_prio` 컨트롤러에 직접 대응하는 것은 없습니다. 대신 cgroup v2 경로 이름에 연결되는 eBPF 필터가 cgroup별로 네트워크 트래픽에 대한 결정을 내릴 수 있도록 [iptables(8)](https://man7.org/linux/man-pages/man8/iptables.8.html)에 지원이 추가되었습니다.

v2 *devices* 컨트롤러는 인터페이스 파일을 제공하지 않습니다. 대신 eBPF(`BPF_CGROUP_DEVICE`) 프로그램을 v2 cgroup에 연결하여 장치 제어를 통제합니다.

### cgroup v2 하위 트리 제어

v2 계층 구조의 각 cgroup에는 다음 두 파일이 있습니다.

-   `cgroup.controllers`

    이 읽기 전용 파일은 이 cgroup에서 *사용할 수 있는* 컨트롤러의 목록을 노출합니다. 이 파일의 내용은 부모 cgroup에 있는 `cgroup.subtree_control` 파일의 내용과 일치합니다.

-   `cgroup.subtree_control`

    cgroup에서 *활성*(*활성화된*) 상태인 컨트롤러의 목록입니다. 이 파일의 컨트롤러 집합은 이 cgroup의 `cgroup.controllers`에 있는 집합의 부분 집합입니다. 활성 컨트롤러의 집합은 공백으로 구분된 컨트롤러 이름이 들어 있는 문자열을 이 파일에 써서 수정하며, 다음 예제처럼 각 이름 앞에 '+'(컨트롤러 활성화) 또는 '-'(컨트롤러 비활성화)를 붙입니다.

    ```text
    echo '+pids -memory' > x/y/cgroup.subtree_control
    ```

    `cgroup.controllers`에 없는 컨트롤러를 활성화하려고 하면, `cgroup.subtree_control` 파일에 쓸 때 `ENOENT` 오류가 발생합니다.

`cgroup.subtree_control`의 컨트롤러 목록은 `cgroup.controllers`에 있는 목록의 부분 집합이므로, 계층 구조의 한 cgroup에서 비활성화된 컨트롤러는 그 cgroup 아래의 하위 트리에서 다시 활성화할 수 없습니다.

cgroup의 `cgroup.subtree_control` 파일은 *자식* cgroup에서 작동하는 컨트롤러의 집합을 결정합니다. 부모 cgroup의 `cgroup.subtree_control` 파일에 컨트롤러(예: *pids*)가 있으면, 해당 컨트롤러 인터페이스 파일(예: `pids.max`)이 그 cgroup의 자식에 자동으로 만들어지며, 이를 사용해 자식 cgroup에서 자원을 제어할 수 있습니다.

### cgroup v2 "내부 프로세스 없음" 규칙

cgroup v2는 이른바 "내부 프로세스 없음" 규칙을 강제합니다. 대략 말하면 이 규칙은 루트 cgroup을 제외하고 프로세스가 리프 노드(그 자체에 자식 cgroup이 없는 cgroup)에만 있을 수 있다는 의미입니다. 이렇게 하면 cgroup A의 멤버인 프로세스와 A의 자식 cgroup에 있는 프로세스 사이에 자원을 어떻게 나눌지 결정할 필요가 없습니다.

예를 들어 cgroup `/cg1/cg2`가 존재하면 프로세스는 `/cg1/cg2`에 있을 수 있지만 `/cg1`에는 있을 수 없습니다. 이는 `/cg1`의 프로세스와 그 자식 cgroup 사이의 자원 위임과 관련한 cgroup v1의 모호함을 피하기 위한 것입니다. cgroup v2에서 권장되는 방법은, 프로세스가 들어 있어야 하지만 자식 cgroup은 없어야 하는 리프가 아닌 cgroup마다 *leaf*라는 하위 디렉터리를 만드는 것입니다. 따라서 이전에 `/cg1`에 들어갔을 프로세스는 이제 `/cg1/leaf`에 들어갑니다. 이는 `/cg1/leaf`의 프로세스와 `/cg1`의 다른 자식 사이의 관계를 명시적으로 만든다는 장점이 있습니다.

"내부 프로세스 없음" 규칙은 사실 위에서 말한 것보다 더 미묘합니다. 더 정확히 말하면, (루트가 아닌) cgroup은 (1) 멤버 프로세스를 가지는 것과 (2) 자식 cgroup에 자원을 분배하는 것, 즉 비어 있지 않은 `cgroup.subtree_control` 파일을 가지는 것을 동시에 할 수 없다는 것이 규칙입니다. 따라서 cgroup이 멤버 프로세스와 자식 cgroup을 모두 가지는 것은 *가능하지만*, 그 cgroup에 컨트롤러를 활성화하려면 먼저 멤버 프로세스를 cgroup 밖으로 (예를 들어 자식 cgroup으로) 이동해야 합니다.

Linux 4.14에서 (아래에서 설명하는) "스레드 모드"가 추가되면서, "내부 프로세스 없음" 규칙은 일부 경우에 완화되었습니다.

### cgroup v2 cgroup.events 파일

v2 계층 구조에서 루트가 아닌 각 cgroup에는 읽기 전용 파일 `cgroup.events`가 있으며, 그 내용은 cgroup의 상태 정보를 제공하는 키-값 쌍입니다(쌍은 줄바꿈 문자로 구분되고, 키와 값은 공백으로 구분됩니다).

```text
$ cat mygrp/cgroup.events
populated 1
frozen 0
```

이 파일에는 다음 키가 나타날 수 있습니다.

-   *populated*

    이 키의 값은 이 cgroup이나 자손에 멤버 프로세스가 있으면 1이고, 그렇지 않으면 0입니다.

-   *frozen*(Linux 5.2부터)

    이 키의 값은 이 cgroup이 현재 동결되어 있으면 1이고, 그렇지 않으면 0입니다.

`cgroup.events` 파일을 모니터링하여 키 중 하나의 값이 변경될 때 알림을 받을 수 있습니다. 이러한 모니터링은 변경을 `IN_MODIFY` 이벤트로 알리는 [inotify(7)](inotify.7.md)나, *revents* 필드에 `POLLPRI`와 `POLLERR` 비트를 반환하여 변경을 알리는 [poll(2)](poll.2.md)을 사용해 할 수 있습니다.

### cgroup v2 해제 알림

cgroup v2는 cgroup이 비게 될 때 알림을 받는 새로운 메커니즘을 제공합니다. cgroup v1의 `release_agent`와 `notify_on_release` 파일은 제거되고, `cgroup.events` 파일의 *populated* 키로 대체되었습니다. 이 키의 값은 cgroup(과 그 자손)에 (좀비가 아닌) 멤버 프로세스가 없음을 의미하는 0이거나, cgroup(또는 그 자손 중 하나)에 멤버 프로세스가 있음을 의미하는 1입니다.

cgroup v2 해제 알림 메커니즘은 cgroup v1 `release_agent` 메커니즘에 비해 다음과 같은 장점이 있습니다.

-   단일 프로세스가 (앞에서 설명한 기법을 사용해) 여러 `cgroup.events` 파일을 모니터링할 수 있으므로 더 저렴하게 알림을 받을 수 있습니다. 반면 cgroup v1 메커니즘은 알림마다 프로세스를 만드는 비용이 필요합니다.

-   서로 다른 cgroup 하위 계층 구조의 알림을 서로 다른 프로세스에 위임할 수 있습니다. 반면 cgroup v1 메커니즘은 전체 계층 구조에 하나의 해제 에이전트만 허용합니다.

### cgroup v2 cgroup.stat 파일

v2 계층 구조의 각 cgroup에는 키-값 쌍이 들어 있는 줄로 이루어진 읽기 전용 `cgroup.stat` 파일(Linux 4.14에서 처음 도입됨)이 있습니다. 현재 이 파일에는 다음 키가 나타납니다.

-   `nr_descendants`

    이 cgroup 아래에 있는 보이는(즉, 살아 있는) 자손 cgroup의 총수입니다.

-   `nr_dying_descendants`

    이 cgroup 아래에 있는 소멸 중인 자손 cgroup의 총수입니다. cgroup은 삭제된 후 소멸 중 상태에 들어갑니다. cgroup이 파괴되기 전에 자원이 해제되는 동안, 정해지지 않은 기간(시스템 부하에 따라 달라짐) 동안 이 상태로 남습니다. 일부 cgroup이 소멸 중 상태에 있는 것은 정상이며 어떤 문제를 나타내는 것이 아니라는 점에 유의하세요.

    프로세스를 소멸 중인 cgroup의 멤버로 만들 수 없으며, 소멸 중인 cgroup을 되살릴 수도 없습니다.

### 자손 cgroup 수 제한

v2 계층 구조의 각 cgroup에는 다음 파일이 있으며, 이를 사용해 그 cgroup 아래의 자손 cgroup 수에 대한 제한을 보고 설정할 수 있습니다.

-   `cgroup.max.depth`(Linux 4.14부터)

    이 파일은 자손 cgroup의 중첩 깊이에 대한 제한을 정의합니다. 이 파일의 값이 0이면 자손 cgroup을 만들 수 없습니다. 중첩 수준이 제한을 초과하는 자손을 만들려는 시도는 실패합니다([mkdir(2)](https://man7.org/linux/man-pages/man2/mkdir.2.html)이 `EAGAIN` 오류로 실패합니다).

    이 파일에 문자열 "*max*"를 쓰면 제한을 두지 않는다는 의미입니다. 이 파일의 기본값은 "*max*"입니다.

-   `cgroup.max.descendants`(Linux 4.14부터)

    이 파일은 이 cgroup이 가질 수 있는 살아 있는 자손 cgroup의 수에 대한 제한을 정의합니다. 제한이 허용하는 것보다 많은 자손을 만들려는 시도는 실패합니다([mkdir(2)](https://man7.org/linux/man-pages/man2/mkdir.2.html)이 `EAGAIN` 오류로 실패합니다).

    이 파일에 문자열 "*max*"를 쓰면 제한을 두지 않는다는 의미입니다. 이 파일의 기본값은 "*max*"입니다.

## cgroup 위임: 권한이 더 낮은 사용자에게 계층 구조 위임하기

cgroup의 맥락에서 위임은 cgroup 계층 구조의 일부 하위 트리에 대한 관리를 특권이 없는 사용자에게 넘기는 것을 의미합니다. cgroup v1은 cgroup 계층 구조의 파일 권한에 기반한 위임을 지원하지만, (아래에서 언급하는 것처럼) v2보다 봉쇄 규칙이 덜 엄격합니다. cgroup v2는 명시적인 설계에 따라 봉쇄를 갖춘 위임을 지원합니다. 이 절의 설명은 cgroup v2의 위임에 초점을 맞추며, cgroup v1의 몇 가지 차이점은 설명하면서 언급합니다.

위임을 설명하려면 몇 가지 용어가 필요합니다. *위임자*(delegater)는 부모 cgroup을 소유한 특권 사용자(즉, root)입니다. *수임자*(delegatee)는 그 부모 cgroup 아래의 일부 하위 계층 구조를 관리하는 데 필요한 권한을 부여받을 특권이 없는 사용자이며, 이 하위 계층 구조를 *위임된 하위 트리*라고 합니다.

위임을 수행하기 위해 위임자는 특정 디렉터리와 파일을 수임자가 쓸 수 있게 만듭니다. 보통 객체의 소유권을 수임자의 사용자 ID로 변경합니다. (예를 들어) `/dlgt_grp`를 루트로 하는 계층 구조를 위임하려고 하며 그 cgroup 아래에 아직 자식 cgroup이 없다고 가정하면, 다음의 소유권을 수임자의 사용자 ID로 변경합니다.

-   `/dlgt_grp`

    하위 트리 루트의 소유권을 변경하면, 하위 트리 아래에 새로 만들어지는 cgroup(과 그 안의 파일)도 수임자가 소유하게 됩니다.

-   `/dlgt_grp/cgroup.procs`

    이 파일의 소유권을 변경하면, 수임자가 위임된 하위 트리의 루트로 프로세스를 이동할 수 있게 됩니다.

-   `/dlgt_grp/cgroup.subtree_control`(cgroup v2만 해당)

    이 파일의 소유권을 변경하면, 수임자가 하위 트리의 더 낮은 수준에서 자원을 더 재분배하기 위해 (`/dlgt_grp/cgroup.controllers`에 있는) 컨트롤러를 활성화할 수 있게 됩니다. (이 파일의 소유권을 변경하는 대신, 위임자가 선택한 컨트롤러를 이 파일에 추가할 수도 있습니다.)

-   `/dlgt_grp/cgroup.threads`(cgroup v2만 해당)

    스레드 하위 트리를 위임하는 경우 이 파일의 소유권을 변경해야 합니다(아래의 "스레드 모드" 설명 참고). 이렇게 하면 수임자가 이 파일에 스레드 ID를 쓸 수 있습니다. (도메인 하위 트리를 위임할 때도 이 파일의 소유권을 변경할 수 있지만, 아래에서 설명하는 것처럼 스레드 ID를 `cgroup.threads` 파일에 써서 도메인 cgroup 사이에서 스레드를 이동할 수는 없으므로 현재는 아무 쓸모가 없습니다.)

    cgroup v1에서 대신 위임해야 하는 해당 파일은 *tasks* 파일입니다.

위임자는 `dlgt_grp`에 있는 컨트롤러 인터페이스 파일(예: `pids.max`, `memory.high`)의 소유권을 변경하지 *않아야* 합니다. 이 파일은 위임된 하위 트리의 한 수준 위에서 하위 트리에 자원을 분배하는 데 사용되며, 수임자는 위임된 하위 트리에 분배되는 자원을 변경할 권한을 가지지 않아야 합니다.

cgroup v2에서 위임할 수 있는 그 밖의 파일에 대한 정보는 참고 사항의 `/sys/kernel/cgroup/delegate` 파일 설명도 참고하세요.

앞에서 언급한 단계를 수행하고 나면, 수임자는 위임된 하위 트리 안에 자식 cgroup을 만들고(cgroup 하위 디렉터리와 그 안의 파일은 수임자가 소유합니다) 하위 트리의 cgroup 사이에서 프로세스를 이동할 수 있습니다. `dlgt_grp/cgroup.subtree_control`에 일부 컨트롤러가 있거나 그 파일의 소유권이 수임자에게 넘어갔으면, 수임자는 해당 자원을 위임된 하위 트리에 더 재분배하는 것도 제어할 수 있습니다.

### cgroup v2 위임: nsdelegate와 cgroup 네임스페이스

Linux 4.13부터 cgroup v2 계층 구조에서 cgroup 위임을 수행하는 두 번째 방법이 있습니다. *nsdelegate* 마운트 옵션으로 cgroup v2 파일 시스템을 마운트하거나 다시 마운트하는 것입니다. 예를 들어 cgroup v2 파일 시스템이 이미 마운트되어 있으면, 다음과 같이 *nsdelegate* 옵션으로 다시 마운트할 수 있습니다.

```text
mount -t cgroup2 -o remount,nsdelegate \
                 none /sys/fs/cgroup/unified
```

이 마운트 옵션의 효과는 cgroup 네임스페이스가 자동으로 위임 경계가 되게 하는 것입니다. 더 구체적으로, cgroup 네임스페이스 안의 프로세스에는 다음 제한이 적용됩니다.

-   네임스페이스의 루트 디렉터리에 있는 컨트롤러 인터페이스 파일에 대한 쓰기는 `EPERM` 오류로 실패합니다. cgroup 네임스페이스 안의 프로세스는 여전히 `cgroup.procs`와 `cgroup.subtree_control` 같은 cgroup 네임스페이스 루트 디렉터리의 위임 가능한 파일에 쓸 수 있고, 루트 디렉터리 아래에 하위 계층 구조를 만들 수 있습니다.

-   네임스페이스 경계를 넘어 프로세스를 이동하려는 시도는 (`ENOENT` 오류로) 거부됩니다. cgroup 네임스페이스 안의 프로세스는 여전히 (아래에서 설명하는 봉쇄 규칙에 따라) 네임스페이스 루트 아래의 하위 계층 구조 *안에서* cgroup 사이에 프로세스를 이동할 수 있습니다.

cgroup 네임스페이스를 위임 경계로 정의하는 기능은 cgroup 네임스페이스를 더 유용하게 만듭니다. 그 이유를 이해하기 위해, 위에서 설명한 이전의 위임 기법을 사용해 특권이 없는 사용자 *cecilia*에게 위임된 cgroup 계층 구조가 이미 하나 있다고 가정해 보겠습니다. 또한 *cecilia*가 기존의 위임된 계층 구조 아래의 하위 계층 구조를 다시 위임하려고 한다고 가정합니다. (예를 들어 위임된 계층 구조가 *cecilia*가 실행하는 비특권 컨테이너와 연관되어 있을 수 있습니다.) cgroup 네임스페이스를 사용하더라도, 두 계층 구조를 모두 비특권 사용자 *cecilia*가 소유하므로 다음과 같은 부당한 작업이 수행될 수 있습니다.

-   하위 계층 구조의 프로세스가 그 계층 구조의 루트 디렉터리에 있는 자원 컨트롤러 설정을 변경할 수 있습니다. (이 자원 컨트롤러 설정은 *부모* cgroup에서 제어할 수 있게 하기 위한 것이며, 자식 cgroup 안의 프로세스가 이를 수정하도록 허용하지 않아야 합니다.)

-   상위 계층 구조의 cgroup이 어떻게든 보이는 경우, 하위 계층 구조 안의 프로세스가 하위 계층 구조 안팎으로 프로세스를 이동할 수 있습니다.

*nsdelegate* 마운트 옵션을 사용하면 이 두 가지 가능성을 모두 막습니다.

*nsdelegate* 마운트 옵션은 초기 마운트 네임스페이스에서 수행할 때만 효과가 있습니다. 다른 마운트 네임스페이스에서는 이 옵션이 조용히 무시됩니다.

*참고*: 일부 시스템에서 [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 cgroup v2 파일 시스템을 자동으로 마운트합니다. *nsdelegate* 동작을 실험하려면 다음 명령줄 옵션으로 커널을 부팅하는 것이 유용할 수 있습니다.

```text
cgroup_no_v1=all systemd.legacy_systemd_cgroup_controller
```

이 옵션은 cgroup v1 컨트롤러를 비활성화한 상태로(이는 v2 계층 구조에서 컨트롤러를 사용할 수 있다는 의미입니다) 커널이 부팅되게 하고, [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)에 cgroup v2 계층 구조를 마운트하여 사용하지 않도록 지시합니다. 따라서 부팅 후 원하는 옵션으로 v2 계층 구조를 수동으로 마운트할 수 있습니다.

### cgroup 위임 봉쇄 규칙

일부 위임 *봉쇄 규칙*은 수임자가 위임된 하위 트리 안의 cgroup 사이에서는 프로세스를 이동할 수 있지만, 위임된 하위 트리 밖에서 하위 트리 안으로 또는 그 반대로는 프로세스를 이동할 수 없도록 보장합니다. 특권이 없는 프로세스(즉, 수임자)는 다음 조건이 모두 참일 때만 "대상" 프로세스의 PID를 `cgroup.procs` 파일에 쓸 수 있습니다.

-   쓰는 쪽이 목적지 cgroup에 있는 `cgroup.procs` 파일에 대한 쓰기 권한을 가지고 있습니다.

-   쓰는 쪽이 출발지 cgroup과 목적지 cgroup의 가장 가까운 공통 조상에 있는 `cgroup.procs` 파일에 대한 쓰기 권한을 가지고 있습니다. 어떤 경우에는 가장 가까운 공통 조상이 출발지 cgroup이나 목적지 cgroup 자체일 수 있다는 점에 유의하세요. 이 요구 사항은 cgroup v1 계층 구조에는 강제되지 않으므로, v1의 봉쇄는 v2보다 덜 엄격합니다. (예를 들어 cgroup v1에서 서로 다른 두 개의 위임된 하위 계층 구조를 소유한 사용자는 계층 구조 사이에서 프로세스를 이동할 수 있습니다.)

-   cgroup v2 파일 시스템이 *nsdelegate* 옵션으로 마운트되었으면, 쓰는 쪽은 자신의 cgroup 네임스페이스에서 출발지 cgroup과 목적지 cgroup을 볼 수 있어야 합니다.

-   cgroup v1에서는 쓰는 쪽(즉, 수임자)의 유효 UID가 대상 프로세스의 실제 사용자 ID나 저장된 set-user-ID와 일치합니다. Linux 4.11 이전에는 이 요구 사항이 cgroup v2에도 적용되었습니다. (이는 cgroup v1에서 이어받은 역사적인 요구 사항이었으며, cgroup v2에서는 다른 규칙만으로 봉쇄에 충분하므로 나중에 불필요한 것으로 판단되었습니다.)

*참고*: 이러한 위임 봉쇄 규칙의 한 가지 결과로, 특권이 없는 수임자는 첫 번째 프로세스를 위임된 하위 트리에 넣을 수 없습니다. 대신 위임자가 첫 번째 프로세스(수임자가 소유한 프로세스)를 위임된 하위 트리에 넣어야 합니다.

## cgroup 버전 2 스레드 모드

cgroup v1에는 없었지만 cgroup v2가 부과하는 제한 중에는 다음이 있습니다.

-   `No thread-granularity control`(스레드 단위 제어 없음): 프로세스의 모든 스레드는 같은 cgroup에 있어야 합니다.

-   *내부 프로세스 없음*: cgroup은 멤버 프로세스를 가지면서 자식 cgroup에 컨트롤러를 작동시킬 수 없습니다.

이 두 제한은 cgroup v1에서 이러한 제한이 없어 문제가 생겼기 때문에 추가되었습니다. 특히 cgroup 멤버십에 스레드 수준의 세분성을 허용하는 cgroup v1의 기능은 일부 컨트롤러에서 의미가 없었습니다. (눈에 띄는 예가 *memory* 컨트롤러입니다. 스레드는 주소 공간을 공유하므로, 스레드를 서로 다른 *memory* cgroup에 나누는 것은 의미가 없었습니다.)

cgroup v2의 초기 설계 결정에도 불구하고, 특정 컨트롤러, 특히 *cpu* 컨트롤러에는 스레드 수준의 세분화된 제어가 의미 있고 유용한 사용 사례가 있었습니다. 이러한 사용 사례를 수용하기 위해 Linux 4.14는 cgroup v2에 *스레드 모드*를 추가했습니다.

스레드 모드에서는 다음이 가능합니다.

-   프로세스의 스레드가 트리 안의 여러 cgroup에 분산될 수 있는 *스레드 하위 트리*를 만들 수 있습니다. (스레드 하위 트리에는 여러 다중 스레드 프로세스가 들어갈 수 있습니다.)

-   스레드 하위 트리의 cgroup에 자원을 분배할 수 있는 *스레드 컨트롤러*라는 개념이 있습니다.

-   "내부 프로세스 없음 규칙"이 완화되어, 스레드 하위 트리 안에서 cgroup은 멤버 스레드를 포함하면서 자식 cgroup에 대한 자원 제어도 할 수 있습니다.

스레드 모드가 추가되면서, 루트가 아닌 각 cgroup에는 이제 cgroup의 "유형"을 노출하며 어떤 상황에서는 유형을 변경하는 데 사용할 수 있는 새 파일 `cgroup.type`이 있습니다. 이 파일에는 다음 유형 값 중 하나가 들어 있습니다.

-   *domain*

    프로세스 단위 제어를 제공하는 일반적인 v2 cgroup입니다. 프로세스가 이 cgroup의 멤버이면, 프로세스의 모든 스레드는 (정의상) 같은 cgroup에 있습니다. 이것이 기본 cgroup 유형이며, 초기 cgroup v2 구현에서 cgroup에 제공되던 것과 같은 동작을 제공합니다.

-   *threaded*

    이 cgroup은 스레드 하위 트리의 멤버입니다. 이 cgroup에 스레드를 추가할 수 있고, 이 cgroup에 컨트롤러를 활성화할 수 있습니다.

-   *domain threaded*

    스레드 하위 트리의 루트 역할을 하는 도메인 cgroup입니다. 이 cgroup 유형은 "스레드 루트"라고도 합니다.

-   *domain invalid*

    "유효하지 않은" 상태인 스레드 하위 트리 안의 cgroup입니다. 이 cgroup에는 프로세스를 추가할 수 없고, 컨트롤러를 활성화할 수도 없습니다. 이 cgroup에 대해 (삭제하는 것 외에) 할 수 있는 유일한 일은 `cgroup.type` 파일에 문자열 "*threaded*"를 써서 *threaded* cgroup으로 변환하는 것입니다.

    (커널이 스레드 루트 아래의 모든 cgroup을 즉시 *threaded* 유형으로 변환하지 않고) 스레드 하위 트리를 만드는 동안 이러한 "중간" 유형이 존재하는 이유는, 스레드 모드 모델을 나중에 확장할 수 있게 하기 위한 것입니다.

### 스레드 컨트롤러와 도메인 컨트롤러

스레드 모드가 추가되면서 cgroup v2는 이제 두 가지 유형의 자원 컨트롤러를 구분합니다.

-   *스레드* 컨트롤러: 이 컨트롤러는 자원 제어에 스레드 단위의 세분성을 지원하며 스레드 하위 트리 안에서 활성화할 수 있습니다. 활성화하면 해당 컨트롤러 인터페이스 파일이 스레드 하위 트리의 cgroup 안에 나타납니다. Linux 4.19 기준으로 *cpu*, `perf_event`, *pids*가 스레드 컨트롤러입니다.

-   *도메인* 컨트롤러: 이 컨트롤러는 자원 제어에 프로세스 단위의 세분성만 지원합니다. 도메인 컨트롤러의 관점에서 프로세스의 모든 스레드는 항상 같은 cgroup에 있습니다. 도메인 컨트롤러는 스레드 하위 트리 안에서 활성화할 수 없습니다.

### 스레드 하위 트리 만들기

스레드 하위 트리를 만드는 경로는 두 가지입니다. 첫 번째 경로는 다음과 같이 진행됩니다.

1.  현재 유형이 *domain*인 cgroup `y/z`의 `cgroup.type` 파일에 문자열 "*threaded*"를 씁니다. 이는 다음과 같은 효과가 있습니다.

    -   cgroup `y/z`의 유형이 *threaded*가 됩니다.

    -   부모 cgroup *y*의 유형이 *domain threaded*가 됩니다. 부모 cgroup은 스레드 하위 트리의 루트입니다("스레드 루트"라고도 함).

    -   *y* 아래의 다른 모든 cgroup 가운데 (새 스레드 루트 아래에 이미 존재하던 스레드 하위 트리 안에 있어서) 이미 *threaded* 유형인 것을 제외한 cgroup은 *domain invalid* 유형으로 변환됩니다. 이후 *y* 아래에 만들어지는 cgroup도 *domain invalid* 유형을 가집니다.

2.  *y* 아래의 각 *domain invalid* cgroup을 *threaded* 유형으로 변환하기 위해 각 cgroup에 문자열 "*threaded*"를 씁니다. 이 단계의 결과로 스레드 루트 아래의 모든 스레드는 이제 *threaded* 유형을 가지며, 스레드 하위 트리를 완전히 사용할 수 있게 됩니다. 이러한 cgroup마다 "*threaded*"를 써야 한다는 요구 사항은 다소 번거롭지만, 스레드 모드 모델을 나중에 확장할 수 있게 합니다.

스레드 하위 트리를 만드는 두 번째 방법은 다음과 같습니다.

1.  현재 유형이 *domain*인 기존 cgroup *z*에서 (1) 하나 이상의 스레드 컨트롤러를 활성화하고 (2) 프로세스를 *z*의 멤버로 만듭니다. (이 두 단계는 어느 순서로든 할 수 있습니다.) 그 결과는 다음과 같습니다.

    -   *z*의 유형이 *domain threaded*가 됩니다.

    -   *x*의 자손 cgroup 중 아직 *threaded* 유형이 아닌 것은 모두 *domain invalid* 유형으로 변환됩니다.

2.  앞에서와 마찬가지로, *y* 아래의 각 *domain invalid* cgroup을 *threaded* 유형으로 변환하기 위해 각 cgroup에 문자열 "*threaded*"를 써서 스레드 하위 트리를 사용할 수 있게 만듭니다.

스레드 하위 트리를 만드는 위 경로의 결과 중 하나는, 스레드 루트 cgroup이 *threaded*(그리고 *domain invalid*) cgroup의 부모만 될 수 있다는 것입니다. 스레드 루트 cgroup은 *domain* cgroup의 부모가 될 수 없으며, *threaded* cgroup은 *domain* cgroup을 형제로 가질 수 없습니다.

### 스레드 하위 트리 사용하기

스레드 하위 트리 안에서는 유형이 *threaded*로 변경된 각 하위 그룹에 스레드 컨트롤러를 활성화할 수 있습니다. 활성화하면 해당 컨트롤러 인터페이스 파일이 그 cgroup의 자식에 나타납니다.

트리 안의 cgroup 중 하나의 `cgroup.procs` 파일에 PID를 써서 프로세스를 스레드 하위 트리로 이동할 수 있습니다. 이렇게 하면 프로세스의 모든 스레드가 해당 cgroup의 멤버가 되고, 프로세스는 스레드 하위 트리의 멤버가 됩니다. 그런 다음 하위 트리 안의 서로 다른 cgroup에 있는 `cgroup.threads` 파일에 스레드 ID([gettid(2)](https://man7.org/linux/man-pages/man2/gettid.2.html) 참고)를 써서, 프로세스의 스레드를 스레드 하위 트리 전체에 분산할 수 있습니다. 프로세스의 스레드는 모두 같은 스레드 하위 트리에 있어야 합니다.

`cgroup.procs`에 쓸 때와 마찬가지로, `cgroup.threads` 파일에 쓸 때도 몇 가지 봉쇄 규칙이 적용됩니다.

-   쓰는 쪽은 목적지 cgroup에 있는 cgroup.threads 파일에 대한 쓰기 권한을 가지고 있어야 합니다.

-   쓰는 쪽은 출발지 cgroup과 목적지 cgroup의 공통 조상에 있는 `cgroup.procs` 파일에 대한 쓰기 권한을 가지고 있어야 합니다. (어떤 경우에는 공통 조상이 출발지 cgroup이나 목적지 cgroup 자체일 수 있습니다.)

-   출발지 cgroup과 목적지 cgroup은 같은 스레드 하위 트리에 있어야 합니다. (스레드 하위 트리 밖에서, 다른 *domain* cgroup에 있는 `cgroup.threads` 파일에 스레드 ID를 써서 스레드를 이동하려는 시도는 `EOPNOTSUPP` 오류로 실패합니다.)

`cgroup.threads` 파일은 (*domain* cgroup을 포함한) 각 cgroup에 있으며, 이 파일을 읽어 cgroup에 있는 스레드의 집합을 알아낼 수 있습니다. 이 파일을 읽을 때 얻는 스레드 ID의 집합이 정렬되어 있거나 중복이 없다고 보장되지 않습니다.

스레드 루트의 `cgroup.procs` 파일은 스레드 하위 트리의 멤버인 모든 프로세스의 PID를 보여 줍니다. 하위 트리의 다른 cgroup에 있는 `cgroup.procs` 파일은 읽을 수 없습니다.

도메인 컨트롤러는 스레드 하위 트리에서 활성화할 수 없으며, 스레드 루트 아래의 cgroup 안에는 컨트롤러 인터페이스 파일이 나타나지 않습니다. 도메인 컨트롤러의 관점에서 스레드 하위 트리는 보이지 않습니다. 스레드 하위 트리 안의 다중 스레드 프로세스는 도메인 컨트롤러에게 스레드 루트 cgroup에 있는 프로세스로 보입니다.

스레드 하위 트리 안에서는 "내부 프로세스 없음" 규칙이 적용되지 않습니다. cgroup은 멤버 프로세스(또는 스레드)를 포함하면서 자식 cgroup에 컨트롤러를 작동시킬 수 있습니다.

### cgroup.type에 쓰기와 스레드 하위 트리 만들기에 대한 규칙

`cgroup.type` 파일에 쓸 때는 여러 규칙이 적용됩니다.

-   문자열 "*threaded*"만 쓸 수 있습니다. 즉, 가능한 유일한 명시적 전환은 *domain* cgroup을 *threaded* 유형으로 변환하는 것입니다.

-   "*threaded*"를 쓸 때의 효과는 `cgroup.type`의 현재 값에 따라 다음과 같이 달라집니다.

    -   *domain* 또는 *domain threaded*: 위에서 설명한 첫 번째 경로를 통해 (이 cgroup의 부모를 루트로 하는) 스레드 하위 트리 만들기를 시작합니다.

    -   *domain invalid*: (스레드 하위 트리 안에 있는) 이 cgroup을 사용할 수 있는(즉, *threaded*) 상태로 변환합니다.

    -   *threaded*: 효과가 없습니다("no-op").

-   부모의 유형이 *domain invalid*이면 `cgroup.type` 파일에 쓸 수 없습니다. 즉, 스레드 하위 트리의 cgroup은 위에서 아래로 내려가는 방식으로 *threaded* 상태로 변환해야 합니다.

cgroup *x*를 루트로 하는 스레드 하위 트리를 만들려면 충족해야 하는 몇 가지 제약도 있습니다.

-   *x*의 자손 cgroup에는 멤버 프로세스가 있을 수 없습니다. (cgroup *x* 자체에는 멤버 프로세스가 있을 수 있습니다.)

-   *x*의 `cgroup.subtree_control` 파일에 도메인 컨트롤러가 활성화되어 있지 않아야 합니다.

위의 제약 중 하나라도 위반되면, `cgroup.type` 파일에 "*threaded*"를 쓰려는 시도는 `ENOTSUP` 오류로 실패합니다.

### "domain threaded" cgroup 유형

위에서 설명한 경로에 따르면, cgroup의 유형은 다음 중 어느 경우에나 *domain threaded*로 변경될 수 있습니다.

-   자식 cgroup에 문자열 "*threaded*"를 씁니다.

-   cgroup 안에서 스레드 컨트롤러를 활성화하고 프로세스를 cgroup의 멤버로 만듭니다.

위의 조건이 더 이상 성립하지 않으면, 즉 *x*의 모든 *threaded* 자식 cgroup이 제거되고 *x*에 활성화된 스레드 컨트롤러가 더 이상 없거나 멤버 프로세스가 더 이상 없으면, *domain threaded* cgroup *x*는 *domain* 유형으로 되돌아갈 수 있습니다.

*domain threaded* cgroup *x*가 *domain* 유형으로 되돌아가면 다음과 같이 됩니다.

-   *x*의 *domain invalid* 자손 가운데 더 낮은 수준의 스레드 하위 트리에 있지 않은 것은 모두 *domain* 유형으로 되돌아갑니다.

-   더 낮은 수준의 스레드 하위 트리에 있는 루트 cgroup은 *domain threaded* 유형으로 되돌아갑니다.

### 루트 cgroup에 대한 예외

v2 계층 구조의 루트 cgroup은 예외적으로 취급됩니다. 루트 cgroup은 *domain* cgroup과 *threaded* cgroup 모두의 부모가 될 수 있습니다. 루트 cgroup의 자식 중 하나의 `cgroup.type` 파일에 문자열 "*threaded*"를 쓰면 다음과 같이 됩니다.

-   그 cgroup의 유형이 *threaded*가 됩니다.

-   그 cgroup의 자손 가운데 더 낮은 수준의 스레드 하위 트리에 속하지 않는 것의 유형이 *domain invalid*로 변경됩니다.

이 경우 유형이 *domain threaded*가 되는 cgroup은 없다는 점에 유의하세요. (개념적으로 루트 cgroup을 유형이 *threaded*로 변경된 cgroup의 스레드 루트로 간주할 수 있습니다.)

루트 cgroup을 이렇게 예외적으로 취급하는 목적은, *cpu* 컨트롤러를 사용하는 스레드 cgroup을 계층 구조에서 가능한 한 높은 곳에 배치하여 cgroup 계층 구조를 순회하는 (작은) 비용을 최소화할 수 있게 하는 것입니다.

### cgroup v2 "cpu" 컨트롤러와 실시간 스레드

Linux 4.19 기준으로 cgroup v2 *cpu* 컨트롤러는 실시간 스레드(구체적으로는 `SCHED_FIFO`, `SCHED_RR`, `SCHED_DEADLINE` 정책 중 하나로 스케줄링되는 스레드, [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html) 참고)의 제어를 지원하지 않습니다. 따라서 *cpu* 컨트롤러는 모든 실시간 스레드가 루트 cgroup에 있을 때만 루트 cgroup에서 활성화할 수 있습니다. (루트가 아닌 cgroup에 실시간 스레드가 있으면, `cgroup.subtree_control` 파일에 문자열 "*+cpu*"를 [write(2)](write.2.md)하는 것은 `EINVAL` 오류로 실패합니다.)

일부 시스템에서 [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html)는 특정 실시간 스레드를 v2 계층 구조에서 루트가 아닌 cgroup에 배치합니다. 이러한 시스템에서는 *cpu* 컨트롤러를 활성화하기 전에 먼저 이 스레드들을 루트 cgroup으로 이동해야 합니다.

## 오류

[mount(2)](https://man7.org/linux/man-pages/man2/mount.2.html)에서 다음 오류가 발생할 수 있습니다.

-   `EBUSY`

    cgroup 버전 1 파일 시스템을 마운트하려고 하면서 (이름 있는 계층 구조를 마운트하기 위한) `name=` 옵션도, 컨트롤러 이름(또는 *all*)도 지정하지 않았습니다.

## 참고 사항

[fork(2)](fork.2.md)로 만들어진 자식 프로세스는 부모의 cgroup 멤버십을 상속합니다. 프로세스의 cgroup 멤버십은 [execve(2)](execve.2.md)를 거쳐도 유지됩니다.

[clone3(2)](clone.2.md) `CLONE_INTO_CGROUP` 플래그를 사용해, 부모 프로세스와 다른 버전 2 cgroup에서 수명을 시작하는 자식 프로세스를 만들 수 있습니다.

### /proc 파일

-   `/proc/cgroups`(Linux 2.6.24부터)

    이 파일에는 커널에 컴파일된 컨트롤러에 대한 정보가 들어 있습니다. 이 파일의 내용 예(가독성을 위해 서식을 다시 지정함)는 다음과 같습니다.

    ```text
    #subsys_name    hierarchy      num_cgroups    enabled
    cpuset          4              1              1
    cpu             8              1              1
    cpuacct         8              1              1
    blkio           6              1              1
    memory          3              1              1
    devices         10             84             1
    freezer         7              1              1
    net_cls         9              1              1
    perf_event      5              1              1
    net_prio        9              1              1
    hugetlb         0              1              0
    pids            2              1              1
    ```

    이 파일의 필드는 왼쪽에서 오른쪽으로 다음과 같습니다.

    1.  컨트롤러의 이름입니다.

    2.  이 컨트롤러가 마운트된 cgroup 계층 구조의 고유 ID입니다. 여러 cgroup v1 컨트롤러가 같은 계층 구조에 묶여 있으면, 각각 이 필드에 같은 계층 구조 ID를 표시합니다. 다음과 같은 경우 이 필드의 값은 0입니다.

        -   (a) 컨트롤러가 cgroup v1 계층 구조에 마운트되어 있지 않습니다.

        -   (b) 컨트롤러가 cgroup v2 단일 통합 계층 구조에 묶여 있습니다.

        -   (c) 컨트롤러가 비활성화되어 있습니다(아래 참고).

    3.  이 컨트롤러를 사용하는 이 계층 구조의 컨트롤 그룹 수입니다.

    4.  이 필드에는 이 컨트롤러가 활성화되어 있으면 값 1이, (`cgroup_disable` 커널 명령줄 부팅 매개변수를 통해) 비활성화되었으면 값 0이 들어 있습니다.

-   `/proc/[pid]/cgroup`(Linux 2.6.24부터)

    이 파일은 해당 PID의 프로세스가 속한 컨트롤 그룹을 설명합니다. 표시되는 정보는 cgroup 버전 1과 버전 2 계층 구조에서 다릅니다.

    프로세스가 멤버인 각 cgroup 계층 구조마다, 콜론으로 구분된 세 필드가 있는 항목이 하나 있습니다.

    ```text
    hierarchy-ID:controller-list:cgroup-path
    ```

    예를 들면 다음과 같습니다.

    ```text
    5:cpuacct,cpu,cpuset:/daemons
    ```

    콜론으로 구분된 필드는 왼쪽에서 오른쪽으로 다음과 같습니다.

    1.  cgroup 버전 1 계층 구조의 경우 이 필드에는 `/proc/cgroups`의 계층 구조 ID와 대조할 수 있는 고유한 계층 구조 ID 번호가 들어 있습니다. cgroup 버전 2 계층 구조의 경우 이 필드에는 값 0이 들어 있습니다.

    2.  cgroup 버전 1 계층 구조의 경우 이 필드에는 계층 구조에 묶인 컨트롤러를 쉼표로 구분한 목록이 들어 있습니다. cgroup 버전 2 계층 구조의 경우 이 필드는 비어 있습니다.

    3.  이 필드에는 프로세스가 속한 계층 구조의 컨트롤 그룹 경로 이름이 들어 있습니다. 이 경로 이름은 계층 구조의 마운트 지점에 상대적입니다.

### /sys/kernel/cgroup 파일

-   `/sys/kernel/cgroup/delegate`(Linux 4.15부터)

    이 파일은 위임할 수 있는(즉, 소유권을 수임자의 사용자 ID로 변경해야 하는) cgroup v2 파일의 목록을 (한 줄에 하나씩) 내보냅니다. 앞으로 위임할 수 있는 파일의 집합은 변경되거나 늘어날 수 있으며, 이 파일은 커널이 사용자 공간 애플리케이션에 어떤 파일을 위임해야 하는지 알리는 방법을 제공합니다. Linux 4.15 기준으로 이 파일을 살펴보면 다음이 표시됩니다.

    ```text
    $ cat /sys/kernel/cgroup/delegate
    cgroup.procs
    cgroup.subtree_control
    cgroup.threads
    ```

-   `/sys/kernel/cgroup/features`(Linux 4.15부터)

    시간이 지나면서 커널이 제공하는 cgroup v2 기능의 집합은 변경되거나 늘어날 수 있고, 일부 기능은 기본적으로 활성화되지 않을 수 있습니다. 이 파일은 사용자 공간 애플리케이션이 실행 중인 커널이 어떤 기능을 지원하고 활성화했는지 알아내는 방법을 제공합니다. 기능은 한 줄에 하나씩 나열됩니다.

    ```text
    $ cat /sys/kernel/cgroup/features
    nsdelegate
    memory_localevents
    ```

    이 파일에 나타날 수 있는 항목은 다음과 같습니다.

    -   `memory_localevents`(Linux 5.2부터)

        커널이 `memory_localevents` 마운트 옵션을 지원합니다.

    -   *nsdelegate*(Linux 4.15부터)

        커널이 *nsdelegate* 마운트 옵션을 지원합니다.

## 함께 보기

[prlimit(1)](https://man7.org/linux/man-pages/man1/prlimit.1.html), [systemd(1)](https://man7.org/linux/man-pages/man1/systemd.1.html), [systemd-cgls(1)](https://man7.org/linux/man-pages/man1/systemd-cgls.1.html), [systemd-cgtop(1)](https://man7.org/linux/man-pages/man1/systemd-cgtop.1.html), [clone(2)](clone.2.md), [ioprio_set(2)](https://man7.org/linux/man-pages/man2/ioprio_set.2.html), [perf_event_open(2)](https://man7.org/linux/man-pages/man2/perf_event_open.2.html), [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html), [cgroup_namespaces(7)](https://man7.org/linux/man-pages/man7/cgroup_namespaces.7.html), [cpuset(7)](https://man7.org/linux/man-pages/man7/cpuset.7.html), [namespaces(7)](namespaces.7.md), [sched(7)](https://man7.org/linux/man-pages/man7/sched.7.html), [user_namespaces(7)](https://man7.org/linux/man-pages/man7/user_namespaces.7.html)

커널 소스 파일 `Documentation/admin-guide/cgroup-v2.rst`.

## 저작권과 라이선스

이 문서는 Linux *man-pages* 프로젝트 릴리스 5.13에 있는 페이지의 한국어 번역입니다. 다음 블록의 처음 두 줄은 페이지 날짜와 원문 주소이며, 나머지는 원문 페이지 머리에 있는 저작권 고지와 라이선스를 적힌 그대로 옮긴 것입니다.

번역본은 같은 조건으로 배포합니다. 2026-12-24에 번역자(Anthropic이 만든 AI 모델 Claude)가 이 페이지를 변경했습니다. troff를 Markdown으로 변환하고 한국어로 번역했습니다.

```text
cgroups(7) 2021-08-27
https://man7.org/linux/man-pages/man7/cgroups.7.html

Copyright (C) 2015 Serge Hallyn <serge@hallyn.com>
and Copyright (C) 2016, 2017 Michael Kerrisk <mtk.manpages@gmail.com>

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
