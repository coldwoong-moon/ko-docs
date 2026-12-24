<!-- 원문: https://docs.docker.com/reference/cli/docker/service/update/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker service update

| 설명 | 서비스 업데이트 |
| - | - |
| **사용법** | `docker service update [OPTIONS] SERVICE` |

(Swarm) 이 명령은 Swarm 오케스트레이터에서 작동합니다.

## 설명

지정한 매개변수에 따라 서비스를 업데이트합니다. 매개변수는 [`docker service create`](create.md)와 같습니다. 자세한 내용은 해당 문서의 설명을 참고하세요.

일반적으로 서비스를 업데이트할 때는 변경 사항을 적용하기 위해 태스크를 다시 생성해야 하는 경우에만 서비스의 태스크가 새 태스크로 교체됩니다. 예를 들어 `--update-parallelism` 설정만 변경하면 개별 태스크는 이 설정의 영향을 받지 않으므로 태스크가 다시 생성되지 않습니다. 하지만 `--force` 플래그를 사용하면 어떤 경우든 태스크가 다시 생성됩니다. 이를 사용하면 서비스 매개변수를 변경하지 않고 롤링 재시작을 수행할 수 있습니다.

!!! note "Note"

    이 명령은 클러스터 관리 명령이며 swarm 매니저 노드에서 실행해야 합니다. 매니저와 워커에 대해 알아보려면 문서의 [Swarm 모드 섹션](../../../../engine/swarm/index.md)을 참고하세요.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--args` |  | 서비스 명령 인수 |
| `--cap-add` |  | (API 1.41+) Linux 기능(capability) 추가 |
| `--cap-drop` |  | (API 1.41+) Linux 기능(capability) 제거 |
| `--config-add` |  | (API 1.30+) 서비스의 구성 파일 추가 또는 업데이트 |
| `--config-rm` |  | (API 1.30+) 구성 파일 제거 |
| `--constraint-add` |  | 배치 제약 조건 추가 또는 업데이트 |
| `--constraint-rm` |  | 제약 조건 제거 |
| `--container-label-add` |  | 컨테이너 레이블 추가 또는 업데이트 |
| `--container-label-rm` |  | 키로 컨테이너 레이블 제거 |
| `--credential-spec` |  | (API 1.29+) 관리형 서비스 계정의 자격 증명 사양(Windows 전용) |
| `-d, --detach` |  | (API 1.29+) 서비스가 수렴할 때까지 기다리지 않고 즉시 종료 |
| `--dns-add` |  | (API 1.25+) 사용자 지정 DNS 서버 추가 또는 업데이트 |
| `--dns-option-add` |  | (API 1.25+) DNS 옵션 추가 또는 업데이트 |
| `--dns-option-rm` |  | (API 1.25+) DNS 옵션 제거 |
| `--dns-rm` |  | (API 1.25+) 사용자 지정 DNS 서버 제거 |
| `--dns-search-add` |  | (API 1.25+) 사용자 지정 DNS 검색 도메인 추가 또는 업데이트 |
| `--dns-search-rm` |  | (API 1.25+) DNS 검색 도메인 제거 |
| `--endpoint-mode` |  | 엔드포인트 모드(vip 또는 dnsrr) |
| `--entrypoint` |  | 이미지의 기본 ENTRYPOINT 덮어쓰기 |
| `--env-add` |  | 환경 변수 추가 또는 업데이트 |
| `--env-rm` |  | 환경 변수 제거 |
| `--force` |  | (API 1.25+) 필요한 변경 사항이 없어도 강제로 업데이트 |
| `--generic-resource-add` |  | (API 1.32+) Generic 리소스 추가 |
| `--generic-resource-rm` |  | (API 1.32+) Generic 리소스 제거 |
| `--group-add` |  | (API 1.25+) 컨테이너에 보조 사용자 그룹 추가 |
| `--group-rm` |  | (API 1.25+) 이전에 추가한 보조 사용자 그룹을 컨테이너에서 제거 |
| `--health-cmd` |  | (API 1.25+) 상태를 확인하기 위해 실행할 명령 |
| `--health-interval` |  | (API 1.25+) 확인 실행 간격(ms\|s\|m\|h) |
| `--health-retries` |  | (API 1.25+) 비정상으로 보고하는 데 필요한 연속 실패 횟수 |
| `--health-start-interval` |  | (API 1.44+) 시작 기간 동안의 확인 실행 간격(ms\|s\|m\|h) |
| `--health-start-period` |  | (API 1.29+) 불안정 판정을 위한 재시도 횟수를 세기 전에 컨테이너가 초기화할 수 있는 시작 기간(ms\|s\|m\|h) |
| `--health-timeout` |  | (API 1.25+) 확인 한 번의 실행을 허용하는 최대 시간(ms\|s\|m\|h) |
| `--host-add` |  | (API 1.25+) 사용자 지정 호스트-IP 매핑 추가(`host:ip`) |
| `--host-rm` |  | (API 1.25+) 사용자 지정 호스트-IP 매핑 제거(`host:ip`) |
| `--hostname` |  | (API 1.25+) 컨테이너 호스트 이름 |
| `--image` |  | 서비스 이미지 태그 |
| `--init` |  | (API 1.37+) 각 서비스 컨테이너 내부에서 init을 사용해 시그널을 전달하고 프로세스를 회수 |
| [`--isolation`](#isolation) |  | (API 1.35+) 서비스 컨테이너 격리 모드 |
| `--label-add` |  | 서비스 레이블 추가 또는 업데이트 |
| `--label-rm` |  | 키로 레이블 제거 |
| `--limit-cpu` |  | CPU 제한 |
| `--limit-memory` |  | 메모리 제한 |
| `--limit-pids` |  | (API 1.41+) 최대 프로세스 수 제한(기본값 0 = 무제한) |
| `--log-driver` |  | 서비스의 로깅 드라이버 |
| `--log-opt` |  | 로깅 드라이버 옵션 |
| `--max-concurrent` |  | (API 1.41+) 동시에 실행할 작업(job) 태스크 수(기본값은 --replicas와 같음) |
| `--memory-swap` |  | (API 1.52+) 스왑 바이트(-1은 무제한) |
| `--memory-swappiness` | `-1` | (API 1.52+) 메모리 스왑 성향 조정(0-100), -1은 기본값으로 재설정 |
| [`--mount-add`](#mount-add) |  | 서비스의 마운트 추가 또는 업데이트 |
| `--mount-rm` |  | 대상 경로로 마운트 제거 |
| [`--network-add`](#network-add) |  | (API 1.29+) 네트워크 추가 |
| `--network-rm` |  | (API 1.29+) 네트워크 제거 |
| `--no-healthcheck` |  | (API 1.25+) 컨테이너에 지정된 HEALTHCHECK 비활성화 |
| `--no-resolve-image` |  | (API 1.30+) 이미지 다이제스트와 지원 플랫폼을 확인하기 위해 레지스트리를 조회하지 않음 |
| `--oom-score-adj` |  | (API 1.46+) 호스트의 OOM 기본 설정 조정(-1000~1000) |
| `--placement-pref-add` |  | (API 1.28+) 배치 선호도 추가 |
| `--placement-pref-rm` |  | (API 1.28+) 배치 선호도 제거 |
| [`--publish-add`](#publish-add) |  | 게시 포트 추가 또는 업데이트 |
| `--publish-rm` |  | 대상 포트로 게시 포트 제거 |
| `-q, --quiet` |  | 진행 상황 출력 숨기기 |
| `--read-only` |  | (API 1.28+) 컨테이너의 루트 파일 시스템을 읽기 전용으로 마운트 |
| `--replicas` |  | 태스크 수 |
| `--replicas-max-per-node` |  | (API 1.40+) 노드당 최대 태스크 수(기본값 0 = 무제한) |
| `--reserve-cpu` |  | CPU 예약 |
| `--reserve-memory` |  | 메모리 예약 |
| `--restart-condition` |  | 조건이 충족되면 다시 시작(`none`, `on-failure`, `any`) |
| `--restart-delay` |  | 재시작 시도 사이의 지연 시간(ns\|us\|ms\|s\|m\|h) |
| `--restart-max-attempts` |  | 포기하기 전까지의 최대 재시작 횟수 |
| `--restart-window` |  | 재시작 정책을 평가하는 데 사용하는 시간 범위(ns\|us\|ms\|s\|m\|h) |
| [`--rollback`](#rollback) |  | (API 1.25+) 이전 사양으로 롤백 |
| `--rollback-delay` |  | (API 1.28+) 태스크 롤백 사이의 지연 시간(ns\|us\|ms\|s\|m\|h) |
| `--rollback-failure-action` |  | (API 1.28+) 롤백 실패 시 동작(`pause`, `continue`) |
| `--rollback-max-failure-ratio` |  | (API 1.28+) 롤백 중 허용할 실패율 |
| `--rollback-monitor` |  | (API 1.28+) 각 태스크 롤백 후 실패를 모니터링하는 기간(ns\|us\|ms\|s\|m\|h) |
| `--rollback-order` |  | (API 1.29+) 롤백 순서(`start-first`, `stop-first`) |
| `--rollback-parallelism` |  | (API 1.28+) 동시에 롤백하는 최대 태스크 수(0이면 한 번에 모두 롤백) |
| [`--secret-add`](#secret-add) |  | (API 1.25+) 서비스의 시크릿 추가 또는 업데이트 |
| `--secret-rm` |  | (API 1.25+) 시크릿 제거 |
| `--stop-grace-period` |  | 컨테이너를 강제 종료하기 전에 기다리는 시간(ns\|us\|ms\|s\|m\|h) |
| `--stop-signal` |  | (API 1.28+) 컨테이너를 중지할 시그널 |
| `--sysctl-add` |  | (API 1.40+) sysctl 옵션 추가 또는 업데이트 |
| `--sysctl-rm` |  | (API 1.40+) sysctl 옵션 제거 |
| `-t, --tty` |  | (API 1.25+) 의사 TTY 할당 |
| `--ulimit-add` |  | (API 1.41+) ulimit 옵션 추가 또는 업데이트 |
| `--ulimit-rm` |  | (API 1.41+) ulimit 옵션 제거 |
| `--update-delay` |  | 업데이트 사이의 지연 시간(ns\|us\|ms\|s\|m\|h) |
| `--update-failure-action` |  | 업데이트 실패 시 동작(`pause`, `continue`, `rollback`) |
| `--update-max-failure-ratio` |  | (API 1.25+) 업데이트 중 허용할 실패율 |
| `--update-monitor` |  | (API 1.25+) 각 태스크 업데이트 후 실패를 모니터링하는 기간(ns\|us\|ms\|s\|m\|h) |
| `--update-order` |  | (API 1.29+) 업데이트 순서(`start-first`, `stop-first`) |
| [`--update-parallelism`](#update-parallelism) |  | 동시에 업데이트하는 최대 태스크 수(0이면 한 번에 모두 업데이트) |
| `-u, --user` |  | 사용자 이름 또는 UID(형식: <name\|uid>[:<group\|gid>]) |
| `--with-registry-auth` |  | swarm 에이전트에 레지스트리 인증 정보 전송 |
| `-w, --workdir` |  | 컨테이너 내부의 작업 디렉터리 |

## 예제

### 서비스 업데이트하기

```console
$ docker service update --limit-cpu 2 redis
```

### 매개변수를 변경하지 않고 롤링 재시작 수행하기 {#update-parallelism}

```console
$ docker service update --force --update-parallelism 1 --update-delay 30s redis
```

이 예시에서 `--force` 플래그는 다른 매개변수로는 일반적으로 태스크가 교체되지 않더라도 서비스의 태스크를 종료하고 새 태스크로 교체합니다. `--update-parallelism 1` 설정은 한 번에 하나의 태스크만 교체되도록 합니다(기본 동작). `--update-delay 30s` 설정은 태스크 사이에 30초의 지연을 두어 롤링 재시작이 점진적으로 이루어지게 합니다.

### 마운트 추가 또는 제거하기(--mount-add, --mount-rm) {#mount-add}

`--mount-add` 또는 `--mount-rm` 옵션을 사용해 서비스의 바인드 마운트나 볼륨을 추가하거나 제거합니다.

다음 예시는 `test-data` 볼륨을 `/somewhere`에 마운트하는 서비스를 생성합니다. 다음 단계에서는 `other-volume` 볼륨도 `/somewhere-else`에 마운트하도록 서비스를 업데이트합니다. 마지막 단계에서는 `/somewhere` 마운트 지점을 마운트 해제하여 사실상 `test-data` 볼륨을 제거합니다. 각 명령은 서비스 이름을 반환합니다.

- `--mount-add` 플래그는 `service create`의 `--mount` 플래그와 같은 매개변수를 받습니다. 자세한 내용은 `service create` 레퍼런스의 [볼륨과 바인드 마운트](create.md#mount) 섹션을 참고하세요.

- `--mount-rm` 플래그는 마운트의 `target` 경로를 받습니다.

```console
$ docker service create \
    --name=myservice \
    --mount type=volume,source=test-data,target=/somewhere \
    nginx:alpine

myservice

$ docker service update \
    --mount-add type=volume,source=other-volume,target=/somewhere-else \
    myservice

myservice

$ docker service update --mount-rm /somewhere myservice

myservice
```

### 게시된 서비스 포트 추가 또는 제거하기(--publish-add, --publish-rm) {#publish-add}

`--publish-add` 또는 `--publish-rm` 플래그를 사용해 서비스의 게시 포트를 추가하거나 제거합니다. [docker service create](create.md#publish) 레퍼런스에서 설명한 짧은 구문이나 긴 구문을 사용할 수 있습니다.

다음 예시는 기존 서비스에 게시된 서비스 포트를 추가합니다.

```console
$ docker service update \
  --publish-add published=8080,target=80 \
  myservice
```

### 네트워크 추가 또는 제거하기(--network-add, --network-rm) {#network-add}

`--network-add` 또는 `--network-rm` 플래그를 사용해 서비스의 네트워크를 추가하거나 제거합니다. [docker service create](create.md#network) 레퍼런스에서 설명한 짧은 구문이나 긴 구문을 사용할 수 있습니다.

다음 예시는 이미 my-network 네트워크에 연결된 기존 서비스에 새 별칭 이름을 추가합니다.

```console
$ docker service update \
  --network-rm my-network \
  --network-add name=my-network,alias=web1 \
  myservice
```

### 서비스의 이전 버전으로 롤백하기(--rollback) {#rollback}

`--rollback` 옵션을 사용해 서비스를 이전 버전으로 롤백합니다.

이렇게 하면 서비스는 가장 최근의 `docker service update` 명령 이전에 적용되어 있던 구성으로 되돌아갑니다.

다음 예시는 서비스의 레플리카 수를 4에서 5로 업데이트한 다음 이전 구성으로 롤백합니다.

```console
$ docker service update --replicas=5 web

web

$ docker service ls

ID            NAME  MODE        REPLICAS  IMAGE
80bvrzp6vxf3  web   replicated  0/5       nginx:alpine

```

다음 예시는 `web` 서비스를 롤백합니다.

```console
$ docker service update --rollback web

web

$ docker service ls

ID            NAME  MODE        REPLICAS  IMAGE
80bvrzp6vxf3  web   replicated  0/4       nginx:alpine

```

다른 옵션도 `--rollback`과 함께 사용할 수 있습니다. 예를 들어 `--update-delay 0s`를 사용하면 태스크 사이에 지연 없이 롤백을 실행합니다.

```console
$ docker service update \
  --rollback \
  --update-delay 0s
  web

web

```

업데이트가 실패할 때 자동으로 이전 버전으로 롤백하도록 서비스를 설정할 수도 있습니다. 서비스에 자동 롤백을 설정하려면 `--update-failure-action=rollback`을 사용합니다. 성공적으로 업데이트되지 못한 태스크의 비율이 `--update-max-failure-ratio`로 지정한 값을 초과하면 롤백이 트리거됩니다.

롤백 작업의 속도, 병렬 처리 수준, 그 밖의 매개변수는 다음 플래그로 전달하는 값에 따라 결정됩니다.

- `--rollback-delay`
- `--rollback-failure-action`
- `--rollback-max-failure-ratio`
- `--rollback-monitor`
- `--rollback-parallelism`

예를 들어 `--update-parallelism 1 --rollback-parallelism 3`으로 설정한 서비스는 일반 업데이트 중에는 한 번에 태스크를 하나씩 업데이트하지만, 롤백 중에는 한 번에 태스크를 3개씩 롤백합니다. 이러한 롤백 매개변수는 자동 롤백과 `--rollback`을 사용해 수동으로 시작한 롤백 모두에 적용됩니다.

### 시크릿 추가 또는 제거하기(--secret-add, --secret-rm) {#secret-add}

`--secret-add` 또는 `--secret-rm` 옵션을 사용해 서비스의 시크릿을 추가하거나 제거합니다.

다음 예시는 `ssh-2`라는 시크릿을 추가하고 `ssh-1`을 제거합니다.

```console
$ docker service update \
    --secret-add source=ssh-2,target=ssh-2 \
    --secret-rm ssh-1 \
    myservice
```

### 템플릿을 사용해 서비스 업데이트하기

`service update`의 일부 플래그는 템플릿 사용을 지원합니다. 레퍼런스는 [`service create`](create.md#create-services-using-templates)를 참고하세요.

### Windows에서 격리 모드 지정하기(--isolation) {#isolation}

`service update`는 `service create`와 같은 `--isolation` 플래그를 지원합니다. 레퍼런스는 [`service create`](create.md)를 참고하세요.

### 작업 업데이트하기

`service create`를 실행할 때 모드를 `replicated-job` 또는 `global-job`으로 설정하여 서비스를 작업으로 생성한 경우, 서비스를 업데이트하는 옵션이 제한됩니다.

작업을 업데이트하면 진행 중인 모든 태스크가 즉시 중지됩니다. 이 연산은 작업을 위한 새 태스크 집합을 생성하고 사실상 작업의 완료 상태를 재설정합니다. 업데이트 전에 실행 중인 태스크가 있었다면 해당 태스크는 중지되고 새 태스크가 생성됩니다.

작업은 롤아웃하거나 롤백할 수 없습니다. 업데이트 또는 롤백 설정을 구성하는 플래그는 작업 모드에서 모두 유효하지 않습니다.

작업을 이전에 실행했을 때와 같은 매개변수로 다시 실행하려면 `--force` 플래그를 사용해 강제로 업데이트할 수 있습니다.
