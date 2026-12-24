<!-- 원문: https://docs.docker.com/desktop/setup/install/mac-permission-requirements/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mac용 Docker Desktop의 권한 요구 사항 이해하기

이 페이지에는 Mac에서 Docker Desktop을 실행하고 설치하기 위한 권한 요구 사항에 대한 정보가 있습니다.

또한 호스트에서 `root` 접근 권한을 갖는 것과 달리 컨테이너를 `root`로 실행하는 것이 무엇을 의미하는지 명확히 설명합니다.

Mac용 Docker Desktop은 보안을 염두에 두고 설계되었습니다. 관리자 권한은 반드시 필요한 경우에만 요구됩니다.

## 권한 요구 사항

Mac용 Docker Desktop은 비특권 사용자로 실행됩니다. 하지만 Docker Desktop은 다음과 같은 제한된 특권 구성을 수행하기 위해 특정 기능이 필요합니다.

- `/usr/local/bin`에 [심볼릭 링크 설치하기](#installing-symlinks).
- `/etc/hosts`에 [`localhost`와 `kubernetes.docker.internal`이 정의되어 있는지 확인하기](#ensuring-localhost-and-kubernetesdockerinternal-are-defined). 일부 오래된 macOS 설치에는 `/etc/hosts`에 `localhost`가 없어 Docker가 실패합니다. DNS 이름 `kubernetes.docker.internal`을 정의하면 Docker가 Kubernetes 컨텍스트를 컨테이너와 공유할 수 있습니다.
- 1024보다 작은 [특권 포트 바인딩하기](#binding-privileged-ports). 특권 포트(1024 미만의 포트)는 일반적으로 보안 경계로 사용되지 않지만, 운영 체제는 여전히 비특권 프로세스가 이 포트에 바인딩하지 못하게 하므로 `docker run -p 127.0.0.1:80:80 docker/getting-started`와 같은 명령이 작동하지 않습니다. (버전 4.88 이하에 적용됩니다).
- 개발자에게 읽기 전용인 Registry Access Management 정책을 안전하게 캐시하기. (버전 4.88 이하에 적용됩니다).

특권 접근이 필요한 경우 **Settings**의 **Advanced** 페이지를 통해 부여합니다. 버전 4.88 이하에서는 설치 중에 부여합니다.

**Advanced** 페이지에서 다음을 활성화할 수 있습니다.

- 시스템 또는 사용자 디렉터리 중 Docker CLI 도구의 위치
- 기본 Docker 소켓

로컬 관리자 접근이 금지된 경우처럼 보안 요구 사항이 높은 환경에서 작업한다면, 특권 접근을 부여하지 않도록 이러한 설정을 기본값으로 둘 수 있습니다.

구성하는 고급 설정에 따라 비밀번호를 입력하여 확인해야 합니다.

### 심볼릭 링크 설치하기

Docker 바이너리는 기본적으로 `/Applications/Docker.app/Contents/Resources/bin`에 설치됩니다. 기본적으로 Docker Desktop은 `$HOME/.docker/bin`에 바이너리의 심볼릭 링크를 만들며, 이 디렉터리는 터미널의 `PATH`에 자동으로 추가됩니다.

**Settings**의 **Advanced** 페이지에서 심볼릭 링크 위치를 `/usr/local/bin`으로 변경할 수 있습니다. 비특권 사용자가 `/usr/local/bin`에 쓸 수 없는 경우, Docker Desktop은 그곳에 Docker 바이너리의 심볼릭 링크를 만들기 전에 이 선택을 확인하는 인증을 요구합니다.

**Settings**의 **Advanced** 페이지에서 `/var/run/docker.sock` 심볼릭 링크 설치를 활성화하는 옵션도 제공됩니다. 이 심볼릭 링크를 만들면 기본 Docker 소켓 경로에 의존하는 다양한 Docker 클라이언트가 추가 변경 없이 작동합니다.

`/var/run`은 tmpfs로 마운트되므로 Docker 소켓에 대한 심볼릭 링크를 포함한 내용이 다시 시작할 때 삭제됩니다. 다시 시작한 후에도 Docker 소켓이 존재하도록 Docker Desktop은 `ln -s -f /Users/<user>/.docker/run/docker.sock /var/run/docker.sock`을 실행하여 심볼릭 링크를 만드는 `launchd` 시작 작업을 설정합니다. 이렇게 하면 시작할 때마다 심볼릭 링크를 만들라는 메시지가 표시되지 않습니다. 이 옵션을 활성화하지 않으면 심볼릭 링크와 시작 작업이 만들어지지 않으며, 사용하는 클라이언트에서 `DOCKER_HOST` 환경 변수를 `/Users/<user>/.docker/run/docker.sock`으로 명시적으로 설정해야 할 수 있습니다. Docker CLI는 현재 컨텍스트에 의존하여 소켓 경로를 가져오며, 현재 컨텍스트는 Docker Desktop이 시작될 때 `desktop-linux`로 설정됩니다.

### `localhost`와 `kubernetes.docker.internal`이 정의되어 있는지 확인하기

localhost가 `127.0.0.1`로 해석되는지, 그리고 Kubernetes를 사용하는 경우 `kubernetes.docker.internal`이 `127.0.0.1`로 해석되는지 확인하는 것은 사용자의 책임입니다.

### 특권 포트 바인딩하기

특권 포트 매핑은 설치 중에(버전 4.88.0 이하) 또는 설치 후 **Settings**의 **Advanced** 페이지에서 활성화할 수 있습니다. Docker Desktop은 이 선택을 확인하기 위한 인증을 요구합니다.

버전 4.97 이상에서는 Docker Desktop이 특권 포트를 직접 바인딩하며 인증이 필요하지 않습니다. 기본적으로 특권 포트는 `127.0.0.1`과 같은 루프백 주소를 통해서만 도달할 수 있습니다. 루프백이 아닌 특정 IP 주소에 특권 포트를 게시하면(예: `-p 192.168.1.10:80:80`) 오류와 함께 실패합니다.

로컬 네트워크의 다른 머신에 특권 포트를 노출하려면 **Settings** > **Advanced**로 이동하여 **Allow privileged port forwarding to external machines**를 선택하세요.

## 로컬 네트워크 권한

컨테이너가 로컬 네트워크의 장치에 도달하려면 Docker Desktop에 macOS **Local Network** 권한이 필요합니다. **System Settings** > **Privacy & Security** > **Local Network**에서 확인할 수 있습니다. [컨테이너가 로컬 네트워크의 장치에 도달할 수 없음](../../troubleshoot-and-support/troubleshoot/topics.md#containers-cant-reach-devices-on-my-local-network)을 참고하세요.

## 명령줄에서 설치하기

특권 구성은 [install 명령](mac-install.md#install-from-the-command-line)의 `--user` 플래그를 사용하여 설치 중에 적용됩니다. 이 경우 Docker Desktop을 처음 실행할 때 root 권한을 부여하라는 메시지가 표시되지 않습니다. 구체적으로 `--user` 플래그는 다음을 수행합니다.

- 이전 `com.docker.vmnetd`가 있으면 제거합니다.
- 심볼릭 링크를 설정합니다.
- `localhost`가 `127.0.0.1`로 해석되도록 합니다.

이 방식의 한계는 머신당 하나의 사용자 계정, 즉 `-–user` 플래그에 지정된 계정만 Docker Desktop을 실행할 수 있다는 것입니다.

## 특권 헬퍼(버전 4.88 이하)

특권 포트를 바인딩하거나 Registry Access Management 정책을 캐시하는 경우처럼 특권 헬퍼가 필요한 제한된 상황에서, 특권 헬퍼는 `launchd`에 의해 시작되며 앞서 설명한 대로 런타임에 비활성화하지 않는 한 백그라운드에서 실행됩니다. Docker Desktop 백엔드는 Unix 도메인 소켓 `/var/run/com.docker.vmnetd.sock`을 통해 특권 헬퍼와 통신합니다. 특권 헬퍼가 수행하는 기능은 다음과 같습니다.

- 1024보다 작은 특권 포트를 바인딩합니다.
- 개발자에게 읽기 전용인 Registry Access Management 정책을 안전하게 캐시합니다.
- 특권 헬퍼를 제거합니다.

특권 헬퍼 프로세스는 `launchd` 프로세스를 제거하는 것과 같은 방법으로 제거합니다.

```console
$ ps aux | grep vmnetd
root             28739   0.0  0.0 34859128    228   ??  Ss    6:03PM   0:00.06 /Library/PrivilegedHelperTools/com.docker.vmnetd
user             32222   0.0  0.0 34122828    808 s000  R+   12:55PM   0:00.00 grep vmnetd

$ sudo launchctl unload -w /Library/LaunchDaemons/com.docker.vmnetd.plist
Password:

$ ps aux | grep vmnetd
user             32242   0.0  0.0 34122828    716 s000  R+   12:55PM   0:00.00 grep vmnetd

$ rm /Library/LaunchDaemons/com.docker.vmnetd.plist

$ rm /Library/PrivilegedHelperTools/com.docker.vmnetd
```

## 백엔드 헬퍼 소켓

Docker Desktop 백엔드 프로세스(`com.docker.backend`)는 Docker Desktop을 실행하는 과정에서 헬퍼 프로세스를 포크하고 실행하기 위해 내부 헬퍼 소켓(`~/Library/Containers/com.docker.docker/Data/forkexecd.sock`)을 사용합니다.

이 소켓은 `root`로 실행되지 않으며 상승된 권한을 부여하지 않습니다. Docker Desktop을 실행하는 것과 같은 macOS 사용자가 소유하고 그 사용자만 접근할 수 있으며, Docker Desktop의 애플리케이션 컨테이너 안에 있습니다.

## Linux VM 안에서 root로 실행되는 컨테이너

Docker Desktop을 사용하면 Docker 데몬과 컨테이너가 Docker가 관리하는 경량 Linux VM에서 실행됩니다. 따라서 컨테이너는 기본적으로 `root`로 실행되지만 이것이 Mac 호스트 머신에 대한 `root` 접근 권한을 부여하지는 않습니다. Linux VM은 보안 경계 역할을 하며 호스트에서 접근할 수 있는 리소스를 제한합니다. 호스트에서 Docker 컨테이너로 바인드 마운트된 모든 디렉터리는 원래 권한을 그대로 유지합니다.

## Enhanced Container Isolation

또한 Docker Desktop은 Business 고객만 사용할 수 있는 [Enhanced Container Isolation 모드](../../enterprise/hardened-desktop/enhanced-container-isolation/index.md)(ECI)를 지원하며, 이는 개발자 워크플로에 영향을 주지 않으면서 컨테이너의 보안을 한층 강화합니다.

ECI는 모든 컨테이너를 Linux 사용자 네임스페이스 안에서 자동으로 실행하므로, 컨테이너의 root가 Docker Desktop VM 안의 비특권 사용자로 매핑됩니다. ECI는 이 기법과 기타 고급 기법을 사용하여 Docker Desktop Linux VM 내 컨테이너의 보안을 한층 강화하고, VM 안에서 실행 중인 Docker 데몬과 다른 서비스로부터 컨테이너를 더욱 격리합니다.
