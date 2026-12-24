<!-- 원문: https://opentelemetry.io/docs/platforms/linux/configuration/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 구성

시스템 패키지를 [설치](installation.md)하고 나면 [오픈텔레메트리 Injector](https://github.com/open-telemetry/opentelemetry-injector)가 지원되는 애플리케이션을 계측하고, 기본적으로 OTLP를 사용해 `localhost`로 텔레메트리를 내보낸다. OTLP/gRPC에는 포트 `4317`, OTLP/HTTP에는 포트 `4318`을 사용한다. 이 페이지는 로컬 컬렉터를 거치거나 직접 보내는 방식으로 해당 텔레메트리를 백엔드에 전달하는 방법과, 각 방식에 맞게 SDK를 구성하는 방법을 설명한다.

## 로컬 컬렉터 실행하기(권장) {#run-a-local-collector}

권장 구성은 호스트에서 [오픈텔레메트리 컬렉터](../../collector/index.md)를 실행해 `localhost`에서 텔레메트리를 수신하고 백엔드로 전달하는 것이다. 이렇게 하면 호스트의 모든 애플리케이션이 하나의 송신 지점, 하나의 자격 증명 집합, 그리고 데이터가 호스트를 떠나기 전에 배치 처리, 재시도, 리소스 보강, 속성 제거 같은 처리를 적용하는 하나의 장소를 공유한다.

!!! note

    컬렉터는 아직 기본 메타패키지의 일부가 아니므로 현재는 별도로 설치하고 실행한다. 설정하려면 [Linux에 컬렉터 설치하기](../../collector/install/binary/linux.md)를 따른 다음 백엔드용 익스포터를 [구성](../../collector/configuration.md)한다.


로컬 컬렉터를 실행하지 않는다면, 다음 섹션에서 설명하는 대로 SDK가 백엔드로 직접 내보내도록 구성한다.

## SDK 구성하기 {#sdk-구성하기}

이 섹션의 모든 SDK 설정은 인젝터 환경 파일인 `/etc/opentelemetry/injector/default_env.conf`에 넣는다. 인젝터는 프로세스가 자체 환경에서 이미 해당 변수를 설정한 경우를 제외하고, 계측하는 모든 프로세스에 이 파일의 모든 변수를 적용한다. 변경 사항을 적용하려면 애플리케이션을 재시작한다.

### 구성 파일 사용하기 {#구성-파일-사용하기}

SDK를 구성하는 권장 방법은 [선언적 구성](../../languages/sdk-configuration/declarative-configuration.md) 파일이다. 처음부터 작성해야 하는 경우는 드물다. 각 언어 패키지는 `/etc/opentelemetry/<language>/otel-config.yaml`에 참조 파일을 함께 제공하며, 여기서 `<language>`는 `java`, `nodejs`, `dotnet`, `python` 중 하나이다. 스키마는 모든 언어에서 동일하지만, 각 참조 파일에는 해당 SDK에 필요한 섹션만 들어 있다. 참조 파일을 원하는 위치에 복사하거나 수정해 사용한다.

참조 파일은 OTLP/HTTP로 내보내고 표준 환경 변수에서 익스포터 엔드포인트, 헤더, 서비스 이름을 읽으므로, 대상은 `default_env.conf`에서 설정한다.

=== "Local Collector"

    `OTEL_EXPORTER_OTLP_ENDPOINT`가 설정되지 않은 경우 참조 파일은 로컬 컬렉터가 OTLP/HTTP를 수신하는 `http://localhost:4318`로 내보낸다. 아무것도 설정할 필요가 없다.

=== "Backend"

    엔드포인트와 백엔드에 필요한 헤더(예: API 키)를 설정한다.

    ```conf
    OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.example.com
    OTEL_EXPORTER_OTLP_HEADERS=api-key=REPLACE_ME
    ```

    참조 파일은 `/v1/traces` 같은 시그널 경로를 `OTEL_EXPORTER_OTLP_ENDPOINT`에 덧붙인다. 이 변수는 OTLP/HTTP 엔드포인트의 기본 URL로 설정한다.


그런 다음 `default_env.conf`에 `OTEL_CONFIG_FILE`을 추가해 구성 파일을 활성화한다.

```conf
OTEL_CONFIG_FILE=/etc/opentelemetry/config.yaml
```

!!! note

    .NET에서는 파일 기반 구성에 `OTEL_EXPERIMENTAL_FILE_BASED_CONFIGURATION_ENABLED=true`도 필요하다. 이 설정이 없으면 구성 파일은 아무 알림 없이 무시된다.


`OTEL_CONFIG_FILE`을 설정하면 SDK는 구성 파일이 명시적으로 읽는 것을 제외한 다른 `OTEL_*` 환경 변수를 무시한다. 샘플링 같은 그 밖의 모든 것은 구성 파일에서 구성한다.

### 환경 변수 사용하기 {#환경-변수-사용하기}

구성 파일을 사용하지 않으려면 `default_env.conf`에 표준 오픈텔레메트리 [환경 변수](../../languages/sdk-configuration/index.md)를 설정한다. `OTEL_EXPORTER_OTLP_PROTOCOL`이 없으면 Python 자동 계측은 OTLP/gRPC로 내보내지만 다른 언어는 OTLP/HTTP를 사용하므로, 명시적으로 설정한다.

=== "Local Collector"

    SDK는 기본적으로 이미 `localhost`로 내보낸다. 모든 언어를 컬렉터의 OTLP/HTTP 포트로 보내려면 다음과 같이 한다.

    ```conf
    OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
    OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
    ```

=== "Backend"

    엔드포인트, 프로토콜, 백엔드에 필요한 헤더(예: API 키)를 설정한다.

    ```conf
    OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.example.com
    OTEL_EXPORTER_OTLP_HEADERS=api-key=REPLACE_ME
    OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
    ```


`OTEL_RESOURCE_ATTRIBUTES`나 샘플러 설정 같은 다른 SDK 동작도 같은 방법으로 구성할 수 있다.

!!! note

    `default_env.conf`의 변수는 계측되는 모든 프로세스에 적용된다. 여기에 `OTEL_SERVICE_NAME`을 설정하면 모든 애플리케이션이 같은 서비스 이름을 보고한다. 애플리케이션마다 이름을 지정하려면 대신 애플리케이션 자체 환경에 `OTEL_SERVICE_NAME`을 설정한다. 예를 들어 해당 애플리케이션의 systemd 유닛에서 `Environment=`를 사용한다.


## 다음 단계 {#다음-단계}

- [오픈텔레메트리 컬렉터](../../collector/index.md)에 대해 자세히 알아본다.
- 사용할 수 있는 [SDK 환경 변수](../../languages/sdk-configuration/index.md)를 살펴본다.
