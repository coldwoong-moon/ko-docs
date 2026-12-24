<!-- 원문: https://opentelemetry.io/docs/demo/services/accounting/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 회계 서비스

이 서비스는 판매된 상품의 총금액을 계산한다. 현재 이 계산은 모의 구현되어
있으며, 수신한 주문은 출력된다. 카프카(Kafka)에서 레코드를 가져오면
데이터베이스(PostgreSQL)에 저장된다.

[회계 서비스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/accounting/)

## 자동 계측 {#auto-instrumentation}

이 서비스는 오픈텔레메트리(OpenTelemetry) .NET 자동 계측을 사용하여 카프카와
같은 라이브러리를 자동으로 계측하고 오픈텔레메트리 SDK를 설정한다. 계측은 NuGet
패키지
[OpenTelemetry.AutoInstrumentation](https://www.nuget.org/packages/OpenTelemetry.AutoInstrumentation)을
통해 추가되며, `instrument.sh`에서 불러온 환경 변수를 사용하여 활성화된다. 이
설치 방식을 사용하면 모든 계측 의존성이 애플리케이션과 올바르게 호환되도록
보장할 수 있다.

서비스가 시작될 때 `DOTNET_`, `CORECLR_`, `OTEL_`, `KAFKA_` 환경 변수를 출력하므로 계측 설정을 확인하는 데 도움이 된다. `OTEL_EXPORTER_OTLP_HEADERS`나 `KAFKA_SASL_PASSWORD`처럼 이름이 비밀 정보임을 나타내는 변수의 값은 `[REDACTED]`로 출력된다.

## 카프카 연결 {#kafka-connection}

이 서비스는 `KAFKA_ADDR`에 설정된 카프카 브로커에서 `KAFKA_TOPIC`에 설정된 토픽을 사용하여 주문을 소비한다. 다음 선택적 환경 변수는 TLS와 SASL 인증이 필요한 카프카 클러스터를 위해 이를 설정한다.

- `KAFKA_SECURITY_PROTOCOL`: `PLAINTEXT`(설정하지 않은 경우의 기본값), `SSL`, `SASL_PLAINTEXT` 또는 `SASL_SSL`.
- `KAFKA_SASL_MECHANISM`: `PLAIN`(기본값), `SCRAM-SHA-256` 또는 `SCRAM-SHA-512`. `SASL_PLAINTEXT` 또는 `SASL_SSL`과 함께 사용할 때만 유효하다.
- `KAFKA_SASL_USERNAME`과 `KAFKA_SASL_PASSWORD`: 자격 증명으로, SASL 보안 프로토콜을 선택한 경우 필수이다.
- `KAFKA_SSL_CA_LOCATION`: `SSL` 및 `SASL_SSL` 연결에 사용하는 CA 번들의 선택적 경로. 예를 들어 사설 CA를 사용할 때 지정한다.

지원되지 않는 값을 사용하거나 SASL 보안 프로토콜 없이 SASL 설정을 지정하면, 조용히 무시되지 않고 서비스가 시작 시 실패한다.

## 게시 {#publishing}

도커 빌드는 대상 아키텍처에 맞는 네이티브 계측 컴포넌트를 포함하기 위해 `dotnet publish`에 Linux 런타임 식별자를 전달한다.

```sh
dotnet publish "./Accounting/Accounting.csproj" -r linux-$TARGETARCH -c $BUILD_CONFIGURATION --no-restore -o /app/publish /p:UseAppHost=false
```
