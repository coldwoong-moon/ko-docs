<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo 데이터 소스 설정하기

Tempo 데이터 소스는 Grafana를 Tempo 데이터베이스에 연결하고 다른 텔레메트리 신호와의 기능 및 통합을 설정할 수 있게 합니다.

Grafana의 데이터 소스 인터페이스나 설정 파일을 사용하여 데이터 소스를 설정할 수 있습니다. 이 페이지에서는 Grafana를 Tempo에 연결하고, 인증을 설정하고, 스트리밍을 활성화하는 방법을 설명합니다. 트레이스 상관관계 기능, 프로비저닝, 기타 설정은 연결된 하위 페이지를 참고하세요.

트레이싱 환경에 따라 Tempo 인스턴스가 둘 이상 있을 수 있습니다. Grafana는 여러 Tempo 데이터 소스를 지원합니다.

## 시작하기 전에

Tempo 데이터 소스를 설정하려면 다음이 필요합니다.

- Grafana 인스턴스의 관리자 권한.
- Grafana로 트레이싱 데이터를 보내도록 설정된 Tempo 인스턴스.
- 트레이스를 내보내도록 계측된 애플리케이션이나 서비스. 아직 설정하지 않았다면 [트레이싱을 위한 계측](https://grafana.com/docs/tempo/latest/getting-started/instrumentation/)을 참고하세요.

Tempo 데이터 소스를 프로비저닝하는 경우 Grafana 인스턴스를 호스팅하는 서버의 관리자 권한도 필요합니다. 프로비저닝 안내는 [Tempo 데이터 소스 프로비저닝하기](provision.md)를 참고하세요.

[그림: 프로비저닝된 데이터 소스 경고](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-data-source-provisioned-error.png)

!!! note

    프로비저닝된 데이터 소스는 Grafana UI에서 수정할 수 없습니다. 설정 양식은 읽기 전용이며 **Save & test** 버튼이 **Test**로 바뀝니다(연결을 테스트할 수는 있지만 변경 사항을 저장할 수는 없습니다).

    변경하려면 다음 중 하나를 수행하세요.

    - **데이터 소스 복제:** 같은 유형의 새 데이터 소스를 만들고 프로비저닝된 데이터 소스의 설정을 복사합니다. [Grafana Cloud용으로 프로비저닝된 데이터 소스 복제하기](provision.md#clone-a-provisioned-data-source-for-grafana-cloud)를 참고하세요.
    - **프로비저닝 파일 업데이트:** YAML 설정 파일을 편집합니다. [Tempo 데이터 소스 프로비저닝하기](provision.md)를 참고하세요.

## 데이터 소스 추가 또는 수정하기

다음 절차를 사용하여 새 Tempo 데이터 소스를 설정하거나 기존 데이터 소스를 편집할 수 있습니다.

### 새 데이터 소스 추가하기

새 Tempo 데이터 소스를 설정하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Connections**를 선택합니다.
1. 검색창에 `Tempo`를 입력합니다.
1. **Tempo**를 선택합니다.
1. 페이지의 오른쪽 위 모서리에서 **Add new data source**를 선택합니다.
1. **Settings** 탭에서 **Name**, **Connection**, **Authentication** 섹션을 작성합니다.
    - **Name** 필드를 사용하여 패널, 쿼리, Explore에서 데이터 소스에 사용할 이름을 지정합니다. 새 패널에서 이 데이터 소스가 미리 선택되도록 하려면 **Default** 스위치를 전환합니다.
    - **Connection**에 Tempo 인스턴스의 **URL**을 입력합니다. URL 형식 예제는 [연결](#connection) 섹션을 참고하세요.
    - [**Authentication** 섹션](#authentication)을 작성합니다.

1. 선택 사항: 트레이싱 데이터에 기능을 추가하려면 다른 섹션을 설정합니다. 사용 가능한 옵션은 [트레이스 상관관계 설정하기](trace-correlations.md) 및 [기타 설정](#other-settings) 섹션을 참고하세요.
1. **Save & test**를 선택합니다.

이 동영상은 Loki, Tempo, Mimir를 포함한 데이터 소스를 Grafana와 Grafana Cloud에 추가하는 방법을 설명합니다. Tempo 데이터 소스 설정은 동영상의 4:58에 시작됩니다.

[동영상](https://www.youtube.com/watch?v=cqHO0oYW6Ic&t=298s)

### 기존 데이터 소스 업데이트하기

기존 Tempo 데이터 소스를 수정하는 방법은 다음과 같습니다.

1. 기본 메뉴에서 **Connections**를 선택합니다.
1. **Data sources**를 선택하여 설정된 데이터 소스 목록을 봅니다.
1. 수정할 Tempo 데이터 소스를 선택합니다.
1. 트레이싱 데이터에 기능을 추가하려면 추가 섹션을 설정하거나 업데이트합니다.
1. 업데이트를 완료한 후 **Save & test**를 선택합니다.

## 연결

URL 형식은 환경에 따라 다릅니다.

| 환경 | URL 형식 | 예 |
| -------------------- | ------------------------------------------ | --------------------------------------------------- |
| 자체 관리형 Tempo | `http://<TEMPO_HOST>:<PORT>` | `http://tempo:3200` |
| Grafana Cloud Traces | `https://tempo-<REGION>.grafana.net/tempo` | `https://tempo-prod-01-eu-west-0.grafana.net/tempo` |

기본 포트는 프로토콜에 따라 다릅니다. HTTP는 `3200`, gRPC는 `9095`입니다.

!!! note

    Grafana Cloud에는 Tempo를 기반으로 미리 설정된 트레이싱 데이터 소스인 [Grafana Cloud Traces](https://grafana.com/docs/grafana-cloud/send-data/traces/)가 포함되어 있습니다. 자체 관리형 Tempo 인스턴스에 연결해야 하거나 Grafana Cloud Traces가 제공하는 것 이상의 사용자 지정 설정이 필요한 경우 Tempo 데이터 소스를 직접 추가하세요.

    이 표의 URL은 Grafana에서 트레이스를 **쿼리**하기 위한 것입니다. 애플리케이션이 Tempo로 트레이스를 **보내는** 방식(OTLP 엔드포인트)을 설정하려면 Grafana Cloud의 경우 [트레이싱 설정하기](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up-tracing/)를, 자체 관리형 Tempo의 경우 [트레이싱을 위한 계측](https://grafana.com/docs/tempo/latest/getting-started/instrumentation/)을 참고하세요.

## 인증

이 섹션을 사용하여 데이터 소스에 접근할 인증 방법을 선택합니다.

!!! note

    Tempo를 사용할 때 추가 보안 계층으로 TLS(Transport Layer Security)를 사용하세요. Tempo에서 TLS 암호화를 설정하는 방법에 대한 추가 정보는 [TLS 통신 설정하기](https://grafana.com/docs/tempo/latest/configuration/network/tls/) 및 [Tempo 설정](https://grafana.com/docs/tempo/latest/configuration/)을 참고하세요.

인증을 설정하는 방법은 다음과 같습니다.

1. 드롭다운 목록에서 인증 방법을 선택합니다.
    - **Basic authentication**: 사용자 이름과 비밀번호를 사용하여 데이터 소스를 인증합니다
    - **Forward OAuth identity**: 쿼리하는 사용자의 OAuth 액세스 토큰과, 사용 가능한 경우 OIDC ID 토큰을 데이터 소스로 전달합니다
    - **No authentication**: 데이터 소스에 접근하는 데 인증이 필요하지 않습니다

1. **Basic authentication**에만 해당: **User** 및 **Password**를 입력합니다.
1. 선택 사항: 추가 보안 방법을 위해 **TLS settings**를 작성합니다.

    **TLS Client Authentication**
    : 켜면 클라이언트 인증을 사용합니다. 활성화하면 **Server name**, **Client cert**, **Client key** 필드가 추가됩니다. 클라이언트는 서버가 검증하는 인증서를 제공하여 클라이언트의 신뢰할 수 있는 신원을 확립합니다. 클라이언트 키는 클라이언트와 서버 간의 데이터를 암호화합니다. 이러한 세부 정보는 암호화되어 Grafana 데이터베이스에 저장됩니다.

    **Add self-signed certificate**
    : 자체 서명된 TLS 인증서를 사용하려면 이 옵션을 활성화합니다. 추가 보안 조치로 인증 기관에서 생성한 인증서 외에 자체 인증 기관(CA) 인증서를 추가할 수 있습니다.

    **Skip TLS certification validation**
    : 활성화하면 TLS 인증서 검증을 건너뜁니다. 테스트에 꼭 필요한 경우가 아니면 권장하지 않습니다.
    [그림: TLS 클라이언트 인증서 옵션을 보여 주는 인증 섹션](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-data-source-authentication.png)

1. 선택 사항: **HTTP Headers**를 추가합니다. 요청과 응답에 대한 추가 컨텍스트와 메타데이터를 전달할 수 있습니다. **Add header**를 선택하여 **Header** 및 **Value** 필드를 추가합니다.

1. **Save & test**를 선택하여 변경 사항을 저장합니다.

**Grafana Cloud Traces에 연결하기:** **Basic authentication**을 선택합니다. **User**에는 Grafana Cloud 스택의 인스턴스 ID(Cloud Portal의 Tempo 데이터 소스 URL에 표시됨)를, **Password**에는 `traces:read` 범위가 있는 Cloud Access Policy 토큰을 사용합니다. Grafana 로그인 자격 증명은 사용하지 마세요.

**자체 관리형 Tempo:** Tempo가 인증 없이 설정되어 있으면 **No authentication**을 선택합니다. Tempo 인스턴스가 기본 인증을 사용하면 Tempo `server` 블록이나 리버스 프록시에 설정된 자격 증명을 입력합니다.

## 멀티 테넌시

멀티 테넌트 Tempo 배포를 사용하는 경우 Tempo가 쿼리를 올바른 테넌트로 라우팅하도록 각 요청에 테넌트 ID를 보내야 합니다.

멀티 테넌시를 설정하는 방법은 다음과 같습니다.

1. Tempo 데이터 소스 설정에서 **Authentication** 섹션으로 스크롤합니다.
1. **HTTP Headers** 하위 섹션을 펼칩니다.
1. 이름이 `X-Scope-OrgID`이고 값이 테넌트 ID로 설정된 헤더를 추가합니다.

이 헤더는 *쿼리*를 위해 Grafana 데이터 소스에 설정합니다. 수집 시 트레이스 데이터를 올바른 테넌트로 라우팅하려면 *쓰기 경로*(Alloy 또는 OpenTelemetry Collector 설정)에도 같은 헤더를 설정해야 합니다.

자세한 내용은 [Tempo 멀티 테넌시 문서](https://grafana.com/docs/tempo/latest/operations/multitenancy/)를 참고하세요.

## 스트리밍

스트리밍을 사용하면 TraceQL 쿼리 결과를 사용할 수 있게 되는 대로 표시할 수 있습니다. 스트리밍이 없으면 모든 결과가 반환될 때까지 결과가 표시되지 않습니다.

스트리밍을 사용하려면 다음이 필요합니다.

- Tempo 버전 2.2 이상 또는 Grafana Enterprise Traces(GET) 버전 2.2 이상을 실행하거나 Grafana Cloud Traces를 사용합니다.
- **Grafana Cloud Traces:** 스트리밍이 기본으로 지원됩니다. 추가 인프라 설정이 필요하지 않습니다.
- **자체 관리형 Tempo 또는 GET:** 스트리밍이 작동하려면 Tempo 설정에 `stream_over_http_enabled: true`가 있어야 합니다. Tempo 또는 GET 인스턴스가 gRPC나 HTTP2를 지원하지 않는 로드 밸런서나 프록시 뒤에 있으면 스트리밍이 작동하지 않을 수 있으므로 비활성화해야 합니다.

    자세한 내용은 [Tempo gRPC API](https://grafana.com/docs/tempo/latest/api_docs/#tempo-grpc-api)를 참고하세요.

### 스트리밍 활성화하기

스트리밍은 Grafana와 Grafana Cloud에서 사용할 수 있습니다. Streaming 섹션에는 두 개의 토글이 있습니다.

- **Search queries**: TraceQL 검색 결과를 도착하는 대로 스트리밍합니다.
- **Metrics queries**: TraceQL 메트릭 쿼리 결과를 도착하는 대로 스트리밍합니다.

사용하는 쿼리 유형에 따라 하나 또는 둘 다 활성화하세요.

[그림: Tempo 데이터 소스의 Streaming 섹션](https://grafana.com/media/docs/grafana/data-sources/tempo-data-source-streaming-v11.2.png)

스트리밍이 활성화되어 있으면 **Explore**에 **Enabled**로 표시됩니다. 상태를 확인하려면 메뉴에서 Explore를 선택하고 Tempo 데이터 소스를 선택한 다음 **Options** 섹션을 펼치세요.

[그림: 스트리밍이 활성화된 Tempo 데이터 소스를 보여 주는 Explore 화면](https://grafana.com/media/docs/grafana/data-sources/tempo/tempo-query-stream-active.png)

### 스트리밍 문제 해결하기

스트리밍이 작동하지 않으면 문제 해결 안내서의 [스트리밍 문제](https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/#streaming-issues)를 참고하세요.

## 트레이스를 다른 신호에 연결하기

Grafana는 트레이스를 다른 텔레메트리 신호에 연결하는 여러 방법을 제공합니다. 다음 다이어그램은 사용 가능한 상관관계 메커니즘, 각각의 방향, 각각을 설정하는 위치를 보여 줍니다.

![트레이스를 다른 신호에 연결하기](../../../../../grafana/img/tempo-trace-correlation-diagram.svg)

Tempo 데이터 소스 설정 페이지에는 스팬에서 다른 신호로 연결하기 위한 세 섹션이 있습니다. 각각은 설정 양식의 한 섹션에 해당합니다.

- [트레이스에서 로그로](configure-trace-to-logs.md): 스팬에서 Loki나 다른 로그 데이터 소스의 관련 로그로 이동합니다.
- [트레이스에서 메트릭으로](configure-trace-to-metrics.md): 스팬을 Prometheus 또는 다른 메트릭 데이터 소스의 메트릭 쿼리에 연결합니다.
- [트레이스에서 프로파일로](configure-trace-to-profiles.md): 포함된 플레임 그래프로 스팬을 Grafana Pyroscope의 프로파일링 데이터에 연결합니다.

모든 데이터 소스나 외부 URL을 대상으로 할 수 있는 더 유연한 규칙 기반 상관관계에는 [트레이스 상관관계](trace-correlations.md)를 사용하세요. 트레이스 상관관계는 Tempo 데이터 소스 설정이 아니라 **Administration > Plugins and data > Correlations**에서 설정합니다.

로그나 메트릭*에서* 트레이스*로*(반대 방향) 연결하려면 다음을 참고하세요.

- Loki 데이터 소스의 [파생 필드](../../loki/configure/index.md#derived-fields)(로그에서 트레이스로). [트레이스에서 로그로](configure-trace-to-logs.md) 페이지에서도 이 설정을 다룹니다.
- Prometheus 데이터 소스의 [이그젬플러](../../../fundamentals/exemplars/index.md)(메트릭에서 트레이스로).

## 기타 설정

- [추가 설정](additional-settings.md): Service graph, 노드 그래프, 검색, TraceID 쿼리, 스팬 막대, 기타 설정을 지정합니다.
- [Tempo 데이터 소스 프로비저닝하기](provision.md): YAML 파일을 사용하여 Tempo 데이터 소스를 설정하고 프로비저닝된 데이터 소스를 복제합니다.

## 사용자 지정 쿼리 변수

트레이스에서 로그, 메트릭 또는 프로파일로의 설정에서 변수를 사용하려면 `${}`로 감싸야 합니다. 예: `${__span.name}`.

| 변수 이름 | 설명 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **\_\_tags** | 이 변수는 UI의 태그 매핑을 사용하여 특정 데이터 소스 구문으로 레이블 매처 문자열을 만듭니다. 변수는 스팬에 있는 태그만 사용합니다. 스팬에 해당 태그 중 하나만 있어도 링크가 만들어집니다. 쿼리가 유용하기 위해 모든 태그가 필요하지는 않은 경우 이 변수를 사용할 수 있습니다. |
| **\_\_span.spanId** | 스팬의 ID입니다. |
| **\_\_span.traceId** | 트레이스의 ID입니다. |
| **\_\_span.duration** | 스팬의 기간입니다. |
| **\_\_span.name** | 스팬의 이름입니다. |
| **\_\_span.tags** | 스팬에 있는 태그의 네임스페이스입니다. `version`이라는 특정 태그에 접근하려면 `${__span.tags.version}`을 사용합니다. 태그에 점이 포함된 경우 `${__span.tags["http.status"]}`로 접근해야 합니다. |
| **\_\_trace.traceId** | 트레이스의 ID입니다. |
| **\_\_trace.duration** | 트레이스의 기간입니다. |
| **\_\_trace.name** | 트레이스의 이름입니다. |
