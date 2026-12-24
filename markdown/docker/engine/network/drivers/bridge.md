<!-- 원문: https://docs.docker.com/engine/network/drivers/bridge/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 브리지 네트워크 드라이버

Docker 브리지 네트워크에는 IPv4 서브넷이 있고 선택적으로 IPv6 서브넷이 있습니다. 브리지 네트워크에 연결된 각 컨테이너에는 네트워크의 서브넷에 속한 주소가 있는 네트워크 인터페이스가 있습니다. 기본적으로 다음과 같이 동작합니다.

- 호스트와 같은 브리지 네트워크에 연결된 다른 컨테이너에서 네트워크의 컨테이너로 제한 없는 네트워크 접근을 허용합니다.
- 다른 네트워크의 컨테이너와 Docker 호스트 외부에서의 접근을 차단합니다.
- 매스커레이딩을 사용해 컨테이너에 외부 네트워크 접근을 제공합니다. 호스트의 외부 네트워크에 있는 장치는 Docker 호스트의 IP 주소만 볼 수 있습니다.
- 컨테이너 포트와 호스트 IP 주소의 포트 간에 네트워크 트래픽을 전달하는 포트 게시를 지원합니다. 게시된 포트에는 Docker 호스트 외부에서 호스트의 IP 주소로 접근할 수 있습니다.

Docker에서 브리지 네트워크는 소프트웨어 브리지를 사용해 같은 브리지 네트워크에 연결된 컨테이너가 통신할 수 있게 하면서, 그 브리지 네트워크에 연결되지 않은 컨테이너와는 격리를 제공합니다. 기본적으로 Docker 브리지 드라이버는 호스트 머신에 규칙을 자동으로 설치해, 서로 다른 브리지 네트워크에 연결된 컨테이너가 게시된 포트를 통해서만 서로 통신할 수 있게 합니다.

브리지 네트워크는 같은 Docker 데몬 호스트에서 실행되는 컨테이너에 적용됩니다. 서로 다른 Docker 데몬 호스트에서 실행되는 컨테이너 간의 통신에는 OS 수준에서 라우팅을 관리하거나 [오버레이 네트워크](overlay.md)를 사용할 수 있습니다.

Docker를 시작하면 [기본 브리지 네트워크](#use-the-default-bridge-network)(`bridge`라고도 함)가 자동으로 만들어지고, 달리 지정하지 않는 한 새로 시작한 컨테이너가 이 네트워크에 연결됩니다. 사용자 정의 사용자 지정 브리지 네트워크를 만들 수도 있습니다. **사용자 정의 브리지 네트워크는 기본 `bridge` 네트워크보다 우수합니다.**

## 사용자 정의 브리지와 기본 브리지의 차이점

- **사용자 정의 브리지는 컨테이너 간의 자동 DNS 해석을 제공합니다**.

    기본 브리지 네트워크의 컨테이너는 레거시로 간주되는 [`--link` 옵션](../links.md)을 사용하지 않는 한 IP 주소로만 서로 접근할 수 있습니다. 사용자 정의 브리지 네트워크에서는 컨테이너가 이름이나 별칭으로 서로를 해석할 수 있습니다.

    웹 프런트엔드와 데이터베이스 백엔드가 있는 애플리케이션을 생각해 보세요. 컨테이너 이름을 `web`과 `db`로 지정하면 애플리케이션 스택이 어떤 Docker 호스트에서 실행되든 web 컨테이너는 `db`로 db 컨테이너에 연결할 수 있습니다.

    같은 애플리케이션 스택을 기본 브리지 네트워크에서 실행하면 (레거시 `--link` 플래그를 사용해) 컨테이너 사이의 링크를 수동으로 만들어야 합니다. 이 링크는 양방향으로 만들어야 하므로 통신해야 하는 컨테이너가 두 개를 넘으면 복잡해집니다. 또는 컨테이너 안의 `/etc/hosts` 파일을 조작할 수 있지만 디버깅하기 어려운 문제가 생깁니다.

- **사용자 정의 브리지는 더 나은 격리를 제공합니다**.

    `--network`를 지정하지 않은 모든 컨테이너는 기본 브리지 네트워크에 연결됩니다. 관련 없는 스택/서비스/컨테이너가 통신할 수 있게 되므로 위험할 수 있습니다.

    사용자 정의 네트워크를 사용하면 그 네트워크에 연결된 컨테이너만 통신할 수 있는 범위가 지정된 네트워크를 제공합니다.

- **컨테이너를 사용자 정의 네트워크에 즉석에서 연결하고 분리할 수 있습니다**.

    컨테이너의 수명 동안 사용자 정의 네트워크에 즉석에서 연결하거나 연결을 끊을 수 있습니다. 기본 브리지 네트워크에서 컨테이너를 제거하려면 컨테이너를 중지하고 다른 네트워크 옵션으로 다시 만들어야 합니다.

- **각 사용자 정의 네트워크는 구성할 수 있는 브리지를 만듭니다**.

    컨테이너가 기본 브리지 네트워크를 사용하면 네트워크를 구성할 수는 있지만 모든 컨테이너가 MTU와 `iptables` 규칙 같은 동일한 설정을 사용합니다. 또한 기본 브리지 네트워크의 구성은 Docker 자체 외부에서 이루어지며 Docker를 다시 시작해야 합니다.

    사용자 정의 브리지 네트워크는 `docker network create`로 만들고 구성합니다. 애플리케이션 그룹마다 네트워크 요구 사항이 다르면 각 사용자 정의 브리지를 만들 때 별도로 구성할 수 있습니다.

- **기본 브리지 네트워크에서 링크로 연결된 컨테이너는 환경 변수를 공유합니다**.

    원래 두 컨테이너 간에 환경 변수를 공유하는 유일한 방법은 [`--link` 플래그](../links.md)로 연결하는 것이었습니다. 사용자 정의 네트워크에서는 이런 유형의 변수 공유가 불가능합니다. 하지만 환경 변수를 공유하는 더 나은 방법이 있습니다. 몇 가지 아이디어는 다음과 같습니다.

    - 여러 컨테이너가 Docker 볼륨을 사용해 공유 정보가 들어 있는 파일이나 디렉터리를 마운트할 수 있습니다.

    - `docker-compose`로 여러 컨테이너를 함께 시작하고 Compose 파일에 공유 변수를 정의할 수 있습니다.

    - 독립 실행형 컨테이너 대신 스웜 서비스를 사용하고 공유 [시크릿](../../swarm/secrets.md)과 [configs](../../swarm/configs.md)를 활용할 수 있습니다.

같은 사용자 정의 브리지 네트워크에 연결된 컨테이너는 사실상 모든 포트를 서로에게 노출합니다. 다른 네트워크의 컨테이너나 Docker가 아닌 호스트에서 포트에 접근하려면 `-p`나 `--publish` 플래그로 그 포트를 _게시_해야 합니다.

## 옵션

다음 표는 `bridge` 드라이버로 사용자 지정 네트워크를 만들 때 `--opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 옵션                                                                                            | 기본값                      | 설명 |
| ----------------------------------------------------------------------------------------------- | --------------------------- | ---- |
| `com.docker.network.bridge.name`                                                                |                             | Linux 브리지를 만들 때 사용할 인터페이스 이름입니다. |
| `com.docker.network.bridge.enable_ip_masquerade`                                                | `true`                      | IP 매스커레이딩을 활성화합니다. |
| `com.docker.network.host_ipv4`<br/>`com.docker.network.host_ipv6`                               |                             | 소스 NAT에 사용할 주소입니다. [포트 게시](../port-publishing.md#masquerade-or-snat-for-outgoing-packets)를 참고하세요. |
| `com.docker.network.bridge.gateway_mode_ipv4`<br/>`com.docker.network.bridge.gateway_mode_ipv6` | `nat`                       | 외부 연결을 제어합니다. [포트 게시](../port-publishing.md#gateway-modes)를 참고하세요. |
| `com.docker.network.bridge.enable_icc`                                                          | `true`                      | 컨테이너 간 연결을 활성화하거나 비활성화합니다. |
| `com.docker.network.bridge.host_binding_ipv4`                                                   | 모든 IPv4와 IPv6 주소       | 컨테이너 포트를 바인딩할 때의 기본 IP입니다. |
| `com.docker.network.driver.mtu`                                                                 | `0`(제한 없음)              | 컨테이너 네트워크의 최대 전송 단위(MTU)를 설정합니다. |
| `com.docker.network.container_iface_prefix`                                                     | `eth`                       | 컨테이너 인터페이스의 사용자 지정 접두사를 설정합니다. |
| `com.docker.network.bridge.inhibit_ipv4`                                                        | `false`                     | Docker가 브리지에 [IP 주소를 할당](#skip-bridge-ip-address-configuration)하지 못하게 합니다. |

이 옵션 가운데 일부는 `dockerd` CLI의 플래그로도 사용할 수 있으며, Docker 데몬을 시작할 때 기본 `docker0` 브리지를 구성하는 데 사용할 수 있습니다. 다음 표는 어떤 옵션에 `dockerd` CLI의 동등한 플래그가 있는지 보여 줍니다.

| 옵션                                           | 플래그        |
| ------------------------------------------------ | ----------- |
| `com.docker.network.bridge.name`                 | -           |
| `com.docker.network.bridge.enable_ip_masquerade` | `--ip-masq` |
| `com.docker.network.bridge.enable_icc`           | `--icc`     |
| `com.docker.network.bridge.host_binding_ipv4`    | `--ip`      |
| `com.docker.network.driver.mtu`                  | `--mtu`     |
| `com.docker.network.container_iface_prefix`      | -           |

Docker 데몬은 자체 `docker0` 브리지를 정의하는 데 사용할 수 있는 `--bridge` 플래그를 지원합니다. 같은 호스트에서 여러 데몬 인스턴스를 실행하려면 이 옵션을 사용하세요. 자세한 내용은 [여러 데몬 실행하기](https://docs.docker.com/reference/cli/dockerd/#run-multiple-daemons)를 참고하세요.

### 기본 호스트 바인딩 주소

`-p 80`이나 `-p 8080:80` 같은 포트 게시 옵션에 호스트 주소를 지정하지 않으면 기본적으로 IPv4와 IPv6의 모든 호스트 주소에서 컨테이너의 80 포트를 사용할 수 있습니다.

브리지 네트워크 드라이버 옵션 `com.docker.network.bridge.host_binding_ipv4`를 사용해 게시된 포트의 기본 주소를 수정할 수 있습니다.

옵션 이름과 달리 IPv6 주소를 지정할 수 있습니다.

기본 바인딩 주소가 특정 인터페이스에 할당된 주소이면 컨테이너의 포트에는 그 주소를 통해서만 접근할 수 있습니다.

기본 바인딩 주소를 `::`로 설정하면 게시된 포트를 호스트의 IPv6 주소에서만 사용할 수 있습니다. 하지만 `0.0.0.0`으로 설정하면 호스트의 IPv4와 IPv6 주소에서 사용할 수 있습니다.

게시된 포트를 IPv4로만 제한하려면 컨테이너의 게시 옵션에 주소를 포함해야 합니다. 예를 들면 `-p 0.0.0.0:8080:80`입니다.

## 사용자 정의 브리지 관리하기

사용자 정의 브리지 네트워크를 만들려면 `docker network create` 명령을 사용합니다.

```console
$ docker network create my-net
```

서브넷, IP 주소 범위, 게이트웨이, 그 밖의 옵션을 지정할 수 있습니다. 자세한 내용은 [docker network create](https://docs.docker.com/reference/cli/docker/network/create/#specify-advanced-options) 레퍼런스나 `docker network create --help`의 출력을 참고하세요.

사용자 정의 브리지 네트워크를 제거하려면 `docker network rm` 명령을 사용합니다. 현재 네트워크에 연결된 컨테이너가 있으면 먼저 [연결을 끊으세요](#disconnect-a-container-from-a-user-defined-bridge).

```console
$ docker network rm my-net
```

> **실제로는 무슨 일이 일어나나요?**
>
> 사용자 정의 브리지를 만들거나 제거하거나 컨테이너를 사용자 정의 브리지에 연결하거나 연결을 끊으면, Docker는 운영 체제별 도구를 사용해 하위 네트워크 인프라를 관리합니다(Linux에서 브리지 장치를 추가하거나 제거하거나 `iptables` 규칙을 구성하는 것 등). 이런 세부 사항은 구현 세부 사항으로 간주해야 합니다. 사용자 정의 네트워크는 Docker가 관리하게 하세요.

## 사용자 정의 브리지에 컨테이너 연결하기

새 컨테이너를 만들 때 하나 이상의 `--network` 플래그를 지정할 수 있습니다. 이 예는 Nginx 컨테이너를 `my-net` 네트워크에 연결합니다. 또한 컨테이너의 80 포트를 Docker 호스트의 8080 포트에 게시하므로 외부 클라이언트가 그 포트에 접근할 수 있습니다. `my-net` 네트워크에 연결된 다른 모든 컨테이너는 `my-nginx` 컨테이너의 모든 포트에 접근할 수 있으며, 그 반대도 마찬가지입니다.

```console
$ docker create --name my-nginx \
  --network my-net \
  --publish 8080:80 \
  nginx:latest
```

**실행 중인** 컨테이너를 기존 사용자 정의 브리지에 연결하려면 `docker network connect` 명령을 사용합니다. 다음 명령은 이미 실행 중인 `my-nginx` 컨테이너를 이미 존재하는 `my-net` 네트워크에 연결합니다.

```console
$ docker network connect my-net my-nginx
```

## 사용자 정의 브리지에서 컨테이너 연결 끊기

실행 중인 컨테이너를 사용자 정의 브리지에서 연결을 끊으려면 `docker network disconnect` 명령을 사용합니다. 다음 명령은 `my-nginx` 컨테이너를 `my-net` 네트워크에서 연결을 끊습니다.

```console
$ docker network disconnect my-net my-nginx
```

## 사용자 정의 브리지 네트워크에서 IPv6 사용하기

네트워크를 만들 때 `--ipv6` 플래그를 지정해 IPv6를 활성화할 수 있습니다.

```console
$ docker network create --ipv6 --subnet 2001:db8:1234::/64 my-net
```

`--subnet` 옵션을 제공하지 않으면 고유 로컬 주소(ULA) 접두사가 자동으로 선택됩니다.

## IPv6 전용 브리지 네트워크

브리지와 그 컨테이너에서 IPv4 주소 구성을 건너뛰려면 `--ipv4=false` 옵션으로 네트워크를 만들고 `--ipv6`로 IPv6를 활성화합니다.

```console
$ docker network create --ipv6 --ipv4=false v6net
```

기본 브리지 네트워크에서는 IPv4 주소 구성을 비활성화할 수 없습니다.

## 기본 브리지 네트워크 사용하기

기본 `bridge` 네트워크는 Docker의 레거시 요소로 간주되며 프로덕션 사용에 권장되지 않습니다. 구성은 수동 작업이며 [기술적 단점](#differences-between-user-defined-bridges-and-the-default-bridge)이 있습니다.

### 기본 브리지 네트워크에 컨테이너 연결하기

`--network` 플래그로 네트워크를 지정하지 않고 네트워크 드라이버를 지정하면 컨테이너는 기본적으로 기본 `bridge` 네트워크에 연결됩니다. 기본 `bridge` 네트워크에 연결된 컨테이너는 통신할 수 있지만, [레거시 `--link` 플래그](../links.md)로 연결하지 않는 한 IP 주소로만 통신할 수 있습니다.

### 기본 브리지 네트워크 구성하기

기본 `bridge` 네트워크를 구성하려면 `daemon.json`에 옵션을 지정합니다. 다음은 여러 옵션을 지정한 `daemon.json`의 예입니다. 사용자 지정해야 하는 설정만 지정하세요.

```json
{
  "bip": "192.168.1.1/24",
  "fixed-cidr": "192.168.1.0/25",
  "mtu": 1500,
  "default-gateway": "192.168.1.254",
  "dns": ["10.20.1.2", "10.20.1.3"]
}
```

이 예에서는 다음과 같습니다.

- 브리지의 주소는 "192.168.1.1/24"입니다(`bip`에서 가져옴).
- 브리지 네트워크의 서브넷은 "192.168.1.0/24"입니다(`bip`에서 가져옴).
- 컨테이너 주소는 "192.168.1.0/25"에서 할당됩니다(`fixed-cidr`에서 가져옴).

### 기본 브리지 네트워크에서 IPv6 사용하기

`daemon.json`의 다음 옵션이나 동등한 명령줄 옵션을 사용해 기본 브리지에 IPv6를 활성화할 수 있습니다.

이 세 옵션은 기본 브리지에만 영향을 주며 사용자 정의 네트워크에서는 사용되지 않습니다. 아래의 주소는 IPv6 문서용 범위의 예입니다.

- `ipv6` 옵션은 필수입니다.
- `bip6` 옵션은 선택 사항이며, 컨테이너가 기본 게이트웨이로 사용할 기본 브리지의 주소를 지정합니다. 브리지 네트워크의 서브넷도 지정합니다.
- `fixed-cidr-v6` 옵션은 선택 사항이며, Docker가 컨테이너에 자동으로 할당할 수 있는 주소 범위를 지정합니다.

    - 접두사는 일반적으로 `/64` 이하로 짧아야 합니다.
    - 로컬 네트워크에서 실험할 때는 링크 로컬 접두사(`fe80::/10`과 일치)보다 고유 로컬 주소(ULA) 접두사(`fd00::/8`과 일치)를 사용하는 편이 좋습니다.

- `default-gateway-v6` 옵션은 선택 사항입니다. 지정하지 않으면 기본값은 `fixed-cidr-v6` 서브넷의 첫 번째 주소입니다.

```json
{
  "ipv6": true,
  "bip6": "2001:db8::1111/64",
  "fixed-cidr-v6": "2001:db8::/64",
  "default-gateway-v6": "2001:db8:abcd::89"
}
```

`bip6`를 지정하지 않으면 `fixed-cidr-v6`가 브리지 네트워크의 서브넷을 정의합니다. `bip6`나 `fixed-cidr-v6`를 지정하지 않으면 ULA 접두사가 선택됩니다.

변경 사항을 적용하려면 Docker를 다시 시작합니다.

## 브리지 네트워크의 연결 제한

Linux 커널이 설정한 제한 때문에 컨테이너 1000개 이상이 단일 네트워크에 연결되면 브리지 네트워크가 불안정해지고 컨테이너 간 통신이 끊어질 수 있습니다.

이 제한에 대한 자세한 내용은 [moby/moby#44973](https://github.com/moby/moby/issues/44973#issuecomment-1543747718)을 참고하세요.

## 브리지 IP 주소 구성 건너뛰기

브리지에는 일반적으로 네트워크의 `--gateway` 주소가 할당되며, 이 주소는 브리지 네트워크에서 다른 네트워크로 가는 기본 경로로 사용됩니다.

`com.docker.network.bridge.inhibit_ipv4` 옵션을 사용하면 브리지에 IPv4 게이트웨이 주소를 할당하지 않고 네트워크를 만들 수 있습니다. 브리지의 게이트웨이 IP 주소를 수동으로 구성하려는 경우에 유용합니다. 예를 들어 브리지에 물리 인터페이스를 추가하고 그 인터페이스가 게이트웨이 주소를 가져야 하는 경우입니다.

이 구성에서는 브리지나 브리지에 연결된 장치에 게이트웨이 주소를 수동으로 구성하지 않으면 남북 트래픽(브리지 네트워크를 드나드는 트래픽)이 동작하지 않습니다.

이 옵션은 사용자 정의 브리지 네트워크에서만 사용할 수 있습니다.

## 사용 예

이 절에서는 브리지 네트워크를 사용하는 실습 예를 제공합니다.

### 기본 브리지 네트워크 사용하기

이 예는 기본 `bridge` 네트워크의 동작 방식을 보여 줍니다. 기본 브리지에서 두 개의 `alpine` 컨테이너를 시작하고 통신하는 방식을 테스트합니다.

!!! note "Note"

    기본 `bridge` 네트워크는 프로덕션에 권장되지 않습니다. 대신 사용자 정의 브리지 네트워크를 사용하세요.

1. 현재 네트워크를 나열합니다.

    ```console
    $ docker network ls

    NETWORK ID          NAME                DRIVER              SCOPE
    17e324f45964        bridge              bridge              local
    6ed54d316334        host                host                local
    7092879f2cc8        none                null                local
    ```

    기본 `bridge` 네트워크가 `host`, `none`과 함께 나열됩니다.

2. `ash`를 실행하는 `alpine` 컨테이너 두 개를 시작합니다. `-dit` 플래그는 분리, 대화형, TTY 사용을 뜻합니다. `--network` 플래그를 지정하지 않았으므로 컨테이너는 기본 `bridge` 네트워크에 연결됩니다.

    ```console
    $ docker run -dit --name alpine1 alpine ash
    $ docker run -dit --name alpine2 alpine ash
    ```

    두 컨테이너가 모두 실행 중인지 확인합니다.

    ```console
    $ docker container ls

    CONTAINER ID        IMAGE               COMMAND             CREATED             STATUS              PORTS               NAMES
    602dbf1edc81        alpine              "ash"               4 seconds ago       Up 3 seconds                            alpine2
    da33b7aa74b0        alpine              "ash"               17 seconds ago      Up 16 seconds                           alpine1
    ```

3. `bridge` 네트워크를 검사해 연결된 컨테이너를 봅니다.

    ```console
    $ docker network inspect bridge
    ```

    출력은 두 컨테이너가 모두 할당된 IP 주소(`alpine1`은 `172.17.0.2`, `alpine2`는 `172.17.0.3`)와 함께 연결되어 있음을 보여 줍니다.

4. `alpine1`에 연결합니다.

    ```console
    $ docker attach alpine1

    / #
    ```

    컨테이너 안에서 `alpine1`의 네트워크 인터페이스를 표시합니다.

    ```console
    # ip addr show

    1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN qlen 1
        link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
        inet 127.0.0.1/8 scope host lo
           valid_lft forever preferred_lft forever
        inet6 ::1/128 scope host
           valid_lft forever preferred_lft forever
    27: eth0@if28: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1500 qdisc noqueue state UP
        link/ether 02:42:ac:11:00:02 brd ff:ff:ff:ff:ff:ff
        inet 172.17.0.2/16 scope global eth0
           valid_lft forever preferred_lft forever
    ```

    이 예에서 `eth0` 인터페이스의 IP 주소는 `172.17.0.2`입니다.

5. `alpine1` 안에서 인터넷에 연결할 수 있는지 확인합니다.

    ```console
    # ping -c 2 google.com

    PING google.com (172.217.3.174): 56 data bytes
    64 bytes from 172.217.3.174: seq=0 ttl=41 time=9.841 ms
    64 bytes from 172.217.3.174: seq=1 ttl=41 time=9.897 ms

    --- google.com ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 9.841/9.869/9.897 ms
    ```

6. IP 주소로 두 번째 컨테이너에 ping을 보냅니다.

    ```console
    # ping -c 2 172.17.0.3

    PING 172.17.0.3 (172.17.0.3): 56 data bytes
    64 bytes from 172.17.0.3: seq=0 ttl=64 time=0.086 ms
    64 bytes from 172.17.0.3: seq=1 ttl=64 time=0.094 ms

    --- 172.17.0.3 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.086/0.090/0.094 ms
    ```

    성공합니다. 이제 컨테이너 이름으로 ping을 보내 봅니다.

    ```console
    # ping -c 2 alpine2

    ping: bad address 'alpine2'
    ```

    기본 브리지 네트워크에서는 컨테이너가 이름으로 서로를 해석할 수 없습니다.

7. `CTRL+p CTRL+q`를 사용해 `alpine1`을 중지하지 않고 분리합니다.

8. 정리합니다. 컨테이너를 중지하고 제거합니다.

    ```console
    $ docker container stop alpine1 alpine2
    $ docker container rm alpine1 alpine2
    ```

    중지된 컨테이너는 IP 주소를 잃습니다.

### 사용자 정의 브리지 네트워크 사용하기

이 예는 사용자 정의 브리지 네트워크가 더 나은 격리와 컨테이너 간의 자동 DNS 해석을 제공하는 방식을 보여 줍니다.

1. `alpine-net` 네트워크를 만듭니다.

    ```console
    $ docker network create --driver bridge alpine-net
    ```

2. Docker의 네트워크를 나열합니다.

    ```console
    $ docker network ls

    NETWORK ID          NAME                DRIVER              SCOPE
    e9261a8c9a19        alpine-net          bridge              local
    17e324f45964        bridge              bridge              local
    6ed54d316334        host                host                local
    7092879f2cc8        none                null                local
    ```

    `alpine-net` 네트워크를 검사합니다.

    ```console
    $ docker network inspect alpine-net
    ```

    네트워크의 게이트웨이(예: `172.18.0.1`)와 아직 연결된 컨테이너가 없음을 보여 줍니다.

3. 네 개의 컨테이너를 만듭니다. 세 개는 `alpine-net`에 연결하고 하나는 기본 `bridge`에 연결합니다. 그런 다음 컨테이너 하나를 두 네트워크에 모두 연결합니다.

    ```console
    $ docker run -dit --name alpine1 --network alpine-net alpine ash
    $ docker run -dit --name alpine2 --network alpine-net alpine ash
    $ docker run -dit --name alpine3 alpine ash
    $ docker run -dit --name alpine4 --network alpine-net alpine ash
    $ docker network connect bridge alpine4
    ```

    모든 컨테이너가 실행 중인지 확인합니다.

    ```console
    $ docker container ls

    CONTAINER ID        IMAGE               COMMAND             CREATED              STATUS              PORTS               NAMES
    156849ccd902        alpine              "ash"               41 seconds ago       Up 41 seconds                           alpine4
    fa1340b8d83e        alpine              "ash"               51 seconds ago       Up 51 seconds                           alpine3
    a535d969081e        alpine              "ash"               About a minute ago   Up About a minute                       alpine2
    0a02c449a6e9        alpine              "ash"               About a minute ago   Up About a minute                       alpine1
    ```

4. 두 네트워크를 다시 검사해 어떤 컨테이너가 연결되어 있는지 봅니다.

    ```console
    $ docker network inspect bridge
    ```

    `alpine3`와 `alpine4` 컨테이너가 `bridge` 네트워크에 연결되어 있습니다.

    ```console
    $ docker network inspect alpine-net
    ```

    `alpine1`, `alpine2`, `alpine4` 컨테이너가 `alpine-net`에 연결되어 있습니다.

5. 사용자 정의 네트워크에서는 컨테이너가 이름으로 서로를 해석할 수 있습니다. `alpine1`에 연결해 테스트합니다.

    !!! note "Note"

        자동 서비스 검색은 사용자 지정 컨테이너 이름만 해석하며 기본으로 자동 생성된 이름은 해석하지 않습니다.

    ```console
    $ docker container attach alpine1

    # ping -c 2 alpine2

    PING alpine2 (172.18.0.3): 56 data bytes
    64 bytes from 172.18.0.3: seq=0 ttl=64 time=0.085 ms
    64 bytes from 172.18.0.3: seq=1 ttl=64 time=0.090 ms

    --- alpine2 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.085/0.087/0.090 ms

    # ping -c 2 alpine4

    PING alpine4 (172.18.0.4): 56 data bytes
    64 bytes from 172.18.0.4: seq=0 ttl=64 time=0.076 ms
    64 bytes from 172.18.0.4: seq=1 ttl=64 time=0.091 ms

    --- alpine4 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.076/0.083/0.091 ms
    ```

6. `alpine3`는 다른 네트워크에 있으므로 `alpine1`에서 연결할 수 없습니다.

    ```console
    # ping -c 2 alpine3

    ping: bad address 'alpine3'
    ```

    IP 주소로도 연결할 수 없습니다. `alpine3`의 IP가 `172.17.0.2`이면 다음과 같습니다.

    ```console
    # ping -c 2 172.17.0.2

    PING 172.17.0.2 (172.17.0.2): 56 data bytes

    --- 172.17.0.2 ping statistics ---
    2 packets transmitted, 0 packets received, 100% packet loss
    ```

    `CTRL+p CTRL+q`를 사용해 `alpine1`에서 분리합니다.

7. `alpine4`는 두 네트워크에 모두 연결되어 있으므로 모든 컨테이너에 접근할 수 있습니다. 하지만 `alpine3`는 IP 주소를 사용해야 합니다.

    ```console
    $ docker container attach alpine4

    # ping -c 2 alpine1

    PING alpine1 (172.18.0.2): 56 data bytes
    64 bytes from 172.18.0.2: seq=0 ttl=64 time=0.074 ms
    64 bytes from 172.18.0.2: seq=1 ttl=64 time=0.082 ms

    --- alpine1 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.074/0.078/0.082 ms

    # ping -c 2 alpine2

    PING alpine2 (172.18.0.3): 56 data bytes
    64 bytes from 172.18.0.3: seq=0 ttl=64 time=0.075 ms
    64 bytes from 172.18.0.3: seq=1 ttl=64 time=0.080 ms

    --- alpine2 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.075/0.077/0.080 ms

    # ping -c 2 alpine3
    ping: bad address 'alpine3'

    # ping -c 2 172.17.0.2

    PING 172.17.0.2 (172.17.0.2): 56 data bytes
    64 bytes from 172.17.0.2: seq=0 ttl=64 time=0.089 ms
    64 bytes from 172.17.0.2: seq=1 ttl=64 time=0.075 ms

    --- 172.17.0.2 ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 0.075/0.082/0.089 ms
    ```

8. 모든 컨테이너가 인터넷에 연결할 수 있는지 확인합니다.

    ```console
    # ping -c 2 google.com

    PING google.com (172.217.3.174): 56 data bytes
    64 bytes from 172.217.3.174: seq=0 ttl=41 time=9.778 ms
    64 bytes from 172.217.3.174: seq=1 ttl=41 time=9.634 ms

    --- google.com ping statistics ---
    2 packets transmitted, 2 packets received, 0% packet loss
    round-trip min/avg/max = 9.634/9.706/9.778 ms
    ```

    `CTRL+p CTRL+q`로 분리하고, 원하면 `alpine3`와 `alpine1`에서도 반복합니다.

9. 정리합니다.

    ```console
    $ docker container stop alpine1 alpine2 alpine3 alpine4
    $ docker container rm alpine1 alpine2 alpine3 alpine4
    $ docker network rm alpine-net
    ```

## 다음 단계

- [컨테이너의 관점에서 본 네트워킹](../index.md)에 대해 알아보세요.
- [오버레이 네트워크](overlay.md)에 대해 알아보세요.
- [Macvlan 네트워크](macvlan.md)에 대해 알아보세요.
