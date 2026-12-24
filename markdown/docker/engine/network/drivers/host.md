<!-- 원문: https://docs.docker.com/engine/network/drivers/host/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 호스트 네트워크 드라이버

컨테이너에 `host` 네트워크 모드를 사용하면 그 컨테이너의 네트워크 스택은 Docker 호스트와 격리되지 않으며(컨테이너가 호스트의 네트워킹 네임스페이스를 공유합니다), 컨테이너에 자체 IP 주소가 할당되지 않습니다. 예를 들어 80 포트에 바인딩하는 컨테이너를 `host` 네트워킹으로 실행하면 호스트 IP 주소의 80 포트에서 컨테이너의 애플리케이션을 사용할 수 있습니다.

!!! note "Note"

    `host` 모드 네트워킹을 사용하면 컨테이너에 자체 IP 주소가 없으므로 [포트 매핑](../port-publishing.md)이 적용되지 않으며, `-p`, `--publish`, `-P`, `--publish-all` 옵션은 무시되고 대신 경고가 표시됩니다.

    ```console
    WARNING: Published ports are discarded when using host network mode
    ```

호스트 모드 네트워킹은 다음과 같은 사용 사례에 유용할 수 있습니다.

- 성능을 최적화하려는 경우
- 컨테이너가 넓은 범위의 포트를 처리해야 하는 경우

네트워크 주소 변환(NAT)이 필요하지 않고 포트마다 "userland-proxy"가 만들어지지 않기 때문입니다.

## 플랫폼 지원

호스트 네트워킹 드라이버는 다음에서 지원됩니다.

- Linux의 Docker Engine
- Docker Desktop 버전 4.34 이상(설정에서 기능을 활성화해야 합니다)

!!! note "Note"

    Docker Desktop 사용자는 설정 방법을 아래의 [Docker Desktop 절](#docker-desktop)에서 확인하세요.

`docker service create` 명령에 `--network host`를 전달해 스웜 서비스에 `host` 네트워크를 사용할 수도 있습니다. 이 경우 제어 트래픽(스웜과 서비스 관리에 관련된 트래픽)은 여전히 오버레이 네트워크를 통해 전송되지만, 개별 스웜 서비스 컨테이너는 Docker 데몬의 호스트 네트워크와 포트를 사용해 데이터를 보냅니다. 그래서 몇 가지 추가 제한이 생깁니다. 예를 들어 서비스 컨테이너가 80 포트에 바인딩하면 하나의 스웜 노드에서 서비스 컨테이너를 하나만 실행할 수 있습니다.

## Docker Desktop

호스트 네트워킹은 Docker Desktop 버전 4.34 이상에서 지원됩니다. 이 기능을 활성화하려면 다음과 같이 합니다.

1. Docker Desktop에서 Docker 계정에 로그인합니다.
2. **Settings**로 이동합니다.
3. **Resources** 탭에서 **Network**를 선택합니다.
4. **Enable host networking** 옵션을 선택합니다.
5. **Apply and restart**를 선택합니다.

이 기능은 양방향으로 동작합니다. 즉 호스트에서 컨테이너 안에서 실행 중인 서버에 접근할 수 있고, 호스트 네트워킹을 활성화해 시작한 모든 컨테이너에서 호스트에서 실행 중인 서버에 접근할 수 있습니다. 통신 프로토콜로 TCP와 UDP를 모두 지원합니다.

### 예

다음 명령은 `8000` 포트에서 수신 대기하는 컨테이너에서 netcat을 시작합니다.

```console
$ docker run --rm -it --net=host nicolaka/netshoot nc -lkv 0.0.0.0 8000
```

그러면 호스트에서 `8000` 포트를 사용할 수 있으며 다른 터미널에서 다음 명령으로 연결할 수 있습니다.

```console
$ nc localhost 8000
```

여기에 입력한 내용이 컨테이너가 실행 중인 터미널에 나타납니다.

컨테이너에서 호스트에서 실행 중인 서비스에 접근하려면 다음 명령으로 호스트 네트워킹을 활성화해 컨테이너를 시작합니다.

```console
$ docker run --rm -it --net=host nicolaka/netshoot
```

그런 다음 컨테이너에서 호스트의 서비스(이 예에서는 `80` 포트에서 실행 중인 웹 서버)에 접근하려면 다음과 같이 합니다.

```console
$ nc localhost 80
```

### 제한 사항

- 컨테이너는 호스트의 인터페이스에 직접 접근할 수 없으므로 컨테이너 안의 프로세스는 호스트의 IP 주소에 바인딩할 수 없습니다.
- Docker Desktop의 호스트 네트워크 기능은 계층 4에서 동작합니다. 즉 Linux의 Docker와 달리 TCP나 UDP 아래에서 동작하는 네트워크 프로토콜은 지원되지 않습니다.
- 컨테이너를 호스트와 격리하는 것과 호스트 네트워크에 접근하도록 허용하는 것은 서로 모순되므로 이 기능은 Enhanced Container Isolation을 활성화하면 동작하지 않습니다.
- Linux 컨테이너만 지원됩니다. 호스트 네트워킹은 Windows 컨테이너에서 동작하지 않습니다.

## 사용 예

이 예는 Docker 호스트의 80 포트에 직접 바인딩하는 Nginx 컨테이너를 시작하는 방법을 보여 줍니다. 네트워킹 관점에서는 Nginx가 호스트에서 직접 실행되는 것과 같은 수준의 격리를 제공하지만, 컨테이너는 다른 모든 측면(스토리지, 프로세스 네임스페이스, 사용자 네임스페이스)에서 격리된 상태를 유지합니다.

### 사전 요구 사항

- Docker 호스트에서 80 포트를 사용할 수 있어야 합니다. Nginx가 다른 포트에서 수신 대기하게 하려면 [Nginx 이미지 문서](https://hub.docker.com/_/nginx/)를 참고하세요.
- 호스트 네트워킹 드라이버는 Linux 호스트에서만 동작하며, Docker Desktop 버전 4.34 이상에서는 옵트인 기능으로 제공됩니다.

### 단계

1. 분리된 프로세스로 컨테이너를 만들고 시작합니다. `--rm` 옵션은 컨테이너가 종료되면 제거합니다. `-d` 플래그는 백그라운드에서 시작합니다.

    ```console
    $ docker run --rm -d --network host --name my_nginx nginx
    ```

2. [http://localhost:80/](http://localhost:80/)으로 이동해 Nginx에 접근합니다.

3. 네트워크 스택을 살펴봅니다.

    모든 네트워크 인터페이스를 확인하고 새 인터페이스가 만들어지지 않았는지 확인합니다.

    ```console
    $ ip addr show
    ```

    `netstat`을 사용해 어떤 프로세스가 80 포트에 바인딩되어 있는지 확인합니다. 프로세스를 Docker 데몬 사용자가 소유하므로 `sudo`가 필요합니다.

    ```console
    $ sudo netstat -tulpn | grep :80
    ```

4. 컨테이너를 중지합니다. `--rm` 옵션 때문에 자동으로 제거됩니다.

    ```console
    $ docker container stop my_nginx
    ```

## 다음 단계

- [컨테이너의 관점에서 본 네트워킹](../index.md)에 대해 알아보세요.
- [브리지 네트워크](bridge.md)에 대해 알아보세요.
- [오버레이 네트워크](overlay.md)에 대해 알아보세요.
- [Macvlan 네트워크](macvlan.md)에 대해 알아보세요.
