<!-- 원문: https://opentelemetry.io/docs/demo/services/kafka/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 카프카

카프카(Kafka)는 주문 처리 서비스를 회계 및 사기 탐지 서비스와 연결하는 메시지 큐
서비스로 사용된다.

[카프카 서비스 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/kafka/)

## 설정 {#configuration}

주문 처리 서비스는 주문 메시지를 발행하고, 회계 및 사기 탐지 서비스는 이를 소비한다. 세 서비스 모두 카프카에 연결하기 위해 다음 환경 변수를 읽는다.

| 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `KAFKA_ADDR` | `kafka:9092` | 카프카 브로커의 주소. `.env`에 설정된 기본값은 데모에 함께 제공되는 브로커이다. |
| `KAFKA_TOPIC` | `orders` | 주문 처리 서비스가 주문 메시지를 발행하고, 회계 및 사기 탐지 서비스가 메시지를 소비하는 토픽 |
| `KAFKA_SECURITY_PROTOCOL` | `PLAINTEXT` | `PLAINTEXT`, `SSL`, `SASL_PLAINTEXT` 또는 `SASL_SSL`. |
| `KAFKA_SASL_MECHANISM` | | `PLAIN`, `SCRAM-SHA-256` 또는 `SCRAM-SHA-512`. `SASL_PLAINTEXT` 또는 `SASL_SSL`과 함께 사용할 때만 쓰이며, 설정하지 않으면 `PLAIN`을 사용한다. |
| `KAFKA_SASL_USERNAME` | | `SASL_PLAINTEXT` 또는 `SASL_SSL`을 사용할 때 필수이다. |
| `KAFKA_SASL_PASSWORD` | | `SASL_PLAINTEXT` 또는 `SASL_SSL`을 사용할 때 필수이다. |

프로듀서와 컨슈머가 같은 브로커와 토픽에 연결되도록, 이러한 변수는 개별 서비스가 아닌 `.env`(혹은 `.env.override`)에서 설정한다.

데모에 함께 제공되는 브로커는 `kafka:9092`에서 평문 연결만 허용한다. TLS나 SASL을 사용하려면 `KAFKA_ADDR`을 선택한 `KAFKA_SECURITY_PROTOCOL`을 사용하는 브로커 리스너로 설정한다. 주소와 보안 프로토콜이 리스너와 일치하지 않으면 서비스가 카프카에 연결할 수 없다.

`PLAINTEXT` 및 `SSL` 연결에서는 `KAFKA_SASL_*` 변수를 설정하지 않은 상태로 둔다. SASL 보안 프로토콜 없이 이 변수 중 하나라도 설정되어 있으면 회계 서비스가 시작 시 실패한다.

각 서비스가 이러한 설정을 적용하는 방식은 [회계](accounting.md#kafka-connection), [주문 처리](checkout.md), [사기 탐지](fraud-detection.md) 서비스 페이지를 참고한다.

## 자동 계측 {#auto-instrumentation}

이 서비스는 오픈텔레메트리(OpenTelemetry) Java 에이전트와 내장된
[JMX 메트릭 인사이트 모듈](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/jmx-metrics/javaagent)을
사용하여
[카프카 브로커 메트릭](https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/instrumentation/jmx-metrics/library/kafka-broker.md)을
수집하고 OTLP를 통해 컬렉터로 전송한다.

에이전트는 `-javaagent` 명령줄 인수를 사용하여 프로세스에 전달된다. 명령줄
인수는 `Dockerfile`의 `KAFKA_OPTS`를 통해 추가된다.

```dockerfile
ENV KAFKA_OPTS="-javaagent:/tmp/opentelemetry-javaagent.jar -Dotel.jmx.target.system=kafka-broker"
```
