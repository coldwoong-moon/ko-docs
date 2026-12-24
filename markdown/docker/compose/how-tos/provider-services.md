<!-- 원문: https://docs.docker.com/compose/how-tos/provider-services/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 제공자 서비스 사용하기

Docker Compose는 제공자 서비스를 지원하며, 이를 통해 Compose 자체가 아니라 서드파티 구성 요소가 수명 주기를 관리하는 서비스와 통합할 수 있습니다. 이 기능을 사용하면 수동 설정이나 직접적인 수명 주기 관리 없이 플랫폼별 서비스를 정의하고 활용할 수 있습니다.

## 제공자 서비스란?

제공자 서비스는 컨테이너가 아니라 플랫폼 기능을 나타내는 Compose의 특수한 서비스 유형입니다. 애플리케이션에 필요한 특정 플랫폼 기능에 대한 의존성을 선언할 수 있게 합니다.

Compose 파일에 제공자 서비스를 정의하면 Compose는 플랫폼과 협력해 요청한 기능을 프로비저닝하고 구성해 애플리케이션 서비스에서 사용할 수 있게 합니다.

## 제공자 서비스 사용 방법

Compose 파일에서 제공자 서비스를 사용하려면 다음과 같이 해야 합니다.

1. `provider` 속성이 있는 서비스를 정의합니다.
2. 사용할 제공자의 `type`을 지정합니다.
3. 제공자별 옵션을 구성합니다.
4. 애플리케이션 서비스에서 제공자 서비스로의 의존성을 선언합니다.

기본적인 예는 다음과 같습니다.

```yaml
services:
  database:
    provider:
      type: awesomecloud
      options:
        type: mysql
        foo: bar  
  app:
    image: myapp 
    depends_on:
       - database
```

`database` 서비스의 전용 `provider` 속성에 주목하세요. 이 속성은 서비스를 제공자가 관리한다는 것을 지정하고 해당 제공자 유형에 특화된 옵션을 정의할 수 있게 합니다.

`app` 서비스의 `depends_on` 속성은 `database` 서비스에 의존한다는 것을 지정합니다. 즉 `database` 서비스가 `app` 서비스보다 먼저 시작되어 제공자 정보를 `app` 서비스에 주입할 수 있습니다.

## 동작 방식

`docker compose up` 명령을 실행하는 동안 Compose는 제공자에 의존하는 서비스를 식별하고 제공자와 협력해 요청한 기능을 프로비저닝합니다. 그러면 제공자는 프로비저닝된 자원에 접근하는 방법에 대한 정보로 Compose 모델을 채웁니다.

이 정보는 제공자 서비스에 대한 의존성을 선언한 서비스에 일반적으로 환경 변수를 통해 전달됩니다. 이 변수의 명명 규칙은 다음과 같습니다.

```env
<<PROVIDER_SERVICE_NAME>>_<<VARIABLE_NAME>>
```

예를 들어 제공자 서비스 이름이 `database`이면 애플리케이션 서비스는 다음과 같은 환경 변수를 받을 수 있습니다.

- 프로비저닝된 자원에 접근하는 URL이 있는 `DATABASE_URL`
- 인증 토큰이 있는 `DATABASE_TOKEN`
- 그 밖의 제공자별 변수

그러면 애플리케이션은 이 환경 변수를 사용해 프로비저닝된 자원과 상호 작용할 수 있습니다.

## 제공자 유형

제공자 서비스의 `type` 필드는 다음 가운데 하나의 이름을 참조합니다.

1. Docker CLI 플러그인(예: `docker-model`)
2. 사용자의 PATH에 있는 바이너리
3. 실행할 바이너리나 스크립트의 경로

Compose는 제공자 서비스를 만나면 요청한 기능의 프로비저닝을 처리할 지정된 이름의 플러그인이나 바이너리를 찾습니다.

예를 들어 `type: model`을 지정하면 Compose는 `docker-model`이라는 Docker CLI 플러그인이나 PATH에 있는 `model`이라는 바이너리를 찾습니다.

```yaml
services:
  ai-runner:
    provider:
      type: model  # Looks for docker-model plugin or model binary
      options:
        model: ai/example-model
```

플러그인이나 바이너리는 다음을 책임집니다.

1. 제공자 서비스에 제공된 옵션 해석하기
2. 요청한 기능 프로비저닝하기
3. 프로비저닝된 자원에 접근하는 방법에 대한 정보 반환하기

그러면 이 정보가 의존하는 서비스에 환경 변수로 전달됩니다.

!!! tip "Tip"

    Compose에서 AI 모델을 사용한다면 대신 [`models` 최상위 요소](models-and-compose.md)를 사용하세요.

## 제공자 서비스를 사용할 때의 이점

Compose 애플리케이션에서 제공자 서비스를 사용하면 여러 이점이 있습니다.

1. 간소화된 구성: 플랫폼 기능을 수동으로 구성하고 관리할 필요가 없습니다.
2. 선언적 접근 방식: 애플리케이션의 모든 의존성을 한곳에 선언할 수 있습니다.
3. 일관된 워크플로: 플랫폼 기능을 포함한 전체 애플리케이션을 같은 Compose 명령으로 관리합니다.

## 자체 제공자 만들기

사용자 지정 기능으로 Compose를 확장하는 자체 제공자를 만들려면 제공자 유형을 등록하는 Compose 플러그인을 구현하면 됩니다.

자체 제공자를 만들고 구현하는 방법에 대한 자세한 정보는 [Compose 확장 문서](https://github.com/docker/compose/blob/main/docs/extension.md)를 참고하세요. 이 가이드는 Compose에 새 제공자 유형을 추가할 수 있는 확장 메커니즘을 설명합니다.

## 레퍼런스

- [Docker Model Runner 문서](https://docs.docker.com/ai/model-runner/)
- [Compose 확장 문서](https://github.com/docker/compose/blob/main/docs/extension.md)
