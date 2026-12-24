<!-- 원문: https://docs.docker.com/engine/containers/runmetrics/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 런타임 메트릭

## Docker stats

`docker stats` 명령을 사용해 컨테이너의 런타임 메트릭을 실시간으로 스트리밍할 수 있습니다. 이 명령은 CPU, 메모리 사용량, 메모리 제한, 네트워크 IO 메트릭을 지원합니다.

다음은 `docker stats` 명령의 출력 예입니다.

```console
$ docker stats redis1 redis2

CONTAINER           CPU %               MEM USAGE / LIMIT     MEM %               NET I/O             BLOCK I/O
redis1              0.07%               796 KB / 64 MB        1.21%               788 B / 648 B       3.568 MB / 512 KB
redis2              0.07%               2.746 MB / 64 MB      4.29%               1.266 KB / 648 B    12.4 MB / 0 B
```

[`docker stats`](https://docs.docker.com/reference/cli/docker/container/stats/) 레퍼런스 페이지에 `docker stats` 명령에 대한 자세한 내용이 있습니다.

## 컨트롤 그룹

Linux 컨테이너는 [컨트롤 그룹](https://www.kernel.org/doc/Documentation/cgroup-v1/cgroups.txt)에 의존합니다. 컨트롤 그룹은 프로세스 그룹을 추적할 뿐 아니라 CPU, 메모리, 블록 I/O 사용량에 대한 메트릭도 노출합니다. 이 메트릭에 접근할 수 있고 네트워크 사용량 메트릭도 얻을 수 있습니다. 이는 Docker 컨테이너뿐 아니라 "순수한" LXC 컨테이너에도 해당합니다.

컨트롤 그룹은 의사 파일 시스템을 통해 노출됩니다. 최신 배포판에서는 이 파일 시스템이 `/sys/fs/cgroup` 아래에 있습니다. 그 디렉터리 아래에 `devices`, `freezer`, `blkio` 등의 여러 하위 디렉터리가 있습니다. 각 하위 디렉터리는 실제로 서로 다른 cgroup 계층에 해당합니다.

오래된 시스템에서는 컨트롤 그룹이 구분된 계층 없이 `/cgroup`에 마운트되어 있을 수 있습니다. 이 경우 하위 디렉터리 대신 해당 디렉터리에 여러 파일과 기존 컨테이너에 해당하는 디렉터리가 보일 수 있습니다.

컨트롤 그룹이 마운트된 위치를 알아내려면 다음을 실행할 수 있습니다.

```console
$ grep cgroup /proc/mounts
```

### cgroup 나열하기

cgroup의 파일 레이아웃은 v1과 v2 간에 크게 다릅니다.

시스템에 `/sys/fs/cgroup/cgroup.controllers`가 있으면 v2를 사용하는 것이고, 그렇지 않으면 v1을 사용하는 것입니다. cgroup 버전에 해당하는 하위 절을 참고하세요.

다음 배포판에서는 기본적으로 cgroup v2를 사용합니다.

- Fedora(31부터)
- Debian GNU/Linux(11부터)
- Ubuntu(21.10부터)

!!! important "Important"

    이 페이지 뒷부분의 자세한 메트릭 예는 cgroup v1 파일 레이아웃을 설명합니다. cgroup v2 호스트에서는 이 페이지를 사용해 컨테이너의 cgroup 디렉터리를 찾은 다음 그 디렉터리의 컨트롤러 파일(예: `memory.*`, `cpu.*`, `io.*`)을 살펴보세요. 컨트롤러의 의미는 [cgroup v2 커널 문서](https://www.kernel.org/doc/html/latest/admin-guide/cgroup-v2.html)를 참고하세요.

#### cgroup v1

`/proc/cgroups`를 보면 시스템이 인식하는 여러 컨트롤 그룹 하위 시스템, 이들이 속한 계층, 포함된 그룹 수를 알 수 있습니다.

`/proc/<pid>/cgroup`을 보면 프로세스가 속한 컨트롤 그룹도 알 수 있습니다. 컨트롤 그룹은 계층 마운트 지점의 루트를 기준으로 한 상대 경로로 표시됩니다. `/`는 프로세스가 그룹에 할당되지 않았음을 뜻하고, `/lxc/pumpkin`은 프로세스가 `pumpkin`이라는 컨테이너의 구성원임을 나타냅니다.

#### cgroup v2

cgroup v2 호스트에서 `/proc/cgroups`의 내용은 의미가 없습니다. 사용할 수 있는 컨트롤러는 `/sys/fs/cgroup/cgroup.controllers`를 참고하세요.

### cgroup 버전 변경하기

cgroup 버전을 변경하려면 전체 시스템을 재부팅해야 합니다.

systemd 기반 시스템에서는 커널 명령줄에 `systemd.unified_cgroup_hierarchy=1`을 추가해 cgroup v2를 활성화할 수 있습니다. cgroup 버전을 v1으로 되돌리려면 대신 `systemd.unified_cgroup_hierarchy=0`을 설정해야 합니다.

시스템에서 `grubby` 명령을 사용할 수 있으면(예: Fedora) 다음과 같이 명령줄을 수정할 수 있습니다.

```console
$ sudo grubby --update-kernel=ALL --args="systemd.unified_cgroup_hierarchy=1"
```

`grubby` 명령을 사용할 수 없으면 `/etc/default/grub`에서 `GRUB_CMDLINE_LINUX` 줄을 편집하고 `sudo update-grub`을 실행합니다.

### cgroup v2에서 Docker 실행하기

Docker는 Docker 20.10부터 cgroup v2를 지원합니다. cgroup v2에서 Docker를 실행하려면 다음 조건도 충족해야 합니다.

- containerd: v1.4 이상
- runc: v1.0.0-rc91 이상
- 커널: v4.15 이상(v5.2 이상 권장)

cgroup v2 모드는 cgroup v1 모드와 약간 다르게 동작한다는 점에 유의하세요.

- 기본 cgroup 드라이버(`dockerd --exec-opt native.cgroupdriver`)는 v2에서 `systemd`, v1에서 `cgroupfs`입니다.
- 기본 cgroup 네임스페이스 모드(`docker run --cgroupns`)는 v2에서 `private`, v1에서 `host`입니다.
- `docker run` 플래그 `--oom-kill-disable`은 v2에서 무시됩니다.

### 특정 컨테이너의 cgroup 찾기

컨테이너마다 각 계층에 하나의 cgroup이 만들어집니다. 오래된 버전의 LXC 사용자 영역 도구가 있는 오래된 시스템에서는 cgroup의 이름이 컨테이너의 이름입니다. 더 최신 버전의 LXC 도구에서는 cgroup이 `lxc/<container_name>.`입니다.

cgroup을 사용하는 Docker 컨테이너의 경우 cgroup 이름은 컨테이너의 전체 ID, 즉 긴 ID입니다. `docker ps`에 컨테이너가 ae836c95b4c3으로 표시되면 긴 ID는 `ae836c95b4c3c9e9179e0e91015512da89fdec91612f63cebae57df9a5444c79` 같은 값일 수 있습니다. `docker inspect`나 `docker ps --no-trunc`로 찾아볼 수 있습니다.

모두 종합해 Docker 컨테이너의 메모리 메트릭을 보려면 다음 경로를 확인하세요.

- cgroup v1, `cgroupfs` 드라이버: `/sys/fs/cgroup/memory/docker/<longid>/`
- cgroup v1, `systemd` 드라이버: `/sys/fs/cgroup/memory/system.slice/docker-<longid>.scope/`
- cgroup v2, `cgroupfs` 드라이버: `/sys/fs/cgroup/docker/<longid>/`
- cgroup v2, `systemd` 드라이버: `/sys/fs/cgroup/system.slice/docker-<longid>.scope/`

### cgroup의 메트릭: 메모리, CPU, 블록 I/O(cgroup v1)

!!! note "Note"

    이 절에서는 cgroup v1 메트릭 파일과 형식을 설명합니다. cgroup v2의 경우 컨테이너의 cgroup 디렉터리에서 관련 컨트롤러 파일을 살펴보고 [커널 문서](https://www.kernel.org/doc/html/latest/admin-guide/cgroup-v2.html)를 참고하세요.

각 하위 시스템(메모리, CPU, 블록 I/O)에는 통계가 들어 있는 하나 이상의 의사 파일이 있습니다.

#### 메모리 메트릭: `memory.stat`

메모리 메트릭은 `memory` cgroup에 있습니다. 메모리 컨트롤 그룹은 호스트의 메모리 사용량을 매우 세밀하게 기록하므로 약간의 오버헤드를 추가합니다. 그래서 많은 배포판이 기본적으로 활성화하지 않기로 했습니다. 일반적으로 활성화하려면 커널 명령줄 매개변수 `cgroup_enable=memory swapaccount=1`을 추가하기만 하면 됩니다.

메트릭은 의사 파일 `memory.stat`에 있습니다. 다음과 같은 모습입니다.

```text
cache 11492564992
rss 1930993664
mapped_file 306728960
pgpgin 406632648
pgpgout 403355412
swap 0
pgfault 728281223
pgmajfault 1724
inactive_anon 46608384
active_anon 1884520448
inactive_file 7003344896
active_file 4489052160
unevictable 32768
hierarchical_memory_limit 9223372036854775807
hierarchical_memsw_limit 9223372036854775807
total_cache 11492564992
total_rss 1930993664
total_mapped_file 306728960
total_pgpgin 406632648
total_pgpgout 403355412
total_swap 0
total_pgfault 728281223
total_pgmajfault 1724
total_inactive_anon 46608384
total_active_anon 1884520448
total_inactive_file 7003344896
total_active_file 4489052160
total_unevictable 32768
```

앞쪽 절반(`total_` 접두사가 없는 부분)에는 하위 cgroup을 제외한 cgroup 안의 프로세스와 관련된 통계가 있습니다. 뒤쪽 절반(`total_` 접두사가 있는 부분)에는 하위 cgroup도 포함됩니다.

일부 메트릭은 "게이지", 즉 늘거나 줄 수 있는 값입니다. 예를 들어 `swap`은 cgroup 구성원이 사용하는 스왑 공간의 양입니다. 다른 일부는 "카운터", 즉 특정 이벤트의 발생을 나타내므로 늘어나기만 하는 값입니다. 예를 들어 `pgfault`는 cgroup이 만들어진 이후의 페이지 폴트 횟수를 나타냅니다.

`cache`
: 이 컨트롤 그룹의 프로세스가 사용하는 메모리 가운데 블록 장치의 블록과 정확히 연결할 수 있는 양입니다. 디스크의 파일을 읽고 쓰면 이 양이 늘어납니다. "일반적인" I/O(`open`, `read`, `write` 시스템 호출)뿐 아니라 매핑된 파일(`mmap` 사용)을 사용할 때도 마찬가지입니다. 이유는 분명하지 않지만 `tmpfs` 마운트가 사용하는 메모리도 포함합니다.

`rss`
: 디스크의 어떤 것에도 해당하지 않는 메모리의 양입니다. 스택, 힙, 익명 메모리 맵이 해당합니다.

`mapped_file`
: 컨트롤 그룹의 프로세스가 매핑한 메모리의 양을 나타냅니다. 메모리를 얼마나 사용하는지에 대한 정보는 제공하지 않으며, 어떻게 사용하는지를 알려 줍니다.

`pgfault`, `pgmajfault`
: 각각 cgroup의 프로세스가 "페이지 폴트"와 "메이저 폴트"를 일으킨 횟수를 나타냅니다. 페이지 폴트는 프로세스가 현재 물리 메모리 프레임에 매핑되지 않은 가상 메모리 페이지에 접근할 때 발생합니다. 이는 메모리 관리의 정상적인 부분입니다. 예를 들어 프로세스가 스왑 아웃된 메모리 영역이나 메모리 매핑된 파일에 해당하는 메모리 영역을 읽으면 페이지 폴트가 발생합니다. 이 경우 커널이 디스크에서 페이지를 로드하고 CPU가 메모리 접근을 완료하게 합니다. 프로세스가 기록 시 복사 메모리 영역에 쓸 때도 발생합니다. 커널이 메모리 페이지를 복제하고 프로세스 자체의 페이지 복사본에서 쓰기 작업을 재개합니다. "메이저" 폴트는 커널이 디스크에서 데이터를 읽어야 할 때 발생합니다. 기존 페이지를 복제하거나 빈 페이지를 할당하면 일반(또는 "마이너") 폴트입니다.

`swap`
: 이 cgroup의 프로세스가 현재 사용하는 스왑의 양입니다.

`active_anon`, `inactive_anon`
: 커널이 각각 _활성_과 _비활성_으로 식별한 익명 메모리의 양입니다. "익명" 메모리는 디스크 페이지에 연결되지 _않은_ 메모리입니다. 다시 말해 위에서 설명한 rss 카운터에 해당합니다. 사실 rss 카운터의 정의 자체가 `active_anon` + `inactive_anon` - `tmpfs`입니다(여기서 tmpfs는 이 컨트롤 그룹이 마운트한 `tmpfs` 파일 시스템이 사용하는 메모리의 양입니다). 그렇다면 "활성"과 "비활성"의 차이는 무엇일까요? 페이지는 처음에 "활성"이며, 커널은 일정한 간격으로 메모리를 훑으면서 일부 페이지를 "비활성"으로 표시합니다. 페이지에 다시 접근할 때마다 즉시 "활성"으로 다시 표시됩니다. 커널의 메모리가 거의 부족해 디스크로 스왑 아웃해야 할 때가 되면 커널은 "비활성" 페이지를 스왑합니다.

`active_file`, `inactive_file`
: 캐시 메모리이며, _활성_과 _비활성_은 위의 _익명_ 메모리와 비슷합니다. 정확한 공식은 `cache` = `active_file` + `inactive_file` + `tmpfs`입니다. 커널이 활성 집합과 비활성 집합 간에 메모리 페이지를 옮기는 데 사용하는 정확한 규칙은 익명 메모리에 사용하는 규칙과 다르지만 일반적인 원칙은 같습니다. 커널이 메모리를 회수해야 할 때는 이 풀에서 깨끗한(=수정되지 않은) 페이지를 회수하는 것이 더 저렴합니다. 즉시 회수할 수 있기 때문입니다(반면 익명 페이지와 더티/수정된 페이지는 먼저 디스크에 써야 합니다).

`unevictable`
: 회수할 수 없는 메모리의 양입니다. 일반적으로 `mlock`으로 "잠긴" 메모리를 집계합니다. 비밀 키와 그 밖의 민감한 자료가 디스크로 스왑 아웃되지 않게 하기 위해 암호화 프레임워크에서 자주 사용합니다.

`memory_limit`, `memsw_limit`
: 실제로는 메트릭이 아니라 이 cgroup에 적용된 제한을 알려 주는 값입니다. 첫 번째는 이 컨트롤 그룹의 프로세스가 사용할 수 있는 최대 물리 메모리 양을 나타내고, 두 번째는 최대 RAM+스왑 양을 나타냅니다.

페이지 캐시의 메모리를 집계하는 것은 매우 복잡합니다. 서로 다른 컨트롤 그룹의 두 프로세스가 같은 파일을 읽으면(궁극적으로 디스크의 같은 블록에 의존하면) 해당 메모리 비용이 컨트롤 그룹 간에 나뉩니다. 좋은 일이지만, 한 cgroup이 종료되면 그 메모리 페이지의 비용을 더 이상 나누지 않으므로 다른 cgroup의 메모리 사용량이 늘어날 수 있다는 뜻이기도 합니다.

### CPU 메트릭: `cpuacct.stat`

메모리 메트릭을 다루었으니 나머지는 모두 비교적 간단합니다. CPU 메트릭은 `cpuacct` 컨트롤러에 있습니다.

컨테이너마다 의사 파일 `cpuacct.stat`에 컨테이너의 프로세스가 누적한 CPU 사용량이 `user`와 `system` 시간으로 나뉘어 들어 있습니다. 차이는 다음과 같습니다.

- `user` 시간은 프로세스가 CPU를 직접 제어하며 프로세스 코드를 실행하는 시간입니다.
- `system` 시간은 커널이 프로세스를 대신해 시스템 호출을 실행하는 시간입니다.

이 시간은 "user jiffies"라고도 하는 1/100초의 틱으로 표현됩니다. 초당 `USER_HZ`개의 _"jiffies"_가 있으며, x86 시스템에서 `USER_HZ`는 100입니다. 역사적으로 이 값은 초당 스케줄러 "틱" 수와 정확히 일치했지만, 더 높은 주파수의 스케줄링과 [틱리스 커널](https://lwn.net/Articles/549580/)로 인해 틱 수는 의미가 없어졌습니다.

#### 블록 I/O 메트릭

블록 I/O는 `blkio` 컨트롤러에서 집계됩니다. 여러 메트릭이 여러 파일에 흩어져 있습니다. 자세한 내용은 커널 문서의 [blkio-controller](https://www.kernel.org/doc/Documentation/cgroup-v1/blkio-controller.txt) 파일에서 찾을 수 있으며, 다음은 가장 관련성이 높은 메트릭의 짧은 목록입니다.

`blkio.sectors`
: cgroup의 구성원인 프로세스가 읽고 쓴 512바이트 섹터 수를 장치별로 나타냅니다. 읽기와 쓰기는 단일 카운터에 합쳐집니다.

`blkio.io_service_bytes`
: cgroup이 읽고 쓴 바이트 수를 나타냅니다. 장치마다 동기 I/O와 비동기 I/O, 읽기와 쓰기를 구분하므로 장치당 카운터가 4개 있습니다.

`blkio.io_serviced`
: 크기와 관계없이 수행된 I/O 작업의 수입니다. 역시 장치당 카운터가 4개 있습니다.

`blkio.io_queued`
: 현재 이 cgroup에 대해 대기 중인 I/O 작업의 수를 나타냅니다. 다시 말해 cgroup이 I/O를 하지 않으면 0입니다. 그 반대는 성립하지 않습니다. 다시 말해 대기 중인 I/O가 없다고 해서 cgroup이 (I/O 측면에서) 유휴 상태라는 뜻은 아닙니다. 그 외에는 조용한 장치에서 순전히 동기 읽기만 수행하고 있어 장치가 대기 없이 즉시 처리할 수 있는 것일 수도 있습니다. 또한 어떤 cgroup이 I/O 하위 시스템에 부담을 주는지 파악하는 데 도움이 되지만 상대적인 수치라는 점에 유의하세요. 프로세스 그룹이 I/O를 더 수행하지 않더라도 다른 장치 때문에 장치 부하가 늘어나는 것만으로 대기열 크기가 커질 수 있습니다.

### 네트워크 메트릭

네트워크 메트릭은 컨트롤 그룹이 직접 노출하지 않습니다. 여기에는 타당한 이유가 있습니다. 네트워크 인터페이스는 _네트워크 네임스페이스_의 컨텍스트 안에 존재하기 때문입니다. 커널은 아마도 프로세스 그룹이 보내고 받은 패킷과 바이트에 대한 메트릭을 누적할 수 있겠지만, 그런 메트릭은 그다지 유용하지 않을 것입니다. 인터페이스별 메트릭이 필요하기 때문입니다(로컬 `lo` 인터페이스에서 발생하는 트래픽은 사실상 의미가 없습니다). 하지만 단일 cgroup의 프로세스가 여러 네트워크 네임스페이스에 속할 수 있으므로 그런 메트릭은 해석하기가 더 어렵습니다. 네트워크 네임스페이스가 여러 개이면 여러 `lo` 인터페이스가 있고, 잠재적으로 여러 `eth0` 인터페이스 등이 있을 수 있습니다. 그래서 컨트롤 그룹으로 네트워크 메트릭을 쉽게 수집할 방법이 없습니다.

대신 다른 소스에서 네트워크 메트릭을 수집할 수 있습니다.

#### iptables

iptables(정확히는 iptables가 인터페이스 역할만 하는 netfilter 프레임워크)는 본격적인 집계를 할 수 있습니다.

예를 들어 웹 서버에서 나가는 HTTP 트래픽을 집계하는 규칙을 설정할 수 있습니다.

```console
$ iptables -I OUTPUT -p tcp --sport 80
```

`-j`나 `-g` 플래그가 없으므로 이 규칙은 일치하는 패킷을 세기만 하고 다음 규칙으로 넘어갑니다.

나중에 다음 명령으로 카운터의 값을 확인할 수 있습니다.

```console
$ iptables -nxvL OUTPUT
```

엄밀히 말해 `-n`은 필수가 아니지만, 이 시나리오에서는 아마도 쓸모없는 DNS 역방향 조회를 iptables가 수행하지 않게 합니다.

카운터에는 패킷과 바이트가 포함됩니다. 컨테이너 트래픽에 대해 이런 메트릭을 설정하려면 `for` 루프를 실행해 `FORWARD` 체인에 컨테이너 IP 주소마다 두 개의 `iptables` 규칙(방향마다 하나)을 추가할 수 있습니다. 이는 NAT 계층을 통과하는 트래픽만 측정하므로 사용자 영역 프록시를 통과하는 트래픽도 더해야 합니다.

그런 다음 정기적으로 그 카운터를 확인해야 합니다. `collectd`를 사용한다면 iptables 카운터 수집을 자동화하는 [좋은 플러그인](https://collectd.org/wiki/index.php/Table_of_Plugins)이 있습니다.

#### 인터페이스 수준 카운터

각 컨테이너에는 가상 이더넷 인터페이스가 있으므로 이 인터페이스의 TX와 RX 카운터를 직접 확인하고 싶을 수 있습니다. 각 컨테이너는 호스트에서 `vethKk8Zqi` 같은 이름의 가상 이더넷 인터페이스와 연결됩니다. 안타깝게도 어떤 인터페이스가 어떤 컨테이너에 해당하는지 알아내기는 어렵습니다.

하지만 현재로서는 _컨테이너 안에서_ 메트릭을 확인하는 것이 가장 좋은 방법입니다. 이를 위해 **ip-netns 기법**을 사용해 컨테이너의 네트워크 네임스페이스 안에서 호스트 환경의 실행 파일을 실행할 수 있습니다.

`ip-netns exec` 명령을 사용하면 현재 프로세스에 보이는 모든 네트워크 네임스페이스 안에서 (호스트 시스템에 있는) 어떤 프로그램이든 실행할 수 있습니다. 즉 호스트는 컨테이너의 네트워크 네임스페이스에 들어갈 수 있지만, 컨테이너는 호스트나 다른 피어 컨테이너에 접근할 수 없습니다. 하지만 컨테이너는 하위 컨테이너와 상호 작용할 수 있습니다.

명령의 정확한 형식은 다음과 같습니다.

```console
$ ip netns exec <nsname> <command...>
```

예를 들면 다음과 같습니다.

```console
$ ip netns exec mycontainer netstat -i
```

`ip netns`는 네임스페이스 의사 파일을 사용해 `mycontainer` 컨테이너를 찾습니다. 각 프로세스는 하나의 네트워크 네임스페이스, 하나의 PID 네임스페이스, 하나의 `mnt` 네임스페이스 등에 속하며, 이런 네임스페이스는 `/proc/<pid>/ns/` 아래에 구체화됩니다. 예를 들어 PID 42의 네트워크 네임스페이스는 의사 파일 `/proc/42/ns/net`으로 구체화됩니다.

`ip netns exec mycontainer ...`를 실행하면 `/var/run/netns/mycontainer`가 그런 의사 파일 가운데 하나일 것으로 기대합니다. (심볼릭 링크도 허용됩니다.)

다시 말해 컨테이너의 네트워크 네임스페이스 안에서 명령을 실행하려면 다음과 같이 해야 합니다.

- 조사하려는 컨테이너 안의 아무 프로세스의 PID를 알아냅니다.
- `/var/run/netns/<somename>`에서 `/proc/<thepid>/ns/net`으로 심볼릭 링크를 만듭니다.
- `ip netns exec <somename> ....`을 실행합니다.

네트워크 사용량을 측정하려는 컨테이너 내부 프로세스의 cgroup을 찾는 방법은 [cgroup 나열하기](#enumerate-cgroups)를 참고하세요. 거기에서 cgroup(따라서 컨테이너)의 모든 PID가 들어 있는 `tasks`라는 의사 파일을 살펴볼 수 있습니다. PID 가운데 아무거나 하나를 고르세요.

모두 종합해, 컨테이너의 "짧은 ID"가 환경 변수 `$CID`에 있다면 다음과 같이 할 수 있습니다.

```console
$ TASKS=/sys/fs/cgroup/devices/docker/$CID*/tasks
$ PID=$(head -n 1 $TASKS)
$ mkdir -p /var/run/netns
$ ln -sf /proc/$PID/ns/net /var/run/netns/$CID
$ ip netns exec $CID netstat -i
```

## 고성능 메트릭 수집을 위한 팁

메트릭을 업데이트할 때마다 새 프로세스를 실행하는 것은 (상대적으로) 비용이 많이 듭니다. 높은 해상도로, 또는 많은 수의 컨테이너(단일 호스트에 1000개의 컨테이너를 생각해 보세요)에서 메트릭을 수집하려면 매번 새 프로세스를 포크하지 않는 것이 좋습니다.

단일 프로세스에서 메트릭을 수집하는 방법은 다음과 같습니다. 메트릭 수집기를 C(또는 저수준 시스템 호출을 할 수 있는 언어)로 작성해야 합니다. 현재 프로세스가 임의의 네임스페이스에 들어갈 수 있게 하는 특수 시스템 호출 `setns()`를 사용해야 합니다. 하지만 여기에는 네임스페이스 의사 파일(`/proc/<pid>/ns/net`에 있는 의사 파일이라는 점을 기억하세요)에 대한 열린 파일 디스크립터가 필요합니다.

하지만 함정이 있습니다. 이 파일 디스크립터를 열어 두면 안 됩니다. 열어 두면 컨트롤 그룹의 마지막 프로세스가 종료될 때 네임스페이스가 파기되지 않고, 네트워크 자원(컨테이너의 가상 인터페이스 등)이 영원히(또는 파일 디스크립터를 닫을 때까지) 남습니다.

올바른 방법은 각 컨테이너의 첫 번째 PID를 추적하고 매번 네임스페이스 의사 파일을 다시 여는 것입니다.

## 컨테이너가 종료될 때 메트릭 수집하기

때로는 실시간 메트릭 수집에 관심이 없지만, 컨테이너가 종료될 때 CPU, 메모리 등을 얼마나 사용했는지 알고 싶을 수 있습니다.

Docker는 스스로 꼼꼼하게 정리하는 `lxc-start`에 의존하므로 이를 어렵게 만듭니다. 일반적으로 일정한 간격으로 메트릭을 수집하는 것이 더 쉬우며, `collectd` LXC 플러그인이 이 방식으로 동작합니다.

그래도 컨테이너가 중지될 때 통계를 수집하려면 다음과 같이 합니다.

각 컨테이너에 대해 수집 프로세스를 시작하고, cgroup의 tasks 파일에 PID를 써서 모니터링하려는 컨트롤 그룹으로 옮깁니다. 수집 프로세스는 주기적으로 tasks 파일을 다시 읽어 자신이 컨트롤 그룹의 마지막 프로세스인지 확인해야 합니다. (앞 절에서 설명한 대로 네트워크 통계도 수집하려면 프로세스를 적절한 네트워크 네임스페이스로도 옮겨야 합니다.)

컨테이너가 종료되면 `lxc-start`가 컨트롤 그룹을 삭제하려고 시도합니다. 컨트롤 그룹이 아직 사용 중이므로 실패하지만 괜찮습니다. 이제 프로세스는 그룹에 자신만 남았음을 감지해야 합니다. 지금이 필요한 모든 메트릭을 수집할 적기입니다!

마지막으로 프로세스는 자신을 루트 컨트롤 그룹으로 다시 옮기고 컨테이너 컨트롤 그룹을 제거해야 합니다. 컨트롤 그룹을 제거하려면 그 디렉터리를 `rmdir`하면 됩니다. 아직 파일이 들어 있는 디렉터리를 `rmdir`하는 것은 직관에 어긋나지만, 의사 파일 시스템이므로 일반적인 규칙이 적용되지 않는다는 점을 기억하세요. 정리가 끝나면 수집 프로세스는 안전하게 종료할 수 있습니다.
