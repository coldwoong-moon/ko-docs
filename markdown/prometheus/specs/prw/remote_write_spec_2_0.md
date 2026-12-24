<!-- 원문: https://prometheus.io/docs/specs/prw/remote_write_spec_2_0/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus 원격 쓰기 2.0 명세 [실험적]

* 버전: 2.0-rc.7
* 상태: **실험적**
* 날짜: 2026년 10월

원격 쓰기(Remote-Write) 명세는 전반적으로 Prometheus와 Prometheus 원격 쓰기 호환 발신자가 Prometheus 또는 Prometheus 원격 쓰기 호환 수신자에게 데이터를 보내는 방법의 표준을 문서화하기 위한 것입니다.

이 문서는 프로토콜과 의미 체계에 사소한 변경을 더한 [Prometheus 원격 쓰기](remote_write_spec.md) API의 두 번째 버전을 정의하기 위한 것입니다. 이 두 번째 버전은 성능 향상과 비용 절감에 더해, 더 많은 사용 사례와 더 넓은 채택을 가능하게 하는 새 기능을 갖춘 새로운 Protobuf 메시지를 추가합니다. 또한 두 번째 버전은 [1.0 원격 쓰기 명세](remote_write_spec.md#protocol)의 이전 Protobuf 메시지를 사용 중단하고, 신뢰성을 위해 필수 [`X-Prometheus-Remote-Write-*-Written` HTTP 응답 헤더](#required-written-response-headers)를 추가합니다. 마지막으로 이 명세는 기존의 기본적인 콘텐츠 협상 요청 헤더를 사용하여 (단일 엔드포인트에서도) 하위 호환되는 발신자와 수신자를 구현하는 방법을 설명합니다. 필요하면 더 발전된 자동 콘텐츠 협상 메커니즘이 향후 마이너 버전에 추가될 수 있습니다. 2.0 명세의 근거는 [공식 제안서](https://github.com/prometheus/proposals/pull/35)를 참고하세요.

이 문서의 핵심 단어 "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "MAY", "OPTIONAL"은 [RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119)에 설명된 대로 해석해야 합니다.

> 참고: 이것은 원격 쓰기 2.0 명세의 릴리스 후보입니다. 즉, 이 명세는 현재 실험적 상태입니다. 큰 변경은 예상하지 않지만, 초기 채택자의 피드백에 따라 필요하면 호환성을 깰 권리를 보유합니다. 피드백, 질문, 제안은 [공개된 제안이 있는 PR](https://github.com/prometheus/proposals/pull/35)에 댓글로 추가해야 합니다.

## 소개

### 배경

원격 쓰기 프로토콜은 발신자에서 수신자로 샘플을 손실 없이 실시간으로 안정적으로 전파할 수 있도록 설계되었습니다.

<!---
For the detailed rationales behind each 2.0 Remote-Write decision, see: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md
-->
원격 쓰기 프로토콜은 상태가 없도록 설계되었습니다. 메시지 사이의 통신은 엄격히 존재하지 않습니다. 따라서 이 프로토콜은 "스트리밍"으로 간주하지 않습니다. 스트리밍 효과를 얻으려면 HTTP/1.1이나 HTTP/2 등을 사용해 같은 연결로 여러 메시지를 보내야 합니다. gRPC 같은 "화려한" 기술도 고려했지만, 당시에는 널리 채택되지 않았고 AWS EC2 ELB 같은 로드 밸런서 뒤에서 gRPC 서비스를 인터넷에 노출하기가 어려웠습니다.

원격 쓰기 프로토콜에는 하나의 요청으로 서로 다른 시계열의 여러 샘플을 보내는 것처럼 일괄 처리할 수 있는 여지가 있습니다. 같은 시계열의 여러 샘플을 같은 요청으로 보내는 일은 흔하지 않을 것으로 예상하지만, Protobuf 메시지는 이를 지원합니다.

적합성 테스트는 다음에서 찾을 수 있습니다.

* 발신자: https://github.com/prometheus/compliance/tree/main/remotewrite/sender
* 수신자: https://github.com/prometheus/compliance/tree/main/remotewrite/receiver

### 용어집

이 문서에서는 다음 정의를 따릅니다.

* `Remote-Write`(원격 쓰기)는 이 Prometheus 프로토콜의 이름입니다.
* `Protocol`(프로토콜)은 클라이언트와 서버가 메트릭을 전송할 수 있게 하는 통신 명세입니다.
* `Protobuf Message`(Protobuf 메시지 또는 Proto 메시지)는 이 프로토콜의 데이터 구조에 대한 [콘텐츠 타입](https://www.rfc-editor.org/rfc/rfc9110.html#name-content-type) 정의를 가리킵니다. 이 명세는 [Google Protocol Buffers("protobuf")](https://protobuf.dev/)만 사용하므로, 스키마는 ["proto" 파일](https://protobuf.dev/programming-guides/proto3/)에 정의되고 단일 Protobuf ["메시지"](https://protobuf.dev/programming-guides/proto3/#simple)로 표현됩니다.
* `Wire Format`(와이어 형식)은 데이터가 와이어(즉, 네트워크)를 통해 이동할 때의 형식입니다. 원격 쓰기의 경우 이는 항상 압축된 바이너리 protobuf 형식입니다.
* `Sender`(발신자)는 원격 쓰기 데이터를 보내는 것입니다.
* `Receiver`(수신자)는 원격 쓰기 데이터를 받는(쓰는) 것입니다. `Written`의 의미는 수신자에게 달려 있습니다. 예를 들어 보통은 받은 데이터를 데이터베이스에 저장하는 것을 의미하지만, 단순히 검증하거나 분할하거나 보강하는 것일 수도 있습니다.
* `Mode`(모드)는 `Protocol` 위에 더해지는 추가 규칙의 집합으로, 선택적인 발신자와 수신자의 의미 체계를 결정적인 계약으로 강화합니다.
* `Written`(쓰임)은 `Receiver`가 받아서 수락하는 데이터를 가리킵니다. 이 데이터를 영속 저장소에 수집했는지, WAL에 썼는지 등은 `Receiver`에게 달려 있습니다. 유일한 구분은 `Receiver`가 이 데이터를 오류 응답으로 명시적으로 거부하지 않고 수락했다는 점입니다.
* `Sample`(샘플)은 (시작 타임스탬프, 타임스탬프, 값)의 삼중쌍입니다.
* `Histogram`(히스토그램)은 (시작 타임스탬프, 타임스탬프, [히스토그램 값](https://github.com/prometheus/docs/blob/b9657b5f5b264b81add39f6db2f1df36faf03efe/content/docs/concepts/native_histograms.md))의 삼중쌍입니다.
* `Label`(레이블)은 (키, 값) 쌍입니다.
* `Series`(시계열)는 고유한 레이블 집합으로 식별되는 샘플(또는 히스토그램)의 목록입니다.

## 정의

### 프로토콜

원격 쓰기 프로토콜은 반드시 요청 본문을 Google Protocol Buffers로 직렬화한 다음 압축한 RPC로 구성되어야 합니다(MUST).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#a-new-protobuf-message-identified-by-fully-qualified-name-old-one-deprecated
-->
protobuf 직렬화는 반드시 다음 Protobuf 메시지 중 하나를 사용해야 합니다(MUST).

* [원격 쓰기 1.0 명세](remote_write_spec.md#protocol)에서 도입된 `prometheus.WriteRequest`. 2.0부터 이 메시지는 사용 중단되었습니다. 호환성을 위해서만 사용해야 합니다(SHOULD). 발신자와 수신자는 `prometheus.WriteRequest`를 지원하지 않을 수 있습니다(MAY NOT).
* 이 명세에서 도입되고 [아래](#protobuf-message)에 정의된 `io.prometheus.write.v2.Request`. 발신자와 수신자는 가능하면 이 메시지를 사용해야 합니다(SHOULD). 발신자와 수신자는 반드시 `io.prometheus.write.v2.Request`를 지원해야 합니다(MUST).

Protobuf 메시지는 반드시 바이너리 와이어 형식을 사용해야 합니다(MUST). 그런 다음 반드시 [Content-Encoding](#content-encoding)에 나열된 압축 중 하나로 압축해야 합니다(MUST).

발신자는 반드시 직렬화되고 압축된 Protobuf 메시지를 HTTP POST 요청의 본문에 담아, 제공된 URL 경로로 HTTP를 통해 수신자에게 보내야 합니다(MUST). 수신자는 메트릭을 받을 HTTP URL 경로를 임의로 지정할 수 있습니다(MAY).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#basic-content-negotiation-built-on-what-we-have
-->
발신자는 반드시 HTTP 요청과 함께 다음 예약된 헤더를 보내야 합니다(MUST).

- `Content-Encoding`
- `Content-Type`
- `X-Prometheus-Remote-Write-Version`
- `User-Agent`

발신자는 사용자가 사용자 정의 HTTP 헤더를 추가하도록 허용할 수 있습니다(MAY). 그러나 예약된 헤더를 보내는 방식으로 설정하도록 허용해서는 안 됩니다(MUST NOT).

#### Content-Encoding

```
Content-Encoding: <compression>
```

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#no-new-compression-added--yet-
Relaxed in 2.0-rc.7: `snappy` stays mandatory, `gzip` and `zstd` are optional for Receivers.
-->
콘텐츠 인코딩 요청 헤더는 반드시 [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-content-encoding)을 따라야 합니다(MUST). 발신자는 반드시 다음 값 중 정확히 하나를 사용해야 합니다(MUST).

* `snappy`: [Google의 Snappy](https://github.com/google/snappy). 반드시 [블록 형식](https://github.com/google/snappy/blob/2c94e11145f0b7b184b831577c93e5a41c4c0346/format_description.txt)을 사용해야 하며(MUST), [프레임 형식](https://github.com/google/snappy/blob/2c94e11145f0b7b184b831577c93e5a41c4c0346/framing_format.txt)을 사용해서는 안 됩니다(MUST NOT).
* `gzip`: 반드시 [RFC 1952](https://www.rfc-editor.org/rfc/rfc1952.html)를 따라야 합니다(MUST).
* `zstd`: 반드시 [RFC 8878](https://www.rfc-editor.org/rfc/rfc8878.html)과 [RFC 9659](https://www.rfc-editor.org/rfc/rfc9659.html)를 따라야 합니다(MUST). 사전(dictionary)을 사용해서는 안 됩니다(MUST NOT).

요청의 `Content-Encoding`을 지원하지만 본문을 디코딩할 수 없는 수신자는 [400 HTTP Bad Request](https://www.rfc-editor.org/rfc/rfc9110.html#name-400-bad-request)를 반환해야 합니다(SHOULD). 지원하지 않는 `Content-Encoding`에는 415를 반환합니다([지원하지 않는 요청 콘텐츠](#unsupported-request-content) 참고).

발신자는 `prometheus.WriteRequest`에 `gzip`이나 `zstd`를 사용해서는 안 됩니다(MUST NOT). 이 메시지는 [1.0](remote_write_spec.md)과 같이 `snappy`만 사용합니다. 수신자는 `gzip`이나 `zstd`로 압축된 `prometheus.WriteRequest`를 [415 HTTP Unsupported Media Type](https://www.rfc-editor.org/rfc/rfc9110.html#name-415-unsupported-media-type)으로 거부할 수 있습니다(MAY).

발신자와 수신자는 반드시 `snappy`를 지원해야 합니다(MUST). 수신자는 `gzip`과 `zstd`를 지원해야 합니다(SHOULD). 발신자는 `gzip`이나 `zstd`를 사용할 수 있으며(MAY), 다르게 설정되었거나 수신자가 `Accept-Encoding`으로 해당 인코딩을 알린 경우가 아니라면 `snappy`를 사용해야 합니다(SHOULD).

수신자는 [`Accept-Encoding`](https://www.rfc-editor.org/rfc/rfc9110.html#name-accept-encoding) 응답 헤더로 지원하는 `Content-Encoding` 값을 알립니다. 수신자는 2xx 응답에 이 헤더를 보낼 수 있습니다(MAY). [415 HTTP Unsupported Media Type](https://www.rfc-editor.org/rfc/rfc9110.html#name-415-unsupported-media-type)에서는 지원하지 않는 `Content-Encoding`이 원인일 때 이 헤더를 보내야 하며(SHOULD), 그렇지 않으면 보내서는 안 됩니다(MUST NOT). `gzip`이나 `zstd`로 보낸 요청에 HTTP 415를 받은 발신자는 반드시 `snappy`(또는 415의 `Accept-Encoding`이 허용하고 해당 요청에 아직 시도하지 않은 다른 허용된 인코딩)로 재시도해야 합니다(MUST). 단, 415에 `Accept`가 있고 `Accept-Encoding`이 없는 경우는 예외입니다.

#### Content-Type

```
Content-Type: application/x-protobuf
Content-Type: application/x-protobuf;proto=<fully qualified name>
Content-Type: application/x-protobuf;proto=<fully qualified name>;mode=<mode>
```

콘텐츠 타입 요청 헤더는 반드시 [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html#name-content-type)을 따라야 합니다(MUST). 발신자는 반드시 `application/x-protobuf`를 유일한 미디어 타입으로 사용해야 합니다(MUST). 발신자는 헤더 값에 `;proto=` 매개변수를 추가하여, 위에서 언급한 두 가지 중 사용된 Protobuf 메시지의 정규화된 전체 이름을 나타낼 수 있습니다(MAY). 또한 발신자는 Protobuf 메시지에 정의된 [모드](#modes)(추가적인 의미 규칙)가 있으면 `;mode=` 매개변수를 추가하여 이를 나타낼 수 있습니다(MAY). 결과적으로 발신자는 반드시 다음의 지원되는 헤더 값 중 하나를 보내야 합니다(MUST).

PRW 1.0에서 도입되었고 `prometheus.WriteRequest`로 식별되는 사용 중단된 메시지의 경우:

* `Content-Type: application/x-protobuf`
* `Content-Type: application/x-protobuf;proto=prometheus.WriteRequest`

PRW 2.0에서 도입되었고 `io.prometheus.write.v2.Request`로 식별되는 메시지의 경우:

* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request`
* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request;mode=none`(`;mode=`를 생략하는 것과 같음. [모드](#modes) 참고)
* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request;mode=stateless`([모드](#modes) 참고)
* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request;mode=stateless-st`([모드](#modes) 참고)

1.x 수신자와 통신할 때 발신자는 하위 호환성을 위해 `Content-Type: application/x-protobuf`를 사용해야 합니다(SHOULD). 그렇지 않으면 발신자는 `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request`(선택적으로 `;mode=none`, `;mode=stateless`, `;mode=stateless-st`와 함께)를 사용해야 합니다(SHOULD). 2.x 이후에는 더 많은 Protobuf 메시지나 모드가 추가될 수 있습니다.

수신자는 반드시 콘텐츠 타입 헤더를 사용하여 사용할 Protobuf 메시지 스키마를 식별해야 하며(MUST), [모드](#modes)를 식별하는 데에도 사용할 수 있습니다(MAY). 실수로 잘못된 스키마를 선택하면 비결정적 동작(예: 손상)이 발생할 수 있습니다.

> 참고: [`io.prometheus.write.v2.Request`](#protobuf-message)의 예약된 필드 덕분에, 수신자가 실수로 `prometheus.WriteRequest`라는 잘못된 스키마를 사용하면 빈 메시지가 됩니다. 이는 대체로 예상치 못한 오류를 피하기 위한 편의이지만, 이에 의존하지 마세요. 향후의 Protobuf 메시지에는 이 기능이 없을 수 있습니다.

#### X-Prometheus-Remote-Write-Version

```
X-Prometheus-Remote-Write-Version: <Remote-Write spec major and minor version>
```

1.x 수신자와 통신할 때 발신자는 하위 호환성을 위해 반드시 `X-Prometheus-Remote-Write-Version: 0.1.0`을 사용해야 합니다(MUST). 그렇지 않으면 발신자는 자신이 호환되는 가장 최신의 원격 쓰기 버전을 사용해야 합니다(SHOULD). 예: `X-Prometheus-Remote-Write-Version: 2.0.0`

#### User-Agent

```
User-Agent: <name & version of the Sender>
```

발신자는 반드시 사용자 에이전트 헤더를 포함해야 하며(MUST), 이 헤더는 [RFC 9110 User-Agent 헤더 형식](https://www.rfc-editor.org/rfc/rfc9110.html#name-user-agent)을 따라야 합니다(SHOULD).

### 응답

모든 데이터를 성공적으로 쓴 수신자는 반드시 [성공을 나타내는 2xx HTTP 상태 코드](https://www.rfc-editor.org/rfc/rfc9110.html#name-successful-2xx)를 반환해야 합니다(MUST). 이렇게 성공한 경우 수신자의 응답 본문은 비어 있어야 하고(SHOULD) 상태 코드는 [204 HTTP No Content](https://www.rfc-editor.org/rfc/rfc9110.html#name-204-no-content)여야 합니다(SHOULD). 발신자는 반드시 응답 본문을 무시해야 합니다(MUST). 응답 본문은 향후 사용을 위해 예약되어 있습니다(RESERVED).

비동기로 작동하는 수신자(예: 동기적으로 파싱하지 않고 나중에 처리하기 위해 페이로드를 메시지 큐나 파이프라인에 수집하는 경우)는 [202 HTTP Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#name-202-accepted) 상태 코드를 반환할 수 있습니다(MAY). 이는 요청이 처리 대상으로 수락되었지만 처리가 완료되지는 않았음을 나타냅니다.

수신자가 알고 있는 전송된 데이터(예: 샘플, 히스토그램, 예시(exemplar)) 중 일부라도 동기적으로 성공적으로 쓰이지 않았거나([부분 쓰기](#partial-write)와 전체 쓰기 거부 모두 해당) 비동기 처리로 보내지지 않았다면(예: 큐가 가득 참), 수신자는 2xx HTTP 상태 코드를 반환해서는 안 됩니다(MUST NOT). 이런 경우 수신자는 반드시 응답 본문에 사람이 읽을 수 있는 오류 메시지를 제공해야 합니다(MUST). 수신자의 오류에는 거부된 샘플의 양과 거부된 이유에 대한 정보가 포함되어야 합니다(SHOULD). 발신자는 오류 메시지를 해석하려고 해서는 안 되며(MUST NOT), 있는 그대로 로그에 기록해야 합니다(SHOULD).

다음 하위 절에서는 헤더와 여러 쓰기 오류 사례에 관한 발신자와 수신자의 의미 체계를 명시합니다.

#### 필수 `Written` 응답 헤더

<!---
Rationales: https://github.com/prometheus/prometheus/issues/14359
-->
콘텐츠 협상에 성공하면 수신자는 받은 데이터 배치를 처리합니다(씁니다). 중요한 데이터 종류(현재는 샘플, 히스토그램, 예시) 각각의 처리가 (성공이든 실패든) 완료되면 수신자는 반드시 성공적으로 쓴 요소의 정확한 수를 담은 전용 HTTP `X-Prometheus-Remote-Write-*-Written` 응답 헤더를 보내야 합니다(MUST).

`202 Accepted`를 반환하는 비동기 수신자는 개수를 동기적으로 계산할 수 없으면(검증이 지연되면) 이 헤더를 생략할 수 있습니다(MAY). 비동기 수신자는 다른 채널을 통해 클라이언트에 오류를 전파해야 합니다(SHOULD).

각 헤더 값은 반드시 단일 64비트 정수여야 합니다(MUST). 헤더 이름은 반드시 다음과 같아야 합니다(MUST).

```
X-Prometheus-Remote-Write-Samples-Written <count of all successfully written Samples>
X-Prometheus-Remote-Write-Histograms-Written <count of all successfully written Histogram samples>
X-Prometheus-Remote-Write-Exemplars-Written <count of all successfully written Exemplars>
```

2xx 상태 코드나 4xx 상태 코드를 받으면, 발신자는 누락된 `X-Prometheus-Remote-Write-*-Written` 응답 헤더가 있을 때 해당 범주(예: 샘플)의 요소를 수신자가 하나도 쓰지 않았다(개수 `0`)고 가정할 수 있습니다(CAN).

다음의 경우 발신자는 같은 가정을 해서는 안 됩니다(MUST NOT).

* `202 Accepted` 상태 코드를 받은 경우. 비동기 수신자는 검증을 지연할 수 있기 때문입니다.
* 사용 중단된 `prometheus.WriteRequest` Protobuf 메시지를 사용하는 경우. 이 기능이 없는 1.0 수신자를 만날 위험이 있기 때문입니다.

발신자는 이 헤더를 사용해 수신자가 데이터의 어느 부분을 성공적으로 썼는지 확인할 수 있습니다(MAY). 일반적인 사용 사례는 다음과 같습니다.

* [부분 쓰기](#partial-write) 실패 상황을 더 잘 처리하기: 발신자는 더 정확한 클라이언트 계측과 오류 처리를 위해 이 헤더를 사용할 수 있습니다(MAY).
* 잘못된 1.0 수신자 구현 감지하기: 발신자가 `io.prometheus.write.v2.Request` 요청을 사용해 데이터를 보내고 수신자에게서 `202 Accepted` 이외의 2xx HTTP 상태 코드를 받았지만 `X-Prometheus-Remote-Write-*-Written` 응답 헤더가 하나도 없으면, 발신자는 [415 HTTP Unsupported Media Type](https://www.rfc-editor.org/rfc/rfc9110.html#name-415-unsupported-media-type) 상태 코드로 가정해야 합니다(SHOULD). 이는 `Content-Type` 요청 헤더를 확인하지 않는 1.0 수신자에서 흔한 문제입니다. `io.prometheus.write.v2.Request` 페이로드를 실수로 `prometheus.WriteRequest` 스키마로 디코딩하면 빈 결과가 나오고 디코딩 오류는 발생하지 않습니다.
* 다른 잘못된 구현이나 문제 감지하기: 발신자는 이 헤더를 사용해 잘못된 발신자 및 수신자 구현이나 다른 문제를 감지할 수 있습니다(MAY).

발신자는 원격 쓰기 응답 헤더를 보고 수신자가 구현한 원격 쓰기 명세 버전을 가정해서는 안 됩니다(MUST NOT).

향후 더 많은 (선택적) 헤더가 추가될 수 있습니다. 예를 들어 확인할 가치가 있는 엔터티나 필드가 더 추가될 때입니다.

#### 부분 쓰기

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes
-->
발신자는 원격 쓰기를 사용해 여러 시계열의 샘플을 하나의 요청으로 보내야 합니다(SHOULD). 그 결과 수신자는 유효하지 않거나 그 밖의 이유로 쓰이지 않은 샘플이 함께 들어 있는 쓰기 요청에서 유효한 샘플을 쓸 수 있으며(MAY), 이는 부분 쓰기 사례에 해당합니다. 이런 경우 수신자는 반드시 [유효하지 않은 샘플](#invalid-samples)과 [부분 쓰기 재시도](#retries-on-partial-writes) 절에 따라 2xx가 아닌 상태 코드를 반환해야 합니다(MUST).

#### 지원하지 않는 요청 콘텐츠

수신자는 발신자가 제공한 콘텐츠 타입이나 인코딩을 지원하지 않으면 반드시 [415 HTTP Unsupported Media Type](https://www.rfc-editor.org/rfc/rfc9110.html#name-415-unsupported-media-type) 상태 코드를 반환해야 합니다(MUST). 지원하지 않는 `Content-Type`이 415의 원인이면, 수신자는 지원하는 `;proto=` 및 `;mode=` 매개변수를 포함해 지원하는 `Content-Type` 값을 나열한 [`Accept`](https://www.rfc-editor.org/rfc/rfc9110.html#name-accept) 응답 헤더를 포함하여 발신자가 수신자의 지원 사항을 추측하지 않고 판단할 수 있게 해야 하며(SHOULD), 그렇지 않으면 이 헤더를 보내서는 안 됩니다(MUST NOT). 지원하지 않는 `Content-Encoding`에 대해서는 [Content-Encoding](#content-encoding)을 참고하세요.

발신자는 하위 호환성을 위해, 위와 같은 이유로 1.x 수신자가 [400 HTTP Bad Request](https://www.rfc-editor.org/rfc/rfc9110.html#name-400-bad-request)를 반환할 것으로 예상해야 합니다(SHOULD).

#### 유효하지 않은 샘플

수신자는 이 명세나 협상된 [모드](#modes)를 위반하는 데이터(샘플, 히스토그램, 예시 또는 전체 시계열 등)를 거부해야 합니다(SHOULD). 수신자는 수신자별 제한과 공백(예: 네이티브 히스토그램 미지원, 레이블 개수나 길이 제한)을 위반하는 데이터를 거부할 수 있습니다(MAY). 유효하지 않은 데이터가 하나라도 포함된 쓰기 요청에 대해 수신자는 (전체 요청을 거부하든 [부분 쓰기](#partial-write)를 수행하든) [재시도 가능한 부분 쓰기](#retries-on-partial-writes)가 발생하지 않는 한 반드시 [400 HTTP Bad Request](https://www.rfc-editor.org/rfc/rfc9110.html#name-400-bad-request) 상태 코드를 반환해야 합니다(MUST).

발신자는 4xx HTTP 상태 코드([429](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429)와 아래에서 설명하는 415는 제외)에 재시도해서는 안 됩니다(MUST NOT). 수신자는 쓰기 작업이 결코 성공할 수 없으며 재시도하지 말아야 함을 나타내기 위해 반드시 이 코드를 사용해야 합니다(MUST). 발신자는 415 HTTP 상태 코드를 받으면 다른 콘텐츠 타입이나 인코딩으로(`Accept`와 `Accept-Encoding` 응답 헤더가 있으면 이를 사용하여. [지원하지 않는 요청 콘텐츠](#unsupported-request-content)와 [Content-Encoding](#content-encoding) 참고) 재시도하여 수신자가 이를 지원하는지 확인할 수 있으며(MAY), [Content-Encoding](#content-encoding)에 설명된 경우에는 반드시 재시도해야 합니다(MUST).

### 재시도와 백오프

수신자는 서버 과부하 상황을 나타내기 위해 [429 HTTP Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429) 상태 코드를 반환할 수 있습니다(MAY). 수신자는 다음 쓰기 시도 시간을 나타내기 위해 [Retry-After](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after) 헤더를 반환할 수 있습니다(MAY). 수신자는 내부 서버 오류를 나타내기 위해 5xx HTTP 상태 코드를 반환할 수 있습니다(MAY).

발신자는 429 HTTP 상태 코드에 재시도할 수 있습니다(MAY). 발신자는 5xx HTTP에는 반드시 쓰기 요청을 재시도해야 합니다(MUST). 발신자는 서버를 압도하지 않도록 반드시 백오프 알고리즘을 사용해야 합니다(MUST). 발신자는 다음 재시도 시간을 추정하기 위해 [Retry-After 응답 헤더](https://www.rfc-editor.org/rfc/rfc9110.html#name-retry-after)를 처리할 수 있습니다(MAY).

429와 5xx의 처리가 다른 이유는, 수신자가 요청량을 따라잡지 못하거나 수신자가 가용성을 보호하기 위해 발신자의 속도를 제한하기로 했을 때 발신자가 "뒤처질" 수 있기 때문입니다. 결과적으로 발신자는 429에 재시도하지 않기로 선택할 수 있습니다. 이렇게 하면 발신자 측 오류(예: 너무 많은 트래픽)가 있을 때는 계속 진행할 수 있고, 수신자 측 오류(5xx)가 있을 때는 데이터가 손실되지 않습니다.

#### 부분 쓰기 재시도

수신자는 부분 쓰기나 [일부 샘플이 유효하지 않은 경우](#partial-write)에 발신자가 전체 요청을 재시도하기를 기대하면 5xx HTTP 또는 429 HTTP 상태 코드를 반환할 수 있습니다(MAY). 이 경우 발신자가 같은 요청으로 재시도할 수 있으므로(MAY) 수신자는 반드시 멱등성을 지원해야 합니다(MUST).

### 하위 및 상위 호환성

이 프로토콜은 [유의적 버전 2.0](https://semver.org/)을 따릅니다. 모든 2.x 호환 수신자는 반드시 모든 2.x 호환 발신자의 데이터를 읽을 수 있어야 하며(MUST), 그 반대도 마찬가지입니다. 호환성을 깨는 변경이나 하위 호환되지 않는 변경은 명세의 3.x 버전으로 이어집니다.

(와이어 형식의) Protobuf 메시지 자체는 몇 가지 면에서 상위/하위 호환됩니다.

* Protobuf 메시지에서 필드를 제거하려면 메이저 버전을 올려야 합니다.
* (선택적) 필드 추가는 마이너 버전을 올려서 할 수 있습니다.

다시 말해, 2.x의 향후 마이너 버전은 하위 호환되는 한(예: 수신자와 발신자 모두에게 선택적인 한) `io.prometheus.write.v2.Request`에 새로운 선택적 필드를 추가하거나 새로운 압축, Protobuf 메시지, 협상 메커니즘을 추가할 수 있습니다(MAY).

#### 2.x와 1.x의 호환성

2.x 프로토콜은 새로운 필수 `io.prometheus.write.v2.Request` Protobuf 메시지를 도입하고 `prometheus.WriteRequest`를 사용 중단하여 1.x와의 호환성을 깹니다.

2.x 발신자는 사용자가 발신자가 사용할 콘텐츠 타입을 설정할 수 있게 하여 1.x 수신자를 지원할 수 있습니다(MAY). 또한 2.x 발신자는 수신자가 415 HTTP 상태 코드를 반환하면 자동으로 다른 콘텐츠 타입으로 대체할 수 있습니다(MAY).

## Protobuf 메시지

### `io.prometheus.write.v2.Request`

`io.prometheus.write.v2.Request`는 원격 쓰기 1.0의 `prometheus.WriteRequest` 메시지를 대체하고 사용 중단하기 위한 새로운 Protobuf 메시지를 가리킵니다.

전체 스키마이자 진실의 원천은 Prometheus 저장소의 [`prompb/io/prometheus/write/v2/types.proto`](https://github.com/prometheus/prometheus/blob/main/prompb/io/prometheus/write/v2/types.proto)에 있습니다. `gogo` 의존성과 옵션은 무시할 수 있습니다(CAN)([결국 제거될 예정입니다](https://github.com/prometheus/prometheus/issues/11908)). 직렬화된 형식에 영향을 주지 않으므로 명세의 일부가 아닙니다.

새로운 `io.prometheus.write.v2.Request`의 단순화한 버전은 다음과 같습니다.

```
message Request {
  reserved 1 to 3;

  // symbols contains a de-duplicated array of string elements used for various
  // items in a Request message, like labels and metadata items. For the sender's convenience
  // around empty values for optional fields like unit_ref, symbols array MUST start with
  // empty string.
  //
  // To decode each of the symbolized strings, referenced, by "ref(s)" suffix, you
  // need to lookup the actual string by index from symbols array. The order of
  // strings is up to the sender. The receiver should not assume any particular encoding.
  repeated string symbols = 4;
  // timeseries represents an array of distinct series with 0 or more samples.
  repeated TimeSeries timeseries = 5;
}

// TimeSeries represents a single series.
message TimeSeries {
  reserved 6;

  // labels_refs is a list of label name-value pair references, encoded
  // as indices to the Request.symbols array. This list's length is always
  // a multiple of two, and the underlying labels should be sorted lexicographically.
  //
  // Note that there might be multiple TimeSeries objects in the same
  // Requests with the same labels e.g. for different exemplars, metadata
  // or start timestamp.
  repeated uint32 labels_refs = 1;

  // TimeSeries messages must specify at least one float sample, native histogram sample
  // or exemplar. Samples and histograms must not be specified at the same time.
  // Exemplars may be specified without samples or histograms. For a typical sender
  // (real-time metric streaming), in healthy cases, there will be only one sample or histogram.
  //
  // Samples and histograms are sorted by timestamp (older first).
  repeated Sample samples = 2;
  repeated Histogram histograms = 3;

  // exemplars represents an optional set of exemplars for this series or series's samples/histograms if present.
  repeated Exemplar exemplars = 4;

  // metadata represents the metadata associated with the given series' samples.
  Metadata metadata = 5;
}

// Exemplar contains additional information associated with a series or series's samples/histograms if present.
// It is typically used to attach an example trace or request ID associated with
// the metric changes.
message Exemplar {
  // labels_refs is an optional list of label name-value pair references, encoded
  // as indices to the Request.symbols array. This list's len is always
  // a multiple of 2, and the underlying labels should be sorted lexicographically.
  // If the exemplar references a trace it should use the `trace_id` label name, as a best practice.
  repeated uint32 labels_refs = 1;
  // value represents an exact example value. This can be useful when the exemplar
  // is attached to a histogram, which only gives an estimated value through buckets.
  double value = 2;
  // timestamp represents the timestamp of the exemplar in ms.
  //
  // For Go, see github.com/prometheus/prometheus/model/timestamp/timestamp.go
  // for conversion from/to time.Time to Prometheus timestamp.
  int64 timestamp = 3;
}

// Sample represents series sample.
message Sample {
  // value of the sample.
  double value = 1;
  // timestamp represents timestamp of the sample in ms.
  //
  // For Go, see github.com/prometheus/prometheus/model/timestamp/timestamp.go
  // for conversion from/to time.Time to Prometheus timestamp.
  int64 timestamp = 2;
  // start_timestamp represents an optional start timestamp for the sample,
  // in ms format. This information is typically used for counter, histogram (cumulative)
  // or delta type metrics.
  //
  // For cumulative metrics, the start timestamp represents the time when the
  // counter started counting (sometimes referred to as created timestamp), which
  // can increase the accuracy of certain processing and query semantics (e.g. rates).
  //
  // Note:
  // * That some receivers might require start timestamps for certain metric
  // types; rejecting such samples within the Request as a result.
  // * start timestamp is the same as "created timestamp" name Prometheus used in the past.
  //
  // For Go, see github.com/prometheus/prometheus/model/timestamp/timestamp.go
  // for conversion from/to time.Time to Prometheus timestamp.
  //
  // Note that the "optional" keyword is omitted due to efficiency and consistency.
  // Zero value means value not set. If you need to use exactly zero value for
  // the timestamp, use 1 millisecond before or after.
  int64 start_timestamp = 3;
}

// Metadata represents the metadata associated with the given series' samples.
message Metadata {
  enum MetricType {
    METRIC_TYPE_UNSPECIFIED    = 0;
    METRIC_TYPE_COUNTER        = 1;
    METRIC_TYPE_GAUGE          = 2;
    METRIC_TYPE_HISTOGRAM      = 3;
    METRIC_TYPE_GAUGEHISTOGRAM = 4;
    METRIC_TYPE_SUMMARY        = 5;
    METRIC_TYPE_INFO           = 6;
    METRIC_TYPE_STATESET       = 7;
  }
  MetricType type = 1;
  // help_ref is a reference to the Request.symbols array representing help
  // text for the metric. Help is optional, reference should point to an empty string in
  // such a case.
  uint32 help_ref = 3;
  // unit_ref is a reference to the Request.symbols array representing a unit
  // for the metric. Unit is optional, reference should point to an empty string in
  // such a case.
  uint32 unit_ref = 4;
}

// A native histogram message, supporting
// * sparse exponential bucketing, custom bucketing.
// * float or integer histograms.
//
// See the full spec: https://prometheus.io/docs/specs/native_histograms/
message Histogram { ... }
```

모든 타임스탬프는 반드시 유닉스 에포크 이후의 밀리초로 센 int64여야 합니다(MUST). 샘플의 값은 반드시 float64여야 합니다(MUST).

모든 `TimeSeries` 메시지에 대해 다음이 적용됩니다.

* 반드시 `labels_refs`를 제공해야 합니다(MUST).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes#samples-vs-native-histogram-samples
-->

* 반드시 `samples`, `histograms`, `exemplars` 중 하나에 최소 하나의 요소를 제공해야 합니다(MUST)([`stateless` 및 `stateless-st` 모드](#modes)에서는 반드시 `samples`나 `histograms`에 최소 하나의 요소를 제공해야 합니다(MUST)). 예를 들어 `metadata`와 `labels_refs`만 있는 `TimeSeries`는 유효하지 않습니다.
* `TimeSeries`는 `samples`와 `histograms`를 모두 포함해서는 안 됩니다(MUST NOT). (드물게) 부동소수점 샘플과 히스토그램 샘플이 섞이는 시계열에는 반드시 별도의 `TimeSeries` 메시지를 사용해야 합니다(MUST).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#always-on-metadata
-->

* `metadata`의 하위 필드를 제공해야 합니다(SHOULD)([`stateless` 및 `stateless-st` 모드](#modes)에서는 반드시 `Metadata.type`을 지정해야 합니다(MUST)). 수신자는 `Metadata.type`이 지정되지 않은 시계열을 거부할 수 있습니다(MAY).
* 시계열에 예시(exemplar)가 있으면 제공해야 합니다(SHOULD).

다음 하위 절에서는 일부 스키마 요소를 자세히 정의합니다.

#### 심볼

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes#string-interning
-->
`io.prometheus.write.v2.Request` Protobuf 메시지는 표준 압축에 더해 입증된 추가 압축과 메모리 효율 향상을 얻기 위해 [모든 문자열을 인터닝](https://en.wikipedia.org/wiki/String_interning)하도록 설계되었습니다.

반드시 `symbols` 테이블을 제공해야 하며(MUST), 이 테이블은 반드시 시계열, 예시 레이블, 메타데이터 문자열에 사용된 문자열을 중복 없이 포함해야 합니다(MUST). `symbols` 테이블의 첫 번째 요소는 반드시 빈 문자열이어야 하며(MUST), 이는 `Metadata.unit_ref`나 `Metadata.help_ref`가 제공되지 않은 경우처럼 비어 있거나 지정되지 않은 값을 나타내는 데 사용됩니다. 참조는 반드시 `symbols` 문자열 배열에 존재하는 인덱스를 가리켜야 합니다(MUST).

#### 시계열 레이블

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#labels-and-utf-8
-->
각 `Sample` 또는 `Histogram` 샘플과 함께 반드시 전체 레이블 집합을 보내야 합니다(MUST). 또한 샘플에 연결된 레이블 집합은 다음을 따릅니다.

* `__name__` 레이블을 포함해야 합니다(SHOULD).
* 반복되는 레이블 이름을 포함해서는 안 됩니다(MUST NOT).
* 반드시 레이블 이름이 사전순으로 정렬되어 있어야 합니다(MUST).
* 빈 레이블 이름이나 값을 포함해서는 안 됩니다(MUST NOT).

메트릭 이름, 레이블 이름, 레이블 값은 반드시 임의의 UTF-8 문자 시퀀스여야 합니다(MUST).

메트릭 이름은 정규식 `[a-zA-Z_:]([a-zA-Z0-9_:])*`를 따라야 합니다(SHOULD).

레이블 이름은 정규식 `[a-zA-Z_]([a-zA-Z0-9_])*`를 따라야 합니다(SHOULD).

위를 따르지 않는 이름은 PromQL 사용자가 사용하기 더 어려울 수 있습니다([자세한 내용은 UTF-8 제안서](https://github.com/prometheus/proposals/blob/main/proposals/2023-08-21-utf8.md) 참고).

"__"로 시작하는 레이블 이름은 시스템용으로 예약되어 있으며(RESERVED) 사용하지 않아야 합니다(SHOULD NOT). [Prometheus 데이터 모델](../../concepts/data_model.md)을 참고하세요.

수신자는 레이블의 개수와 길이에도 제한을 둘 수 있지만(MAY), 이는 수신자마다 다르며 이 문서의 범위를 벗어납니다.

#### 샘플과 히스토그램 샘플

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes#native-histograms
-->
발신자는 주어진 `TimeSeries`의 `samples`(또는 `histograms`)를 반드시 타임스탬프 순서로 보내야 합니다(MUST). 발신자는 서로 다른 시계열에 대한 여러 요청을 병렬로 보낼 수 있습니다(MAY). [`stateless` 및 `stateless-st` 모드](#modes)에서는 히스토그램 메트릭을 반드시 클래식 히스토그램의 부동소수점 `samples`가 아니라 `histograms`(예: 사용자 정의 버킷이 있는 네이티브 히스토그램)를 사용하여 보내야 합니다(MUST).

카운터의 의미 체계를 따르는 타입(예: 카운터와 카운터 히스토그램)에는 샘플이나 히스토그램의 `start_timestamp`를 제공해야 합니다(SHOULD). [`stateless-st` 모드](#stateless-st-mode)에서는 스테일 마커를 제외하고 이러한 타입에 반드시 `start_timestamp`를 설정해야 합니다(MUST). 수신자는 `start_timestamp`가 설정되지 않은 시계열을 거부할 수 있습니다(MAY). 이 필드는 선택적이므로 수신자는 반드시 값 0을 설정되지 않은 값으로 취급해야 합니다(MUST). 가능성이 낮은 밀리초 단위 유닉스 타임스탬프 0을 나타내려면 반드시 "1" 또는 "-1" 값을 사용해야 합니다(MUST).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes#being-pull-vs-push-agnostic
-->
발신자는 시계열에 더 이상 데이터가 추가되지 않을 때 스테일 마커(stale marker)를 보내야 합니다(SHOULD).
시계열의 중단을 감지할 수 있으면 발신자는 반드시 스테일 마커를 보내야 합니다(MUST). 예를 들면 다음과 같습니다.

* 명시적인 타임스탬프를 사용하지 않은, 풀(스크레이프) 방식으로 가져온 시계열.
* 기록 규칙 평가의 결과로 생긴 시계열.

일반적으로 중단된 시계열에 스테일 마커를 보내지 않으면 수신자에게 [쿼리 시점의 까다로운 정렬 문제](../../prometheus/querying/basics.md#staleness)가 생길 수 있습니다.

스테일 마커는 반드시 특수한 NaN 값 `0x7ff0000000000002`로 알려야 합니다(MUST). 이 값을 다른 용도로 사용해서는 안 됩니다(MUST NOT).

일반적으로 발신자는 다음 기법을 사용해 시계열에 더 이상 데이터가 추가되지 않는 시점을 감지할 수 있습니다.

1. 서비스 디스커버리를 사용하여 시계열을 노출하는 타깃이 사라졌음을 감지합니다.
1. 연속된 스크레이프 사이에 타깃이 더 이상 시계열을 노출하지 않음을 인지합니다.
1. 원래 시계열을 노출하던 타깃의 스크레이프에 실패합니다.
1. 기록 규칙과 경보 규칙의 설정과 평가를 추적합니다.
1. 스크레이프가 아닌 메트릭 소스에서 메트릭의 중단을 추적합니다(예: k6에서 벤치마크별 시계열의 벤치마크가 끝나면 스테일 마커를 내보낼 수 있습니다).

#### 메타데이터

메타데이터는 [타입](../../instrumenting/writing_exporters.md#types)과 [도움말](../../instrumenting/writing_exporters.md#help-strings)에 대한 공식 Prometheus 지침을 따라야 합니다(SHOULD).

메타데이터는 [단위](https://github.com/prometheus/OpenMetrics/blob/v1.0.0/specification/OpenMetrics.md#unit)에 대한 공식 OpenMetrics 지침을 따를 수 있습니다(MAY).

#### 예시(exemplar)

`TimeSeries`에 연결된 각 예시는 다음을 따릅니다.

* 반드시 값을 포함해야 합니다(MUST).

<!---
Rationales: https://github.com/prometheus/proposals/blob/alexg/remote-write-20-proposal/proposals/2024-04-09_remote-write-20.md#partial-writes#exemplars
-->

* 트레이스 ID나 요청 ID 등을 참조하는 레이블을 포함할 수 있습니다(MAY). 예시가 트레이스를 참조하면 모범 사례로서 `trace_id` 레이블 이름을 사용해야 합니다(SHOULD).
* 반드시 타임스탬프를 포함해야 합니다(MUST). Prometheus/Open Metrics 노출 형식에서 예시의 타임스탬프는 선택 사항이지만, 스크레이프 샘플에 타임스탬프가 할당되는 것과 같은 방식으로 스크레이프 시점에 타임스탬프가 할당된다고 가정합니다. 수신자가 들어오는 예시를 안정적으로 처리(예: 중복 제거)하려면 예시 타임스탬프가 필요합니다.
* 샘플도 히스토그램도 없는 `TimeSeries`로 보낼 수 있습니다(MAY)(단, [`stateless` 및 `stateless-st` 모드](#modes)에서는 예시를 반드시 `samples`나 `histograms`에 최소 하나의 요소를 포함하는 `TimeSeries`로만 보내야 합니다(MUST)). `TimeSeries`에 여러 `samples`나 `histograms`가 있는 경우, 모든 예시는 반드시 그 `samples`나 `histograms` 전체와 연결되어야 합니다(MUST).

#### 모드

기본적으로(`;mode=` 매개변수를 설정하지 않았거나 `;mode=none`을 지정한 `none` 모드) `io.prometheus.write.v2.Request`는 여러 구조 및 메타데이터 규칙을 선택 사항(`SHOULD` 또는 `MAY`)으로 유지하여, 발신자가 스크레이프한 어떤 메트릭이든 제한이나 변환 오버헤드 없이 전달할 수 있게 합니다. 발신자는 이 기본 모드를 나타내기 위해 `;mode=`를 생략하거나 `;mode=none`을 명시적으로 보낼 수 있습니다(MAY). 그러나 일부 흔한 상태 비저장(stateless) 수신자나 강한 타입의 수신자는 분리된 예시, 클래식 히스토그램 시계열, 타입이 없는 메트릭, 시작 타임스탬프가 없는 카운터 같은 모든 데이터를 수집할 수는 없습니다.

이를 해결하기 위해 `io.prometheus.write.v2.Request`는 두 가지 점진적 모드인 `stateless`와 `stateless-st`를 정의합니다. 이 모드는 모든 페이로드를 유효한 `io.prometheus.write.v2.Request` 메시지로 유지하면서 선택적 규칙을 발신자에 대한 `MUST` 요구 사항으로 강화합니다. 근거는 [FAQ](#faq)를 참고하세요.

발신자는 `stateless`와 `stateless-st` 모드를 지원해야 합니다(SHOULD). 발신자는 설정을 통해 또는 기본적으로 두 모드 중 하나로 작동할 수 있습니다(MAY).

수신자는 모드와 관계없이 모든 유효한 `io.prometheus.write.v2.Request`를 수락하거나, 최소한 `stateless` 모드를 요구하거나, `stateless-st` 모드만 요구할 수 있습니다(MAY). 거부하는 경우 반드시 [415 HTTP Unsupported Media Type](https://www.rfc-editor.org/rfc/rfc9110.html#name-415-unsupported-media-type)을 사용해야 합니다(MUST)([지원하지 않는 요청 콘텐츠](#unsupported-request-content) 참고).

##### `stateless` 모드

`stateless` 모드로 작동할 때 발신자는 반드시 다음을 지켜야 합니다(MUST).

* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request;mode=stateless` 콘텐츠 타입을 사용합니다.
* `Request`의 모든 `TimeSeries`에 대해 다음을 모두 보장합니다.
    * `Exemplar`는 반드시 `samples`나 `histograms`에 최소 하나의 요소를 포함하는 `TimeSeries`로만 보내야 합니다(MUST). 예시만 있는 `TimeSeries` 메시지를 보내서는 안 됩니다(MUST NOT).
    * 히스토그램은 반드시 `Histogram` 메시지를 사용해야 합니다(MUST)(예: 클래식 히스토그램의 `_bucket`, `_sum`, `_count` 부동소수점 `Sample` 시계열 대신 사용자 정의 버킷이 있는 네이티브 히스토그램 사용).
    * `Metadata.type`은 반드시 지정해야 하며(MUST), `METRIC_TYPE_UNSPECIFIED`(`0`)여서는 안 됩니다(MUST NOT). 메트릭 타입을 알 수 없는 시계열(스크레이프한 `untyped` 메트릭이나 기록 규칙 출력 등)에 대해 발신자는 다음을 가정해야 합니다(SHOULD).
        * `METRIC_TYPE_GAUGE`. 단, 메트릭 이름에 `_total` 접미사가 있으면 발신자는 `METRIC_TYPE_COUNTER`로 가정해야 합니다(SHOULD).
        * `Metadata.help_ref`는 비어 있으면 `"(type inferred from untyped)"`로 설정하고, 그렇지 않으면 기존 도움말 텍스트 뒤에 `" (type inferred from untyped)"`를 덧붙입니다.

##### `stateless-st` 모드

`stateless-st` 모드로 작동할 때 발신자는 반드시 다음을 지켜야 합니다(MUST).

* `Content-Type: application/x-protobuf;proto=io.prometheus.write.v2.Request;mode=stateless-st` 콘텐츠 타입을 사용합니다.
* [`stateless` 모드](#stateless-mode)의 모든 `TimeSeries` 요구 사항을 충족합니다.
* 메트릭 타입 `METRIC_TYPE_COUNTER`와 `METRIC_TYPE_HISTOGRAM`, 그리고 `METRIC_TYPE_SUMMARY`의 `_sum`과 `_count` `Samples`에 대해, (스테일 마커를 제외한) 모든 `Sample`과 `Histogram`에 `start_timestamp`가 설정되어 있도록(0이 아니도록) 보장합니다.

## 범위 밖

[1.0](remote_write_spec.md#out-of-scope)과 같습니다.

## 향후 계획

이 절에는 아직 프로토콜 명세의 일부로 간주하지 않는 추측성 계획이 들어 있으며, 완전성을 위해 여기에 언급합니다. 2.0 명세는 [1.0의 향후 계획 3개 중 2개](remote_write_spec.md#future-plans)를 완료했습니다.

* **트랜잭션성** 2.0 명세에도 여전히 트랜잭션성이 정의되어 있지 않습니다. 주된 이유는 확장 가능한 발신자 구현을 어렵게 만들기 때문입니다. Prometheus 발신자는 "트랜잭션적"인 것, 즉 부분적으로 스크레이프된 타깃을 쿼리에 절대 노출하지 않는 것을 목표로 합니다. 원격 쓰기에서도 같은 일을 하려고 합니다. 예를 들어 앞으로는 원격 쓰기를 스크레이프와 "정렬"하여, 어쩌면 단일 스크레이프의 모든 샘플, 메타데이터, 예시를 하나의 원격 쓰기 요청으로 보내도록 하고 싶습니다.

    그러나 원격 쓰기 2.0 명세는 [클래식 히스토그램 버킷](https://docs.google.com/document/d/1mpcSWH1B82q-BtJza-eJ8xMLlKt6EJ9oFGH325vtY1Q/edit#heading=h.ueg7q07wymku)에 관한 중요한 트랜잭션성 문제를 해결합니다. 이는 `io.prometheus.write.v2.Request` 와이어 형식에서 사용자 정의 버킷을 지원하는 네이티브 히스토그램(NHCB) 덕분이며, [`stateless` 및 `stateless-st` 모드](#modes)는 클래식 히스토그램 대신 이를 의무화합니다. 모드를 지정하지 않은 경우에도 발신자는 이 방식으로 클래식 히스토그램을 네이티브 히스토그램으로 변환할 수 있으며, 수신자는 특정 메트릭 타입(예: 클래식 히스토그램)을 무시할 수 있습니다(MAY).

* **대체 와이어 형식**. OpenTelemetry 커뮤니티는 OTLP 프로토콜을 통해 네트워크 데이터 전송에 Apache Arrow(및 잠재적으로 다른 열 기반 형식)가 유효함을 보여 주었습니다. 비슷한 형식이 Prometheus의 데이터 모델과 호환되는지 확인하고, 리소스 사용량 변화에 대한 벤치마크를 포함하는 실험을 하고 싶습니다. 호환성을 위해 장기적으로 protobuf 형식과 열 기반 형식을 모두 유지하고, 이 목적을 위해 콘텐츠 협상을 사용하여 서로 다른 Protobuf 메시지를 추가할 수도 있습니다.

* **전역 심볼**. 인터닝을 위해 미리 정의한 문자열 사전입니다. 프로토콜은 "namespace", "le", "job", "seconds", "bytes" 등 흔하다고 여겨지는 문자열을 포함하는 정적인 ref->symbol 사전을 미리 정의할 수 있습니다. 발신자는 요청의 심볼 테이블에 이를 포함하지 않고도 참조할 수 있습니다. 이 사전은 이 프로토콜의 마이너 버전 릴리스와 함께 점진적으로 커질 수 있습니다.

## 관련 항목

### FAQ

**왜 gRPC를 사용하지 않았나요?**
1.0 프로토콜이 gRPC를 사용하지 않으므로, 이를 깨면 채택의 마찰이 커지기 때문입니다. 1.0의 [이유](remote_write_spec.md#faq)를 참고하세요.

**왜 protobuf 메시지를 스트리밍하지 않나요?**
지속적인 HTTP/1.1 연결을 사용하면 스트리밍에 꽤 가깝습니다. 물론 헤더를 다시 보내야 하지만, 새 TCP 연결을 설정하는 것보다는 비용이 적게 듭니다.

**왜 샘플을 순서대로 보내나요?**
순서 제약은 Prometheus에서 시계열 데이터에 사용하는 인코딩에서 비롯되며, 그 구현은 추가 전용 워크로드에 최적화되어 있습니다. 그러나 이 요구 사항은 생태계의 다른 많은 데이터베이스와 벤더에도 공통됩니다. 실제로 [OOO 기능을 활성화한 Prometheus](https://youtu.be/qYsycK3nTSQ?t=1321)는 순서가 어긋난 쓰기를 허용하지만 성능 저하가 따르므로 드문 경우에만 사용합니다. 요약하면, 명세에서는 허용하지 않지만 수신자가 순서가 어긋난 쓰기를 지원할 수도 있습니다. 앞으로(예: 2.x 명세 버전에서) 필요하면 순서가 어긋난 쓰기를 협상하도록 콘텐츠 타입을 확장할 수 있습니다.

**`stateless`와 `stateless-st` 모드의 목적은 무엇인가요?**
기본적으로(모드를 지정하지 않았거나 `;mode=none`을 지정한 `none` 모드) 원격 쓰기 2.0은 기존 Prometheus TSDB 파이프라인의 호환성과 최소한의 오버헤드를 유지하기 위해 `io.prometheus.write.v2.Request`에서 필드의 모든 유효한 조합을 허용합니다.

그러나 상태 비저장 수신자나 강한 타입의 수신자가 상태 저장 캐시나 스트림 중간의 `400 HTTP Bad Request` 거부 없이 메트릭을 수집하려면 구조화된 히스토그램, 연결된 예시, 메트릭 타입, 시작 타임스탬프가 필요한 경우가 많습니다. [모드](#modes)에는 두 가지 목표가 있습니다.

* 발신자와 수신자 사이의 의사소통을 단순화합니다. 예를 들어 필요한 발신자 기능을 단일 설정으로 구성하고, 지원하지 않는 모드를 수신자에서 `415 HTTP Unsupported Media Type`으로 일찍 거부하고, 각 모드의 비용과 요구 사항을 문서화합니다.
* 생태계가 더 엄격한 의미 체계를 채택하도록 돕습니다. 예를 들어 수신자가 요구하는 모드를 알리고, 운영자가 발신자 전반의 모드 채택 현황을 모니터링할 수 있게 합니다.

단일 모드나 세분화된 기능 플래그 대신 두 가지 점진적 모드인 `stateless`와 `stateless-st`를 정의했습니다.

* `stateless` 모드의 규칙(예시를 샘플이나 히스토그램에 연결하고, 클래식 히스토그램을 NHCB로 변환하고, 알 수 없는 메트릭 타입에는 `METRIC_TYPE_GAUGE` 또는 `_total` 기반 `METRIC_TYPE_COUNTER`로 대체하면서 `Metadata.type`을 요구함)은 모든 `TimeSeries` 메시지를 자체 완결적이고 타입이 있는 것으로 만듭니다. 모든 발신자는 데이터를 버리거나 여러 스크레이프에 걸쳐 카운터 시작 타임스탬프를 추적하지 않고도 `stateless` 모드를 적용할 수 있으며, `Metadata.type`이 항상 설정되어 있으므로 수신자는 히스토그램 구조를 검증할 수 있습니다.
* `stateless-st` 모드는 누적 메트릭 타입(`METRIC_TYPE_COUNTER`, `METRIC_TYPE_HISTOGRAM`, 서머리의 `_sum`과 `_count`)에 `start_timestamp` 요구 사항을 추가합니다. `stateless`와 별도로 유지하는 이유는, `start_timestamp`가 생성 타임스탬프를 노출하는 업스트림 계측이나 발신자 측의 상태 저장 합성에 의존하고, 모든 수신자가 요구하지는 않는 샘플별 와이어 오버헤드를 누적 시계열에 더하기 때문입니다.
* `stateless-st`가 `stateless`를 포함하는 이유는, 누적 메트릭에 `start_timestamp`를 요구하는 수신자가 `Metadata.type`, 구조화된 히스토그램, 연결된 예시도 요구하며, `start_timestamp`를 검증하는 것 자체에 `Metadata.type`을 알아야 하기 때문입니다. [RFC 9413](https://www.rfc-editor.org/rfc/rfc9413.html)에 따라, 세 가지 점진적 수준(`none`, `stateless`, `stateless-st`)은 `2^N`개의 프로토콜 조합을 피하고, `Content-Type` 매칭을 단일 매개변수 값으로 유지하며, 적합성 테스트를 선형으로 유지합니다.

향후 명세 버전에서는 생태계의 피드백과 채택 상황에 따라, `none`과 `stateless-st`를 명시적으로 선택할 수 있게 유지하면서 `;mode=`가 생략되었을 때 `stateless` 모드를 기본값으로 만드는 것을 제안할 수도 있습니다.

**순서 제약이 있는데 요청을 어떻게 병렬화할 수 있나요?**
샘플은 *주어진 시계열에 대해* 순서가 맞아야 합니다. 그러나 수신자가 순서가 어긋난 쓰기를 지원하지 않더라도, 서로 다른 시계열에 대한 것이라면 원격 쓰기 요청을 병렬로 보낼 수 있습니다. Prometheus는 샘플을 레이블에 따라 별도의 큐로 샤딩한 다음, 각 큐에서 순차적으로 쓰기를 수행합니다. 이렇게 하면 같은 시계열의 샘플은 순서대로 전달되지만, 서로 다른 시계열의 샘플은 병렬로 전송되므로 서로 다른 시계열 사이에서는 "순서가 어긋날" 수 있습니다.

**원격 쓰기 2.0과 OpenTelemetry의 OTLP 프로토콜은 어떤 차이가 있나요?**
[OpenTelemetry OTLP](https://github.com/open-telemetry/opentelemetry-proto/blob/a05597bff803d3d9405fcdd1e1fb1f42bed4eb7a/docs/specification.md)는 텔레메트리 소스, 중간 노드, 텔레메트리 백엔드 사이에서 텔레메트리 데이터(메트릭, 로그, 트레이스, 프로파일 등)를 전송하기 위한 프로토콜입니다. 권장되는 전송 방식은 protobuf를 사용하는 gRPC이지만, protobuf나 JSON을 사용하는 HTTP도 설명되어 있습니다. OTLP는 다양한 관측 가능성 신호, 데이터 타입, 추가 정보를 지원하려는 의도로 처음부터 새로 설계되었습니다. [메트릭](https://github.com/open-telemetry/opentelemetry-proto/blob/main/opentelemetry/proto/metrics/v1/metrics.proto)의 경우 이는 추가적인 비식별 레이블, 플래그, 시간적 집계 타입, 리소스 또는 스코프 메트릭, 스키마 URL 등을 의미합니다. OTLP는 [시맨틱 컨벤션](https://opentelemetry.io/docs/concepts/semantic-conventions/)의 사용도 요구합니다.

원격 쓰기는 단순성, 효율성, 자연스러운 성장을 위해 설계되었습니다. 첫 번째 버전은 2023년에 공식 릴리스되었으며, 그때 이미 [CNCF 생태계에서 실전 검증을 거친 수십 개의 채택자](remote_write_spec.md#compatible-senders-and-receivers)가 수년간 이 프로토콜을 사용하고 있었습니다. 원격 쓰기 2.0은 몇 가지 새로운 요소(메타데이터, 예시, 시작 타임스탬프, 네이티브 히스토그램)와 문자열 인터닝을 추가하여 이전 프로토콜을 반복 개선한 것입니다. 원격 쓰기 2.0은 항상 상태가 없고, 메트릭에만 집중하며, 뚜렷한 지향점을 가지고 있습니다. 따라서 Prometheus 커뮤니티가 견고한 메트릭 솔루션을 갖추는 데 충분하다고 여기는 요소로 범위를 좁혔습니다. 그 의도는 원격 쓰기가 관측 가능성 생태계의 대안들보다 더 저렴하고 더 단순하게 채택하고 사용할 수 있는 안정적인 프로토콜이 되도록 하는 것입니다.
