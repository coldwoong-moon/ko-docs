<!-- 원문: https://docs.docker.com/extensions/extensions-sdk/guides/use-docker-socket-from-backend/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 확장 백엔드에서 Docker 소켓 사용하기

확장은 SDK를 사용해 프런트엔드에서 직접 Docker 명령을 호출할 수 있습니다.

경우에 따라 백엔드에서 Docker Engine과도 상호 작용하는 것이 유용합니다.

확장 백엔드 컨테이너는 Docker 소켓을 마운트하고 이를 사용해 확장 백엔드 로직에서 Docker Engine과 상호 작용할 수 있습니다. [Docker Engine 소켓](../../../reference/cli/dockerd.md#examples)에 대해 자세히 알아보세요.

하지만 Desktop 가상 머신에 있는 확장 컨테이너에서 Docker 소켓을 마운트할 때는 호스트 파일 시스템의 `/var/run/docker.sock`이 아니라 VM 안의 Docker 소켓을 마운트해야 합니다(호스트의 Docker 소켓을 사용하면 컨테이너에서 권한 문제가 발생할 수 있습니다).

이를 위해 `/var/run/docker.sock.raw`를 사용할 수 있습니다. Docker Desktop은 호스트의 소켓이 아니라 Desktop VM에 있는 소켓을 마운트합니다.

```yaml
services:
  myExtension:
    image: ${DESKTOP_PLUGIN_IMAGE}
    volumes:
      - /var/run/docker.sock.raw:/var/run/docker.sock
```
