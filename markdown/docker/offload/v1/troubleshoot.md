<!-- 원문: https://docs.docker.com/offload/v1/troubleshoot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload v1 문제 해결

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

Docker Offload v1에는 다음이 필요합니다.

- 인증
- 활성 인터넷 연결
- Docker Cloud로 가는 트래픽을 차단하는 제한적인 프록시나 방화벽이 없을 것
- Docker Offload v1 접근 권한
- Docker Desktop

Docker Desktop은 Docker Offload v1을 사용하여 빌드와 컨테이너를 모두 클라우드에서 실행합니다. 빌드나 컨테이너가 실행되지 않거나, 로컬로 폴백하거나, 세션 오류를 보고하면 다음 단계에 따라 문제를 해결하세요.

`docker offload start`가 Docker Offload v1에 접근할 수 없다고 보고하거나 설정에서 Docker Offload를 활성화하라고 안내하면, **Enable Docker Offload** 설정과 구독이 어떻게 상호 작용하는지 [Docker Offload 명령이 오류를 보고하는 경우](../troubleshoot.md#docker-offload-commands-report-an-error)에서 확인하세요.

1. Docker Desktop에서 Docker Offload가 활성화되어 있는지 확인합니다.

    1. Docker Desktop을 열고 로그인합니다.
    2. **Settings** > **Docker Offload**로 이동합니다.
    3. **Enable Docker Offload**가 켜져 있는지 확인합니다.

2. 다음 명령을 사용하여 연결이 활성 상태인지 확인합니다.

    ```console
    $ docker offload status
    ```

3. 자세한 정보를 얻으려면 다음 명령을 실행합니다.

    ```console
    $ docker offload diagnose
    ```

4. 연결되어 있지 않으면 새 세션을 시작합니다.

    ```console
    $ docker offload start
    ```

5. `docker login`으로 인증을 확인합니다.

6. 필요하면 로그아웃했다가 다시 로그인할 수 있습니다.

    ```console
    $ docker logout
    $ docker login
    ```

7. 사용량을 확인합니다. 자세한 내용은 [Docker Offload v1 사용량](usage.md)을 참고하세요.
