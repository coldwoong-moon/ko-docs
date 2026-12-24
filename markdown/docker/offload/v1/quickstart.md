<!-- 원문: https://docs.docker.com/offload/v1/quickstart/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload v1 빠른 시작

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

[Docker Offload v1](core-concepts.md)을 사용하면 로컬 Docker Desktop 도구와 워크플로를 그대로 사용하면서 클라우드에서 컨테이너를 빌드하고 실행할 수 있습니다. 즉, 빌드가 더 빨라지고 클라우드 자원에 접근할 수 있으며 개발 경험이 매끄럽게 이어집니다.

이 빠른 시작에서는 개발자가 Docker Offload v1을 시작하는 데 필요한 단계를 다룹니다.

!!! note "Note"

    조직 소유자가 시작하려면 <a href="https://www.docker.com/pricing/contact-sales/" id="dkr_docs_cs_offload_quickstart" class="link" rel="noopener">영업팀에 문의</a>하여 조직이 Docker Offload v1을 사용하도록 구독해야 합니다. 구독한 후 조직의 개발자에 대한 접근 권한을 관리하는 방법은 [Docker 제품 관리](../../accounts/organization/manage/manage-products.md)를 참고하세요.

## 사전 요구 사항

- [Docker Desktop](../../desktop/index.md)이 설치되어 있어야 합니다. Docker Offload v1의 최신 기능과 개선 사항을 이용하려면 Docker Desktop 최신 버전을 사용하는 것이 좋습니다.
- Docker Business 구독과 Docker Offload v1 구독이 있어야 합니다.

## 1단계: Docker Offload v1 접근 권한 확인하기

Docker Offload v1에 접근하려면 Docker Offload v1을 구독한 조직에 속해 있어야 합니다. 개발자는 Docker Desktop Dashboard 헤더에 Docker Offload 토글이 나타나는지 보고 이를 확인할 수 있습니다.

1. Docker Desktop을 시작하고 로그인합니다.
2. Docker Desktop Dashboard 헤더에서 Docker Offload 토글을 찾습니다.

![Offload 토글](../../../../docker/offload/v1/images/offload-toggle.png.webp)

Docker Offload 토글이 보이면 Docker Offload v1에 접근할 수 있는 것이므로 다음 단계로 진행하면 됩니다. Docker Offload 토글이 보이지 않으면 [Docker Desktop 설정](configuration.md)에서 Docker Offload가 비활성화되어 있는지 확인한 다음, 관리자에게 문의하여 조직이 Docker Offload v1을 구독했고 조직에 접근 권한을 활성화했는지 확인하세요.

## 2단계: Docker Offload v1 시작하기

Docker Offload v1은 CLI 또는 Docker Desktop Dashboard 헤더에서 시작할 수 있습니다. 다음 단계에서는 CLI로 Docker Offload v1을 시작하는 방법을 설명합니다.

1. Docker Desktop을 시작하고 로그인합니다.
2. 터미널을 열고 다음 명령을 실행하여 Docker Offload v1을 시작합니다.

    ```console
    $ docker offload start
    ```

    !!! tip "Tip"

        Docker Offload v1 CLI 명령에 대해 자세히 알아보려면 [Docker Offload CLI 레퍼런스](../../reference/cli/docker/offload/index.md)를 참고하세요.

3. Docker Offload v1에 접근할 수 있는 여러 조직의 구성원이라면 프로필을 선택할 수 있습니다. 사용량은 선택한 프로필의 조직에 연결됩니다.

Docker Offload v1이 시작되면 Docker Desktop Dashboard 헤더에 클라우드 아이콘(![Offload 모드 아이콘](../../../../docker/offload/v1/images/cloud-mode.png))이 보이고 Docker Desktop Dashboard가 보라색으로 나타납니다. 터미널에서 `docker offload status`를 실행하여 Docker Offload v1의 상태를 확인할 수 있습니다.

## 3단계: Docker Offload v1으로 컨테이너 실행하기

Docker Offload v1을 시작하면 Docker Desktop이 로컬 환경과 똑같은 경험을 제공하는 안전한 클라우드 환경에 연결됩니다. 빌드나 컨테이너를 실행하면 원격에서 실행되지만 로컬에서와 똑같이 동작합니다.

Docker Offload v1이 작동하는지 확인하려면 컨테이너를 실행하세요.

```console
$ docker run --rm hello-world
```

Docker Offload v1이 작동하면 터미널 출력에 `Hello from Docker!`가 표시됩니다.

## 4단계: Offload 세션 모니터링하기

Docker Offload v1이 시작되었고 세션을 시작했다면(예: 컨테이너를 실행한 경우), Docker Desktop Dashboard 바닥글의 모래시계 아이콘(![Offload 세션 시간](../../../../docker/offload/v1/images/hourglass-icon.png)) 옆에서 현재 세션 시간의 추정치를 볼 수 있습니다.

또한 Docker Offload v1이 시작된 상태에서는 Docker Desktop Dashboard의 왼쪽 탐색 메뉴에서 **Docker Offload** > **Insights**를 선택하여 자세한 세션 정보를 볼 수 있습니다.

## 5단계: Docker Offload v1 중지하기

Docker Offload v1은 Docker Desktop Dashboard에 주기적으로 나타나는 확인 메시지에 응답하지 않으면 자동으로 [유휴 상태가 됩니다](core-concepts.md#session-management-and-idle-state). Docker Offload v1 세션은 언제든지 중지할 수 있습니다. Docker Offload v1을 중지하려면 다음과 같이 합니다.

```console
$ docker offload stop
```

Docker Offload v1을 중지하면 클라우드 환경이 종료되고 실행 중인 모든 컨테이너와 이미지가 제거됩니다. Docker Offload v1이 5분 동안 유휴 상태일 때도 환경이 종료되고 실행 중인 모든 컨테이너와 이미지가 제거됩니다.

Docker Offload v1을 다시 시작하려면 `docker offload start` 명령을 실행하세요.
