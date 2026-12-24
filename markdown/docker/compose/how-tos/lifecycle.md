<!-- 원문: https://docs.docker.com/compose/how-tos/lifecycle/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose에서 수명 주기 훅 사용하기

## 서비스 수명 주기 훅

Docker Compose는 컨테이너를 실행할 때 컨테이너가 시작하고 중지할 때 일어나는 일을 관리하기 위해 두 요소 [ENTRYPOINT와 COMMAND](../../engine/containers/run.md#default-command-and-options)를 사용합니다.

하지만 때로는 컨테이너가 시작된 직후나 중지되기 직전에 실행되는 명령인 수명 주기 훅으로 이런 작업을 따로 처리하는 편이 더 쉬울 수 있습니다.

수명 주기 훅은 보안을 위해 컨테이너 자체를 더 낮은 권한으로 실행하더라도 (루트 사용자로 실행하는 것 같은) 특별한 권한을 가질 수 있어 특히 유용합니다. 즉 컨테이너의 전반적인 보안을 해치지 않으면서 더 높은 권한이 필요한 특정 작업을 수행할 수 있습니다.

### 시작 후 훅

시작 후 훅은 컨테이너가 시작된 뒤에 실행되는 명령이지만, 정확히 언제 실행되는지는 정해져 있지 않습니다. 컨테이너의 `entrypoint`가 실행되는 동안 훅이 실행되는 시점은 보장되지 않습니다.

훅과 컨테이너의 진입점 사이에는 순서 보장이 없으므로, 시작 후 훅은 컨테이너를 외부 시스템에 등록하는 것처럼 애플리케이션이 실행을 시작하기 전에 완료될 필요가 없는 작업에 가장 적합합니다.

다음 예에서는 컨테이너가 시작된 뒤 루트 수준 훅이 내부 서비스 레지스트리에 서비스를 등록합니다. 애플리케이션은 요청을 처리하기 시작하기 전에 등록이 완료되는 것에 의존하지 않습니다.

```yaml
services:
  app:
    image: backend
    user: 1001
    post_start:
      - command: /opt/scripts/register-service.sh
        user: root
```

### 중지 전 훅

중지 전 훅은 (`docker compose down`이나 `Ctrl+C`로 수동으로 중지하는 것 같은) 특정 명령으로 컨테이너가 중지되기 전에 실행되는 명령입니다. 컨테이너가 스스로 중지하거나 갑자기 강제 종료되면 이 훅은 실행되지 않습니다.

중지 전 훅은 컨테이너에 중지 시그널을 보내기 전에 실행되므로, 애플리케이션이 아직 완전히 실행 중일 때 완료해야 하는 동작에 적합합니다.

다음 예에서 훅은 컨테이너가 중지 시그널을 받기 전에 데이터 파일을 백업합니다.

```yaml
services:
  app:
    image: backend
    volumes:
      - data:/data
    pre_stop:
      - command: cp /data/app.db /data/app.db.bak

volumes:
  data: {} # a Docker volume is created with root ownership
```

## 레퍼런스 정보

- [`post_start`](../../reference/compose-file/services.md#post_start)
- [`pre_stop`](../../reference/compose-file/services.md#pre_stop)
