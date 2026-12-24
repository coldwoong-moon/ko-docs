<!-- 원문: https://docs.docker.com/compose/how-tos/production/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로덕션에서 Compose 사용하기

개발 환경에서 Compose로 앱을 정의하면 이 정의를 사용해 CI, 스테이징, 프로덕션 같은 다른 환경에서 애플리케이션을 실행할 수 있습니다.

애플리케이션을 배포하는 가장 쉬운 방법은 개발 환경을 실행하는 것과 비슷하게 단일 서버에서 실행하는 것입니다. 애플리케이션을 확장하려면 Swarm 클러스터에서 Compose 앱을 실행할 수 있습니다.

### 프로덕션에 맞게 Compose 파일 수정하기

앱 구성을 프로덕션에 맞게 준비하려면 변경이 필요할 수 있습니다. 이런 변경에는 다음이 포함될 수 있습니다.

- 코드가 컨테이너 안에 남아 외부에서 변경할 수 없도록 애플리케이션 코드의 볼륨 바인딩 제거하기
- 호스트의 다른 포트에 바인딩하기
- 로그의 상세 수준을 줄이거나 이메일 서버 같은 외부 서비스 설정을 지정하는 등 환경 변수를 다르게 설정하기
- 다운타임을 피하기 위해 [`restart: always`](../../reference/compose-file/services.md#restart) 같은 재시작 정책 지정하기
- 로그 수집기 같은 추가 서비스 더하기

이런 이유로 프로덕션 전용 구성 세부 정보를 담은 추가 Compose 파일(예: `compose.production.yaml`)을 정의하는 것을 고려하세요. 이 구성 파일에는 원본 Compose 파일에서 변경하려는 내용만 포함하면 됩니다. 그런 다음 추가 Compose 파일을 원본 `compose.yaml` 위에 적용해 새 구성을 만듭니다.

두 번째 구성 파일이 있으면 `-f` 옵션으로 사용할 수 있습니다.

```console
$ docker compose -f compose.yaml -f compose.production.yaml up -d
```

더 완전한 예와 다른 옵션은 [여러 Compose 파일 사용하기](multiple-compose-files/index.md)를 참고하세요.

### 변경 사항 배포하기

앱 코드를 변경하면 이미지를 다시 빌드하고 앱의 컨테이너를 다시 만들어야 합니다. `web`이라는 서비스를 다시 배포하려면 다음을 사용합니다.

```console
$ docker compose build web
$ docker compose up --no-deps -d web
```

첫 번째 명령은 `web`의 이미지를 다시 빌드한 다음 `web` 서비스만 중지하고, 파기하고, 다시 만듭니다. `--no-deps` 플래그는 `web`이 의존하는 서비스를 Compose가 함께 다시 만들지 않게 합니다.

### 단일 서버에서 Compose 실행하기

`DOCKER_HOST`, `DOCKER_TLS_VERIFY`, `DOCKER_CERT_PATH` 환경 변수를 적절히 설정하면 Compose로 원격 Docker 호스트에 앱을 배포할 수 있습니다. 자세한 내용은 [미리 정의된 환경 변수](environment-variables/envvars.md)를 참고하세요.

환경 변수를 설정하고 나면 모든 일반 `docker compose` 명령이 추가 구성 없이 동작합니다.

## 다음 단계

- [Compose의 신뢰 모델 익히기](../trust-model.md)
- [여러 Compose 파일 사용하기](multiple-compose-files/index.md)
