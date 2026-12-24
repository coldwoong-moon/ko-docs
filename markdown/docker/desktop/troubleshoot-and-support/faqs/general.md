<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/faqs/general/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Desktop 일반 FAQ

### Docker Desktop을 오프라인으로 사용할 수 있나요?

예, Docker Desktop을 오프라인으로 사용할 수 있습니다. 하지만 활성 인터넷 연결이 필요한 기능에는 접근할 수 없습니다. 또한 Docker Desktop을 오프라인이나 에어갭 환경에서 사용하는 동안에는 로그인이 필요한 기능이 작동하지 않습니다.

### 원격 Docker Engine API에 연결하려면 어떻게 하나요?

원격 Engine API에 연결하려면 Docker 클라이언트와 개발 도구에 Engine API의 위치를 제공해야 할 수 있습니다.

Mac 및 Windows WSL 2 사용자는 Unix 소켓 `unix:///var/run/docker.sock`을 통해 Docker Engine에 연결할 수 있습니다. Linux용 Docker Desktop은 시스템 전역의 `/var/run/docker.sock` 대신 `~/.docker/desktop/docker.sock`에 있는 [사용자별 소켓](linuxfaqs.md#how-do-i-use-docker-sdks-with-docker-desktop-for-linux)을 사용합니다.

`DOCKER_HOST`와 `DOCKER_CERT_PATH` 환경 변수의 설정을 기대하는 [Apache Maven](https://maven.apache.org/)과 같은 애플리케이션을 사용한다면, Unix 소켓을 통해 Docker 인스턴스에 연결하도록 이 변수들을 지정하세요.

예를 들면 다음과 같습니다.

```console
$ export DOCKER_HOST=unix:///var/run/docker.sock
```

Docker Desktop Windows 사용자는 **명명된 파이프** `npipe:////./pipe/docker_engine` 또는 다음 URL의 **TCP 소켓**을 통해 Docker Engine에 연결할 수 있습니다.
`tcp://localhost:2375`.

자세한 내용은 [Docker Engine API](https://docs.docker.com/reference/api/engine/)를 참고하세요.

### 컨테이너에서 호스트의 서비스에 연결하려면 어떻게 하나요?

호스트의 IP 주소는 바뀔 수 있으며, 네트워크에 접근할 수 없으면 IP 주소가 아예 없습니다.
호스트가 사용하는 내부 IP 주소로 해석되는 특수한 DNS 이름 `host.docker.internal`에 연결하는 것이 좋습니다.

자세한 내용과 예제는 [컨테이너에서 호스트의 서비스에 연결하는 방법](../../features/networking/index.md#connect-a-container-to-a-service-on-the-host)을 참고하세요.

### USB 장치를 컨테이너로 패스스루할 수 있나요?

Docker Desktop은 직접적인 USB 장치 패스스루를 지원하지 않습니다. 하지만 USB over IP를 사용하여 일반적인 USB 장치를 Docker Desktop VM에 연결하고, 이를 다시 컨테이너로 전달할 수 있습니다. 자세한 내용은 [Docker Desktop에서 USB/IP 사용하기](../../features/usbip.md)를 참고하세요.

### Docker Desktop이 프록시 서버를 사용하고 있는지 어떻게 확인하나요?

확인하려면 `httpproxy.log`에 기록된 최신 이벤트를 살펴보세요. 이 파일은 macOS에서는 `~/Library/Containers/com.docker.docker/Data/log/host`, Windows에서는 `%LOCALAPPDATA%/Docker/log/host/`에 있습니다.

다음은 볼 수 있는 내용의 몇 가지 예입니다.

- Docker Desktop이 앱 수준 설정(프록시 모드 manual)을 프록시에 사용하는 경우:

    ```console
    host will use proxy: app settings http_proxy=http://172.211.16.3:3128 https_proxy=http://172.211.16.3:3128
    Linux will use proxy: app settings http_proxy=http://172.211.16.3:3128 https_proxy=http://172.211.16.3:3128
    ```

- Docker Desktop이 시스템 수준 설정(프록시 모드 system)을 프록시에 사용하는 경우:

    ```console
    host will use proxy: static system http_proxy=http://172.211.16.3:3128 https_proxy=http://172.211.16.3:3128 no_proxy=
    Linux will use proxy: static system http_proxy=http://172.211.16.3:3128 https_proxy=http://172.211.16.3:3128 no_proxy=
    ```

- Docker Desktop이 프록시 서버를 사용하도록 구성되지 않은 경우:

    ```console
    host will use proxy: disabled
    Linux will use proxy: disabled
    ```

- Docker Desktop이 앱 수준 설정(프록시 모드 manual)과 PAC 파일을 사용하도록 구성된 경우:

    ```console
    using a proxy PAC file: http://127.0.0.1:8081/proxy.pac
    host will use proxy: app settings from PAC file http://127.0.0.1:8081/proxy.pac
    Linux will use proxy: app settings from PAC file http://127.0.0.1:8081/proxy.pac
    ```

- 구성된 프록시 서버를 사용하는 연결 요청:

    ```console
    CONNECT desktop.docker.com:443: host connecting via static system HTTPS proxy http://172.211.16.3:3128
    ```

### 회사 프록시 환경에서 Kubernetes가 \"Starting\" 상태에 멈춰 있는 이유는 무엇인가요?

머신에 `HTTP_PROXY` 또는 `HTTPS_PROXY` 환경 변수가 설정되어 있고 `NO_PROXY`에 `kubernetes.docker.internal`이 포함되어 있지 않으면, Kubernetes API 서버로 보내는 요청이 로컬 클러스터 대신 프록시로 갑니다. Docker Desktop의 `kubeconfig`는 서버 주소로 `kubernetes.docker.internal`을 사용합니다. 프록시는 이 주소에 도달할 수 없어 `502 Bad Gateway`나 `Forbidden`과 같은 오류를 반환합니다. IP 주소 `127.0.0.1`은 절대 프록시를 거치지 않으므로 클러스터에 직접 연결하면 작동합니다.

다음과 같은 증상이 나타날 수 있습니다.

- Docker Desktop에 **Starting - waiting for node to be ready**가 표시되고 끝나지
    않습니다.
- `kubectl get nodes`가
    `Get "https://kubernetes.docker.internal:6443/...": Bad Gateway` 또는
    `Forbidden`과 같은 오류로 실패합니다.
- 클러스터는 실행 중입니다. `docker ps`에 컨트롤 플레인 컨테이너가 실행 중으로 표시됩니다.

프록시가 원인인지 확인하려면 PowerShell에서 다음 명령을 실행하세요.

```powershell
Get-ChildItem Env: | Where-Object Name -match 'proxy'
curl.exe -vk https://kubernetes.docker.internal:6443/version
curl.exe -vk --noproxy "*" https://kubernetes.docker.internal:6443/version
```

프록시가 원인이라면 두 번째 명령은 `502` 상태를 반환하고, 세 번째 명령은 `200`과 함께 Kubernetes 버전을 JSON으로 반환합니다.

문제를 해결하려면 `NO_PROXY`에 `kubernetes.docker.internal`을 추가하세요. 다음 명령은 현재 사용자의 `NO_PROXY`를 설정합니다. 기존 값을 대체하므로 기존 항목도 목록에 포함하세요.

```powershell
[Environment]::SetEnvironmentVariable('NO_PROXY','localhost,127.0.0.1,.example.com,kubernetes.docker.internal,.docker.internal','User')
```

### 관리자 권한 없이 Docker Desktop을 실행하려면 어떻게 하나요?

Docker Desktop은 설치할 때만 관리자 권한이 필요합니다. 설치한 후에는 실행하는 데 관리자 권한이 필요하지 않습니다. 하지만 관리자가 아닌 사용자가 Docker Desktop을 실행하려면 특정 설치 프로그램 플래그를 사용하여 설치하고 플랫폼마다 다른 특정 사전 요구 사항을 충족해야 합니다.

=== "Mac"

    Mac에서 관리자 권한 없이 Docker Desktop을 실행하려면 명령줄을 통해 설치하고 `--user=<userid>` 설치 프로그램 플래그를 전달하세요.

    ```console
    $ /Applications/Docker.app/Contents/MacOS/install --user=<userid>
    ```

    그런 다음 지정한 사용자 ID로 머신에 로그인하여 Docker Desktop을 실행할 수 있습니다.

    !!! note "Note"

        Docker Desktop을 실행하기 전에 `~/Library/Group Containers/group.com.docker/` 디렉터리에 `settings-store.json` 파일이 이미 있으면, **Finish**를 선택할 때 관리자 권한을 요청하는 **Finish setting up Docker Desktop** 창이 표시됩니다. 이를 방지하려면 애플리케이션을 실행하기 전에 이전 설치에서 남은 `settings-store.json` 파일을 삭제하세요.

=== "Windows"

    !!! note "Note"

        WSL 2 백엔드를 사용한다면 먼저 WSL 2의 [최소 요구 버전](../../features/wsl/best-practices.md)을 충족하는지 확인하세요. 충족하지 않으면 먼저 WSL 2를 업데이트하세요.

    Windows에서 관리자 권한 없이 Docker Desktop을 실행하려면 명령줄을 통해 설치하고 `--always-run-service` 설치 프로그램 플래그를 전달하세요.

    ```console
    $ "Docker Desktop Installer.exe" install --always-run-service
    ```
