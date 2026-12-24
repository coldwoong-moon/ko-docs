<!-- 원문: https://docs.docker.com/desktop/settings-and-maintenance/backup-and-restore/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 데이터를 백업하고 복원하는 방법

이 절차를 사용하여 이미지와 컨테이너 데이터를 백업하고 복원하세요. VM 디스크를 재설정하거나, Docker 환경을 새 컴퓨터로 옮기거나, 실패한 Docker Desktop 업데이트 또는 설치에서 복구하려는 경우에 유용합니다.

!!! important "Important"

    볼륨이나 바인드 마운트를 사용하여 컨테이너 데이터를 저장한다면 컨테이너를 백업할 필요가 없을 수 있습니다. 하지만 재설치 후 같은 구성으로 컨테이너를 다시 만들려면 컨테이너를 만들 때 사용한 옵션을 기억해 두거나 [Docker Compose 파일](../../reference/compose-file/index.md)을 사용하세요.

## Docker Desktop이 정상적으로 작동하는 경우

### 데이터 저장하기

1. [`docker container commit`](../../reference/cli/docker/container/commit.md)으로 컨테이너를 이미지로 커밋합니다.

    컨테이너를 커밋하면 파일 시스템 변경 사항과 레이블, 환경 변수 같은 일부 컨테이너 구성이 로컬 이미지로 저장됩니다. 환경 변수에는 비밀번호나 프록시 인증과 같은 민감한 정보가 포함될 수 있으므로, 결과 이미지를 레지스트리에 푸시할 때 주의하세요.

    또한 컨테이너에 연결된 볼륨의 파일 시스템 변경 사항은 이미지에 포함되지 않으므로 별도로 백업해야 합니다.

    데이터베이스와 같은 컨테이너 데이터를 저장하는 데 [명명된 볼륨](../../engine/storage/index.md#more-details-about-mount-types)을 사용했다면, 스토리지 섹션의 [데이터 볼륨 백업, 복원, 마이그레이션](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes) 페이지를 참고하세요.

1. [`docker push`](../../reference/cli/docker/image/push.md)를 사용하여 로컬에서 빌드한
    이미지 중 보관하려는 이미지를 [Docker Hub 레지스트리](../../docker-hub/index.md)에 푸시합니다.

    !!! tip "Tip"

        이미지에 민감한 콘텐츠가 포함되어 있다면 [저장소 공개 범위를 비공개로 설정](../../docker-hub/repos/index.md)하세요.

    또는 [`docker image save -o images.tar image1 [image2 ...]`](../../reference/cli/docker/image/save.md)를 사용하여 보관하려는 이미지를 로컬 `.tar` 파일로 저장합니다.

데이터를 백업한 후에는 현재 버전의 Docker Desktop을 제거하고 [다른 버전을 설치](https://docs.docker.com/desktop/release-notes/)하거나 Docker Desktop을 공장 기본값으로 재설정할 수 있습니다.

### 데이터 복원하기

1. 이미지를 로드합니다.

    - Docker Hub에 푸시한 경우:

        ```console
        $ docker pull <my-backup-image>
        ```

    - `.tar` 파일로 저장한 경우:

        ```console
        $ docker image load -i images.tar
        ```

1. 필요하면 [`docker run`](../../reference/cli/docker/container/run.md) 또는
    [Docker Compose](../../compose/index.md)를 사용하여 컨테이너를 다시 만듭니다.

볼륨 데이터를 복원하려면 [데이터 볼륨 백업, 복원, 마이그레이션](../../engine/storage/volumes.md#back-up-restore-or-migrate-data-volumes)을 참고하세요.

## Docker Desktop이 시작되지 않거나 Docker Desktop VM 전체를 백업하려는 경우

Docker Desktop을 실행할 수 없어 재설치해야 한다면 디스크에서 직접 VM 디스크와 이미지 데이터를 백업할 수 있습니다. 이러한 파일을 백업하기 전에 Docker Desktop을 완전히 중지해야 합니다.

!!! note "Note"

    아래 경로는 기본 위치입니다. **Disk image location** 설정(**Settings** > **Resources** > **Advanced**)을 사용자 지정했다면 구성한 위치의 파일을 대신 백업하세요.

=== "Windows"

    Windows용 Docker Desktop은 사용하는 백엔드에 따라 서로 다른 위치에 VM 데이터를 저장합니다. **Settings** > **General** > **Choose Virtual Machine Manager (VMM)**에서 어떤 백엔드를 사용하는지 확인하세요.

    1. Docker 컨테이너/이미지를 백업합니다.

        WSL 2의 경우 다음 파일을 백업합니다.

        ```console
        %LOCALAPPDATA%\Docker\wsl\disk\docker_data.vhdx
        ```

        WSL Linux 배포판(Ubuntu, Alpine 등)을 실행 중이라면 [Microsoft의 가이드](https://learn.microsoft.com/en-us/windows/wsl/export-import)를 사용하여 별도로 백업하세요.

        Hyper-V의 경우 다음 파일을 백업합니다.

        ```console
        %ProgramData%\DockerDesktop\vm-data\DockerDesktop.vhdx
        ```

        Docker VMM의 경우 다음 파일을 백업합니다.

        ```console
        %LOCALAPPDATA%\Docker\vm-data\DockerDesktop.vhdx
        ```

    1. 백업을 안전한 위치에 복사합니다.

    1. Docker Desktop을 재설치한 후 `.vhdx` 파일을 백엔드에 해당하는 같은 위치에 복원하고, 필요하면 WSL 배포판을 다시 가져옵니다.

=== "Mac"

    1. Docker 컨테이너/이미지를 백업합니다.

        다음 파일을 백업합니다.

        ```console
        ~/Library/Containers/com.docker.docker/Data/vms/0/data/Docker.raw
        ```

        안전한 위치에 복사합니다.

        !!! tip "Tip"

            Time Machine 백업에 Docker Desktop 데이터를 포함하려면 Time Machine 백업 구성에서 `~/Library/Containers/com.docker.docker` 디렉터리가 제외되어 있지 않은지 확인하세요.

    1. 복원합니다.

        Docker Desktop을 재설치한 후 `Docker.raw`를 같은 위치에 복원합니다.

=== "Linux"

    1. Docker 컨테이너/이미지를 백업합니다.

        다음 파일을 백업합니다.

        ```console
        ~/.docker/desktop/vms/0/data/Docker.raw
        ```

        안전한 위치에 복사합니다.

    1. 복원합니다.

        Docker Desktop을 재설치한 후 `Docker.raw`를 같은 위치에 복원합니다.
