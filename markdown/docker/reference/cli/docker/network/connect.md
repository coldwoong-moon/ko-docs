<!-- 원문: https://docs.docker.com/reference/cli/docker/network/connect/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker network connect

| 설명 | 컨테이너를 네트워크에 연결 |
| - | - |
| **사용법** | `docker network connect [OPTIONS] NETWORK CONTAINER` |

## 설명

컨테이너를 네트워크에 연결합니다. 이름 또는 ID로 컨테이너를 연결할 수 있습니다. 연결되면 컨테이너는 같은 네트워크의 다른 컨테이너와 통신할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`--alias`](#alias) |  | 컨테이너에 네트워크 범위 별칭 추가 |
| `--driver-opt` |  | 네트워크의 드라이버 옵션 |
| `--gw-priority` |  | gw-priority가 가장 높은 네트워크가 기본 게이트웨이를 제공합니다. 양수와 음수 값을 받습니다. |
| [`--ip`](#ip) | `<nil>` | IPv4 주소(예: `172.30.100.104`) |
| `--ip6` | `<nil>` | IPv6 주소(예: `2001:db8::33`) |
| [`--link`](#link) |  | 다른 컨테이너에 대한 링크 추가 |
| `--link-local-ip` |  | 컨테이너에 링크 로컬 주소 추가 |

## 예제

### 실행 중인 컨테이너를 네트워크에 연결하기

```console
$ docker network connect multi-host-network container1
```

### 컨테이너를 시작할 때 네트워크에 연결하기

`docker run --network=<network-name>` 옵션을 사용해 컨테이너를 시작하고 즉시 네트워크에 연결할 수도 있습니다.

```console
$ docker run -itd --network=multi-host-network busybox
```

### 컨테이너가 특정 네트워크에서 사용할 IP 주소 지정하기(--ip) {#ip}

컨테이너의 인터페이스에 할당할 IP 주소를 지정할 수 있습니다.

```console
$ docker network connect --ip 10.10.36.122 multi-host-network container2
```

### 레거시 `--link` 옵션 사용하기(--link) {#link}

`--link` 옵션을 사용해 원하는 별칭으로 다른 컨테이너를 연결할 수 있습니다.

```console
$ docker network connect --link container1:c1 multi-host-network container2
```

### 컨테이너의 네트워크 별칭 만들기(--alias) {#alias}

`--alias` 옵션을 사용하면 연결하는 네트워크에서 다른 이름으로 컨테이너를 확인(resolve)할 수 있습니다.

```console
$ docker network connect --alias db --alias mysql multi-host-network container2
```

### 컨테이너 인터페이스의 sysctl 설정하기(--driver-opt) {#sysctl}

`net.ipv4.`와 `net.ipv6.`로 시작하는 `sysctl` 설정은 `--driver-opt` 레이블 `com.docker.network.endpoint.sysctls`를 사용해 인터페이스별로 설정할 수 있습니다. 인터페이스의 이름은 `IFNAME`으로 바꿔 써야 합니다.

한 인터페이스에 `sysctl`을 둘 이상 설정하려면 `driver-opt` 필드의 전체 값을 따옴표로 묶고, 필요한 경우 셸에 맞게 따옴표를 이스케이프해야 합니다. 예를 들어 `my-net`에 대한 인터페이스의 이름이 `eth3`이면, 다음 예제는 `net.ipv4.conf.eth3.log_martians=1`과 `net.ipv4.conf.eth3.forwarding=0`을 설정합니다.

```console
$ docker network connect --driver-opt=\"com.docker.network.endpoint.sysctls=net.ipv4.conf.IFNAME.log_martians=1,net.ipv4.conf.IFNAME.forwarding=0\" multi-host-network container2
```

!!! note "Note"

    네트워크 드라이버는 수정할 수 있는 sysctl 설정을 제한할 수 있으며, 네트워크의 작동을 보호하기 위해 향후 새로운 제한이 추가될 수 있습니다.

### 컨테이너를 중지, 일시 중지, 재시작할 때 네트워크에 미치는 영향

네트워크에 연결된 컨테이너를 일시 중지, 재시작, 중지할 수 있습니다. 컨테이너는 실행될 때 구성된 네트워크에 연결됩니다.

IP 주소를 지정한 경우, 중지된 컨테이너를 재시작하면 컨테이너의 IP 주소가 다시 적용됩니다. IP 주소를 더 이상 사용할 수 없으면 컨테이너가 시작되지 않습니다. IP 주소를 사용할 수 있도록 보장하는 한 가지 방법은 네트워크를 만들 때 `--ip-range`를 지정하고 고정 IP 주소를 그 범위 밖에서 선택하는 것입니다. 이렇게 하면 이 컨테이너가 네트워크에 없는 동안 IP 주소가 다른 컨테이너에 할당되지 않습니다.

```console
$ docker network create --subnet 172.20.0.0/16 --ip-range 172.20.240.0/20 multi-host-network
```

```console
$ docker network connect --ip 172.20.128.2 multi-host-network container2
```

컨테이너가 연결되었는지 확인하려면 `docker network inspect` 명령을 사용합니다. 네트워크에서 컨테이너를 제거하려면 `docker network disconnect`를 사용합니다.

네트워크에 연결되면 컨테이너는 다른 컨테이너의 IP 주소나 이름만으로 통신할 수 있습니다. `overlay` 네트워크나 멀티 호스트 연결을 지원하는 사용자 지정 플러그인의 경우, 같은 멀티 호스트 네트워크에 연결되어 있지만 서로 다른 Engine에서 시작된 컨테이너도 이 방식으로 통신할 수 있습니다.

컨테이너를 하나 이상의 네트워크에 연결할 수 있습니다. 네트워크의 유형이 같을 필요는 없습니다. 예를 들어 단일 컨테이너를 브리지 네트워크와 오버레이 네트워크에 연결할 수 있습니다.
