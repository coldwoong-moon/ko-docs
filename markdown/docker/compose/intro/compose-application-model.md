<!-- 원문: https://docs.docker.com/compose/intro/compose-application-model/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose의 동작 방식

Docker Compose에서는 [Compose 파일](#the-compose-file)이라고 하는 YAML 구성 파일로 애플리케이션의 서비스를 구성하고, [Compose CLI](#cli)로 구성의 모든 서비스를 만들고 시작합니다.

Compose 파일, 즉 `compose.yaml` 파일은 다중 컨테이너 애플리케이션을 정의하는 방법에 대해 [Compose 명세](../../reference/compose-file/index.md)가 제공하는 규칙을 따릅니다. 이는 공식 [Compose 명세](https://github.com/compose-spec/compose-spec)의 Docker Compose 구현입니다.

??? note "Compose 애플리케이션 모델"

    애플리케이션의 컴퓨팅 구성 요소는 [서비스](../../reference/compose-file/services.md)로 정의합니다. 서비스는 같은 컨테이너 이미지와 구성을 한 번 이상 실행해 플랫폼에서 구현되는 추상적인 개념입니다.

    서비스는 [네트워크](../../reference/compose-file/networks.md)를 통해 서로 통신합니다. Compose 명세에서 네트워크는 서로 연결된 서비스 안의 컨테이너 사이에 IP 경로를 만드는 플랫폼 기능의 추상화입니다.

    서비스는 [볼륨](../../reference/compose-file/volumes.md)에 영속적인 데이터를 저장하고 공유합니다. 명세는 이런 영속적인 데이터를 전역 옵션을 가진 상위 수준 파일 시스템 마운트로 설명합니다.

    일부 서비스에는 런타임이나 플랫폼에 따라 달라지는 구성 데이터가 필요합니다. 이를 위해 명세는 전용 [configs](../../reference/compose-file/configs.md) 개념을 정의합니다. 컨테이너 안에서 configs는 볼륨처럼 동작하며 파일로 마운트됩니다. 하지만 플랫폼 수준에서는 configs가 다르게 정의됩니다.

    [시크릿](../../reference/compose-file/secrets.md)은 보안을 고려하지 않고 노출해서는 안 되는 민감한 데이터를 위한 특정 종류의 구성 데이터입니다. 시크릿은 컨테이너에 마운트된 파일로 서비스에 제공되지만, 민감한 데이터를 제공하는 플랫폼별 자원은 Compose 명세 안에서 별도의 개념과 정의를 둘 만큼 특수합니다.

    !!! note "Note"

        볼륨, configs, 시크릿은 최상위 수준에서 간단히 선언한 다음 서비스 수준에서 플랫폼별 정보를 더 추가할 수 있습니다.

    서비스처럼 계속 실행되는 것이 아니라 완료될 때까지 실행되는 일회성 작업은 [작업(job)](../../reference/compose-file/jobs.md)으로 정의합니다. 명세는 필요할 때 또는 cron 일정에 따라 실행되는 데이터베이스 마이그레이션이나 백업 같은 워크로드를 위해 전용 jobs 개념을 정의합니다. Docker Engine은 각 실행의 상태와 종료 코드를 기록하므로 컨테이너를 제거한 뒤에도 결과가 남습니다. 작업은 실험적 기능입니다. 예약된 작업을 사용하려면 Docker Engine에서 [작업 확장](../../engine/daemon/jobs.md#turn-on-the-jobs-extension)을 켜야 합니다.

    프로젝트는 플랫폼에 애플리케이션 명세를 개별적으로 배포한 것입니다. 최상위 [`name`](../../reference/compose-file/version-and-name.md) 속성으로 설정하는 프로젝트 이름은 자원을 하나로 묶고, 다른 애플리케이션이나 같은 Compose 명세 애플리케이션을 다른 매개변수로 설치한 것과 격리하는 데 사용됩니다. 플랫폼에 자원을 만든다면 자원 이름 앞에 프로젝트를 접두사로 붙이고 `com.docker.compose.project` 레이블을 설정해야 합니다.

    Compose는 사용자 지정 프로젝트 이름을 설정하고 이 이름을 재정의하는 방법을 제공하므로, 다른 이름을 전달하는 것만으로 같은 `compose.yaml` 파일을 변경 없이 같은 인프라에 두 번 배포할 수 있습니다.

## Compose 파일

Compose 파일의 기본 경로는 작업 디렉터리에 있는 `compose.yaml`(권장) 또는 `compose.yml`입니다. Compose는 이전 버전과의 하위 호환성을 위해 `docker-compose.yaml`과 `docker-compose.yml`도 지원합니다. 두 파일이 모두 있으면 Compose는 표준인 `compose.yaml`을 우선합니다.

[프래그먼트](../../reference/compose-file/fragments.md)와 [확장](../../reference/compose-file/extension.md)을 사용하면 Compose 파일을 효율적이고 유지 관리하기 쉽게 유지할 수 있습니다.

여러 Compose 파일을 [병합](../../reference/compose-file/merge.md)해 애플리케이션 모델을 정의할 수 있습니다. YAML 파일의 결합은 설정한 Compose 파일 순서에 따라 YAML 요소를 덧붙이거나 재정의하는 방식으로 구현됩니다. 단순 속성과 맵은 순서가 가장 높은 Compose 파일로 재정의되고, 목록은 덧붙여 병합됩니다. 병합하는 보완 파일이 다른 폴더에 있으면 상대 경로는 첫 번째 Compose 파일의 상위 폴더를 기준으로 해석됩니다. 일부 Compose 파일 요소는 단일 문자열로도 복잡한 객체로도 표현할 수 있으므로, 병합은 확장된 형식에 적용됩니다. 자세한 내용은 [여러 Compose 파일 사용하기](../how-tos/multiple-compose-files/index.md)를 참고하세요.

다른 Compose 파일을 재사용하거나 애플리케이션 모델의 일부를 별도의 Compose 파일로 분리하려면 [`include`](../../reference/compose-file/include.md)를 사용할 수도 있습니다. Compose 애플리케이션이 다른 팀이 관리하는 다른 애플리케이션에 의존하거나 다른 사람과 공유해야 할 때 유용합니다.

## CLI

Docker CLI를 사용하면 `docker compose` 명령과 그 하위 명령으로 Docker Compose 애플리케이션과 상호 작용할 수 있습니다. Docker Desktop을 사용한다면 Docker Compose CLI가 기본으로 포함되어 있습니다.

CLI를 사용하면 `compose.yaml` 파일에 정의된 다중 컨테이너 애플리케이션의 수명 주기를 관리할 수 있습니다. CLI 명령으로 애플리케이션을 손쉽게 시작, 중지, 구성할 수 있습니다.

### 주요 명령

`compose.yaml` 파일에 정의된 모든 서비스를 시작하려면 다음과 같이 합니다.

```console
$ docker compose up
```

실행 중인 서비스를 중지하고 제거하려면 다음과 같이 합니다.

```console
$ docker compose down 
```

실행 중인 컨테이너의 출력을 모니터링하고 문제를 디버깅하려면 다음 명령으로 로그를 볼 수 있습니다.

```console
$ docker compose logs
```

모든 서비스를 현재 상태와 함께 나열하려면 다음과 같이 합니다.

```console
$ docker compose ps
```

모든 Compose CLI 명령의 전체 목록은 [레퍼런스 문서](https://docs.docker.com/reference/cli/docker/compose/)를 참고하세요.

## 설명을 위한 예

다음 예는 위에서 설명한 Compose 개념을 보여 줍니다. 이 예는 규범적이지 않습니다.

프런트엔드 웹 애플리케이션과 백엔드 서비스로 나뉜 애플리케이션을 생각해 보세요.

프런트엔드는 인프라가 관리하는 HTTP 구성 파일로 런타임에 구성되며, 이 파일은 외부 도메인 이름을 제공합니다. HTTPS 서버 인증서는 플랫폼의 보안 시크릿 저장소가 주입합니다.

백엔드는 영속적인 볼륨에 데이터를 저장합니다.

두 서비스는 격리된 back-tier 네트워크에서 서로 통신하며, 프런트엔드는 front-tier 네트워크에도 연결되어 외부에서 사용할 443 포트를 노출합니다.

![Compose 애플리케이션 예](../../../../docker/compose/images/compose-application.webp)

이 예제 애플리케이션은 다음과 같은 부분으로 구성됩니다.

- Docker 이미지로 뒷받침되는 두 서비스: `webapp`과 `database`
- 프런트엔드에 주입되는 시크릿 하나(HTTPS 인증서)
- 프런트엔드에 주입되는 구성 하나(HTTP)
- 백엔드에 연결된 영속적인 볼륨 하나
- 네트워크 두 개

```yml
services:
  frontend:
    image: example/webapp
    ports:
      - "443:8043"
    networks:
      - front-tier
      - back-tier
    configs:
      - httpd-config
    secrets:
      - server-certificate

  backend:
    image: example/database
    volumes:
      - db-data:/etc/data
    networks:
      - back-tier

volumes:
  db-data:

configs:
  httpd-config:
    external: true

secrets:
  server-certificate:
    external: true

networks:
  # The presence of these objects is sufficient to define them
  front-tier: {}
  back-tier: {}
```

`docker compose up` 명령은 `frontend`와 `backend` 서비스를 시작하고, 필요한 네트워크와 볼륨을 만들고, 프런트엔드 서비스에 구성과 시크릿을 주입합니다.

`docker compose ps`는 서비스의 현재 상태 스냅샷을 제공하므로 어떤 컨테이너가 실행 중인지, 상태는 어떤지, 어떤 포트를 사용하는지 쉽게 볼 수 있습니다.

```text
$ docker compose ps

NAME                IMAGE                COMMAND                  SERVICE             CREATED             STATUS              PORTS
example-frontend-1  example/webapp       "nginx -g 'daemon of…"   frontend            2 minutes ago       Up 2 minutes        0.0.0.0:443->8043/tcp
example-backend-1   example/database     "docker-entrypoint.s…"   backend             2 minutes ago       Up 2 minutes
```

## 다음 단계

- [빠른 시작 가이드 따라 하기](../gettingstarted.md)
- [샘플 애플리케이션 살펴보기](https://github.com/docker/awesome-compose)
- [Compose 명세 익히기](../../reference/compose-file/index.md)
