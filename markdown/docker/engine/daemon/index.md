<!-- 원문: https://docs.docker.com/engine/daemon/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker 데몬 구성 개요

이 페이지에서는 Docker 데몬 `dockerd`를 사용자 지정하는 방법을 보여 줍니다.

!!! note "Note"

    이 페이지는 Docker Engine을 수동으로 설치한 사용자를 위한 것입니다. Docker Desktop을 사용한다면 [설정 페이지](https://docs.docker.com/desktop/settings-and-maintenance/settings/#docker-engine)를 참고하세요.

## Docker 데몬 구성하기

Docker 데몬을 구성하는 방법은 두 가지입니다.

- JSON 구성 파일을 사용합니다. 모든 구성을 한곳에 보관하므로 선호되는 옵션입니다.
- `dockerd`를 시작할 때 플래그를 사용합니다.

같은 옵션을 플래그와 JSON 파일에 모두 지정하지 않는 한 두 옵션을 함께 사용할 수 있습니다. 둘 다 지정하면 Docker 데몬이 시작되지 않고 오류 메시지를 출력합니다.

### 구성 파일

다음 표는 시스템과 데몬 실행 방식에 따라 Docker 데몬이 기본적으로 구성 파일을 찾는 위치를 보여 줍니다.

| OS와 구성 | 파일 위치                              |
| -------------------- | ------------------------------------------ |
| Linux, 일반 설정 | `/etc/docker/daemon.json`                  |
| Linux, 루트리스 모드 | `~/.config/docker/daemon.json`             |
| Windows              | `C:\ProgramData\docker\config\daemon.json` |

루트리스 모드에서 데몬은 `XDG_CONFIG_HOME` 변수를 따릅니다. 이 변수를 설정하면 예상 파일 위치는 `$XDG_CONFIG_HOME/docker/daemon.json`입니다.

시작할 때 `dockerd --config-file` 플래그를 사용해 구성 파일의 위치를 명시적으로 지정할 수도 있습니다.

사용할 수 있는 구성 옵션은 [dockerd 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)에서 알아보세요.

### 플래그를 사용한 구성

Docker 데몬을 수동으로 시작하고 플래그로 구성할 수도 있습니다. 문제를 해결할 때 유용할 수 있습니다.

다음은 앞의 JSON 구성과 같은 구성을 사용해 Docker 데몬을 수동으로 시작하는 예입니다.

```console
$ dockerd --debug \
  --tls=true \
  --tlscert=/var/docker/server.pem \
  --tlskey=/var/docker/serverkey.pem \
  --host tcp://192.168.59.3:2376
```

#### Windows에서 Unix 소켓으로 수신 대기하기

Docker Engine 29.5부터 Windows의 `dockerd`가 Unix 소켓에서 수신 대기하도록 구성할 수 있습니다. 이 설정은 선택 사항입니다. 기본 Windows 엔드포인트는 여전히 `npipe` 이름 있는 파이프입니다.

관리자 권한 PowerShell 세션에서 `dockerd`를 실행합니다.

```powershell
PS C:\> dockerd -H unix://C:/Users/<USER>/docker.sock --group docker-users
```

`<USER>`를 Windows 사용자 프로필 디렉터리의 이름으로 바꿉니다. `--group`이 없으면 Administrators 그룹의 구성원과 `SYSTEM` 계정만 소켓에 접근할 수 있습니다. 여러 사용자나 그룹에 접근 권한을 부여하려면 쉼표로 구분된 목록을 사용합니다.

`--group`으로 접근 권한을 부여할 때는 사용자 프로필 안의 경로를 사용하세요. `C:\` 바로 아래에 만든 소켓은 구성된 사용자와 그룹의 접근을 차단하는 높은 무결성 수준을 상속할 수 있습니다.

같은 소켓을 사용하도록 Docker 클라이언트를 구성합니다.

```powershell
PS C:\> docker -H unix://C:/Users/<USER>/docker.sock info
```

사용할 수 있는 구성 옵션은 [dockerd 레퍼런스 문서](https://docs.docker.com/reference/cli/dockerd/)에서 알아보거나 다음을 실행해 확인하세요.

```console
$ dockerd --help
```

## 데몬 데이터 디렉터리

Docker 데몬은 모든 데이터를 단일 디렉터리에 유지합니다. 이 디렉터리는 컨테이너, 이미지, 볼륨, 서비스 정의, 시크릿을 포함해 Docker와 관련된 모든 것을 추적합니다.

기본적으로 데몬은 다음 위치에 데이터를 저장합니다.

- Linux에서는 `/var/lib/docker`
- Windows에서는 `C:\ProgramData\docker`

[containerd 이미지 저장소](../storage/containerd.md)(Docker Engine 29.0 이상을 새로 설치한 경우의 기본값)를 사용하면 이미지 콘텐츠와 컨테이너 스냅숏이 `/var/lib/containerd`에 저장됩니다. 그 밖의 데몬 데이터(볼륨, configs)는 `/var/lib/docker`에 남습니다.

`overlay2`(업그레이드한 설치의 기본값) 같은 [클래식 스토리지 드라이버](../storage/drivers/index.md)를 사용하면 모든 데이터가 `/var/lib/docker`에 저장됩니다.

### 데이터 디렉터리 위치 구성하기

`data-root` 구성 옵션을 사용해 Docker 데몬이 다른 스토리지 디렉터리를 사용하도록 구성할 수 있습니다.

```json
{
  "data-root": "/mnt/docker-data"
}
```

containerd 이미지 저장소를 사용할 때 `data-root` 옵션은 `/var/lib/containerd`에 저장된 이미지와 컨테이너 데이터에 영향을 주지 않습니다. containerd 스냅숏터의 스토리지 위치를 변경하려면 시스템 containerd 구성 파일을 사용합니다.

```toml title="/etc/containerd/config.toml"
version = 2
root = "/mnt/containerd-data"
```

데몬마다 전용 디렉터리를 사용해야 합니다. 두 데몬이 같은 디렉터리(예: NFS 공유)를 공유하면 문제를 해결하기 어려운 오류가 발생합니다.

## 다음 단계

많은 구체적인 구성 옵션이 Docker 문서 전반에서 다루어집니다. 다음으로 살펴볼 만한 곳은 다음과 같습니다.

- [컨테이너 자동으로 시작하기](../containers/start-containers-automatically.md)
- [Docker 데몬에서 containerd 실행하기](embedded-containerd.md)
- [컨테이너의 자원 제한하기](../containers/resource_constraints.md)
- [스토리지 드라이버 구성하기](../storage/drivers/select-storage-driver.md)
- [컨테이너 보안](../security/index.md)
- [프록시를 사용하도록 Docker 데몬 구성하기](proxy.md)
