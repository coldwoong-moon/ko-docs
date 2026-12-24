<!-- 원문: https://prometheus.io/docs/specs/prw/remote_write_spec/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 원격 쓰기 1.0 명세

- 버전: 1.0
- 상태: 게시됨
- 날짜: 2023년 4월

이 문서는 이미 존재하며 자연스럽게 널리 채택된 프로토콜의 API, 와이어 형식, 프로토콜, 의미 체계를 정의하고 표준화하기 위한 것이며, 새로운 것을 제안하려는 것이 아닙니다.

원격 쓰기 명세는 Prometheus와 Prometheus 원격 쓰기 호환 에이전트가 Prometheus 또는 Prometheus 원격 쓰기 호환 수신자에게 데이터를 보내는 방법의 표준을 문서화하기 위한 것입니다.

이 문서의 핵심 단어 "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", "OPTIONAL"은 [RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119)에 설명된 대로 해석해야 합니다.

> 참고: 이 명세에는 2.0 버전이 있습니다. [여기](remote_write_spec_2_0.md)를 참고하세요.

## 소개
### 배경

원격 쓰기 프로토콜은 발신자에서 수신자로 샘플을 손실 없이 실시간으로 안정적으로 전파할 수 있도록 설계되었습니다.

원격 쓰기 프로토콜은 상태가 없도록 설계되었습니다. 메시지 사이의 통신은 엄격히 존재하지 않습니다. 따라서 이 프로토콜은 "스트리밍"으로 간주하지 않습니다. 스트리밍 효과를 얻으려면 HTTP/1.1이나 HTTP/2 등을 사용해 같은 연결로 여러 메시지를 보내야 합니다. gRPC 같은 "화려한" 기술도 고려했지만, 당시에는 널리 채택되지 않았고 AWS EC2 ELB 같은 로드 밸런서 뒤에서 gRPC 서비스를 인터넷에 노출하기가 어려웠습니다.

원격 쓰기 프로토콜에는 하나의 요청으로 서로 다른 시계열의 여러 샘플을 보내는 것처럼 일괄 처리할 수 있는 여지가 있습니다. 같은 시계열의 여러 샘플을 같은 요청으로 보내는 일은 흔하지 않을 것으로 예상하지만, 프로토콜은 이를 지원합니다.

원격 쓰기 프로토콜은 애플리케이션이 Prometheus 원격 쓰기 호환 수신자에게 메트릭을 푸시하는 용도로 만들어진 것이 아닙니다. Prometheus 원격 쓰기 호환 발신자가 계측된 애플리케이션이나 익스포터를 스크레이프하고 원격 쓰기 메시지를 서버로 보내는 것을 의도합니다.

테스트 모음은 https://github.com/prometheus/compliance/tree/main/remotewrite/sender 에서 찾을 수 있습니다.

### 용어집

이 문서에서는 반드시 다음 정의를 따라야 합니다(MUST).

- "발신자(Sender)"는 Prometheus 원격 쓰기 데이터를 보내는 것입니다.
- "수신자(Receiver)"는 Prometheus 원격 쓰기 데이터를 받는 것입니다.
- "샘플(Sample)"은 (타임스탬프, 값) 쌍입니다.
- "레이블(Label)"은 (키, 값) 쌍입니다.
- "시계열(Series)"은 고유한 레이블 집합으로 식별되는 샘플의 목록입니다.

## 정의
### 프로토콜

원격 쓰기 프로토콜은 반드시 다음 시그니처를 가진 RPC로 구성되어야 합니다(MUST).

```
func Send(WriteRequest)

message WriteRequest {
  repeated TimeSeries timeseries = 1;
  // Cortex uses this field to determine the source of the write request.
  // We reserve it to avoid any compatibility issues.
  reserved  2;

  // Prometheus uses this field to send metadata, but this is
  // omitted from v1 of the spec as it is experimental.
  reserved  3;
}

message TimeSeries {
  repeated Label labels   = 1;
  repeated Sample samples = 2;
}

message Label {
  string name  = 1;
  string value = 2;
}

message Sample {
  double value    = 1;
  int64 timestamp = 2;
}
```

원격 쓰기 발신자는 반드시 쓰기 요청을 HTTP POST 요청의 본문에 인코딩하고, 제공된 URL 경로로 HTTP를 통해 수신자에게 보내야 합니다(MUST). 수신자는 메트릭을 받을 HTTP URL 경로를 임의로 지정할 수 있습니다(MAY).

타임스탬프는 반드시 유닉스 에포크 이후의 밀리초로 센 int64여야 합니다(MUST). 값은 반드시 float64여야 합니다(MUST).

HTTP 요청과 함께 반드시 다음 헤더를 보내야 합니다(MUST).

- `Content-Encoding: snappy`
- `Content-Type: application/x-protobuf`
- `User-Agent: <name & version of the sender>`
- `X-Prometheus-Remote-Write-Version: 0.1.0`

클라이언트는 사용자가 사용자 정의 HTTP 헤더를 보내도록 허용할 수 있습니다(MAY). 그러나 예약된 헤더를 보내는 방식으로 설정하도록 허용해서는 안 됩니다(MUST NOT). 자세한 내용은 https://github.com/prometheus/prometheus/pull/8416 을 참고하세요.

HTTP POST 본문의 원격 쓰기 요청은 반드시 [Google의 Snappy](https://github.com/google/snappy)로 압축해야 합니다(MUST). 반드시 블록 형식을 사용해야 하며(MUST), 프레임 형식을 사용해서는 안 됩니다(MUST NOT).

원격 쓰기 요청은 반드시 Google Protobuf 3으로 인코딩해야 하며(MUST), 반드시 위에서 정의한 스키마를 사용해야 합니다(MUST). [Prometheus 구현](https://github.com/prometheus/prometheus/blob/v2.24.0/prompb/remote.proto)은 [gogoproto 최적화](https://github.com/gogo/protobuf)를 사용한다는 점에 유의하세요. Golang이 아닌 언어로 작성된 수신자에서는 gogoproto 타입을 줄 수준에서 동등한 것으로 대체할 수 있습니다(MAY).

원격 쓰기 수신자의 응답 본문은 비어 있어야 합니다(SHOULD). 클라이언트는 반드시 응답 본문을 무시해야 합니다(MUST). 응답 본문은 향후 사용을 위해 예약되어 있습니다(RESERVED).

### 하위 및 상위 호환성

이 프로토콜은 [유의적 버전 2.0](https://semver.org/)을 따릅니다. 모든 1.x 호환 수신자는 반드시 모든 1.x 호환 발신자의 데이터를 읽을 수 있어야 하며(MUST), 이후 버전도 마찬가지입니다. 호환성을 깨는 변경이나 하위 호환되지 않는 변경은 명세의 2.x 버전으로 이어집니다.

proto 형식 자체는 몇 가지 면에서 상위/하위 호환됩니다.

- proto에서 필드를 제거하면 메이저 버전이 올라갑니다.
- (선택적) 필드를 추가하면 마이너 버전이 올라갑니다.

협상:

- 발신자는 반드시 헤더에 버전 번호를 보내야 합니다(MUST).
- 수신자는 지원하는 가장 높은 버전 번호를 응답 헤더("X-Prometheus-Remote-Write-Version")로 반환할 수 있습니다(MAY).
- 1.x보다 높은 형식으로 보내려는 발신자는 반드시 빈 1.x를 보내는 것으로 시작하여(MUST), 수신자가 다른 것을 지원한다고 응답하는지 확인해야 합니다. 발신자는 지원되는 어떤 버전이든 사용할 수 있습니다(MAY). 응답에 버전 헤더가 없으면 발신자는 반드시 1.x 호환성만 가정해야 합니다(MUST).

### 레이블

각 샘플과 함께 반드시 전체 레이블 집합을 보내야 합니다(MUST). 또한 샘플에 연결된 레이블 집합은 다음을 따릅니다.

- `__name__` 레이블을 포함해야 합니다(SHOULD).
- 반복되는 레이블 이름을 포함해서는 안 됩니다(MUST NOT).
- 반드시 레이블 이름이 사전순으로 정렬되어 있어야 합니다(MUST).
- 빈 레이블 이름이나 값을 포함해서는 안 됩니다(MUST NOT).

발신자는 반드시 유효한 메트릭 이름, 레이블 이름, 레이블 값만 보내야 합니다(MUST).

- 메트릭 이름은 반드시 정규식 `[a-zA-Z_:]([a-zA-Z0-9_:])*`를 따라야 합니다(MUST).
- 레이블 이름은 반드시 정규식 `[a-zA-Z_]([a-zA-Z0-9_])*`를 따라야 합니다(MUST).
- 레이블 값은 임의의 UTF-8 문자 시퀀스일 수 있습니다(MAY).

수신자는 레이블의 개수와 길이에 제한을 둘 수 있지만(MAY), 이는 수신자마다 다르며 이 문서의 범위를 벗어납니다.

"__"로 시작하는 레이블 이름은 시스템용으로 예약되어 있으며(RESERVED) 사용하지 않아야 합니다(SHOULD NOT). [Prometheus 데이터 모델](../../concepts/data_model.md)을 참고하세요.

원격 쓰기 수신자는 유효하지 않은 샘플이 함께 들어 있는 쓰기 요청에서 유효한 샘플을 수집할 수 있습니다(MAY). 수신자는 유효하지 않은 샘플이 하나라도 포함된 쓰기 요청에 대해 반드시 HTTP 400 상태 코드("Bad Request")를 반환해야 합니다(MUST). 수신자는 응답 본문에 사람이 읽을 수 있는 오류 메시지를 제공해야 합니다(SHOULD). 발신자는 오류 메시지를 해석하려고 해서는 안 되며(MUST NOT), 있는 그대로 로그에 기록해야 합니다(SHOULD).

### 순서
Prometheus 원격 쓰기 호환 발신자는 주어진 시계열의 샘플을 반드시 타임스탬프 순서로 보내야 합니다(MUST). Prometheus 원격 쓰기 호환 발신자는 서로 다른 시계열에 대한 여러 요청을 병렬로 보낼 수 있습니다(MAY).

### 재시도와 백오프
Prometheus 원격 쓰기 호환 발신자는 HTTP 5xx 응답을 받으면 반드시 쓰기 요청을 재시도해야 하며(MUST), 서버를 압도하지 않도록 반드시 백오프 알고리즘을 사용해야 합니다(MUST). HTTP 2xx 응답과 429 이외의 4xx 응답에는 쓰기 요청을 재시도해서는 안 됩니다(MUST NOT). HTTP 429 응답에는 재시도할 수 있으며(MAY), 이 경우 서버가 따라잡지 못하면 발신자가 "뒤처질" 수 있습니다. 이렇게 하는 이유는 서버 측 오류가 있을 때 데이터가 손실되지 않게 하고, 클라이언트 측 오류가 있을 때 계속 진행되게 하기 위해서입니다.

Prometheus 원격 쓰기 호환 수신자는 쓰기가 성공하면 반드시 HTTP 2xx 상태 코드로 응답해야 합니다(MUST). 쓰기가 실패하여 재시도해야 하면(SHOULD) 반드시 HTTP 상태 코드 5xx로 응답해야 합니다(MUST). 요청이 유효하지 않아 결코 성공할 수 없고 재시도하지 말아야 하면 반드시 HTTP 상태 코드 4xx로 응답해야 합니다(MUST).

### 스테일 마커
Prometheus 원격 쓰기 호환 발신자는 시계열에 더 이상 데이터가 추가되지 않을 때 반드시 스테일 마커(stale marker)를 보내야 합니다(MUST).

스테일 마커는 반드시 특수한 NaN 값 0x7ff0000000000002로 알려야 합니다(MUST). 이 값을 다른 용도로 사용해서는 안 됩니다(MUST NOT).

일반적으로 발신자는 다음 기법을 사용해 시계열에 더 이상 데이터가 추가되지 않는 시점을 감지할 수 있습니다.

1. 서비스 디스커버리를 사용하여 시계열을 노출하는 타깃이 사라졌음을 감지
1. 연속된 스크레이프 사이에 타깃이 더 이상 시계열을 노출하지 않음을 인지
1. 원래 시계열을 노출하던 타깃의 스크레이프 실패
1. 기록 규칙과 경보 규칙의 설정과 평가 추적

## 범위 밖
이 문서는 완전한 Prometheus 호환 모니터링 시스템에 필요한 모든 기능을 설명하려는 것이 아닙니다. 특히 다음 영역은 명세의 첫 번째 버전에서 범위 밖입니다.

**"up" 메트릭** "up" 메트릭의 정의와 의미 체계는 원격 쓰기 프로토콜의 범위를 벗어나며 별도로 문서화해야 합니다.

**HTTP 경로** HTTP 핸들러의 경로는 무엇이든 될 수 있으며, 반드시 발신자가 제공해야 합니다(MUST). 일반적으로 전체 URL을 설정에 지정할 것으로 예상합니다.

**영속성** Prometheus 원격 쓰기 호환 발신자는 수신자에 장애가 발생할 경우에 대비해 샘플 데이터를 영속적으로 버퍼링하는 것이 좋습니다.

**인증과 암호화** 원격 쓰기는 HTTP를 사용하므로 인증과 암호화는 전송 계층의 문제로 간주합니다. 발신자와 수신자는 일반적인 방식(Basic 인증, TLS 등)을 모두 지원해야 하며, 사용자 정의 인증 옵션을 자유롭게 추가할 수 있습니다. Prometheus 원격 쓰기 발신자와 향후의 에이전트가 사용자 정의 인증을 지원할 것이라고 가정해서는 안 되지만, 가능한 경우 일반적이고 널리 사용되는 인증 프로토콜을 지원하도록 노력하겠습니다.

**원격 읽기** 이미 어느 정도 반복 개선을 거친 별도의 인터페이스이며, 덜 널리 사용됩니다.

**샤딩** 원격 쓰기 병렬화를 위한 Prometheus의 현재 샤딩 방식은 어디까지나 구현 세부 사항이며 명세의 일부가 아닙니다. 발신자가 병렬화를 구현할 때는 반드시 시계열별 샘플 순서를 보존해야 합니다(MUST).

**백필** 명세는 얼마나 오래된 시계열을 푸시할 수 있는지에 제한을 두지 않지만, 서버나 구현에 따른 제약이 있을 수 있습니다.

**제한** 레이블의 개수와 길이, 배치 크기 등에 대한 제한은 이 문서의 범위를 벗어나지만, 구현이 합리적인 제한을 둘 것으로 예상합니다.

**푸시 기반 Prometheus** 애플리케이션이 Prometheus 원격 쓰기 호환 수신자에게 메트릭을 푸시하는 것은 이 시스템의 설계 목표가 아니었으며, 별도의 문서에서 다루어야 합니다.

**레이블** 모든 시계열은 "job" 및/또는 "instance" 레이블을 포함할 수 있습니다(MAY). 이 레이블은 일반적으로 발신자의 서비스 디스커버리가 추가하기 때문입니다. 필수는 아닙니다.

## 향후 계획
이 절에는 프로토콜 명세의 일부로 간주하지 않는 추측성 계획이 들어 있으며, 완전성을 위해 여기에 언급합니다.

**트랜잭션성** Prometheus는 "트랜잭션적"인 것, 즉 부분적으로 스크레이프된 타깃을 쿼리에 절대 노출하지 않는 것을 목표로 합니다. 원격 쓰기에서도 같은 일을 하려고 합니다. 예를 들어 앞으로는 원격 쓰기를 스크레이프와 "정렬"하여, 어쩌면 단일 스크레이프의 모든 샘플, 메타데이터, 예시(exemplar)를 하나의 원격 쓰기 요청으로 보내도록 하고 싶습니다. 이는 아직 설계되지 않았습니다.

**메타데이터**와 예시(exemplar) 위의 내용과 같은 맥락에서, 스크레이프한 샘플과 함께 메타데이터(타입 정보, 도움말 텍스트)와 예시도 보냅니다. 이를 하나의 원격 쓰기 요청으로 묶을 계획이며, 명세의 향후 버전에서는 이를 요구할 수도 있습니다. Prometheus는 현재 메타데이터와 예시 전송을 실험적으로 지원합니다.

**최적화** 레이블 이름과 값의 반복을 제거하여 메시지 크기를 줄이는 다양한 최적화를 조사하고자 합니다.

## 관련 항목
### 호환 발신자와 수신자

이 명세는 다음 구성 요소가 상호 작용하는 방식을 설명하기 위한 것입니다(2023년 4월 기준).

- [Prometheus](https://github.com/prometheus/prometheus/tree/master/storage/remote)("발신자"이자 "수신자")
- [Avalanche](https://github.com/prometheus-community/avalanche)("발신자") - Prometheus 메트릭 부하 테스트 도구
- [Cortex](https://github.com/cortexproject/cortex/blob/master/pkg/util/push/push.go#L20)("수신자")
- [Elastic Agent](https://docs.elastic.co/integrations/prometheus#prometheus-server-remote-write)("수신자")
- [Grafana Agent](https://github.com/grafana/agent)("발신자"이자 "수신자")
- [GreptimeDB](https://github.com/greptimeTeam/greptimedb)(["수신자"](https://docs.greptime.com/user-guide/ingest-data/for-observability/prometheus/))
- InfluxData의 Telegraf 에이전트([발신자](https://github.com/influxdata/telegraf/tree/master/plugins/serializers/prometheusremotewrite) 및 [수신자](https://github.com/influxdata/telegraf/pull/8967))
- [M3](https://m3db.io/docs/integrations/prometheus/#prometheus-configuration)("수신자")
- [Mimir](https://github.com/grafana/mimir)("수신자")
- [Oodle](https://docs.oodle.ai/integrations/metrics/prometheus/)("수신자")
- [OpenTelemetry Collector](https://github.com/open-telemetry/opentelemetry-collector-releases/)(["발신자"](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/prometheusremotewriteexporter#readme)이며 향후 "수신자"도 될 예정)
- [Thanos](https://thanos.io/tip/components/receive.md/)("수신자")
- Vector(["발신자"](https://vector.dev/docs/reference/configuration/sinks/prometheus_remote_write/)이자 ["수신자"](https://vector.dev/docs/reference/configuration/sources/prometheus_remote_write/))
- [VictoriaMetrics](https://github.com/VictoriaMetrics/VictoriaMetrics)(["수신자"](https://docs.victoriametrics.com/#prometheus-setup))

### FAQ

**왜 gRPC를 사용하지 않았나요?**
재미있게도 처음에는 gRPC를 사용했지만, 2016년에는 ELB를 통과시키기가 어려웠기 때문에 HTTP 위의 Protos로 전환했습니다. https://github.com/prometheus/prometheus/issues/1982

**왜 스트리밍 protobuf 메시지를 쓰지 않나요?**
지속적인 HTTP/1.1 연결을 사용하면 스트리밍에 꽤 가깝습니다. 물론 헤더를 다시 보내야 하지만, 새 TCP 연결을 설정하는 것보다는 비용이 적게 듭니다.

**왜 샘플을 순서대로 보내나요?**
순서 제약은 Prometheus에서 시계열 데이터에 사용하는 인코딩에서 비롯되며, 그 구현은 추가 전용입니다. 예를 들어 인코딩하기 전에 샘플을 버퍼링하고 재정렬하면 이 제약을 없앨 수 있습니다. 프로토콜의 향후 버전에서 이를 조사할 수 있습니다.

**순서 제약이 있는데 요청을 어떻게 병렬화할 수 있나요?**
샘플은 *주어진 시계열에 대해* 순서가 맞아야 합니다. 서로 다른 시계열에 대한 것이라면 원격 쓰기 요청을 병렬로 보낼 수 있습니다. Prometheus에서는 샘플을 레이블에 따라 별도의 큐로 샤딩한 다음, 각 큐에서 순차적으로 쓰기를 수행합니다. 이렇게 하면 같은 시계열의 샘플은 순서대로 전달되지만, 서로 다른 시계열의 샘플은 병렬로 전송되므로 서로 다른 시계열 사이에서는 "순서가 어긋날" 수 있습니다.

이것이 필요하다고 생각하는 이유는, 수신자가 순서가 어긋난 샘플을 지원할 수 있다고 하더라도 에이전트가 순서가 어긋난 샘플을 보내게 할 수는 없기 때문입니다. 그렇게 하면 Prometheus, Cortex, Thanos로 결코 보낼 수 없게 됩니다. 이렇게 하는 것은 생태계의 무결성을 보장하고, 커뮤니티가 "Prometheus에 쓸 수 있는 Prometheus 에이전트"와 그렇지 않은 에이전트로 나뉘거나 혼란스러워지는 것을 막기 위해서입니다.
