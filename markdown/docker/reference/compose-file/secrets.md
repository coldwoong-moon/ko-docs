<!-- 원문: https://docs.docker.com/reference/compose-file/secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 시크릿

시크릿은 민감한 데이터에 초점을 맞춘 [configs](configs.md)의 한 종류이며, 이 용도에 맞는 특정 제약이 있습니다.

서비스는 `services` 최상위 요소 안의 [`secrets` 속성](container-spec.md#secrets)으로 명시적으로 권한을 부여받은 경우에만 시크릿에 접근할 수 있습니다.

최상위 `secrets` 선언은 Compose 애플리케이션의 서비스에 부여되는 민감한 데이터를 정의하거나 참조합니다. 시크릿의 소스는 `file`이나 `environment`입니다.

- `file`: 지정한 경로에 있는 파일의 내용으로 시크릿을 만듭니다.
- `environment`: 호스트에 있는 환경 변수의 값으로 시크릿을 만듭니다. Docker Compose에서만 지원됩니다. [`docker stack deploy`](../../engine/swarm/stack-deploy.md)로 배포할 때는 지원되지 않습니다.

## 예 1

`server-certificate` 시크릿은 애플리케이션을 배포할 때 `server.cert`의 내용을 플랫폼 시크릿으로 등록해 `<project_name>_server-certificate`로 만들어집니다.

```yml
secrets:
  server-certificate:
    file: ./server.cert
```

## 예 2

`token` 시크릿은 애플리케이션을 배포할 때 `OAUTH_TOKEN` 환경 변수의 내용을 플랫폼 시크릿으로 등록해 `<project_name>_token`으로 만들어집니다.

```yml
secrets:
  token:
    environment: "OAUTH_TOKEN"
```

!!! note "Note"

    `environment` 시크릿은 `docker stack deploy`로 배포할 때 지원되지 않습니다. 대신 시크릿 소스로 `file`이나 `external`을 사용하세요.

## 추가 자료

자세한 내용은 [Compose에서 시크릿을 사용하는 방법](../../compose/how-tos/use-secrets.md)을 참고하세요.
