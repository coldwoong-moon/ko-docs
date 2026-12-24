<!-- 원문: https://opentelemetry.io/docs/demo/services/fraud-detection/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 사기 탐지 서비스

이 서비스는 들어오는 주문을 분석하고 악의적인 고객을 탐지한다. 이 기능은 모의 구현되어 있으며, 서비스는 카프카(Kafka)에서 주문을 소비하고, 주문에 대한 비즈니스 메트릭을 기록하며, 소비한 각 레코드를 로그로 남긴다.

[사기 탐지 서비스 소스](https://github.com/open-telemetry/opentelemetry-demo/blob/main/src/fraud-detection/)

## 자동 계측 {#auto-instrumentation}

이 서비스는 오픈텔레메트리(OpenTelemetry) Java 에이전트를 사용하여 카프카와 Log4j 같은 라이브러리를 자동으로 계측하고 오픈텔레메트리 SDK를 설정한다. 에이전트는 `-javaagent` 명령줄 인수를 사용하여 프로세스에 전달되며, 이 인수는 `Dockerfile`의 `JAVA_TOOL_OPTIONS` 환경 변수를 통해 추가된다. JVM은 서비스의 섀도(shadow) JAR를 시작할 때 이를 읽어 들인다.

```dockerfile
ENV JAVA_TOOL_OPTIONS="-javaagent:/usr/src/app/opentelemetry-javaagent.jar -Xmx180m"
```

## 카프카 연결 {#kafka-connection}

이 서비스는 필수 값인 `KAFKA_ADDR`에 설정된 카프카 브로커에서 `KAFKA_TOPIC`(기본값 `orders`)에 설정된 토픽을 사용하여 주문을 소비한다. 다음 선택적 환경 변수는 TLS와 SASL 인증이 필요한 카프카 클러스터를 위해 이를 설정한다.

- `KAFKA_SECURITY_PROTOCOL`: `PLAINTEXT`(설정하지 않은 경우의 기본값), `SSL`, `SASL_PLAINTEXT` 또는 `SASL_SSL`.
- `KAFKA_SASL_MECHANISM`: `PLAIN`(기본값), `SCRAM-SHA-256` 또는 `SCRAM-SHA-512`. `SASL_PLAINTEXT` 또는 `SASL_SSL`과 함께 사용할 때만 쓰인다.
- `KAFKA_SASL_USERNAME`과 `KAFKA_SASL_PASSWORD`: 자격 증명으로, SASL 보안 프로토콜을 선택한 경우 필수이다. 서비스는 카프카 클라이언트의 JAAS 설정을 만들기 전에 이 값을 이스케이프한다.

지원되지 않는 값을 사용하거나 자격 증명 없이 SASL 보안 프로토콜을 지정하면 서비스가 시작 시 실패한다.

이 서비스는 사용자 정의 트러스트 스토어를 설정하지 않으므로, `SSL`과 `SASL_SSL`을 사용할 때 카프카 클라이언트는 JVM의 기본 트러스트 스토어를 기준으로 브로커 인증서를 검증한다. 사설 인증 기관(CA)이 발급한 인증서를 사용하는 브로커에 연결하려면 JVM이 해당 CA를 신뢰해야 한다.

## 트레이스 {#traces}

Java 에이전트는 카프카 컨슈머를 계측한다. 데모는 이 서비스에 대해 수신 텔레메트리와 실험적인 카프카 스팬 속성을 활성화한다.

```yaml
- OTEL_INSTRUMENTATION_KAFKA_EXPERIMENTAL_SPAN_ATTRIBUTES=true
- OTEL_INSTRUMENTATION_MESSAGING_EXPERIMENTAL_RECEIVE_TELEMETRY_ENABLED=true
```

수신 텔레메트리를 활성화하면 에이전트는 레코드를 반환하는 각 폴링에 대해 `orders receive` 스팬을 생성하고, 각 주문에 대해 해당 `orders receive` 스팬의 자식으로 `orders process` 스팬을 생성한다. 각 `orders process` 스팬은 주문을 발행한 주문 처리 서비스의 `orders publish` 스팬에 대해 부모-자식 관계가 아닌 스팬 링크를 갖는다. 예거(Jaeger)에서 주문 처리부터 사기 탐지까지 주문을 추적하려면 `orders process` 스팬을 찾는다.

## 메트릭 {#metrics}

### 커스텀 메트릭 {#custom-metrics}

이 서비스는 오픈텔레메트리 API를 사용하여 소비하는 모든 주문에 대한 비즈니스 메트릭을 기록한다. Java 에이전트는 SDK를 제공하고 메트릭을 내보낸다. 인스트루먼트는 `fraud-detection`이라는 `Meter`에서 생성한다.

```java
var meter = telemetry.getMeter("fraud-detection");
orders = meter.counterBuilder("demo.business.orders")
    .setDescription("Number of processed orders")
    .setUnit("{order}")
    .build();
sales = meter.counterBuilder("demo.business.sales")
    .ofDoubles()
    .setDescription("Value of ordered products, excluding shipping")
    .setUnit("{currency}")
    .build();
```

다음 커스텀 메트릭을 사용할 수 있다.

- `demo.business.orders`(`long` 카운터, 단위 `{order}`): 처리된 주문 수로, 주문마다 한 번씩 증가한다.
- `demo.business.sales`(`double` 카운터, 단위 `{currency}`): 주문된 상품의 가치로, 상품 가격에 수량을 곱하여 계산하며 배송비는 제외한다. `currency` 속성(예: `USD`)은 서로 다른 통화의 금액을 구분한다.

ID가 없거나 가격 또는 수량이 유효하지 않은 주문은 집계하지 않으며, 대신 서비스가 경고를 로그로 남긴다. 카운터는 서비스가 다시 시작되면 초기화되고, 재생된 카프카 메시지는 주문을 다시 집계할 수 있다. 메트릭은 주문 컨슈머가 기록하므로 `kafkaConsumerDead` 피처 플래그는 메트릭 기록을 일시 중지하고, `kafkaQueueProblems` 피처 플래그는 메트릭 기록을 지연시킨다.

### 자동 계측된 메트릭 {#auto-instrumented-metrics}

Java 에이전트는 [JVM 런타임 메트릭](https://opentelemetry.io/docs/specs/semconv/runtime/jvm-metrics/)을 제공한다. 이 서비스는 [Self-Observability 대시보드](../self-observability-dashboard/index.md)에 표시되는 SDK 자체 옵저버빌리티 메트릭도 사용하도록 설정되어 있다.

## 로그 {#logs}

이 서비스는 Java 에이전트가 자동으로 설정하는 Log4j를 사용하여 로그를 남긴다. 에이전트는 스팬이 활성 상태일 때 작성된 로그 레코드에 트레이스 ID와 스팬 ID를 추가하여 로그와 트레이스를 연관 지을 수 있게 한다. 레코드별 로그는 `orders process` 스팬 안에서 작성되므로 트레이스 컨텍스트를 포함한다. 컨슈머가 컨슈머 그룹을 떠나고 다시 참여하는 경우나 폴링 실패처럼 스팬 밖에서 작성된 로그에는 트레이스 ID와 스팬 ID가 포함되지 않는다.

컨슈머 루프는 카프카 토픽과 컨슈머 그룹을 Log4j 스레드 컨텍스트에 넣는다.

```kotlin
CloseableThreadContext.put("messaging.destination.name", topic)
    .put("messaging.consumer.group.name", groupID).use {
```

`Dockerfile`은 Java 에이전트가 이러한 값을 `messaging.destination.name`과 `messaging.consumer.group.name` 로그 레코드 속성으로 내보내도록 설정한다.

```dockerfile
ENV OTEL_INSTRUMENTATION_LOG4J_APPENDER_EXPERIMENTAL_MDC_ATTRIBUTES_INCLUDED="messaging.destination.name,messaging.consumer.group.name"
```

이 서비스는 다음 이벤트를 로그로 남긴다.

- 소비한 각 레코드. 주문 ID, 토픽, 파티션, 오프셋, 지금까지 소비한 레코드의 누적 개수를 포함한다.
- `kafkaQueueProblems` 피처 플래그가 켜져 있는 동안의 레코드별 처리 지연(경고로 기록).
- `kafkaConsumerDead` 피처 플래그가 켜지고 꺼질 때 컨슈머가 컨슈머 그룹을 떠나고 다시 참여하는 것.
- 카프카 폴링 실패(오류로 기록).

## 피처 플래그 {#feature-flags}

이 서비스는 OpenFeature flagd 프로바이더를 통해 다음 피처 플래그를 평가한다.

- `kafkaQueueProblems`: 소비한 각 레코드를 처리하기 전에 지정된 밀리초 동안 대기하여 컨슈머 랙이 증가하게 한다.
- `kafkaConsumerDead`: 컨슈머의 토픽 구독을 해제하고 플래그가 꺼질 때까지 폴링을 중지한다.

자세한 내용은 [피처 플래그](../feature-flags/index.md)를 참고한다.
