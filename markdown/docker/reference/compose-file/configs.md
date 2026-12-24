<!-- 원문: https://docs.docker.com/reference/compose-file/configs/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# configs 최상위 요소

configs를 사용하면 서비스가 Docker 이미지를 다시 빌드할 필요 없이 동작을 조정할 수 있습니다. 볼륨과 마찬가지로 configs는 컨테이너의 파일 시스템에 파일로 마운트됩니다. 컨테이너 안의 마운트 지점 위치는 기본적으로 Linux 컨테이너에서는 `/<config-name>`, Windows 컨테이너에서는 `C:\<config-name>`입니다.

서비스는 `services` 최상위 요소 안의 [`configs`](container-spec.md#configs) 속성으로 명시적으로 권한을 부여받은 경우에만 configs에 접근할 수 있습니다.

기본적으로 config는 다음과 같습니다.

- 컨테이너 명령을 실행하는 사용자가 소유하지만 서비스 구성으로 재정의할 수 있습니다.
- 서비스가 이를 재정의하도록 구성되어 있지 않은 한 누구나 읽을 수 있는 권한(모드 0444)을 가집니다.

최상위 `configs` 선언은 Compose 애플리케이션의 서비스에 부여되는 구성 데이터를 정의하거나 참조합니다. config의 소스는 `file`, `environment`, `content`, `external` 가운데 하나입니다.

- `file`: 지정한 경로에 있는 파일의 내용으로 config를 만듭니다.
- `environment`: 환경 변수의 값으로 config 내용을 만듭니다. Docker Compose 버전 [2.23.1](https://github.com/docker/compose/releases/tag/v2.23.1)에서 도입되었습니다.
- `content`: 인라인 값으로 내용을 만듭니다. Docker Compose 버전 [2.23.1](https://github.com/docker/compose/releases/tag/v2.23.1)에서 도입되었습니다.
- `external`: true로 설정하면 `external`은 이 config가 이미 만들어져 있음을 지정합니다. Compose는 만들려고 하지 않으며, 존재하지 않으면 오류가 발생합니다.
- `name`: 컨테이너 엔진에서 조회할 config 객체의 이름입니다. 이 필드는 특수 문자가 들어 있는 config를 참조하는 데 사용할 수 있습니다. 이름은 그대로 사용되며 프로젝트 이름으로 범위가 지정되지 **않습니다**.

## 예 1

`<project_name>_http_config`는 애플리케이션을 배포할 때 `httpd.conf`의 내용을 구성 데이터로 등록해 만들어집니다.

```yml
configs:
  http_config:
    file: ./httpd.conf
```

또는 `http_config`를 외부로 선언할 수 있습니다. Compose는 `http_config`를 조회해 관련 서비스에 구성 데이터를 노출합니다.

```yml
configs:
  http_config:
    external: true
```

## 예 2

외부 config 조회에서는 `name`을 지정해 다른 키를 사용할 수도 있습니다.

다음 예는 앞의 예를 수정해 `HTTP_CONFIG_KEY` 매개변수로 config를 조회합니다. 실제 조회 키는 배포 시점에 변수의 [보간](interpolation.md)으로 설정되지만, 컨테이너에는 하드 코딩된 ID `http_config`로 노출됩니다.

```yml
configs:
  http_config:
    external: true
    name: "${HTTP_CONFIG_KEY}"
```

## 예 3

`<project_name>_app_config`는 애플리케이션을 배포할 때 인라인 내용을 구성 데이터로 등록해 만들어집니다. 즉 Compose는 config를 만들 때 변수를 추론하므로 서비스 구성에 따라 내용을 조정할 수 있습니다.

```yml
configs:
  app_config:
    content: |
      debug=${DEBUG}
      spring.application.admin.enabled=${DEBUG}
      spring.application.name=${COMPOSE_PROJECT_NAME}
```

## 예 4

`<project_name>_simple_config`는 애플리케이션을 배포할 때 환경 변수의 값을 구성 데이터로 사용해 만들어집니다. 보간이 필요하지 않은 간단한 구성 값에 유용합니다.

```yml
configs:
  simple_config:
    environment: "SIMPLE_CONFIG_VALUE"
```

`external`을 `true`로 설정하면 `name`을 제외한 다른 모든 속성은 의미가 없습니다. Compose가 다른 속성을 감지하면 Compose 파일을 유효하지 않은 것으로 거부합니다.
