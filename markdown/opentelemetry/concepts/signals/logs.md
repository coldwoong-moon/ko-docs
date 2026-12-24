<!-- 원문: https://opentelemetry.io/docs/concepts/signals/logs/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 로그

**로그** 는 타임스탬프가 있는 텍스트 기록으로, 구조화되거나(권장) 구조화되지 않을 수 있으며 선택적으로 메타데이터를 가진다. 모든 텔레메트리 시그널 중에서 로그는 가장 오래된 유산을 가지고 있다. 대부분의 프로그래밍 언어에는 내장 로깅 기능이나 잘 알려지고 널리 사용되는 로깅 라이브러리가 있다.

## 오픈텔레메트리 로그 {#오픈텔레메트리-로그}

오픈텔레메트리는 로그 레코드를 생성하기 위한 로그 API와 SDK, 그리고 기존 로깅 프레임워크와 통합하기 위한 언어 SDK와 로깅 브리지를 제공한다. 로그는 로깅 프로바이더를 통해 보내는 모든 것이며, 이벤트는 로그의 특별한 유형이다. 모든 로그가 이벤트인 것은 아니지만 모든 이벤트는 로그이다. 로그 API는 공개되어 있으며, 애플리케이션 코드에서 직접 사용하거나 기존 로깅 라이브러리와 브리지를 통해 간접적으로 사용할 수 있다.

오픈텔레메트리는 이미 생성하고 있는 로그와 함께 작동하도록 설계되었으며, 로그를 다른 시그널과 연관 짓고, 컨텍스트 속성을 추가하고, 서로 다른 소스를 처리와 내보내기를 위한 공통 표현으로 정규화하는 도구를 제공한다.

### 오픈텔레메트리 컬렉터의 오픈텔레메트리 로그 {#오픈텔레메트리-컬렉터의-오픈텔레메트리-로그}

[오픈텔레메트리 컬렉터](https://opentelemetry.io/docs/collector/)는 로그를 다루는 여러 도구를 제공한다.

- 알려진 특정 로그 데이터 소스의 로그를 파싱하는 여러 리시버
- 모든 파일에서 로그를 읽고, 다양한 형식에서 파싱하거나 정규 표현식을 사용하는 기능을 제공하는 `filelogreceiver`
- 중첩된 데이터를 파싱하고, 중첩된 구조를 평탄화하고, 값을 추가/제거/업데이트하는 등의 작업을 할 수 있는 `transformprocessor` 같은 프로세서
- 오픈텔레메트리가 아닌 형식으로 로그 데이터를 내보낼 수 있는 익스포터

오픈텔레메트리를 도입하는 첫 단계는 컬렉터를 범용 로깅 에이전트로 배포하는 것인 경우가 많다.

### 애플리케이션을 위한 오픈텔레메트리 로그 {#애플리케이션을-위한-오픈텔레메트리-로그}

애플리케이션에서 오픈텔레메트리 로그는 모든 로깅 라이브러리나 내장 로깅 기능으로 생성된다. 자동 계측을 추가하거나 SDK를 활성화하면, 오픈텔레메트리는 로그 본문을 활성 트레이스와 스팬의 ID로 감싸 기존 로그를 해당 트레이스 및 스팬과 자동으로 연관 짓는다. 다시 말해 오픈텔레메트리는 로그와 트레이스를 자동으로 연관 짓는다.

### 언어 지원 {#언어-지원}

로그는 오픈텔레메트리 명세에서 [안정적인](https://opentelemetry.io/docs/specs/otel/versioning-and-stability/#stable) 시그널이다. 로그 API 및 SDK의 각 언어별 구현 상태는 다음과 같다.

| 언어 | 로그 |
| --- | --- |
| [C++](../../languages/cpp/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [.NET](https://opentelemetry.io/docs/languages/dotnet/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Erlang/Elixir](https://opentelemetry.io/docs/languages/erlang/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Go](../../languages/go/index.md) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Java](https://opentelemetry.io/docs/languages/java/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [PHP](https://opentelemetry.io/docs/languages/php/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Python](../../languages/python/index.md) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Ruby](https://opentelemetry.io/docs/languages/ruby/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [JavaScript](https://opentelemetry.io/docs/languages/js/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Rust](https://opentelemetry.io/docs/languages/rust/) | [안정](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#stable) |
| [Swift](https://opentelemetry.io/docs/languages/swift/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |
| [Kotlin](https://opentelemetry.io/docs/languages/kotlin/) | [개발 중](https://github.com/open-telemetry/opentelemetry-specification/blob/main/oteps/0232-maturity-of-otel.md#development) |

## 구조화된 로그, 비구조화된 로그, 반구조화된 로그 {#구조화된-로그-비구조화된-로그-반구조화된-로그}

오픈텔레메트리는 모든 로그 형식을 받아들이지만, 모든 형식이 분석에 똑같이 유용하지는 않다. 다음 절에서는 구조화된 로그, 반구조화된 로그, 비구조화된 로그의 차이를 설명한다. 중요한 점은 JSON으로 인코딩된 로그가 안정적인 스키마를 가진다는 의미에서 자동으로 "구조화된" 것은 아니며, 반구조화된 것일 수 있다는 것이다. 구조화된 로그는 일관된 스키마나, 다운스트림 처리에서 안정적으로 의존할 수 있는 잘 정의된 타입 필드를 전제한다.

### 구조화된 로그 {#구조화된-로그}

구조화된 로그는 다운스트림 시스템이 안정적으로 파싱하고 해석할 수 있는, 정의되고 일관된 스키마나 타입 필드를 가진 로그이다. 텍스트 인코딩은 JSON, protobuf 또는 다른 형식일 수 있지만, 로그를 구조화된 것으로 만드는 것은 단지 유효한 JSON이라는 점이 아니라 안정적인 스키마(필드 이름, 타입, 의미)의 존재이다. 예를 들어 구조화된 JSON 로그는 다음과 같다.

```json
{
  "timestamp": "2024-08-04T12:34:56.789Z",
  "level": "INFO",
  "service": "user-authentication",
  "environment": "production",
  "message": "User login successful",
  "context": {
    "userId": "12345",
    "username": "johndoe",
    "ipAddress": "192.168.1.1",
    "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36"
  },
  "transactionId": "abcd-efgh-ijkl-mnop",
  "duration": 200,
  "request": {
    "method": "POST",
    "url": "/api/v1/login",
    "headers": {
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    "body": {
      "username": "johndoe",
      "password": "******"
    }
  },
  "response": {
    "statusCode": 200,
    "body": {
      "success": true,
      "token": "jwt-token-here"
    }
  }
}
```

인프라 컴포넌트에는 공통 로그 형식(Common Log Format, CLF)이 흔히 사용된다.

```text
127.0.0.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234
```

혼합되거나 확장된 형식(예: CLF 필드 뒤에 JSON 블롭이 결합된 형식)을 접하는 것도 흔하다.

```text
192.168.1.1 - johndoe [04/Aug/2024:12:34:56 -0400] "POST /api/v1/login HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36" {"transactionId": "abcd-efgh-ijkl-mnop", "responseTime": 150, "requestBody": {"username": "johndoe"}, "responseHeaders": {"Content-Type": "application/json"}}
```

이런 경우에는 다운스트림 도구가 일관되게 분석할 수 있도록 필요한 부분을 파싱하거나 추출하여 정규화된 레코드로 만든다. [오픈텔레메트리 컬렉터](https://opentelemetry.io/docs/collector/)의 `filelogreceiver`는 혼합된 형식을 파싱하는 도우미를 제공한다.

구조화된 로그는 안정적인 스키마 덕분에 검증하고, 파싱하고, 트레이스 및 메트릭과 연관 짓고, 대규모로 분석하기 쉬우므로 프로덕션에서 선호된다.

### 비구조화된 로그 {#비구조화된-로그}

비구조화된 로그는 일관된 구조를 따르지 않는 로그이다. 사람이 읽기에 더 쉬울 수 있으며 개발에서 자주 사용된다. 하지만 대규모로 파싱하고 분석하기가 훨씬 어렵기 때문에, 프로덕션 옵저버빌리티 목적으로 비구조화된 로그를 사용하는 것은 선호되지 않는다.

비구조화된 로그의 예:

```text
[ERROR] 2024-08-04 12:45:23 - Failed to connect to database. Exception: java.sql.SQLException: Timeout expired. Attempted reconnect 3 times. Server: db.example.com, Port: 5432

System reboot initiated at 2024-08-04 03:00:00 by user: admin. Reason: Scheduled maintenance. Services stopped: web-server, database, cache. Estimated downtime: 15 minutes.

DEBUG - 2024-08-04 09:30:15 - User johndoe performed action: file_upload. Filename: report_Q3_2024.pdf, Size: 2.3 MB, Duration: 5.2 seconds. Result: Success
```

프로덕션에서 비구조화된 로그를 저장하고 분석하는 것도 가능하지만, 기계가 읽을 수 있도록 파싱하거나 전처리하는 데 상당한 작업이 필요할 수 있다. 예를 들어 위의 세 로그는 타임스탬프를 파싱하기 위한 정규 표현식과 로그 메시지 본문을 일관되게 추출하기 위한 사용자 정의 파서가 필요하다. 이는 보통 로깅 백엔드가 타임스탬프로 로그를 정렬하고 정리하는 방법을 알기 위해 필요하다. 분석을 위해 비구조화된 로그를 파싱하는 것도 가능하지만, 애플리케이션에서 표준 로깅 프레임워크를 사용하는 등 구조화된 로깅으로 전환하는 것보다 작업이 더 많을 수 있다.

### 반구조화된 로그 {#반구조화된-로그}

반구조화된 로그에는 기계가 읽을 수 있는 키/값 쌍이나 구분된 필드가 포함되지만, 로그를 내보내는 주체 전반에 걸쳐 안정적인 스키마를 보장하지 않는다. 예로는 (아래에 표시된) key=value 로깅이나, 필드 이름과 타입이 메시지마다 다른 JSON 블롭이 있다. 반구조화된 로그는 비구조화된 로그보다 파싱하기 쉬운 경우가 많지만, 분석하기 전에 처리와 정규화가 필요할 수 있다.

반구조화된 로그의 예:

```text
2024-08-04T12:45:23Z level=ERROR service=user-authentication userId=12345 action=login message="Failed login attempt" error="Invalid password" ipAddress=192.168.1.1 userAgent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36"
```

반구조화된 로그를 다운스트림 분석에 충분히 활용하려면 수집 중에 매핑과 타입 변환이 필요할 수 있다.

## 로깅이 활성화되어 있는지 확인하기 {#로깅이-활성화되어-있는지-확인하기}

흔한 질문은 로깅을 호출하기 전에 애플리케이션 코드에서 로깅이 활성화되어 있는지 확인해야 하는지이다. 예:

```text
if (logger.Enabled(...)) {
  logger.Info("Hello {name}", name);
}
```

대부분의 경우 이 확인은 불필요하며 권장하지 않는다. 오픈텔레메트리 SDK는 효율적으로 설계되어 있어, 로거가 활성화되어 있지 않을 때 로깅 API 호출의 오버헤드는 최소이다. `logger.Enabled`를 추가로 호출하면 성능이 떨어지고 코드를 읽기 어려워진다.

`Enabled` API는 로깅 호출에 전달되는 _인자를 평가하는 것_ 자체가 비용이 크고, 로거가 활성화되어 있지 않을 때 그 비용을 피하고 싶은 경우에만 유용하다. 예를 들어 본문이나 속성을 데이터베이스에서 가져오거나 비용이 큰 작업으로 계산해야 하는 경우이다.

```text
if (logger.Enabled(...)) {
  logger.Info("Order total {total}", ComputeExpensiveTotal());
}
```

보호되는 코드는 로깅이 활성화된 경우에만 실행되므로, 부수 효과가 없는 표현식만 보호한다. 부수 효과가 있거나 다른 로직이 의존하는 코드를 보호하면 애플리케이션의 동작이 로깅 구성에 따라 달라지며, 이는 보통 미묘한 버그의 원인이 된다.

그런 경우에도 `Enabled`의 결과는 정적이지 않다는 점을 염두에 둔다. 구성이 바뀌면 시간이 지남에 따라 변할 수 있으므로, 캐시하지 말고 로그 레코드마다 평가해야 한다.

API에 대한 규범적인 지침은 [로그 API 명세](https://opentelemetry.io/docs/specs/otel/logs/api/#enabled)를 참고한다.

## 오픈텔레메트리 로깅 컴포넌트 {#오픈텔레메트리-로깅-컴포넌트}

다음 개념과 컴포넌트가 오픈텔레메트리의 로깅 지원을 뒷받침한다.

### 로그 어펜더 / 브리지 {#로그-어펜더--브리지}

**로그 브리지 API** 는 로깅 라이브러리 작성자가 로그 어펜더 / 브리지를 만들 수 있도록 제공되므로, 애플리케이션 개발자는 이를 직접 호출해서는 안 된다. 대신 선호하는 로깅 라이브러리를 사용하고, 오픈텔레메트리 LogRecordExporter로 로그를 내보낼 수 있는 로그 어펜더(또는 로그 브리지)를 사용하도록 구성하면 된다.

오픈텔레메트리 언어 SDK가 이 기능을 제공한다.

### 로거 프로바이더 {#로거-프로바이더}

> **로그 브리지 API** 의 일부이며, 로깅 라이브러리의 작성자인 경우에만 사용해야 한다.

로거 프로바이더(`LoggerProvider`라고도 한다)는 `Logger`의 팩토리이다. 대부분의 경우 로거 프로바이더는 한 번 초기화되며, 그 수명 주기는 애플리케이션의 수명 주기와 일치한다. 로거 프로바이더 초기화에는 리소스와 익스포터 초기화도 포함된다.

### 로거 {#로거}

> **로그 브리지 API** 의 일부이며, 로깅 라이브러리의 작성자인 경우에만 사용해야 한다.

로거는 로그 레코드를 생성한다. 로거는 로그 프로바이더에서 생성된다.

### 로그 레코드 익스포터 {#로그-레코드-익스포터}

로그 레코드 익스포터는 로그 레코드를 소비자에게 보낸다. 이 소비자는 디버깅과 개발 시점의 표준 출력, 오픈텔레메트리 컬렉터, 또는 원하는 오픈소스나 벤더 백엔드일 수 있다.

### 로그 레코드 {#로그-레코드}

로그 레코드는 이벤트의 기록을 나타낸다. 오픈텔레메트리에서 로그 레코드에는 두 종류의 필드가 있다.

- 특정한 타입과 의미를 가진 이름 있는 최상위 필드
- 임의의 값과 타입을 가진 리소스 및 속성 필드

최상위 필드는 다음과 같다.

| 필드 이름 | 설명 |
| --- | --- |
| Timestamp | 이벤트가 발생한 시각. |
| ObservedTimestamp | 이벤트가 관측된 시각. |
| TraceId | 요청 트레이스 ID. |
| SpanId | 요청 스팬 ID. |
| TraceFlags | W3C 트레이스 플래그. |
| SeverityText | 심각도 텍스트(로그 레벨이라고도 함). |
| SeverityNumber | 심각도의 숫자 값. |
| Body | 로그 레코드의 본문. |
| Resource | 로그의 출처를 설명한다. |
| InstrumentationScope | 로그를 내보낸 범위를 설명한다. |
| Attributes | 이벤트에 대한 추가 정보. |
| EventName | 이벤트의 클래스나 타입을 식별하는 이름. |

로그 레코드와 로그 필드에 대한 자세한 내용은 [로그 데이터 모델](https://opentelemetry.io/docs/specs/otel/logs/data-model/)을 참고한다.

### 명세 {#명세}

오픈텔레메트리의 로그에 대한 자세한 내용은 [로그 명세][logs specification]를 참고한다.

[logs specification]: https://opentelemetry.io/docs/specs/otel/overview/#log-signal
