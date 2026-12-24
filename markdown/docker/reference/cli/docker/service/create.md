<!-- 원문: https://docs.docker.com/reference/cli/docker/service/create/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service create

| 설명 | 새 서비스 생성 |
| - | - |
| **사용법** | `docker service create [OPTIONS] IMAGE [COMMAND] [ARG...]` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 매개변수에 따라 서비스를 생성합니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--cap-add` |  | (API 1.41+) Linux 기능(capability) 추가 |
| `--cap-drop` |  | (API 1.41+) Linux 기능(capability) 제거 |
| [`--config`](#config) |  | (API 1.30+) 서비스에 노출할 구성 지정 |
| [`--constraint`](#constraint) |  | 배치 제약 조건 |
| `--container-label` |  | 컨테이너 레이블 |
| `--credential-spec` |  | (API 1.29+) 관리형 서비스 계정의 자격 증명 사양(Windows 전용) |
| `-d, --detach` |  | (API 1.29+) 서비스가 수렴할 때까지 기다리지 않고 즉시 종료 |
| `--dns` |  | (API 1.25+) 사용자 지정 DNS 서버 설정 |
| `--dns-option` |  | (API 1.25+) DNS 옵션 설정 |
| `--dns-search` |  | (API 1.25+) 사용자 지정 DNS 검색 도메인 설정 |
| `--endpoint-mode` | `vip` | 엔드포인트 모드(vip 또는 dnsrr) |
| `--entrypoint` |  | 이미지의 기본 ENTRYPOINT 덮어쓰기 |
| [`-e, --env`](#env) |  | 환경 변수 설정 |
| `--env-file` |  | 환경 변수 파일 읽기 |
| `--generic-resource` |  | 사용자 정의 리소스 |
| `--group` |  | (API 1.25+) 컨테이너에 하나 이상의 보조 사용자 그룹 설정 |
| `--health-cmd` |  | (API 1.25+) 상태를 확인하기 위해 실행할 명령 |
| `--health-interval` |  | (API 1.25+) 확인 실행 간격(ms\|s\|m\|h) |
| `--health-retries` |  | (API 1.25+) 비정상으로 보고하는 데 필요한 연속 실패 횟수 |
| `--health-start-interval` |  | (API 1.44+) 시작 기간 동안의 확인 실행 간격(ms\|s\|m\|h) |
| `--health-start-period` |  | (API 1.29+) 불안정 판정을 위한 재시도 횟수를 세기 전에 컨테이너가 초기화할 수 있는 시작 기간(ms\|s\|m\|h) |
| `--health-timeout` |  | (API 1.25+) 확인 한 번의 실행을 허용하는 최대 시간(ms\|s\|m\|h) |
| `--host` |  | (API 1.25+) 하나 이상의 사용자 지정 호스트-IP 매핑 설정(host:ip) |
| [`--hostname`](#hostname) |  | (API 1.25+) 컨테이너 호스트 이름 |
| `--init` |  | (API 1.37+) 각 서비스 컨테이너 내부에서 init을 사용해 시그널을 전달하고 프로세스를 회수 |
| [`--isolation`](#isolation) |  | (API 1.35+) 서비스 컨테이너 격리 모드 |
| [`-l, --label`](#label) |  | 서비스 레이블 |
| `--limit-cpu` |  | CPU 제한 |
| `--limit-memory` |  | 메모리 제한 |
| `--limit-pids` |  | (API 1.41+) 최대 프로세스 수 제한(기본값 0 = 무제한) |
| `--log-driver` |  | 서비스의 로깅 드라이버 |
| `--log-opt` |  | 로깅 드라이버 옵션 |
| `--max-concurrent` |  | (API 1.41+) 동시에 실행할 작업(job) 태스크 수(기본값은 --replicas와 같음) |
| `--memory-swap` |  | (API 1.52+) 스왑 바이트(-1은 무제한) |
| `--memory-swappiness` | `-1` | (API 1.52+) 메모리 스왑 성향 조정(0-100), -1은 기본값으로 재설정 |
| `--mode` | `replicated` | 서비스 모드(`replicated`, `global`, `replicated-job`, `global-job`) |
| [`--mount`](#mount) |  | 서비스에 파일 시스템 마운트 연결 |
| `--name` |  | 서비스 이름 |
| [`--network`](#network) |  | 네트워크 연결 |
| `--no-healthcheck` |  | (API 1.25+) 컨테이너에 지정된 HEALTHCHECK 비활성화 |
| `--no-resolve-image` |  | (API 1.30+) 이미지 다이제스트와 지원 플랫폼을 확인하기 위해 레지스트리를 조회하지 않음 |
| `--oom-score-adj` |  | (API 1.46+) 호스트의 OOM 기본 설정 조정(-1000~1000) |
| [`--placement-pref`](#placement-pref) |  | (API 1.28+) 배치 선호도 추가 |
| [`-p, --publish`](#publish) |  | 포트를 노드 포트로 게시 |
| `-q, --quiet` |  | 진행 상황 출력 숨기기 |
| `--read-only` |  | (API 1.28+) 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트 |
| [`--replicas`](#replicas) |  | 태스크 수 |
| [`--replicas-max-per-node`](#replicas-max-per-node) |  | (API 1.40+) 노드당 최대 태스크 수(기본값 0 = 무제한) |
| `--reserve-cpu` |  | CPU 예약 |
| [`--reserve-memory`](#reserve-memory) |  | 메모리 예약 |
| `--restart-condition` |  | 조건이 충족되면 다시 시작(`none`, `on-failure`, `any`)(기본값 `any`) |
| `--restart-delay` |  | 재시작 시도 사이의 지연 시간(ns\|us\|ms\|s\|m\|h)(기본값 5s) |
| `--restart-max-attempts` |  | 포기하기 전까지의 최대 재시작 횟수 |
| `--restart-window` |  | 재시작 정책을 평가하는 데 사용하는 시간 범위(ns\|us\|ms\|s\|m\|h) |
| `--rollback-delay` |  | (API 1.28+) 태스크 롤백 사이의 지연 시간(ns\|us\|ms\|s\|m\|h)(기본값 0s) |
| `--rollback-failure-action` |  | (API 1.28+) 롤백 실패 시 동작(`pause`, `continue`)(기본값 `pause`) |
| `--rollback-max-failure-ratio` |  | (API 1.28+) 롤백 중 허용할 실패율(기본값 0) |
| `--rollback-monitor` |  | (API 1.28+) 각 태스크 롤백 후 실패를 모니터링하는 기간(ns\|us\|ms\|s\|m\|h)(기본값 5s) |
| `--rollback-order` |  | (API 1.29+) 롤백 순서(`start-first`, `stop-first`)(기본값 `stop-first`) |
| `--rollback-parallelism` | `1` | (API 1.28+) 동시에 롤백하는 최대 태스크 수(0이면 한 번에 모두 롤백) |
| [`--secret`](#secret) |  | (API 1.25+) 서비스에 노출할 시크릿 지정 |
| `--stop-grace-period` |  | 컨테이너를 강제 종료하기 전에 기다리는 시간(ns\|us\|ms\|s\|m\|h)(기본값 10s) |
| `--stop-signal` |  | (API 1.28+) 컨테이너를 중지할 시그널 |
| `--sysctl` |  | (API 1.40+) sysctl 옵션 |
| `-t, --tty` |  | (API 1.25+) 의사 TTY 할당 |
| `--ulimit` |  | (API 1.41+) ulimit 옵션 |
| [`--update-delay`](#update-delay) |  | 업데이트 사이의 지연 시간(ns\|us\|ms\|s\|m\|h)(기본값 0s) |
| `--update-failure-action` |  | 업데이트 실패 시 동작(`pause`, `continue`, `rollback`)(기본값 `pause`) |
| `--update-max-failure-ratio` |  | (API 1.25+) 업데이트 중 허용할 실패율(기본값 0) |
| `--update-monitor` |  | (API 1.25+) 각 태스크 업데이트 후 실패를 모니터링하는 기간(ns\|us\|ms\|s\|m\|h)(기본값 5s) |
| `--update-order` |  | (API 1.29+) 업데이트 순서(`start-first`, `stop-first`)(기본값 `stop-first`) |
| `--update-parallelism` | `1` | 동시에 업데이트하는 최대 태스크 수(0이면 한 번에 모두 업데이트) |
| `-u, --user` |  | 사용자 이름 또는 UID(형식: <name\|uid>[:<group\|gid>]) |
| [`--with-registry-auth`](#with-registry-auth) |  | swarm 에이전트에 레지스트리 인증 정보 전송 |
| `-w, --workdir` |  | 컨테이너 내부의 작업 디렉터리 |

## 예제

### 서비스 생성하기

```console
$ docker service create --name redis redis:7.4.1

dmu1ept4cxcfe8k8lhtux3ro3

$ docker service create --mode global --name redis2 redis:7.4.1

a8q9dasaafudfs8q8w32udass

$ docker service ls

ID            NAME    MODE        REPLICAS  IMAGE
dmu1ept4cxcf  redis   replicated  1/1       redis:7.4.1
a8q9dasaafud  redis2  global      1/1       redis:7.4.1
```

#### 비공개 레지스트리의 이미지로 서비스 생성하기(--with-registry-auth) {#with-registry-auth}

로그인이 필요한 비공개 레지스트리에 이미지가 있다면 로그인한 다음 `docker service create`에 `--with-registry-auth` 플래그를 사용합니다. 이미지가 비공개 레지스트리인 `registry.example.com`에 저장되어 있다면 다음과 같은 명령을 사용합니다.

```console
$ docker login registry.example.com

$ docker service  create \
  --with-registry-auth \
  --name my_service \
  registry.example.com/acme/my_image:latest
```

이렇게 하면 암호화된 WAL 로그를 사용해 로컬 클라이언트의 로그인 토큰을 서비스가 배포되는 swarm 노드로 전달합니다. 노드는 이 정보로 레지스트리에 로그인하고 이미지를 가져올 수 있습니다.

### 레플리카 태스크가 5개인 서비스 생성하기(--replicas) {#replicas}

`--replicas` 플래그를 사용해 복제된 서비스의 레플리카 태스크 수를 설정합니다. 다음 명령은 레플리카 태스크가 `5`개인 `redis` 서비스를 생성합니다.

```console
$ docker service create --name redis --replicas=5 redis:7.4.1

4cdgfyky7ozwh3htjfw0d12qv
```

위 명령은 서비스의 *원하는* 태스크 수를 설정합니다. 명령은 즉시 반환되지만 서비스의 실제 스케일링에는 시간이 걸릴 수 있습니다. `REPLICAS` 열에는 서비스의 실제 레플리카 태스크 수와 원하는 레플리카 태스크 수가 모두 표시됩니다.

다음 예시에서 원하는 상태는 레플리카 `5`개이지만 현재 `RUNNING` 태스크 수는 `3`개입니다.

```console
$ docker service ls

ID            NAME   MODE        REPLICAS  IMAGE
4cdgfyky7ozw  redis  replicated  3/5       redis:7.4.1
```

모든 태스크가 생성되어 `RUNNING` 상태가 되면 실제 태스크 수가 원하는 수와 같아집니다.

```console
$ docker service ls

ID            NAME   MODE        REPLICAS  IMAGE
4cdgfyky7ozw  redis  replicated  5/5       redis:7.4.1
```

### 시크릿을 사용하는 서비스 생성하기(--secret) {#secret}

`--secret` 플래그를 사용해 컨테이너에 [시크릿](../secret/create.md)에 대한 접근 권한을 부여합니다.

시크릿을 지정하여 서비스를 생성합니다.

```console
$ docker service create --name redis --secret secret.json redis:7.4.1

4cdgfyky7ozwh3htjfw0d12qv
```

시크릿, 대상, 사용자/그룹 ID, 모드를 지정하여 서비스를 생성합니다.

```console
$ docker service create --name redis \
    --secret source=ssh-key,target=ssh \
    --secret source=app-key,target=app,uid=1000,gid=1001,mode=0400 \
    redis:7.4.1

4cdgfyky7ozwh3htjfw0d12qv
```

서비스에 여러 시크릿에 대한 접근 권한을 부여하려면 `--secret` 플래그를 여러 번 사용합니다.

대상을 지정하지 않으면 시크릿은 컨테이너의 `/run/secrets`에 위치합니다. 대상을 지정하지 않으면 시크릿의 이름이 컨테이너의 메모리 내 파일 이름으로 사용됩니다. 대상을 지정하면 그 값이 파일 이름으로 사용됩니다. 위 예시에서는 지정한 각 시크릿 대상에 대해 `/run/secrets/ssh`와 `/run/secrets/app` 두 파일이 생성됩니다.

### config를 사용하는 서비스 생성하기(--config) {#config}

`--config` 플래그를 사용해 컨테이너에 [config](../config/create.md)에 대한 접근 권한을 부여합니다.

config를 사용하는 서비스를 생성합니다. config는 `redis-config`에 마운트되고, 컨테이너 내부에서 명령을 실행하는 사용자(보통 `root`)가 소유하며, 파일 모드는 `0444`, 즉 모두가 읽을 수 있는 상태가 됩니다. `uid`와 `gid`는 숫자 ID 또는 이름으로 지정할 수 있습니다. 이름을 사용하는 경우 제공한 그룹/사용자 이름이 컨테이너에 미리 존재해야 합니다. `mode`는 `0755`처럼 네 자리 숫자로 지정합니다.

```console
$ docker service create --name=redis --config redis-conf redis:7.4.1
```

대상 위치와 파일 모드를 지정하여 config를 사용하는 서비스를 생성합니다.

```console
$ docker service create --name redis \
  --config source=redis-conf,target=/etc/redis/redis.conf,mode=0400 redis:7.4.1
```

서비스에 여러 config에 대한 접근 권한을 부여하려면 `--config` 플래그를 여러 번 사용합니다.

대상을 지정하지 않으면 config는 컨테이너의 `/`에 위치합니다. 대상을 지정하지 않으면 config의 이름이 컨테이너의 파일 이름으로 사용됩니다. 대상을 지정하면 그 값이 파일 이름으로 사용됩니다.

### 롤링 업데이트 정책이 있는 서비스 생성하기 {#update-delay}

```console
$ docker service create \
  --replicas 10 \
  --name redis \
  --update-delay 10s \
  --update-parallelism 2 \
  redis:7.4.1
```

[서비스 업데이트](update.md)를 실행하면 스케줄러는 한 번에 최대 2개의 태스크를 업데이트하며, 업데이트 사이에 `10s`의 간격을 둡니다. 자세한 내용은 [롤링 업데이트 튜토리얼](../../../../engine/swarm/swarm-tutorial/rolling-update.md)을 참고하세요.

### 환경 변수 설정하기(-e, --env) {#env}

서비스의 모든 태스크에 환경 변수를 설정합니다. 예를 들면 다음과 같습니다.

```console
$ docker service create \
  --name redis_2 \
  --replicas 5 \
  --env MYVAR=foo \
  redis:7.4.1
```

환경 변수를 여러 개 지정하려면 각각 별도의 키-값 쌍을 가진 `--env` 플래그를 여러 번 지정합니다.

```console
$ docker service create \
  --name redis_2 \
  --replicas 5 \
  --env MYVAR=foo \
  --env MYVAR2=bar \
  redis:7.4.1
```

### 특정 호스트 이름으로 서비스 생성하기(--hostname) {#hostname}

이 옵션은 docker 서비스 컨테이너의 호스트 이름을 특정 문자열로 설정합니다. 예를 들면 다음과 같습니다.

```console
$ docker service create --name redis --hostname myredis redis:7.4.1
```

### 서비스에 메타데이터 설정하기(-l, --label) {#label}

레이블은 서비스에 메타데이터를 적용하는 `key=value` 쌍입니다. 서비스에 레이블 두 개를 지정하려면 다음과 같이 합니다.

```console
$ docker service create \
  --name redis_2 \
  --label com.example.foo="bar" \
  --label bar=baz \
  redis:7.4.1
```

레이블에 대한 자세한 내용은 [사용자 지정 메타데이터 적용하기](../../../../engine/manage-resources/labels.md)를 참고하세요.

### 바인드 마운트, 볼륨 또는 메모리 파일 시스템 추가하기(--mount) {#mount}

Docker는 컨테이너가 호스트 운영 체제나 메모리 파일 시스템의 파일 또는 디렉터리를 읽고 쓸 수 있게 하는 세 가지 종류의 마운트를 지원합니다. 이러한 유형에는 데이터 볼륨(흔히 간단히 볼륨이라고 함), 바인드 마운트, tmpfs, 명명된 파이프가 있습니다.

**바인드 마운트**는 호스트의 파일이나 디렉터리를 마운트된 컨테이너에서 사용할 수 있게 합니다. 바인드 마운트는 읽기 전용 또는 읽기-쓰기일 수 있습니다. 예를 들어 컨테이너는 호스트의 `/etc/resolv.conf`를 바인드 마운트하여 호스트의 DNS 정보를 공유하거나, 호스트의 `/var/log/myContainerLogs` 디렉터리에 로그를 쓸 수 있습니다. 바인드 마운트를 사용할 때 호스트와 컨테이너의 권한, 접근 제어 또는 그 밖의 세부 사항에 대한 개념이 서로 다르면 이식성 문제가 발생합니다.

**명명된 볼륨**은 컨테이너에 필요한 영구 데이터를 컨테이너를 생성하는 데 사용한 이미지 및 호스트 머신과 분리하는 메커니즘입니다. 명명된 볼륨은 Docker가 생성하고 관리하며, 현재 이를 사용하는 컨테이너가 없어도 유지됩니다. 명명된 볼륨의 데이터는 컨테이너와 호스트 머신 사이는 물론 여러 컨테이너 사이에서도 공유할 수 있습니다. Docker는 *볼륨 드라이버*를 사용해 볼륨을 생성, 관리, 마운트합니다. Docker 명령으로 볼륨을 백업하거나 복원할 수 있습니다.

**tmpfs**는 휘발성 데이터를 위해 컨테이너 내부에 tmpfs를 마운트합니다.

**npipe**는 호스트의 명명된 파이프를 컨테이너에 마운트합니다.

이미지가 가벼운 웹 서버를 시작하는 상황을 생각해 봅시다. 해당 이미지를 베이스 이미지로 사용하고, 웹사이트의 HTML 파일을 복사해 넣은 다음, 이를 다른 이미지로 패키징할 수 있습니다. 그러면 웹사이트가 변경될 때마다 새 이미지를 업데이트하고 웹사이트를 제공하는 모든 컨테이너를 다시 배포해야 합니다. 더 나은 방법은 각 웹 서버 컨테이너가 시작될 때 연결되는 명명된 볼륨에 웹사이트를 저장하는 것입니다. 웹사이트를 업데이트하려면 명명된 볼륨만 업데이트하면 됩니다.

명명된 볼륨에 대한 자세한 내용은 [데이터 볼륨](../../../../engine/storage/volumes.md)을 참고하세요.

다음 표는 서비스에서 바인드 마운트와 명명된 볼륨 모두에 적용되는 옵션을 설명합니다.

<table>
<tr>
<th>옵션</th>
<th>필수</th>
<th>설명</th>
</tr>
<tr>
<td><b>type</b></td>
<td></td>
<td>
<p>마운트 유형으로, <tt>volume</tt>, <tt>bind</tt>, <tt>tmpfs</tt>, <tt>npipe</tt> 중 하나입니다. 유형을 지정하지 않으면 기본값은 <tt>volume</tt>입니다.</p>
<ul>
<li><tt>volume</tt>: <a href="../volume/create.md">관리형 볼륨</a>을
컨테이너에 마운트합니다.</li> <li><tt>bind</tt>:
호스트의 디렉터리나 파일을 컨테이너에 바인드 마운트합니다.</li>
<li><tt>tmpfs</tt>: 컨테이너에 tmpfs를 마운트합니다.</li>
<li><tt>npipe</tt>: 호스트의 명명된 파이프를 컨테이너에 마운트합니다(Windows 컨테이너 전용).</li>
</ul>
</td>
</tr>
<tr>
<td><b>src</b> 또는 <b>source</b></td>
<td><tt>type=bind</tt> 및 <tt>type=npipe</tt>인 경우</td>
<td>
<ul>
<li>
<tt>type=volume</tt>: <tt>src</tt>는 볼륨의 이름을 지정하는 선택적 방법입니다(예: <tt>src=my-volume</tt>).
명명된 볼륨이 존재하지 않으면 자동으로 생성됩니다. <tt>src</tt>를 지정하지 않으면 볼륨에
무작위 이름이 할당되며, 이 이름은 호스트에서는 고유함이 보장되지만 클러스터 전체에서는 고유하지 않을 수 있습니다.
무작위로 이름이 지정된 볼륨은 컨테이너와 수명 주기가 같으며, <i>컨테이너</i>가 삭제될 때
(<tt>service update</tt> 시 또는 서비스를 스케일링하거나 재조정할 때) 함께 삭제됩니다.
</li>
<li>
<tt>type=bind</tt>: <tt>src</tt>는 필수이며, 바인드 마운트할 파일이나 디렉터리의 절대 경로를 지정합니다
(예: <tt>src=/path/on/host/</tt>). 파일이나 디렉터리가 존재하지 않으면 오류가 발생합니다.
</li>
<li>
<tt>type=tmpfs</tt>: <tt>src</tt>가 지원되지 않습니다.
</li>
</ul>
</td>
</tr>
<tr>
<td><p><b>dst</b> 또는 <b>destination</b> 또는 <b>target</b></p></td>
<td>예</td>
<td>
<p>컨테이너 내부의 마운트 경로입니다(예: <tt>/some/path/in/container/</tt>).
경로가 컨테이너의 파일 시스템에 존재하지 않으면 Engine은 볼륨이나 바인드 마운트를 마운트하기 전에
지정된 위치에 디렉터리를 생성합니다.</p>
</td>
</tr>
<tr>
<td><p><b>readonly</b> 또는 <b>ro</b></p></td>
<td></td>
<td>
<p>Engine은 바인드나 볼륨을 마운트할 때 <tt>readonly</tt> 옵션이 주어지지 않으면 <tt>read-write</tt>로
마운트합니다. 바인드 마운트에 <tt>readonly</tt>를 설정해도 커널 버전에 따라 하위 마운트가
<tt>readonly</tt>가 되지 않을 수 있습니다. <tt>bind-recursive</tt>도 참고하세요.</p>
<ul>
<li><tt>true</tt> 또는 <tt>1</tt> 또는 값 없음: 바인드나 볼륨을 읽기 전용으로 마운트합니다.</li>
<li><tt>false</tt> 또는 <tt>0</tt>: 바인드나 볼륨을 읽기-쓰기로 마운트합니다.</li>
</ul>
</td>
</tr>
</table>

#### 바인드 마운트용 옵션

다음 옵션은 바인드 마운트(`type=bind`)에만 사용할 수 있습니다.

<table>
<tr>
<th>옵션</th>
<th>설명</th>
</tr>
<tr>
<td><b>bind-propagation</b></td>
<td>
<p><a href="#bind-propagation">바인드 전파 섹션</a>을 참고하세요.</p>
</td>
</tr>
<tr>
<td><b>consistency</b></td>
<td>
<p>마운트의 일관성 요구 사항으로, 다음 중 하나입니다. </p>
<ul>
<li><tt>default</tt>: <tt>consistent</tt>와 같습니다.</li>
<li><tt>consistent</tt>: 완전한 일관성. 컨테이너 런타임과 호스트가 항상 동일한 마운트 뷰를 유지합니다.</li>
<li><tt>cached</tt>: 호스트의 마운트 뷰가 기준이 됩니다. 호스트에서 수행한 업데이트가 컨테이너 내부에 보이기까지 지연이 있을 수 있습니다.</li>
<li><tt>delegated</tt>: 컨테이너 런타임의 마운트 뷰가 기준이 됩니다. 컨테이너에서 수행한 업데이트가 호스트에 보이기까지 지연이 있을 수 있습니다.</li>
</ul>
</td>
</tr>
<tr>
<td><b>bind-recursive</b></td>
<td>
기본적으로 하위 마운트도 재귀적으로 바인드 마운트됩니다. 하지만 바인드 마운트를 <tt>readonly</tt> 옵션으로 구성한 경우
커널 버전에 따라 하위 마운트가 읽기 전용으로 마운트되지 않을 수 있으므로 이 동작은 혼란스러울 수 있습니다.
재귀적 바인드 마운트의 동작을 제어하려면 <tt>bind-recursive</tt>를 설정합니다.<br />
<br />
값은 다음 중 하나입니다.<br />
<br />
<ul>
<li><<tt>enabled</tt>: 재귀적 바인드 마운트를 활성화합니다.
커널이 v5.12 이상이면 읽기 전용 마운트가 재귀적으로 읽기 전용이 됩니다.
그렇지 않으면 재귀적으로 읽기 전용이 되지 않습니다.</li>
<li><<tt>disabled</tt>: 재귀적 바인드 마운트를 비활성화합니다.</li>
<li><<tt>writable</tt>: 재귀적 바인드 마운트를 활성화합니다.
읽기 전용 마운트가 재귀적으로 읽기 전용이 되지 않습니다.</li>
<li><<tt>readonly</tt>: 재귀적 바인드 마운트를 활성화합니다.
커널이 v5.12 이상이면 읽기 전용 마운트가 재귀적으로 읽기 전용이 됩니다.
그렇지 않으면 Engine에서 오류가 발생합니다.</li>
</ul>
옵션을 지정하지 않으면 기본 동작은 <tt>enabled</tt>를 설정한 것과 같습니다.
</td>
</tr>
<tr>
<td><b>bind-create-src</b></td>
<td>
기본적으로 바인드 마운트를 사용하려면 소스 경로가 데몬 호스트에 존재해야 합니다. 이는 소스 경로가 없으면
생성하는 <tt>-v</tt> 플래그와의 중요한 차이점입니다.<br />
<br />
소스 경로가 없을 때 데몬 호스트에 생성하려면 <tt>bind-create-src</tt>를 설정합니다.<br />
<br />
값은 선택 사항입니다.<br />
<br />
<ul>
<li><tt>true</tt> 또는 <tt>1</tt>: 경로가 없으면 데몬 호스트에 생성합니다.</li>
<li><tt>false</tt> 또는 <tt>0</tt>: 기본 동작입니다. 소스 경로가 데몬 호스트에 없으면 오류가 발생합니다.</li>
</ul>
</td>
</tr>
</table>

##### 바인드 전파

바인드 전파는 특정 바인드 마운트나 명명된 볼륨 내에서 생성된 마운트가 해당 마운트의 복제본으로 전파될 수 있는지를 의미합니다. `/tmp`에도 마운트되어 있는 마운트 지점 `/mnt`를 생각해 봅시다. 전파 설정은 `/tmp/a`의 마운트를 `/mnt/a`에서도 사용할 수 있는지를 제어합니다. 각 전파 설정에는 재귀적으로 대응하는 설정이 있습니다. 재귀의 경우 `/tmp/a`가 `/foo`로도 마운트되어 있다고 생각해 봅시다. 전파 설정은 `/mnt/a`와 `/tmp/a` 중 하나 또는 둘 다가 존재할지를 제어합니다.

`bind-propagation` 옵션은 바인드 마운트와 볼륨 마운트 모두에서 기본값이 `rprivate`이며, 바인드 마운트에 대해서만 구성할 수 있습니다. 즉, 명명된 볼륨은 바인드 전파를 지원하지 않습니다.

- **`shared`**: 원본 마운트의 하위 마운트가 복제 마운트에 노출되고, 복제 마운트의 하위 마운트도 원본 마운트로 전파됩니다.
- **`slave`**: shared 마운트와 비슷하지만 한 방향으로만 전파됩니다. 원본 마운트가 하위 마운트를 노출하면 복제 마운트에서 볼 수 있습니다. 하지만 복제 마운트가 하위 마운트를 노출하면 원본 마운트에서는 볼 수 없습니다.
- **`private`**: 마운트가 비공개입니다. 그 안의 하위 마운트는 복제 마운트에 노출되지 않으며, 복제 마운트의 하위 마운트도 원본 마운트에 노출되지 않습니다.
- **`rshared`**: shared와 같지만, 원본 또는 복제 마운트 지점 안에 중첩된 마운트 지점과도 양방향으로 전파됩니다.
- **`rslave`**: `slave`와 같지만, 원본 또는 복제 마운트 지점 안에 중첩된 마운트 지점과의 사이에도 전파가 확장됩니다.
- **`rprivate`**: 기본값입니다. `private`과 같으며, 원본 또는 복제 마운트 지점 안의 어떤 마운트 지점도 어느 방향으로든 전파되지 않습니다.

바인드 전파에 대한 자세한 내용은 [공유 하위 트리에 대한 Linux 커널 문서](https://www.kernel.org/doc/Documentation/filesystems/sharedsubtree.txt)를 참고하세요.

#### 명명된 볼륨용 옵션

다음 옵션은 명명된 볼륨(`type=volume`)에만 사용할 수 있습니다.

<table>
<tr>
<th>옵션</th>
<th>설명</th>
</tr>
<tr>
<td><b>volume-driver</b></td>
<td>
<p>볼륨에 사용할 볼륨 드라이버 플러그인의 이름입니다. 기본값은
<tt>"local"</tt>이며, 볼륨이 존재하지 않으면 로컬 볼륨 드라이버를 사용해
볼륨을 생성합니다.</p>
</td>
</tr>
<tr>
<td><b>volume-label</b></td>
<td>
볼륨을 생성할 때 적용할 하나 이상의 사용자 지정 메타데이터("레이블")입니다. 예:
<tt>volume-label=mylabel=hello-world,my-other-label=hello-mars</tt>. 레이블에 대한
자세한 내용은
<a href="../../../../engine/manage-resources/labels.md">사용자 지정 메타데이터 적용하기</a>를 참고하세요.
</td>
</tr>
<tr>
<td><b>volume-nocopy</b></td>
<td>
기본적으로 빈 볼륨을 컨테이너에 연결할 때 컨테이너의 마운트 경로(<tt>dst</tt>)에
파일이나 디렉터리가 이미 있으면, Engine은 호스트에서 접근할 수 있도록 해당 파일과 디렉터리를
볼륨에 복사합니다. 컨테이너의 파일 시스템에서 볼륨으로 파일을 복사하지 않고 빈 볼륨을
마운트하려면 <tt>volume-nocopy</tt>를 설정합니다.<br />
<br />
값은 선택 사항입니다.<br />
<br />
<ul>
<li><tt>true</tt> 또는 <tt>1</tt>: 값을 제공하지 않을 때의 기본값입니다. 복사를 비활성화합니다.</li>
<li><tt>false</tt> 또는 <tt>0</tt>: 복사를 활성화합니다.</li>
</ul>
</td>
</tr>
<tr>
<td><b>volume-opt</b></td>
<td>
특정 볼륨 드라이버에 고유한 옵션으로, 볼륨을 생성할 때 드라이버에 전달됩니다.
옵션은 쉼표로 구분된 키/값 쌍의 목록으로 제공합니다. 예:
<tt>volume-opt=some-option=some-value,volume-opt=some-other-option=some-other-value</tt>.
특정 드라이버에서 사용할 수 있는 옵션은 해당 드라이버의 문서를
참고하세요.
</td>
</tr>
</table>

#### tmpfs용 옵션

다음 옵션은 tmpfs 마운트(`type=tmpfs`)에만 사용할 수 있습니다.

<table>
<tr>
<th>옵션</th>
<th>설명</th>
</tr>
<tr>
<td><b>tmpfs-size</b></td>
<td>tmpfs 마운트의 크기(바이트)입니다. Linux에서는 기본적으로 무제한입니다.</td>
</tr>
<tr>
<td><b>tmpfs-mode</b></td>
<td>8진수로 나타낸 tmpfs의 파일 모드입니다(예: <tt>"700"</tt> 또는 <tt>"0700"</tt>). Linux에서 기본값은 <tt>"1777"</tt>입니다.</td>
</tr>
</table>

#### "--mount"와 "--volume"의 차이점

`--mount` 플래그는 `docker run`의 `-v` 또는 `--volume` 플래그가 지원하는 대부분의 옵션을 지원하지만, 다음과 같은 중요한 예외가 있습니다.

- `--mount` 플래그를 사용하면 미리 볼륨을 생성하지 않고도 *볼륨별로* 볼륨 드라이버와 볼륨 드라이버 옵션을 지정할 수 있습니다. 반면 `docker run`에서는 `--volume-driver` 플래그를 사용해 모든 볼륨이 공유하는 단일 볼륨 드라이버를 지정할 수 있습니다.

- `--mount` 플래그를 사용하면 볼륨이 생성되기 전에 볼륨에 대한 사용자 지정 메타데이터("레이블")를 지정할 수 있습니다.

- `--mount`를 `type=bind`와 함께 사용할 때 host-path는 호스트에 *존재하는* 경로를 가리켜야 합니다. 경로는 자동으로 생성되지 않으며, 경로가 존재하지 않으면 서비스가 오류와 함께 실패합니다. 호스트 경로가 없을 때 생성하려면 `bind-create-src`를 사용할 수 있습니다.

- `--mount` 플래그에서는 `selinux` 레이블 지정에 사용되는 `Z` 또는 `z` 플래그로 볼륨의 레이블을 다시 지정할 수 없습니다.

#### 명명된 볼륨을 사용하는 서비스 생성하기

다음 예시는 명명된 볼륨을 사용하는 서비스를 생성합니다.

```console
$ docker service create \
  --name my-service \
  --replicas 3 \
  --mount type=volume,source=my-volume,destination=/path/in/container,volume-label="color=red",volume-label="shape=round" \
  nginx:alpine
```

서비스의 각 레플리카에 대해 엔진은 태스크가 배포된 곳의 기본("local") 볼륨 드라이버에 "my-volume"이라는 볼륨을 요청합니다. 볼륨이 존재하지 않으면 엔진은 새 볼륨을 생성하고 "color"와 "shape" 레이블을 적용합니다.

태스크가 시작되면 볼륨이 컨테이너 내부의 `/path/in/container/`에 마운트됩니다.

기본("local") 볼륨은 로컬 범위의 볼륨 드라이버라는 점에 유의하세요. 따라서 태스크가 배포되는 위치에 따라 해당 태스크는 "my-volume"이라는 *새* 볼륨을 받거나, 같은 서비스의 다른 태스크와 동일한 "my-volume"을 공유합니다. 컨테이너 내부에서 실행되는 소프트웨어가 같은 위치에 쓰는 동시 프로세스를 처리하도록 설계되지 않은 경우, 여러 컨테이너가 하나의 공유 볼륨에 쓰면 데이터가 손상될 수 있습니다. 또한 컨테이너는 Swarm 오케스트레이터에 의해 다시 스케줄링되어 다른 노드에 배포될 수 있다는 점도 고려하세요.

#### 익명 볼륨을 사용하는 서비스 생성하기

다음 명령은 `/path/in/container`에 익명 볼륨이 있고 레플리카가 세 개인 서비스를 생성합니다.

```console
$ docker service create \
  --name my-service \
  --replicas 3 \
  --mount type=volume,destination=/path/in/container \
  nginx:alpine
```

이 예시에서는 볼륨에 이름(`source`)을 지정하지 않았으므로 각 태스크에 대해 새 볼륨이 생성됩니다. 따라서 각 태스크는 자체 볼륨을 갖게 되며, 볼륨은 태스크 간에 공유되지 않습니다. 익명 볼륨은 이를 사용하는 태스크가 완료되면 제거됩니다.

#### 바인드 마운트된 호스트 디렉터리를 사용하는 서비스 생성하기

다음 예시는 서비스를 뒷받침하는 컨테이너의 `/path/in/container`에 호스트 디렉터리를 바인드 마운트합니다.

```console
$ docker service create \
  --name my-service \
  --mount type=bind,source=/path/on/host,destination=/path/in/container \
  nginx:alpine
```

### 서비스 모드 설정하기(--mode)

서비스 모드는 서비스가 *복제된(replicated)* 서비스인지 *전역(global)* 서비스인지를 결정합니다. 복제된 서비스는 지정한 수만큼 태스크를 실행하고, 전역 서비스는 swarm의 각 활성 노드에서 태스크를 하나씩 실행합니다. 배치 `--constraint` 표현식은 여전히 적용되므로, 전역 서비스는 모든 노드가 아니라 일치하는 노드에만 해당 태스크를 스케줄링합니다.

다음 명령은 전역 서비스를 생성합니다.

```console
$ docker service create \
 --name redis_2 \
 --mode global \
 redis:7.4.1
```

### 서비스 제약 조건 지정하기(--constraint) {#constraint}

제약 조건 표현식을 정의하여 태스크를 스케줄링할 수 있는 노드 집합을 제한할 수 있습니다. 이 표현식은 복제된 서비스와 전역 서비스 모두에(그리고 작업에도) 적용됩니다. 제약 조건 표현식은 *일치*(`==`) 규칙 또는 *제외*(`!=`) 규칙을 사용할 수 있습니다. 제약 조건이 여러 개이면 모든 표현식을 만족하는 노드를 찾습니다(AND 일치). 제약 조건은 다음과 같이 노드 레이블이나 Docker Engine 레이블과 일치시킬 수 있습니다.

| 노드 속성            | 일치 대상                      | 예시                                          |
|----------------------|--------------------------------|-----------------------------------------------|
| `node.id`            | 노드 ID                        | `node.id==2ivku8v2gvtg4`                      |
| `node.hostname`      | 노드 호스트 이름               | `node.hostname!=node-2`                       |
| `node.role`          | 노드 역할(`manager`/`worker`)  | `node.role==manager`                          |
| `node.platform.os`   | 노드 운영 체제                 | `node.platform.os==windows`                   |
| `node.platform.arch` | 노드 아키텍처                  | `node.platform.arch==x86_64`                  |
| `node.labels`        | 사용자 정의 노드 레이블        | `node.labels.security==high`                  |
| `engine.labels`      | Docker Engine의 레이블         | `engine.labels.operatingsystem==ubuntu-24.04` |

`engine.labels`는 운영 체제, 드라이버 같은 Docker Engine 레이블에 적용됩니다. Swarm 관리자는 운영 목적으로 [`docker node update`](../node/update.md) 명령을 사용해 `node.labels`를 추가합니다.

예를 들어 다음 명령은 redis 서비스의 태스크를 노드 유형 레이블이 queue인 노드로 제한합니다.

```console
$ docker service create \
  --name redis_2 \
  --constraint node.platform.os==linux \
  --constraint node.labels.type==queue \
  redis:7.4.1
```

서비스 제약 조건이 클러스터의 모든 노드를 제외하면 적합한 노드를 찾을 수 없다는 메시지가 출력되지만, 스케줄러는 조정 루프를 시작하고 적합한 노드를 사용할 수 있게 되면 서비스를 배포합니다.

아래 예시에서는 제약 조건을 만족하는 노드를 찾지 못해 서비스가 원하는 상태로 조정되지 않았습니다.

```console
$ docker service create \
  --name web \
  --constraint node.labels.region==east \
  nginx:alpine

lx1wrhhpmbbu0wuk0ybws30bc
overall progress: 0 out of 1 tasks
1/1: no suitable node (scheduling constraints not satisfied on 5 nodes)

$ docker service ls
ID                  NAME     MODE         REPLICAS   IMAGE               PORTS
b6lww17hrr4e        web      replicated   0/1        nginx:alpine
```

클러스터의 노드에 `region=east` 레이블을 추가하면 서비스가 조정되고 원하는 수의 레플리카가 배포됩니다.

```console
$ docker node update --label-add region=east yswe2dm4c5fdgtsrli1e8ya5l
yswe2dm4c5fdgtsrli1e8ya5l

$ docker service ls
ID                  NAME     MODE         REPLICAS   IMAGE               PORTS
b6lww17hrr4e        web      replicated   1/1        nginx:alpine
```

### 서비스 배치 선호도 지정하기(--placement-pref) {#placement-pref}

태스크를 여러 노드 범주에 고르게 나누도록 서비스를 설정할 수 있습니다. 이 기능이 유용한 한 가지 예는 여러 데이터센터나 가용 영역에 태스크를 균형 있게 분산하는 것입니다. 아래 예시는 이를 보여 줍니다.

```console
$ docker service create \
  --replicas 9 \
  --name redis_2 \
  --placement-pref spread=node.labels.datacenter \
  redis:7.4.1
```

이 예시는 `--placement-pref`와 `spread` 전략(현재 유일하게 지원되는 전략)을 사용해 `datacenter` 노드 레이블의 값에 따라 태스크를 고르게 분산합니다. 여기서는 모든 노드에 `datacenter` 노드 레이블이 붙어 있다고 가정합니다. swarm의 노드들에 이 레이블의 값이 세 가지 있다면 태스크의 3분의 1이 각 값과 연결된 노드에 배치됩니다. 특정 값을 가진 노드가 다른 값보다 많더라도 마찬가지입니다. 예를 들어 다음과 같은 노드 집합을 생각해 봅시다.

- `node.labels.datacenter=east`인 노드 3개
- `node.labels.datacenter=south`인 노드 2개
- `node.labels.datacenter=west`인 노드 1개

`datacenter` 레이블의 값에 따라 분산하고 서비스의 레플리카가 9개이므로 각 데이터센터에는 레플리카가 3개씩 배치됩니다. 값이 `east`인 노드는 3개이므로 각 노드가 이 값에 할당된 레플리카 3개 중 하나씩을 받습니다. 값이 `south`인 노드는 2개이며, 이 값에 할당된 레플리카 3개가 두 노드에 나뉘어 한 노드는 레플리카 2개를, 다른 노드는 1개를 받습니다. 마지막으로 `west`에는 노드가 하나뿐이므로 `west`에 할당된 레플리카 3개를 모두 받습니다.

한 범주의 노드(예: `node.labels.datacenter=south`인 노드)가 제약 조건이나 리소스 제한 때문에 할당된 몫의 태스크를 처리할 수 없으면, 가능한 경우 나머지 태스크는 다른 노드에 할당됩니다.

배치 선호도는 엔진 레이블과 노드 레이블을 모두 지원합니다. 위 예시에서는 `node.labels.datacenter`로 레이블을 참조하므로 노드 레이블을 사용합니다. 엔진 레이블의 값에 따라 분산하려면 `--placement-pref spread=engine.labels.<labelname>`을 사용합니다.

서비스에 배치 선호도를 여러 개 추가할 수 있습니다. 이렇게 하면 선호도의 계층이 만들어져 태스크가 먼저 한 범주로 나뉜 다음 추가 범주로 다시 나뉩니다. 이 기능이 유용한 한 가지 예는 태스크를 데이터센터 간에 공평하게 나눈 다음 각 데이터센터 안에서 여러 랙으로 나누는 것입니다. 배치 선호도를 여러 개 추가하려면 `--placement-pref` 플래그를 여러 번 지정합니다. 순서가 중요하며, 스케줄링을 결정할 때 지정된 순서대로 배치 선호도가 적용됩니다.

다음 예시는 배치 선호도가 여러 개인 서비스를 설정합니다. 태스크는 먼저 여러 데이터센터에 분산된 다음 랙에 분산됩니다(각각의 레이블로 표시됨).

```console
$ docker service create \
  --replicas 9 \
  --name redis_2 \
  --placement-pref 'spread=node.labels.datacenter' \
  --placement-pref 'spread=node.labels.rack' \
  redis:7.4.1
```

`docker service update`로 서비스를 업데이트할 때 `--placement-pref-add`는 기존의 모든 배치 선호도 뒤에 새 배치 선호도를 추가합니다. `--placement-pref-rm`은 인수와 일치하는 기존 배치 선호도를 제거합니다.

### 서비스의 메모리 요구 사항과 제약 조건 지정하기(--reserve-memory 및 --limit-memory) {#reserve-memory}

서비스가 올바르게 실행되기 위해 최소한의 메모리가 필요한 경우 `--reserve-memory`를 사용해 이만큼의 메모리를 예약할 수 있는 노드에만 서비스를 스케줄링하도록 지정할 수 있습니다. 기준을 충족하는 노드가 없으면 태스크는 스케줄링되지 않고 대기(pending) 상태로 남습니다.

다음 예시에서는 특정 노드에서 실행되도록 서비스를 스케줄링하기 전에 해당 노드에서 4GB의 메모리를 사용하고 예약할 수 있어야 합니다.

```console
$ docker service create --reserve-memory=4GB --name=too-big nginx:alpine
```

매니저는 예약량의 합이 해당 노드에서 사용 가능한 메모리를 초과하는 컨테이너 집합을 단일 노드에 스케줄링하지 않습니다.

태스크가 스케줄링되어 실행된 후에는 `--reserve-memory`가 메모리 제한을 강제하지 않습니다. 태스크가 노드에서 일정량 이상의 메모리를 사용하지 않게 하려면 `--limit-memory`를 사용합니다. 이 예시는 태스크가 사용하는 메모리 양을 4GB로 제한합니다. `--limit-memory`는 상한이므로 각 노드의 메모리가 2GB뿐이더라도 태스크는 스케줄링됩니다.

```console
$ docker service create --limit-memory=4GB --name=too-big nginx:alpine
```

`--reserve-memory`와 `--limit-memory`를 사용한다고 해서 Docker가 원하는 것보다 더 많은 호스트 메모리를 사용하지 않는다고 보장되는 것은 아닙니다. 예를 들어 여러 서비스를 생성하면 메모리 사용량의 합이 사용 가능한 메모리를 소진할 수 있습니다.

호스트에서 실행되는 다른(컨테이너화되지 않은) 소프트웨어도 고려하면 이러한 시나리오로 사용 가능한 메모리가 소진되는 것을 방지할 수 있습니다. `--reserve-memory`가 `--limit-memory`보다 크거나 같으면 Docker는 메모리가 충분하지 않은 호스트에 서비스를 스케줄링하지 않습니다. `--limit-memory`는 서비스의 메모리를 해당 한도 이내로 제한하므로, 모든 서비스에 메모리 예약과 제한이 설정되어 있으면 Docker 서비스가 호스트를 포화시킬 가능성이 줄어듭니다. Docker 호스트에서 직접 실행되는 서비스가 아닌 다른 컨테이너나 애플리케이션은 여전히 메모리를 소진할 수 있습니다.

이 방식에는 단점이 있습니다. 메모리를 예약하면 노드에서 사용 가능한 메모리를 최적으로 활용하지 못할 수도 있습니다. 평상시에는 100MB의 메모리를 사용하지만 부하에 따라 500MB까지 "최고조"에 이를 수 있는 서비스를 생각해 봅시다. 이 서비스에 500MB를 예약하면("최고조"일 때 500MB를 보장하기 위해) 대부분의 시간 동안 400MB의 메모리가 낭비됩니다.

요약하면 더 보수적인 방식이나 더 유연한 방식을 선택할 수 있습니다.

- **보수적**: 500MB를 예약하고 500MB로 제한합니다. 이 경우 사실상 서비스 컨테이너를 VM처럼 취급하는 것이며, 호스트당 서비스 밀도를 높일 수 있다는 컨테이너의 큰 장점을 잃을 수 있습니다.

- **유연함**: 서비스에 500MB보다 많은 메모리가 필요하다면 오작동하는 것이라는 가정하에 500MB로 제한합니다. 100MB의 "평상시" 요구량과 500MB의 "최고조" 요구량 사이의 값을 예약합니다. 이는 이 서비스가 "최고조"일 때 다른 서비스나 컨테이너가 아닌 워크로드는 그렇지 않을 것이라고 가정합니다.

어떤 방식을 선택할지는 워크로드의 메모리 사용 패턴에 크게 좌우됩니다. 방식을 확정하기 전에 평상시와 최고조 조건에서 테스트해야 합니다.

Linux에서는 `cgroups`나 그 밖의 관련 운영 체제 도구를 사용해 호스트 운영 체제 수준에서 특정 호스트에 대한 서비스의 전체 메모리 사용량을 제한할 수도 있습니다.

### 노드당 최대 레플리카 수 지정하기(--replicas-max-per-node) {#replicas-max-per-node}

`--replicas-max-per-node` 플래그를 사용해 한 노드에서 실행할 수 있는 최대 레플리카 태스크 수를 설정합니다. 다음 명령은 레플리카 태스크가 2개이지만 노드당 레플리카 태스크는 하나뿐인 nginx 서비스를 생성합니다.

이 기능이 유용한 한 가지 예는 `--placement-pref`와 함께 여러 데이터센터에 태스크를 균형 있게 분산하면서, `--replicas-max-per-node` 설정으로 유지보수나 데이터센터 장애 중에 레플리카가 다른 데이터센터로 마이그레이션되지 않도록 하는 것입니다.

아래 예시는 이를 보여 줍니다.

```console
$ docker service create \
  --name nginx \
  --replicas 2 \
  --replicas-max-per-node 1 \
  --placement-pref 'spread=node.labels.datacenter' \
  nginx
```

### 서비스를 기존 네트워크에 연결하기(--network) {#network}

오버레이 네트워크를 사용해 Swarm 안에서 하나 이상의 서비스를 연결할 수 있습니다.

먼저 매니저 노드에서 docker network create 명령을 사용해 오버레이 네트워크를 생성합니다.

```console
$ docker network create --driver overlay my-network

etjpu59cykrptrgw0z0hk5snf
```

swarm 모드에서 오버레이 네트워크를 생성하면 모든 매니저 노드가 해당 네트워크에 접근할 수 있습니다.

서비스를 생성할 때 `--network` 플래그를 전달하면 서비스가 오버레이 네트워크에 연결됩니다.

```console
$ docker service create \
  --replicas 3 \
  --network my-network \
  --name my-web \
  nginx

716thylsndqma81j6kkkb5aus
```

swarm은 서비스를 실행하는 각 노드로 my-network를 확장합니다.

같은 네트워크에 있는 컨테이너는 [서비스 디스커버리](../../../../engine/network/drivers/overlay.md#container-discovery)를 사용해 서로 접근할 수 있습니다.

`--network`의 긴 형식 구문을 사용하면 별칭과 드라이버 옵션의 목록을 지정할 수 있습니다. `--network name=my-network,alias=web1,driver-opt=field1=value1`

### 서비스 포트를 swarm 외부에 게시하기(-p, --publish) {#publish}

`--publish` 플래그를 사용하면 서비스 포트를 게시하여 swarm 외부에서 사용할 수 있게 할 수 있습니다. `--publish` 플래그는 두 가지 스타일의 인수를 받을 수 있습니다. 짧은 버전은 위치 기반이며, 게시 포트와 대상 포트를 콜론(`:`)으로 구분하여 지정할 수 있습니다.

```console
$ docker service create --name my_web --replicas 3 --publish 8080:80 nginx
```

더 읽기 쉽고 더 많은 옵션을 지정할 수 있는 긴 형식도 있습니다. 긴 형식을 권장합니다. 짧은 형식을 사용할 때는 서비스의 모드를 지정할 수 없습니다. 다음은 위와 같은 서비스에 긴 형식을 사용하는 예시입니다.

```console
$ docker service create --name my_web --replicas 3 --publish published=8080,target=80 nginx
```

지정할 수 있는 옵션은 다음과 같습니다.

<table>
<thead>
<tr>
<th>옵션</th>
<th>짧은 구문</th>
<th>긴 구문</th>
<th>설명</th>
</tr>
</thead>
<tr>
<td>게시 포트와 대상 포트</td>
<td><tt>--publish 8080:80</tt></td>
<td><tt>--publish published=8080,target=80</tt></td>
<td><p>
컨테이너 내부의 대상 포트와, 라우팅 메시(<tt>ingress</tt>) 또는 호스트 수준
네트워킹을 사용해 노드에서 이 포트에 매핑할 포트입니다. 이 표의 뒷부분에 더 많은
옵션이 있습니다. 키-값 구문은 그 자체로 어느 정도 의미가 드러나므로
권장됩니다.
</p></td>
</tr>
<tr>
<td>모드</td>
<td>짧은 구문으로는 설정할 수 없습니다.</td>
<td><tt>--publish published=8080,target=80,mode=host</tt></td>
<td><p>
포트를 바인딩하는 데 사용할 모드로, <tt>ingress</tt> 또는 <tt>host</tt>입니다.
기본값은 라우팅 메시를 사용하는 <tt>ingress</tt>입니다.
</p></td>
</tr>
<tr>
<td>프로토콜</td>
<td><tt>--publish 8080:80/tcp</tt></td>
<td><tt>--publish published=8080,target=80,protocol=tcp</tt></td>
<td><p>
사용할 프로토콜로, <tt>tcp</tt>, <tt>udp</tt> 또는 <tt>sctp</tt>입니다. 기본값은
<tt>tcp</tt>입니다. 두 프로토콜 모두에 포트를 바인딩하려면 <tt>-p</tt> 또는
<tt>--publish</tt> 플래그를 두 번 지정합니다.
</p></td>
</tr>
</table>

`ingress` 모드로 서비스 포트를 게시하면 swarm 라우팅 메시는 노드에서 해당 서비스의 태스크가 실행 중인지와 관계없이 모든 노드의 게시 포트에서 서비스에 접근할 수 있게 합니다. `host` 모드를 사용하면 포트는 서비스가 실행 중인 노드에만 바인딩되며, 노드의 특정 포트는 한 번만 바인딩할 수 있습니다. 게시 모드는 긴 구문으로만 설정할 수 있습니다. 자세한 내용은 [swarm 모드 라우팅 메시 사용하기](../../../../engine/swarm/ingress.md)를 참고하세요.

### 관리형 서비스 계정의 자격 증명 사양 제공하기(--credentials-spec) {#credentials-spec}

이 옵션은 Windows 컨테이너를 사용하는 서비스에만 사용됩니다. `--credential-spec`은 `file://<filename>` 또는 `registry://<value-name>` 형식이어야 합니다.

`file://<filename>` 형식을 사용할 때 참조하는 파일은 docker 데이터 디렉터리의 `CredentialSpecs` 하위 디렉터리에 있어야 하며, Windows에서 데이터 디렉터리의 기본값은 `C:\ProgramData\Docker\`입니다. 예를 들어 `file://spec.json`을 지정하면 `C:\ProgramData\Docker\CredentialSpecs\spec.json`을 로드합니다.

`registry://<value-name>` 형식을 사용하면 데몬 호스트의 Windows 레지스트리에서 자격 증명 사양을 읽습니다. 지정한 레지스트리 값은 다음 위치에 있어야 합니다.

```text
HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Virtualization\Containers\CredentialSpecs
```

### 템플릿을 사용해 서비스 만들기

`service create`의 일부 플래그에는 Go의 [text/template](https://pkg.go.dev/text/template) 패키지가 제공하는 구문을 사용해 템플릿을 쓸 수 있습니다.

지원되는 플래그는 다음과 같습니다.

- `--hostname`
- `--mount`
- `--env`

Go 템플릿에 사용할 수 있는 유효한 자리 표시자는 다음과 같습니다.

<table>
<tr>
<th>플레이스홀더</th>
<th>설명</th>
</tr>
<tr>
<td><tt>.Service.ID</tt></td>
<td>서비스 ID</td>
</tr>
<tr>
<td><tt>.Service.Name</tt></td>
<td>서비스 이름</td>
</tr>
<tr>
<td><tt>.Service.Labels</tt></td>
<td>서비스 레이블</td>
</tr>
<tr>
<td><tt>.Node.ID</tt></td>
<td>노드 ID</td>
</tr>
<tr>
<td><tt>.Node.Hostname</tt></td>
<td>노드 호스트 이름</td>
</tr>
<tr>
<td><tt>.Task.ID</tt></td>
<td>태스크 ID</td>
</tr>
<tr>
<td><tt>.Task.Name</tt></td>
<td>태스크 이름</td>
</tr>
<tr>
<td><tt>.Task.Slot</tt></td>
<td>태스크 슬롯</td>
</tr>
</table>

#### 템플릿 예

이 예시에서는 서비스의 이름, 노드의 ID, 컨테이너가 위치한 노드의 호스트 이름을 기반으로 생성되는 컨테이너의 템플릿을 설정합니다.

```console
$ docker service create \
    --name hosttempl \
    --hostname="{{.Node.Hostname}}-{{.Node.ID}}-{{.Service.Name}}"\
    busybox top

va8ew30grofhjoychbr6iot8c

$ docker service ps va8ew30grofhjoychbr6iot8c

ID            NAME         IMAGE                                                                                   NODE          DESIRED STATE  CURRENT STATE               ERROR  PORTS
wo41w8hg8qan  hosttempl.1  busybox:latest@sha256:29f5d56d12684887bdfa50dcd29fc31eea4aaf4ad3bec43daf19026a7ce69912  2e7a8a9c4da2  Running        Running about a minute ago

$ docker inspect --format="{{.Config.Hostname}}" 2e7a8a9c4da2-wo41w8hg8qanxwjwsg4kxpprj-hosttempl

x3ti0erg11rjpg64m75kej2mz-hosttempl
```

### Windows에서 격리 모드 지정하기(--isolation) {#isolation}

기본적으로 Windows 노드에 스케줄링된 태스크는 해당 노드에 구성된 기본 격리 모드로 실행됩니다. 특정 격리 모드를 강제하려면 `--isolation` 플래그를 사용할 수 있습니다.

```console
$ docker service create --name myservice --isolation=process microsoft/nanoserver
```

Windows에서 지원되는 격리 모드는 다음과 같습니다.

- `default`: 태스크를 실행하는 노드에 지정된 기본 설정을 사용합니다.
- `process`: 프로세스 격리를 사용합니다(Windows server 전용).
- `hyperv`: Hyper-V 격리를 사용합니다.

### Generic Resource를 요청하는 서비스 생성하기(--generic-resources) {#generic-resources}

노드가 이러한 리소스를 공고하는 경우 `--generic-resource` 플래그를 사용해 태스크가 배치될 수 있는 노드의 종류를 좁힐 수 있습니다.

```console
$ docker service create \
    --name cuda \
    --generic-resource "NVIDIA-GPU=2" \
    --generic-resource "SSD=1" \
    nvidia/cuda
```

### 작업으로 실행하기

작업(job)은 오래 실행되는 데몬을 실행하는 것과 달리, 연산을 완료될 때까지 실행한 다음 중지하도록 설계된 특별한 종류의 서비스입니다. 작업에 속한 태스크가 성공적으로 종료되면(반환 값 0) 태스크는 "Completed"로 표시되고 다시 실행되지 않습니다.

작업은 `replicated-job` 또는 `global-job` 두 가지 모드 중 하나를 사용해 시작합니다.

```console
$ docker service create --name myjob \
                        --mode replicated-job \
                        bash "true"
```

이 명령은 태스크 하나를 실행하며, 이 태스크는 `bash` 이미지를 사용해 `true` 명령을 실행하고, 이 명령은 0을 반환한 다음 종료됩니다.

작업은 결국 다른 종류의 서비스이지만, 다른 서비스와 비교하여 몇 가지 주의 사항이 있습니다.

- 업데이트 또는 롤백 구성 옵션은 모두 유효하지 않습니다. 작업은 업데이트할 수 있지만 롤아웃하거나 롤백할 수 없으므로 이러한 구성 옵션은 의미가 없습니다.
- 작업은 `Complete` 상태에 도달하면 다시 시작되지 않습니다. 즉, 작업에서 `--restart-condition`을 `any`로 설정하는 것은 `on-failure`로 설정하는 것과 같습니다.

작업은 복제된 모드와 전역 모드 모두에서 사용할 수 있습니다.

#### 복제된 작업

복제된 작업은 복제된 서비스와 비슷합니다. `--replicas` 플래그를 설정하면 실행할 작업의 총 반복 횟수를 지정합니다.

기본적으로 복제된 작업의 모든 레플리카는 한 번에 시작됩니다. 한 시점에 동시에 실행되는 레플리카의 총수를 제어하려면 `--max-concurrent` 플래그를 사용할 수 있습니다.

```console
$ docker service create \
    --name mythrottledjob \
    --mode replicated-job \
    --replicas 10 \
    --max-concurrent 2 \
    bash "true"
```

위 명령은 총 10개의 태스크를 실행하지만, 한 시점에는 2개만 실행됩니다.

#### 전역 작업

전역 작업은 배치 제약 조건과 일치하는 각 노드에서 태스크가 한 번씩 실행된다는 점에서 전역 서비스와 비슷합니다. 전역 작업은 `global-job` 모드로 나타냅니다.

전역 작업이 생성된 후 클러스터에 추가된 새 노드에서도 해당 작업의 태스크가 시작된다는 점에 유의하세요. 작업의 제약 조건을 충족하는 모든 노드에 완료된(Completed) 태스크가 있다는 의미를 제외하면, 전역 작업 전체로서는 "완료" 상태가 없습니다.
