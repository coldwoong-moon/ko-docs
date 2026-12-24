<!-- 원문: https://docs.docker.com/compose/how-tos/use-secrets/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Compose에서 시크릿 안전하게 관리하기

시크릿은 네트워크로 전송하거나 Dockerfile 또는 애플리케이션의 소스 코드에 암호화하지 않은 채 저장해서는 안 되는 비밀번호, 인증서, API 키 같은 데이터입니다.

Docker Compose는 정보를 저장하는 데 환경 변수를 사용하지 않고도 시크릿을 사용할 수 있는 방법을 제공합니다. 비밀번호와 API 키를 환경 변수로 주입하면 의도치 않게 정보가 노출될 위험이 있습니다. 서비스는 `services` 최상위 요소 안의 `secrets` 속성으로 명시적으로 권한을 부여받은 경우에만 시크릿에 접근할 수 있습니다.

환경 변수는 모든 프로세스에서 사용할 수 있는 경우가 많아 접근을 추적하기 어려울 수 있습니다. 오류를 디버깅할 때 모르는 사이에 로그에 출력될 수도 있습니다. 시크릿을 사용하면 이런 위험을 줄일 수 있습니다.

## 시크릿 사용하기

시크릿은 컨테이너 안의 `/run/secrets/<secret_name>`에 파일로 마운트됩니다.

!!! note "Note"

    시크릿은 Linux 컨테이너에서만 지원됩니다. Compose는 단일 파일을 컨테이너에 바인드 마운트해 각 시크릿을 전달하는데, Windows 컨테이너는 디렉터리의 바인드 마운트만 지원합니다.

컨테이너에 시크릿을 넣는 것은 두 단계 과정입니다. 먼저 [Compose 파일의 최상위 secrets 요소](../../reference/compose-file/secrets.md)로 시크릿을 정의합니다. 다음으로 [secrets 속성](../../reference/compose-file/container-spec.md#secrets)으로 필요한 시크릿을 참조하도록 서비스 정의를 업데이트합니다. Compose는 서비스별로 시크릿에 대한 접근 권한을 부여합니다.

다른 방법과 달리 표준 파일 시스템 권한으로 서비스 컨테이너 안에서 세밀하게 접근을 제어할 수 있습니다.

## 예제

### 단일 서비스에 시크릿 주입하기

다음 예에서는 frontend 서비스에 `my_secret` 시크릿에 대한 접근 권한을 부여합니다. 컨테이너에서 `/run/secrets/my_secret`은 `./my_secret.txt` 파일의 내용으로 설정됩니다.

```yaml
services:
  myapp:
    image: myapp:latest
    secrets:
      - my_secret
secrets:
  my_secret:
    file: ./my_secret.txt
```

### 여러 서비스의 시크릿 공유와 비밀번호 관리

```yaml
services:
   db:
     image: mysql:latest
     volumes:
       - db_data:/var/lib/mysql
     environment:
       MYSQL_ROOT_PASSWORD_FILE: /run/secrets/db_root_password
       MYSQL_DATABASE: wordpress
       MYSQL_USER: wordpress
       MYSQL_PASSWORD_FILE: /run/secrets/db_password
     secrets:
       - db_root_password
       - db_password

   wordpress:
     depends_on:
       - db
     image: wordpress:latest
     ports:
       - "8000:80"
     environment:
       WORDPRESS_DB_HOST: db:3306
       WORDPRESS_DB_USER: wordpress
       WORDPRESS_DB_PASSWORD_FILE: /run/secrets/db_password
     secrets:
       - db_password


secrets:
   db_password:
     file: db_password.txt
   db_root_password:
     file: db_root_password.txt

volumes:
    db_data:
```

위의 고급 예에서는 다음과 같습니다.

- 각 서비스 아래의 `secrets` 속성은 특정 컨테이너에 주입할 시크릿을 정의합니다.
- 최상위 `secrets` 섹션은 `db_password`와 `db_root_password` 변수를 정의하고 그 값을 채우는 `file`을 제공합니다.
- 각 컨테이너를 배포하면 Docker가 `/run/secrets/<secret_name>` 아래에 해당 값으로 바인드 마운트를 만듭니다.

!!! note "Note"

    여기서 보여 주는 `_FILE` 환경 변수는 [mysql](https://hub.docker.com/_/mysql)과 [postgres](https://hub.docker.com/_/postgres) 같은 Docker 공식 이미지를 포함한 일부 이미지가 사용하는 관례입니다.

### 빌드 시크릿

다음 예에서는 빌드 시점에 `npm_token` 시크릿을 사용할 수 있게 합니다. 값은 `NPM_TOKEN` 환경 변수에서 가져옵니다.

```yaml
services:
  myapp:
    build:
      secrets:
        - npm_token
      context: .

secrets:
  npm_token:
    environment: NPM_TOKEN
```

## 자료

- [Compose의 신뢰 모델 익히기](../trust-model.md)
- [secrets 최상위 요소](../../reference/compose-file/secrets.md)
- [services 최상위 요소의 secrets 속성](../../reference/compose-file/container-spec.md#secrets)
- [빌드 시크릿](../../build/building/secrets.md)
