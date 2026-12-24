<!-- 원문: https://docs.docker.com/desktop/features/networking/networking-how-tos/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 네트워킹 사용 방법 살펴보기

이 페이지에서는 네트워킹 기능을 구성하고 사용하는 방법, 컨테이너를 호스트 서비스에 연결하는 방법, 프록시나 VPN 환경에서 작업하는 방법, 일반적인 문제를 해결하는 방법을 설명합니다.

Docker Desktop이 컨테이너, VM, 호스트 사이에서 네트워크 트래픽과 파일 I/O를 라우팅하는 방식에 대한 자세한 내용은 [네트워크 개요](index.md#overview)를 참고하세요.

## 핵심 네트워킹 사용 방법

### 컨테이너를 호스트의 서비스에 연결하기

호스트의 IP 주소는 바뀔 수 있으며, 네트워크에 접근할 수 없으면 IP 주소가 아예 없습니다. 호스트에서 실행 중인 서비스에 연결하려면 다음의 특수한 DNS 이름을 사용하세요.

| 이름                      | 설명                                             |
| ------------------------- | ------------------------------------------------ |
| `host.docker.internal`    | 호스트의 내부 IP 주소로 해석됨                   |
| `gateway.docker.internal` | Docker VM의 게이트웨이 IP로 해석됨               |

#### 예

포트 `8000`에서 간단한 HTTP 서버를 실행합니다.

```console
$ python -m http.server 8000
```

그런 다음 다음 명령을 사용하여 컨테이너를 실행하고, `curl`을 설치하고, 호스트에 연결해 봅니다.

```console
$ docker run --rm -it alpine sh
# apk add curl
# curl http://host.docker.internal:8000
# exit
```

### 호스트에서 컨테이너에 연결하기

호스트나 로컬 네트워크에서 컨테이너화된 서비스에 접근하려면 `-p` 또는 `--publish` 플래그로 포트를 게시합니다. 예를 들면 다음과 같습니다.

```console
$ docker run -d -p 80:80 --name webserver nginx
```

Docker Desktop은 컨테이너의 포트 `80`에서 실행 중인 것(이 경우 `nginx`)을 `localhost`의 포트 `80`에서 사용할 수 있게 합니다.

!!! tip "Tip"

    `-p`의 구문은 `HOST_PORT:CLIENT_PORT`입니다.

모든 포트를 게시하려면 `-P` 플래그를 사용합니다. 예를 들어 다음 명령은 컨테이너를 (분리 모드로) 시작하며, `-P` 플래그는 컨테이너의 노출된 모든 포트를 호스트의 임의 포트에 게시합니다.

```console
$ docker run -d -P --name webserver nginx
```

또는 [호스트 네트워킹](../../../engine/network/drivers/host.md#docker-desktop)을 사용하여 컨테이너가 호스트의 네트워크 스택에 직접 접근하도록 할 수도 있습니다.

`docker run`에 사용하는 게시 옵션에 대한 자세한 내용은 [run 명령](../../../reference/cli/docker/container/run.md)을 참고하세요.

모든 인바운드 연결은 Docker Desktop 백엔드 프로세스(`com.docker.backend`(Mac), `com.docker.backend.exe`(Windows) 또는 `qemu`(Linux))를 거치며, 이 프로세스가 VM으로의 포트 포워딩을 처리합니다.
자세한 내용은 [노출된 포트가 작동하는 방식](index.md#how-exposed-ports-work)을 참고하세요.

### VPN 사용하기

Docker Desktop 네트워킹은 VPN에 연결된 상태에서도 작동할 수 있습니다.

이를 위해 Docker Desktop은 컨테이너의 트래픽을 가로채어 Docker 애플리케이션에서 시작된 것처럼 호스트에 주입합니다.

이 트래픽이 호스트 방화벽과 엔드포인트 탐지 시스템에 어떻게 나타나는지에 대한 자세한 내용은 [방화벽과 엔드포인트 가시성](index.md#firewalls-and-endpoint-visibility)을 참고하세요.

### 프록시 사용하기

Docker Desktop은 시스템 프록시나 수동 구성을 사용할 수 있습니다.
프록시를 구성하려면 다음과 같이 합니다.

1. **Settings**에서 **Resources** 탭으로 이동합니다.
2. 드롭다운 메뉴에서 **Proxies**를 선택합니다.
3. **Manual proxy configuration** 토글을 켭니다.
4. HTTP, HTTPS 또는 SOCKS5 프록시 URL을 입력합니다.

프록시와 프록시 구성에 대한 자세한 내용은 [프록시 설정 문서](../../settings-and-maintenance/settings.md#proxies)를 참고하세요.

## Mac과 Windows의 네트워크 사용 방법

IPv4 전용부터 듀얼 스택, IPv6 전용 시스템까지 다양한 환경을 더 잘 지원하도록 Docker가 컨테이너 네트워킹과 DNS 해석을 처리하는 방식을 제어할 수 있습니다. 이러한 설정은 호환되지 않거나 잘못 구성된 호스트 네트워크로 인한 타임아웃과 연결 문제를 방지하는 데 도움이 됩니다.

다음 설정은 Docker Desktop Dashboard 설정의 **Network** 탭에서 지정할 수 있습니다. 관리자라면 Settings Management를 통해 [`admin-settings.json` 파일](../../enterprise/hardened-desktop/settings-management/configure-json-file.md#networking)이나 [Docker Home](../../enterprise/hardened-desktop/settings-management/configure-admin-console.md)에서 지정할 수도 있습니다.

!!! note "Note"

    이러한 설정은 CLI 플래그나 Compose 파일 옵션을 사용하여 네트워크별로 재정의할 수 있습니다.

### 기본 네트워킹 모드

Docker가 새 네트워크를 만들 때 사용할 기본 IP 프로토콜을 선택합니다. 이를 통해 IPv6 전용 접근 강제와 같은 조직의 요구 사항이나 호스트의 네트워크 기능에 Docker를 맞출 수 있습니다.

| 모드                         | 설명                                        |
| ---------------------------- | ------------------------------------------- |
| **Dual IPv4/IPv6 (default)** | IPv4와 IPv6를 모두 지원합니다. 가장 유연합니다. |
| **IPv4 only**                | IPv4 주소만 사용합니다.                     |
| **IPv6 only**                | IPv6 주소만 사용합니다.                     |

### DNS 해석 동작

Docker가 컨테이너에 반환되는 DNS 레코드를 필터링하는 방식을 제어하여 IPv4 또는 IPv6만 지원되는 환경에서 안정성을 높입니다. 이 설정은 앱이 실제로 사용할 수 없는 IP 계열로 연결을 시도하여 불필요한 지연이나 실패가 발생하는 것을 방지하는 데 특히 유용합니다.

| 옵션                           | 설명                                                                        |
| ------------------------------ | --------------------------------------------------------------------------- |
| **Auto (recommended)**         | 지원되지 않는 레코드 유형을 자동으로 필터링합니다. (IPv4는 A, IPv6는 AAAA)  |
| **Filter IPv4 (A records)**    | IPv4 조회를 차단합니다. 듀얼 스택 모드에서만 사용할 수 있습니다.            |
| **Filter IPv6 (AAAA records)** | IPv6 조회를 차단합니다. 듀얼 스택 모드에서만 사용할 수 있습니다.            |
| **No filtering**               | A 레코드와 AAAA 레코드를 모두 반환합니다.                                   |

!!! important "Important"

    기본 네트워킹 모드를 전환하면 DNS 필터가 Auto로 재설정됩니다.

## Mac과 Linux의 네트워크 사용 방법

### SSH 에이전트 포워딩

Mac용 및 Linux용 Docker Desktop에서는 컨테이너 안에서 호스트의 SSH 에이전트를 사용할 수 있습니다. 방법은 다음과 같습니다.

1. `docker run` 명령에 다음 매개변수를 추가하여 SSH 에이전트 소켓을 바인드 마운트합니다.

    ```console
    $--mount type=bind,src=/run/host-services/ssh-auth.sock,target=/run/host-services/ssh-auth.sock
    ```

2. 컨테이너에 `SSH_AUTH_SOCK` 환경 변수를 추가합니다.

    ```console
    $ -e SSH_AUTH_SOCK="/run/host-services/ssh-auth.sock"
    ```

Docker Compose에서 SSH 에이전트를 활성화하려면 서비스에 다음 플래그를 추가합니다.

```yaml
services:
 web:
   image: nginx:alpine
   volumes:
     - type: bind
       source: /run/host-services/ssh-auth.sock
       target: /run/host-services/ssh-auth.sock
   environment:
     - SSH_AUTH_SOCK=/run/host-services/ssh-auth.sock
```

## 알려진 제한 사항

### 내부 IP 주소 변경하기

Docker가 사용하는 내부 IP 주소는 **Settings**에서 변경할 수 있습니다. IP를 변경한 후에는 Kubernetes 클러스터를 재설정하고 활성 상태인 Swarm에서 나가야 합니다.

### 호스트에 `docker0` 브리지가 없음

Docker Desktop에서 네트워킹이 구현된 방식 때문에 호스트에서는 `docker0` 인터페이스를 볼 수 없습니다. 이 인터페이스는 실제로 가상 머신 안에 있습니다.

### 컨테이너에 ping을 보낼 수 없음

Docker Desktop은 Linux 컨테이너로 트래픽을 라우팅할 수 없습니다. 하지만 Windows 사용자라면 Windows 컨테이너에 ping을 보낼 수 있습니다.

### 컨테이너별 IP 주소 지정이 불가능함

Docker `bridge` 네트워크는 호스트에서 도달할 수 없기 때문입니다.
하지만 Windows 사용자라면 Windows 컨테이너에서 컨테이너별 IP 주소 지정이 가능합니다.
