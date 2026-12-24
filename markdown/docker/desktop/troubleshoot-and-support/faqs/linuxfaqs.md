<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/faqs/linuxfaqs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Linux용 Docker Desktop FAQ

### Linux용 Docker Desktop은 왜 VM을 실행하나요?

Linux용 Docker Desktop은 다음과 같은 이유로 가상 머신(VM)을 실행합니다.

1. Docker Desktop이 플랫폼 간에 일관된 경험을 제공하도록 하기 위해서입니다.

    조사 과정에서 사용자가 Linux용 Docker Desktop을 원하는 이유로 가장 자주 언급한 것은 모든 주요 운영 체제에서 기능이 동등한 일관된 Docker Desktop 경험을 보장하는 것이었습니다. VM을 활용하면 Linux 사용자의 Docker Desktop 경험이 Windows 및 macOS 사용자의 경험과 거의 일치하게 됩니다.

2. 새로운 커널 기능을 활용하기 위해서입니다.

    Docker가 VM 안의 커널과 OS를 제어하므로, Docker는 의도적으로 머신 OS의 LTS 버전을 고수하는 사용자를 포함한 모든 사용자에게 새로운 기능을 즉시 배포할 수 있습니다.

3. 보안을 강화하기 위해서입니다.

    컨테이너 이미지의 취약점은 호스트 환경에 보안 위험을 초래합니다. 알려진 취약점에 대한 검증이 보장되지 않는 비공식 이미지가 많이 있습니다. 악의적인 사용자는 공개 레지스트리에 이미지를 푸시하고 다양한 방법으로 사용자를 속여 이미지를 풀하고 실행하게 할 수 있습니다. root 권한을 얻은 악성 코드가 호스트에 접근하지 못하고 VM 환경 안에 제한되므로 VM 접근 방식은 이러한 위협을 완화합니다.

    루트리스 Docker를 실행하지 않는 이유는 무엇일까요? 이 방식은 root 사용자에 대한 접근을 표면적으로 제한하여 "top"에서 모든 것이 더 안전해 보인다는 이점이 있지만, 비특권 사용자가 자신의 사용자 네임스페이스에서 `CAP_SYS_ADMIN`을 얻어 비특권 사용자가 사용할 것을 예상하지 않은 커널 API에 접근할 수 있게 하므로 [취약점](https://www.openwall.com/lists/oss-security/2022/01/18/7)이 발생합니다.

4. 성능에 미치는 영향을 최소화하면서 기능 동등성과 강화된 보안의 이점을 제공하기 위해서입니다.

    Linux용 Docker Desktop이 사용하는 VM은 가상 머신이 호스트에 있는 디렉터리 트리에 접근할 수 있게 해 주는 공유 파일 시스템인 [`VirtioFS`](https://virtio-fs.gitlab.io)를 사용합니다. Docker의 내부 벤치마크에 따르면 VM에 리소스를 적절히 할당하면 VirtioFS로 네이티브에 가까운 파일 시스템 성능을 얻을 수 있습니다.

    이에 따라 Linux용 Docker Desktop에서는 VM이 사용할 수 있는 기본 메모리가 조정되어 있습니다. Docker Desktop의 **Settings** > **Resources** 탭에 있는 **Memory** 슬라이더를 사용하여 이 설정을 필요에 맞게 조정할 수 있습니다.

### 파일 공유를 활성화하려면 어떻게 하나요?

Linux용 Docker Desktop은 호스트와 Docker Desktop VM 간의 파일 공유를 활성화하는 기본 메커니즘으로 [VirtioFS](https://virtio-fs.gitlab.io/)를 사용합니다. PHP/JS 프로젝트처럼 바인드 마운트를 많이 사용하는 워크로드를 위한 더 빠른 캐시 기반 대안인 동기화된 파일 공유도 Pro, Team, Business 구독이 있으면 Linux에서 사용할 수 있습니다. 자세한 내용은 [파일 공유](../../settings-and-maintenance/settings.md#file-sharing)/desktop/settings-and-maintenance/settings/#file-sharing을 참고하세요.

### Linux용 Docker Desktop에서 Docker SDK를 사용하려면 어떻게 하나요?

Linux용 Docker Desktop은 시스템 전역의 `/var/run/docker.sock` 대신 `~/.docker/desktop/docker.sock`에 있는 사용자별 소켓을 사용합니다. Docker CLI는 `desktop-linux` 컨텍스트를 통해 이를 자동으로 처리하지만, Docker SDK와 Docker 데몬에 직접 연결하는 기타 도구에는 `DOCKER_HOST` 환경 변수도 설정해야 합니다.

`DOCKER_HOST`를 설정하지 않으면 SDK는 `/var/run/docker.sock`에 연결을 시도하고 다음과 같은 오류로 실패합니다.

```text
Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?
```

이 문제를 해결하려면 SDK 기반 애플리케이션을 실행하기 전에 `DOCKER_HOST` 환경 변수를 설정하세요.

```console
export DOCKER_HOST=unix://$HOME/.docker/desktop/docker.sock
```

또는 `desktop-linux` 컨텍스트에서 동적으로 가져올 수 있습니다.

```console
export DOCKER_HOST=$(docker context inspect desktop-linux --format '{{ .Endpoints.docker.Host }}')
```

영구적으로 적용하려면 셸 프로필(`~/.bashrc`, `~/.zshrc` 또는 유사한 파일)에 export 명령을 추가하세요.

```console
echo 'export DOCKER_HOST=unix://$HOME/.docker/desktop/docker.sock' >> ~/.bashrc
```

### Docker Desktop은 Linux 컨테이너를 어디에 저장하나요?

Docker Desktop은 Linux 컨테이너와 이미지를 Linux 파일 시스템에 있는 하나의 큰 "디스크 이미지" 파일에 저장합니다. 이는 일반적으로 컨테이너와 이미지를 호스트 파일 시스템의 `/var/lib/docker` 디렉터리에 저장하는 Linux의 Docker와 다릅니다.

#### 디스크 이미지 파일은 어디에 있나요?

디스크 이미지 파일의 위치를 찾으려면 Docker Desktop Dashboard에서 **Settings**를 선택한 다음 **VM resources**를 선택하세요.

디스크 이미지의 최대 크기와 디스크 이미지가 실제로 사용하는 공간도 표시됩니다. 다른 도구는 파일의 공간 사용량을 실제 파일 크기가 아니라 최대 파일 크기로 표시할 수 있습니다.

##### 파일이 너무 크면 어떻게 하나요?

디스크 이미지 파일이 너무 크면 다음을 수행할 수 있습니다.

- 더 큰 드라이브로 이동하기
- 불필요한 컨테이너와 이미지 삭제하기
- 파일의 최대 허용 크기 줄이기

##### 파일을 더 큰 드라이브로 이동하려면 어떻게 하나요?

디스크 이미지 파일을 다른 위치로 이동하려면 다음과 같이 합니다.

1. **Settings**를 선택한 다음 **VM resources**를 선택합니다.

2. **Disk image location** 섹션에서 **Browse**를 선택하고 디스크 이미지의 새 위치를 선택합니다.

3. 변경 사항을 적용하려면 **Apply**를 선택합니다.

파일 관리자를 사용하여 파일을 직접 이동하지 마세요. Docker Desktop이 파일을 추적하지 못하게 될 수 있습니다.

##### 불필요한 컨테이너와 이미지를 삭제하려면 어떻게 하나요?

불필요한 컨테이너와 이미지가 있는지 확인하세요. 다음을 실행하면 자세한 공간 사용 정보를 볼 수 있습니다.

```console
$ docker system df -v
```

또는 이미지 목록을 표시하려면 다음을 실행합니다.

```console
$ docker image ls
```

컨테이너 목록을 표시하려면 다음을 실행합니다.

```console
$ docker container ls -a
```

불필요한 객체가 많다면 다음 명령을 실행합니다.

```console
$ docker system prune
```

이 명령은 중지된 모든 컨테이너, 사용하지 않는 네트워크, 댕글링 이미지, 빌드 캐시를 제거합니다.

디스크 이미지 파일의 형식에 따라 호스트에서 공간을 회수하는 데 몇 분이 걸릴 수 있습니다.

- 파일 이름이 `Docker.raw`인 경우: 몇 초 안에 호스트의 공간이 회수됩니다.
- 파일 이름이 `Docker.qcow2`인 경우: 몇 분 후 백그라운드 프로세스가 공간을 확보합니다.

공간은 이미지를 삭제할 때만 확보됩니다. 실행 중인 컨테이너 안에서 파일을 삭제해도 공간이 자동으로 확보되지는 않습니다. 언제든지 공간 회수를 시작하려면 다음 명령을 실행하세요.

```console
$ docker run --privileged --pid=host docker/desktop-reclaim-space
```

많은 도구가 실제 파일 크기가 아니라 최대 파일 크기를 보고한다는 점에 유의하세요.
터미널에서 호스트에 있는 파일의 실제 크기를 조회하려면 다음을 실행합니다.

```console
$ cd ~/.docker/desktop/vms/0/data
$ ls -klsh Docker.raw
2333548 -rw-r--r--@ 1 username  username    64G Dec 13 17:42 Docker.raw
```

이 예에서 디스크의 실제 크기는 `2333548` KB이고 디스크의 최대 크기는 `64` GB입니다.

##### 파일의 최대 크기를 줄이려면 어떻게 하나요?

디스크 이미지 파일의 최대 크기를 줄이려면 다음과 같이 합니다.

1. Docker Desktop Dashboard에서 **Settings**를 선택한 다음 **VM resources**를 선택합니다.

2. **Disk image size** 섹션에는 디스크 이미지의 최대 크기를 변경할 수 있는 슬라이더가 있습니다. 슬라이더를 조정하여 더 낮은 제한을 설정합니다.

3. **Apply**를 선택합니다.

최대 크기를 줄이면 현재 디스크 이미지 파일이 삭제되므로 모든 컨테이너와 이미지가 손실됩니다.
