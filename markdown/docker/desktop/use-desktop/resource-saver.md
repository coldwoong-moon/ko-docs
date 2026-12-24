<!-- 원문: https://docs.docker.com/desktop/use-desktop/resource-saver/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop의 Resource Saver 모드

Resource Saver 모드는 일정 시간 동안 실행 중인 컨테이너가 없으면 Docker Desktop Linux VM을 자동으로 중지하여, 호스트에서 Docker Desktop의 CPU 및 메모리 사용률을 2GB 이상 크게 줄입니다. 기본 시간은 5분으로 설정되어 있지만 필요에 맞게 조정할 수 있습니다.

Resource Saver 모드를 사용하면 Docker Desktop이 유휴 상태일 때 최소한의 시스템 리소스만 사용하므로, 노트북의 배터리를 절약하고 멀티태스킹 환경을 개선할 수 있습니다.

!!! note "Note"

    WSL 통합이 하나라도 활성화되어 있으면 Docker Desktop은 이를 진행 중인 활동으로 간주하며, 유휴 타이머가 만료될 시간이 지나도 Resource Saver 모드로 전환되지 않습니다.

## Resource Saver 구성

Resource Saver는 기본적으로 활성화되어 있지만 **Settings**의 **Resource saver** 섹션으로 이동하여 비활성화할 수 있습니다. 아래와 같이 유휴 타이머를 구성할 수도 있습니다.

제공되는 값이 요구 사항에 맞지 않으면 Docker Desktop `settings-store.json` 파일에서 `autoPauseTimeoutSeconds`를 변경하여, 30초보다 큰 값이라면 어떤 값으로든 다시 구성할 수 있습니다.

- Mac: `~/Library/Group Containers/group.com.docker/settings-store.json`
- Windows: `C:\Users\[USERNAME]\AppData\Roaming\Docker\settings-store.json`
- Linux: `~/.docker/desktop/settings-store.json`

다시 구성한 후 Docker Desktop을 재시작할 필요는 없습니다.

Docker Desktop이 Resource Saver 모드로 전환되면 다음과 같이 됩니다.

- Docker Desktop 상태 표시줄과 시스템 트레이의 Docker 아이콘에
    달 모양 아이콘이 표시됩니다.
- 컨테이너 이미지나 볼륨 나열과 같이 컨테이너를 실행하지 않는 Docker 명령은 반드시 Resource Saver 모드를 종료시키지는 않습니다. Docker Desktop이 불필요하게 Linux VM을 깨우지 않고도 이러한 명령을 처리할 수 있기 때문입니다.

!!! note "Note"

    Docker Desktop은 필요할 때 자동으로 Resource Saver 모드를 종료합니다. Resource Saver를 종료시키는 명령은 Docker Desktop이 Linux VM을 재시작하므로 실행하는 데 시간이 조금 더 걸립니다(약 3~10초). 일반적으로 Mac과 Linux에서는 더 빠르고, Hyper-V를 사용하는 Windows에서는 더 느립니다. Linux VM이 재시작되면 이후의 컨테이너 실행은 평소처럼 즉시 이루어집니다.

## Resource Saver 모드와 Pause 비교

Resource Saver는 이전의 Pause 기능보다 우선순위가 높습니다. 즉, Docker Desktop이 Resource Saver 모드에 있는 동안에는 Docker Desktop을 수동으로 일시 중지할 수 없습니다(Resource Saver가 실제로 Docker Desktop Linux VM을 중지하므로 일시 중지할 의미도 없습니다). 일반적으로 Resource Saver를 비활성화하고 수동 Pause 기능을 사용하는 것보다 Resource Saver를 활성화된 상태로 유지하는 것을 권장합니다. CPU와 메모리를 훨씬 더 많이 절약할 수 있기 때문입니다.

## Windows에서의 Resource Saver 모드

Resource Saver는 WSL을 사용하는 Windows에서 조금 다르게 작동합니다. WSL VM을 중지하는 대신 `docker-desktop` WSL 배포판 안의 Docker Engine만 일시 중지합니다. WSL에서는 모든 WSL 배포판이 하나의 Linux VM을 공유하므로 Docker Desktop이 Linux VM을 중지할 수 없기 때문입니다(즉, WSL Linux VM은 Docker Desktop의 소유가 아닙니다). 따라서 WSL에서 Resource Saver는 CPU 사용률은 줄이지만 Docker의 메모리 사용률은 줄이지 않습니다.

WSL에서 메모리 사용률을 줄이려면 [Docker Desktop WSL 문서](../features/wsl/index.md)에 설명된 대로 WSL의 `autoMemoryReclaim` 기능을 활성화하세요. 마지막으로, Docker Desktop은 WSL에서 Linux VM을 중지하지 않으므로 Resource Saver 모드가 즉시 종료됩니다(종료 지연이 없습니다).
