<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo 데이터 소스 문제 해결

이 문서에서는 Grafana에서 Tempo 데이터 소스를 설정하거나 사용할 때 발생할 수 있는 일반적인 문제의 해결 방법을 제공합니다.

## 이 가이드의 범위

이 가이드에서는 Grafana를 Tempo에 연결하고 데이터 소스 기능을 사용하는 것과 관련된 문제를 다룹니다. 다음 구성에 적용됩니다.

- **자체 관리형 Grafana + 자체 관리형 Tempo:** Grafana(OSS 또는 Enterprise)와 Tempo를 모두 직접 관리합니다.
- **Grafana Cloud + Cloud Traces:** 관리형 Tempo 백엔드(Grafana Cloud Traces)와 함께 Grafana Cloud를 사용합니다. 일부 설정(스트리밍, 메트릭 생성기)은 자동으로 처리됩니다.
- **Grafana Cloud + PDC를 통한 자체 관리형 Tempo:** Grafana Cloud를 사용하지만 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 통해 자체 Tempo 인스턴스에 연결합니다.

이러한 구성 간에 문제 해결 단계가 다른 경우 가이드에서 이를 명시합니다. *Grafana Cloud 전용* 또는 *자체 관리형 Tempo*로 표시된 섹션은 해당 환경에만 적용됩니다.

!!! note

    이 가이드의 오류 메시지는 대표적인 예입니다. 최신 버전의 Tempo 데이터 소스는 쿼리 시간 범위나 요청이 실패한 구체적인 이유 같은 컨텍스트를 추가한 더 명확하고 설명적인 메시지를 반환하므로, 실제로 표시되는 문구가 이 예와 다를 수 있습니다. 정확한 문자열이 아니라 일반적인 오류를 기준으로 대조하세요.

### Tempo 문제 해결을 위한 리소스

(데이터 소스가 아니라) Tempo 자체의 문제는 Tempo 제품 문서를 참고하세요.

- [Tempo 문제 해결](https://grafana.com/docs/tempo/latest/troubleshooting/) - 수집 실패와 서버 측 오류를 포함한 일반적인 Tempo 문제 해결.
- [트레이스를 찾을 수 없음](https://grafana.com/docs/tempo/latest/troubleshooting/querying/unable-to-see-trace/) - 수집, 샘플링, 보존 문제로 인한 트레이스 누락.
- [너무 많은 요청 오류](https://grafana.com/docs/tempo/latest/troubleshooting/querying/too-many-requests-error/) - 쿼리 용량 제한과 429 오류.
- [쿼리 문제](https://grafana.com/docs/tempo/latest/troubleshooting/querying/) - 서버 측 쿼리 실패, 잘못된 블록, 성능 튜닝.

### Grafana Cloud에서 트레이스 문제 해결을 위한 리소스

Grafana Cloud를 위한 추가 리소스는 다음과 같습니다.

- [Grafana Cloud Traces 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/troubleshoot/): 빠른 확인, 수집 문제, TraceQL과 검색, 서비스 그래프, 이그젬플러, 속도 제한과 재시도를 다룹니다.
- [Grafana Assistant로 트레이스 조사하기](https://grafana.com/docs/grafana-cloud/send-data/traces/investigate-traces-with-assistant/) - Grafana Assistant를 사용하여 문제 해결에 도움을 받습니다.
- [Alloy를 사용한 트레이스 수집 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/traces-with-alloy/#troubleshoot)
- [Cloud Traces의 metrics-generator 오류 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/configure/metrics-generator/#troubleshoot-errors)

## 연결 오류

이러한 오류는 Grafana가 Tempo 인스턴스에 연결하거나 연결을 유지할 수 없을 때 발생합니다.

### Tempo에 연결하지 못함

**오류 메시지:** `Failed to connect to Tempo` 또는 `dial tcp: connection refused`

**원인:** Grafana가 Tempo 인스턴스에 연결할 수 없습니다. 이는 일반적으로 Tempo 프로세스가 실행되고 있지 않거나, 데이터 소스 설정의 URL이 잘못되었거나, 네트워크 수준의 규칙이 연결을 차단하고 있음을 의미합니다.

**해결 방법:**

1. Tempo 인스턴스가 실행 중이며 Grafana 서버에서 접근할 수 있는지 확인합니다.
1. [데이터 소스 설정](../configure-tempo-data-source/index.md)에서 URL이 올바른지 확인합니다. 기본 Tempo HTTP 포트는 `3200`입니다. 흔한 URL 실수는 다음과 같습니다.
    - 자체 관리형 Tempo URL에 `/api`나 `/tempo` 같은 후행 경로 세그먼트를 추가하는 경우. 올바른 형식은 경로가 없는 `http://<HOST>:3200`입니다. `/tempo` 접미사는 Grafana Cloud Traces URL에만 사용됩니다.
    - HTTP 포트(`3200`) 대신 gRPC 포트(`9095`)를 사용하는 경우. Tempo 데이터 소스 URL은 HTTP 엔드포인트여야 합니다. Grafana는 같은 URL에서 스트리밍용 gRPC 연결을 도출합니다.
    - 환경별 URL 형식 예제는 [연결](../configure-tempo-data-source/index.md) 섹션을 참고하세요.
1. Grafana와 Tempo 사이의 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. 자체 관리형 Tempo 인스턴스에 연결하는 Grafana Cloud 사용자의 경우 Tempo에 공개적으로 접근할 수 없다면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.
1. 프로토콜(HTTP 또는 HTTPS)이 Tempo 설정과 일치하는지 확인합니다.

### 연결 타임아웃

**오류 메시지:** `Connection timed out` 또는 `context deadline exceeded`

**원인:** 응답을 받기 전에 Tempo 연결이 타임아웃되었습니다. 이는 네트워크 지연 시간이 길거나, Tempo가 과부하 상태이거나, 중간 장치(로드 밸런서, 프록시)가 Tempo가 응답하기 전에 연결을 종료할 때 발생할 수 있습니다.

**해결 방법:**

1. Grafana와 Tempo 사이의 네트워크 지연 시간을 확인합니다.
1. Tempo가 과부하 상태이거나 성능 문제를 겪고 있지 않은지 확인합니다. [Tempo 믹스인 대시보드](https://grafana.com/docs/tempo/latest/operations/monitor/)가 설치되어 있으면 리소스 포화나 높은 오류율이 있는지 확인합니다.
1. [데이터 소스 설정](../configure-tempo-data-source/additional-settings.md)의 **Additional settings**에서 **Timeout** 설정을 늘립니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.
1. 대규모 트레이스 쿼리의 경우 시간 범위를 줄이거나 더 구체적인 필터를 추가하는 것을 고려합니다.

### TLS/SSL 연결 실패

**오류 메시지:** `TLS handshake failed` 또는 `x509: certificate signed by unknown authority`

**원인:** Grafana의 TLS 설정과 Tempo 인스턴스가 지원하거나 요구하는 설정이 일치하지 않습니다. 예를 들어 Tempo가 Grafana 서버가 신뢰하지 않는 자체 서명된 인증서를 제시하거나, 인증서의 호스트 이름이 URL과 일치하지 않을 수 있습니다.

**해결 방법:**

1. Tempo에 [HTTPS가 활성화된 경우 유효한 TLS 인증서](../configure-tempo-data-source/index.md#authentication)가 있는지 확인합니다.
1. Grafana 서버가 인증서를 신뢰하는지 확인합니다.
1. 자체 서명된 인증서를 사용하는 경우 [데이터 소스 설정](../configure-tempo-data-source/index.md#authentication)에서 **TLS/SSL Auth Details**를 설정합니다.
1. 인증서의 일반 이름(CN)이나 주체 대체 이름(SAN)이 URL에 사용된 호스트 이름과 일치하는지 확인합니다.

Tempo에서 TLS 암호화를 설정하는 방법에 대한 자세한 내용은 [TLS 통신 설정하기](https://grafana.com/docs/tempo/latest/configuration/network/tls/)를 참고하세요.

## 인증 오류

이러한 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### 인증 실패

**오류 메시지:** `401 Unauthorized` 또는 `403 Forbidden`

**원인:** 인증 자격 증명이 유효하지 않거나 사용자에게 Tempo에 접근할 권한이 없습니다. 이 오류는 **Save & test**를 선택하거나 쿼리를 실행할 때 나타납니다.

**해결 방법:**

1. [데이터 소스 설정](../configure-tempo-data-source/index.md#authentication)에서 인증 자격 증명(사용자 이름/비밀번호 또는 API 키)이 올바른지 확인합니다.
1. 사용자나 서비스 계정에 필요한 권한이 있는지 확인합니다.
1. 데이터 소스에서 선택한 인증 방법이 Tempo가 기대하는 방법과 일치하는지 확인합니다.
1. Grafana Cloud의 경우 Cloud 액세스 정책 토큰에 `traces:read` 범위가 있는지 확인합니다. 설정 방법은 [Cloud 액세스 정책 토큰 만들기](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/add-access-policy/)를 참고하세요. 스택 URL과 자격 증명을 찾으려면 [스택 URL, 사용자, 비밀번호 찾기](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/locate-url-user-password/)를 참고하세요.
1. 자체 관리형 Tempo의 경우 자격 증명이 Tempo `server` 블록이나 리버스 프록시에 설정된 것과 일치하는지 확인합니다.

### Save & test가 404를 반환함

**오류 메시지:** **Save & test**를 선택할 때 `Tempo echo endpoint returned status 404`가 표시됩니다.

**원인:** Grafana 상태 확인이 서버에 도달하지만 `api/echo` 엔드포인트가 404를 반환합니다. 가장 흔한 원인은 URL의 잘못된 경로 세그먼트(예: 자체 관리형 인스턴스의 `/api` 또는 `/tempo`)로 인해 상태 확인 요청이 존재하지 않는 경로로 이동하는 것입니다. Tempo 앞의 리버스 프록시가 예상치 못한 기본 인증 헤더가 포함된 요청을 거부할 때도 404가 발생할 수 있습니다.

**해결 방법:**

1. URL에 후행 경로 세그먼트가 포함되어 있지 않은지 확인합니다. 자체 관리형 Tempo의 경우 URL은 경로가 없는 `http://<HOST>:3200`이어야 합니다. 올바른 형식은 [연결](../configure-tempo-data-source/index.md) 섹션을 참고하세요.
1. Grafana와 Tempo 사이에 리버스 프록시가 있으면 프록시가 404를 반환하는지 확인합니다. Tempo 자체는 예상치 못한 인증 헤더를 무시하지만 프록시는 이를 거부할 수 있습니다.
1. Tempo에 인증이 필요하지 않으면 [데이터 소스 설정](../configure-tempo-data-source/index.md#authentication)에서 **No authentication**을 선택합니다.
1. 인증 자격 증명이 올바른 필드에 입력되었는지 확인합니다. Grafana Cloud의 경우 **User** 필드는 (Grafana 로그인이 아니라) 인스턴스 ID이고 **Password**는 Cloud 액세스 정책 토큰입니다.

### 멀티 테넌트 인증 문제

**오류 메시지:** 멀티 테넌트 Tempo를 사용할 때 `Unauthorized`가 표시됩니다.

**원인:** 테넌트 ID(`X-Scope-OrgID` 헤더)가 누락되었거나 잘못되었습니다. 데이터를 올바른 테넌트로 라우팅하려면 쓰기 경로(Alloy 또는 OpenTelemetry Collector 설정)와 읽기 경로(Grafana 데이터 소스 설정) 모두에 이 헤더를 설정해야 합니다.

**해결 방법:**

1. Tempo 데이터 소스 설정의 **Authentication > HTTP Headers**에 `X-Scope-OrgID` 헤더가 설정되어 있는지 확인합니다. 데이터 소스 설정 단계는 [멀티 테넌시](../configure-tempo-data-source/index.md)를 참고하세요.
1. 쓰기 경로에서 트레이스가 올바른 테넌트로 수집되도록 Alloy 또는 OpenTelemetry Collector 설정에 같은 `X-Scope-OrgID` 헤더가 설정되어 있는지 확인합니다.
1. 인증된 사용자에게 지정된 테넌트에 대한 접근 권한이 있는지 확인합니다.
1. 교차 테넌트 쿼리의 경우 지정된 모든 테넌트에 접근할 수 있는지 확인합니다.

자세한 내용은 [멀티 테넌시 활성화하기](https://grafana.com/docs/tempo/latest/operations/multitenancy/)와 [테넌트 ID](https://grafana.com/docs/tempo/latest/configuration/tenant-ids/)를 참고하세요.

## 설정 오류

이러한 문제는 쿼리를 실행하거나 상관관계를 설정하기 전에 Tempo 데이터 소스 자체를 설정할 때 발생합니다.

### 프로비저닝된 데이터 소스를 편집할 수 없음(읽기 전용)

**증상:**

- 데이터 소스 설정 양식이 읽기 전용이고 버튼에 **Save & test** 대신 **Test**가 표시됩니다.
- 트레이스에서 로그로 상관관계를 설정하거나, **Filter by trace ID**를 활성화하거나, 서비스 그래프 또는 노드 그래프 설정을 변경하려고 하면 읽기 전용 오류가 발생합니다.
- UI에서 변경한 내용이 Grafana를 재시작한 후 조용히 되돌아갑니다.

**원인:** 데이터 소스가 YAML 설정 파일, Helm 차트, Terraform을 통해 프로비저닝되었습니다. 기본적으로 프로비저닝된 데이터 소스는 Grafana UI에서 읽기 전용이므로 UI에서 변경 사항을 저장할 수 없습니다. 프로비저닝 파일에 `editable: true`가 설정되어 있으면 UI에서 변경 사항을 저장할 수 있지만, 다음 재시작이나 프로비저닝 다시 로드 시 프로비저닝이 이를 덮어씁니다.

**해결 방법:**

1. **설정을 영구적으로 변경하려면 프로비저닝 파일을 편집합니다.** 이는 프로비저닝 파일에 접근할 수 있는 자체 관리형 Grafana에 권장되는 해결 방법입니다. 트레이스에서 로그로, 트레이스에서 메트릭으로, **Filter by trace ID**, 서비스 그래프 설정을 포함하여 UI에서 사용할 수 있는 모든 설정을 YAML 파일에서 설정할 수 있습니다. 파일을 편집한 다음 Grafana를 재시작하거나 프로비저닝 시스템이 다시 로드할 때까지 기다립니다. 전체 YAML 레퍼런스는 [Tempo 데이터 소스 프로비저닝하기](../configure-tempo-data-source/provision.md)를 참고하세요.
1. **데이터 소스를 복제하여 편집 가능한 사본을 만듭니다.** 프로비저닝 파일에 직접 접근하지 못할 수 있는 Grafana Cloud에서는 프로비저닝된 데이터 소스를 복제하여 UI를 통해 상관관계, **Filter by trace ID**, 서비스 그래프 설정을 구성합니다. 복제본은 프로비저닝되지 않으므로 평소처럼 편집하고 저장할 수 있습니다. 단계는 [Grafana Cloud용 프로비저닝된 데이터 소스 복제하기](../configure-tempo-data-source/provision.md#clone-a-provisioned-data-source-for-grafana-cloud)를 참고하세요.

## 쿼리 오류

이러한 오류는 TraceQL 쿼리나 트레이스 조회에 문제가 있을 때 발생합니다.

### 트레이스를 찾을 수 없음

**오류 메시지:** `Trace not found` 또는 `trace ID not found`

**원인:** 지정된 트레이스 ID가 Tempo에 존재하지 않거나 설정된 보존 기간이 지났습니다. 흔한 이유는 다음과 같습니다.

- **샘플링:** 계측 파이프라인(Alloy, OpenTelemetry Collector)의 헤드 또는 테일 샘플링이 트레이스가 Tempo에 도달하기 전에 이를 삭제했을 수 있습니다. 이는 트레이스 누락의 가장 흔한 원인입니다.
- **보존:** 트레이스는 Tempo 보존 설정에 지정된 기간 동안만 사용할 수 있습니다. Grafana Cloud 사용자의 경우 지원팀에 문의하여 변경하지 않는 한 기본 보존 기간이 적용됩니다.
- **수집 실패:** 속도 제한, 오류, 잘못 설정된 파이프라인으로 인해 트레이스가 성공적으로 수집되지 않았을 수 있습니다.

**해결 방법:**

1. 트레이스 ID가 올바르고 완전한지 확인합니다.
1. Alloy 또는 OpenTelemetry Collector의 샘플링 설정을 확인합니다. 헤드 또는 테일 샘플링이 활성화되어 있으면 트레이스가 의도적으로 삭제되었을 수 있습니다. 안내는 [샘플링 전략](https://grafana.com/docs/tempo/latest/set-up-for-tracing/instrument-send/set-up-collector/tail-sampling/)을 참고하세요.
1. 트레이스가 Tempo에 설정된 보존 기간 내에 있는지 확인합니다.
1. 시간 범위 제한을 사용하는 경우 [**TraceID query** 설정](../configure-tempo-data-source/additional-settings.md#traceid-query)에서 시간 범위를 넓힙니다.
1. [TraceID query 설정](../configure-tempo-data-source/additional-settings.md#traceid-query)에서 **Use time range in query**를 활성화하고 더 넓은 범위를 검색하도록 시간 이동 값을 조정합니다.
1. 트레이스가 Tempo에 성공적으로 수집되었는지 확인합니다. 광범위한 쿼리를 실행하여 최근 트레이스를 확인할 수 있습니다.

    ```traceql
    { } | count() > 0
    ```

    이 쿼리가 결과를 반환하면 트레이스는 수집되고 있지만 특정 트레이스 ID가 샘플링으로 삭제되었거나 보존 기간이 지났을 수 있습니다. 더 많은 쿼리 예제는 [TraceQL 쿡북](https://grafana.com/docs/grafana-cloud/send-data/traces/traces-query-editor/traceql-cookbook/)을 참고하세요.

1. Grafana Cloud 사용자의 경우 누락된 트레이스를 조사하는 데 도움이 되는 TraceQL 쿼리는 [TraceQL 및 검색 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/troubleshoot/#traceql-and-search)을 참고하세요.

### TraceQL 구문 오류

**오류 메시지:** `parse error` 또는 `unexpected token`

**원인:** TraceQL 쿼리에 구문 오류가 포함되어 있습니다.

**해결 방법:**

1. 쿼리가 [TraceQL 구문](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)을 따르는지 확인합니다.
1. 모든 중괄호, 괄호, 따옴표의 짝이 맞는지 확인합니다.
1. 어트리뷰트 이름이 올바른 범위(scope)와 함께 올바른 형식으로 작성되어 있는지 확인합니다. 스팬 또는 리소스 어트리뷰트에는 `span.http.status_code`나 `resource.service.name`처럼 점 표기법을 사용합니다.
1. 구문에 익숙하지 않으면 **Search** 쿼리 빌더를 사용하여 유효한 TraceQL 쿼리를 생성합니다.
1. 연산자가 올바르게 사용되었는지 확인합니다. 지원되는 연산자에는 `=`, `!=`, `=~`, `!~`, `>`, `<`, `>=`, `<=`가 포함됩니다.

### 쿼리가 결과를 반환하지 않음

**원인:** 쿼리는 유효하지만 일치하는 트레이스가 없습니다.

**해결 방법:**

1. 더 넓은 기간을 검색하도록 시간 범위를 넓힙니다.
1. 어트리뷰트 이름과 값이 트레이스에 존재하는지 확인합니다.
1. 어트리뷰트 이름은 대소문자를 구분하므로 정확히 일치하는지 확인합니다.
1. **Search** 쿼리 빌더를 사용하여 사용 가능한 어트리뷰트와 값을 탐색합니다.
1. 더 광범위한 쿼리로 시작하고 점진적으로 필터를 추가하여 결과를 좁힙니다.
1. TraceQL을 작성하지 않고 RED 메트릭을 사용하여 트레이싱 데이터를 탐색할 수 있는 쿼리 없는 앱인 [Grafana Traces Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/traces/)을 사용해 봅니다.
1. Tempo 검색은 비결정적이라는 점에 유의합니다. Tempo는 병렬로 스캔하고 가장 먼저 일치하는 트레이스를 반환하므로 동일한 쿼리가 다른 결과를 반환할 수 있습니다. 자세한 내용은 [검색 동작 이해하기](../query-editor/index.md)를 참고하세요.
1. 알려진 트레이스 ID를 쿼리하여 트레이스가 Tempo에 수집되고 있는지 확인합니다.

### 연결에 성공한 후 트레이스가 나타나지 않음

**원인:** **Save & test**는 성공하지만 Explore에서 쿼리를 실행하면 트레이스가 반환되지 않습니다. 데이터 소스 연결은 유효하지만 트레이스 데이터가 Tempo에 도달하지 않거나 쿼리가 수집된 데이터와 일치하지 않습니다.

**해결 방법:**

1. 애플리케이션이 계측되어 있고 수집기(Alloy, OpenTelemetry Collector)가 스팬을 Tempo로 전달하고 있는지 확인합니다. 수집기 로그에서 전송 오류, 거부된 스팬, 삭제를 확인합니다.
1. Alloy로 트레이스를 보내는 Grafana Cloud 사용자의 경우 수집 측 문제는 [Alloy로 트레이스 보내기 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/traces-with-alloy/#troubleshoot)을 참고하세요.
1. 트레이스가 생성된 기간이 쿼리 시간 범위에 포함되는지 확인합니다. 트레이스 데이터는 스팬이 수집된 구간에만 나타납니다.
1. 멀티 테넌트 구성의 경우 쓰기 경로(수집기)와 읽기 경로(Grafana 데이터 소스)에서 `X-Scope-OrgID` 헤더가 같은지 확인합니다. 일치하지 않으면 트레이스가 한 테넌트로 수집되고 다른 테넌트로 쿼리됩니다.
1. 짧은 최근 시간 범위로 `{}` 같은 광범위한 쿼리를 시도하여 Tempo에 트레이스가 존재하는지 확인합니다. 이 쿼리가 결과를 반환하면 원래 쿼리 필터가 너무 좁은 것입니다.

### 쿼리 타임아웃

**오류 메시지:** `context deadline exceeded` 또는 `query timeout`

**원인:** 쿼리를 실행하는 데 너무 오래 걸렸습니다. 트레이스 검색은 선택한 시간 범위의 원시 트레이스 데이터를 스캔하므로 긴 기간에 대한 광범위한 쿼리는 타임아웃 제한을 초과할 수 있습니다.

**해결 방법:**

1. 스캔되는 데이터양을 제한하도록 시간 범위를 줄입니다.
1. 검색 범위를 좁히도록 더 구체적인 필터를 추가합니다.
1. 더 빠른 조회를 위해 가능하면 쿼리에 인덱싱된 어트리뷰트를 사용합니다.
1. 자체 관리형 Tempo의 경우 적절하다면 Tempo 서버 설정에서 쿼리 타임아웃을 늘립니다.
1. 개별 트레이스가 아니라 집계 데이터(비율, 개수, 지속 시간)가 필요하면 집계 워크로드에 최적화된 [TraceQL 메트릭 쿼리](https://grafana.com/docs/tempo/latest/traceql/metrics-queries/)(예: `{ } | rate()`)나 [메트릭 생성기](https://grafana.com/docs/tempo/latest/metrics-generator/)의 미리 계산된 메트릭을 사용하는 것을 고려합니다.

### TraceQL 메트릭 쿼리가 실패함

**오류 메시지:** `localblocks processor not found` 또는 `metrics-generator not configured`

**원인:** TraceQL 메트릭 쿼리(예: `{ } | rate()` 또는 `{ } | count_over_time()`)를 사용하려면 Tempo metrics-generator 설정에서 `local-blocks` 프로세서가 활성화되어 있어야 합니다. 이 프로세서는 `service-graphs` 및 `span-metrics` 프로세서와 별개이며 독립적으로 활성화해야 합니다.

**해결 방법:**

1. 자체 관리형 Tempo의 경우 재정의(overrides) 설정에서 `local-blocks` 프로세서를 활성화합니다. 설정 경로는 Tempo 버전과 배포 방법에 따라 다릅니다.
    - 표준: `overrides.metrics_generator_processors: ["local-blocks"]`
    - 최신 버전 및 Helm: `overrides.defaults.metrics_generator.processors: [local-blocks]`

    설정 단계와 필요한 설정은 [TraceQL 메트릭 설정하기](https://grafana.com/docs/tempo/latest/metrics-from-traces/metrics-queries/configure-traceql-metrics/)를 참고하세요.

1. Grafana Cloud의 경우 `local-blocks` 프로세서가 기본적으로 활성화되어 있습니다. 그래도 이 오류가 표시되면 [Grafana 지원팀](https://grafana.com/contact/)에 문의하세요.
1. Tempo metrics-generator 로그에서 오류를 확인하여 메트릭 생성기가 정상적으로 실행 중인지 확인합니다.

### TraceQL 메트릭 쿼리가 최대 시간 범위를 초과함

**오류 메시지:** 메트릭 쿼리에 스트리밍이 활성화되어 있는지에 따라 다음 중 하나가 표시됩니다.

- `The selected time range exceeds the maximum allowed duration. Please select a shorter time range.`
- `metrics query time range exceeds the maximum allowed duration of <DURATION>`

**증상:**

- 선택한 시간 범위가 너무 넓으면 `{ } | rate()` 같은 TraceQL 메트릭 쿼리가 실패합니다.
- 더 짧은 시간 범위는 성공적으로 실행되지만 긴 기간에 대한 범위 쿼리는 오류를 반환합니다.

**원인:** Tempo는 TraceQL 메트릭 쿼리의 시간 범위를 제한합니다. 기본 최댓값은 24시간입니다. 이 제한은 데이터 소스가 아니라 Tempo가 적용하므로 Grafana UI에서 변경할 수 없습니다.

**해결 방법:**

1. 쿼리 시간 범위를 설정된 최댓값(기본값 24시간) 이내로 줄입니다.
1. 자체 관리형 Tempo의 경우 Tempo 설정에서 `query_frontend.metrics.max_duration`(기본값 `24h`)을 높이고 Tempo를 재시작하거나, 테넌트별 `max_metrics_duration` 재정의를 설정합니다. Tempo 문서의 [Tempo 설정하기](https://grafana.com/docs/tempo/latest/configuration/)를 참고하세요.
1. Grafana Cloud Traces의 경우 [Grafana 지원팀](https://grafana.com/contact/)에 문의하여 더 높은 제한을 요청합니다. 이 제한은 직접 변경할 수 없습니다.

## 스트리밍 문제

스트리밍은 TraceQL 쿼리 결과를 사용할 수 있게 되는 대로 표시합니다. 스트리밍이 없으면 쿼리가 완료될 때까지 결과가 표시되지 않습니다. Grafana Cloud 사용자의 경우 검색 스트리밍은 기본적으로 활성화되어 있고 메트릭 스트리밍은 기본적으로 꺼져 있습니다. 자체 관리형 Tempo의 경우 검색 스트리밍에는 Tempo v2.2 이상이, 메트릭 스트리밍에는 Tempo v2.7 이상이 필요합니다. 둘 다 Tempo 설정에 `stream_over_http_enabled: true`가 필요합니다.

자세한 내용은 [스트리밍](../configure-tempo-data-source/index.md#streaming)을 참고하세요.

### 스트리밍이 작동하지 않음

**원인:** 결과가 점진적으로 나타나지 않고 전체 쿼리가 완료된 후에만 표시됩니다.

**해결 방법:**

1. 자체 관리형 Tempo의 경우 필요한 Tempo 버전(검색 스트리밍은 v2.2 이상, 메트릭 스트리밍은 v2.7 이상)을 사용하고 있고 설정에서 스트리밍이 활성화되어 있는지(`stream_over_http_enabled: true`) 확인합니다. Tempo 문서의 [Tempo gRPC API](https://grafana.com/docs/tempo/latest/api_docs/#tempo-grpc-api)를 참고하세요. Grafana Cloud 사용자의 경우 검색 스트리밍은 기본적으로 활성화되어 있고 메트릭 스트리밍은 기본적으로 꺼져 있습니다.
1. [Tempo 데이터 소스 설정](../configure-tempo-data-source/index.md#streaming)에서 **Streaming**이 활성화되어 있는지 확인합니다. **Search queries**와 **Metrics queries** 토글은 서로 독립적입니다. 사용 중인 쿼리 유형의 토글이 활성화되어 있는지 확인합니다.
1. Tempo 인스턴스가 gRPC나 HTTP2를 지원하지 않는 로드 밸런서나 프록시 뒤에 있으면 스트리밍이 작동하지 않을 수 있습니다. 스트리밍을 비활성화하고 대신 표준 HTTP 쿼리를 사용합니다.
1. [Private data source connect(PDC)](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 사용하여 Tempo에 연결하는 경우 PDC 터널이 실행 중이고 PDC 에이전트에서 Tempo 인스턴스에 연결할 수 있는지 확인합니다. PDC 연결 문제가 스트리밍 타임아웃으로 나타날 수 있습니다.

### gRPC 전송 보안 오류

**오류 메시지:** `rpc error: code = Unavailable desc = credentials require transport level security`

**원인:** Grafana가 안전하지 않은(TLS가 아닌) 연결을 통해 gRPC를 사용하려고 합니다. 스트리밍은 gRPC를 사용하며, Tempo 설정에 따라 TLS가 필요할 수 있습니다.

**해결 방법:**

1. Grafana와 Tempo 사이에 TLS를 설정합니다. [TLS 통신 설정하기](https://grafana.com/docs/tempo/latest/configuration/network/tls/)를 참고하세요.
1. TLS를 사용할 수 없으면 [Tempo 데이터 소스 설정](../configure-tempo-data-source/index.md#streaming)에서 스트리밍을 비활성화하고 대신 표준 HTTP 쿼리를 사용합니다.

### 부분 결과 또는 스트리밍 오류

**오류 메시지:** 스트리밍 중 `stream error` 또는 불완전한 결과가 표시됩니다.

**원인:** 모든 결과가 전달되기 전에 스트리밍 연결이 중단되었습니다.

**해결 방법:**

1. 브라우저와 Grafana 사이의 네트워크 안정성을 확인합니다.
1. 프록시나 로드 밸런서가 오래 지속되는 연결을 종료하고 있지 않은지 확인합니다.
1. 문제가 계속되면 스트리밍을 비활성화하고 표준 쿼리를 사용합니다.
1. Tempo 서버 로그에서 스트리밍과 관련된 오류를 확인합니다.

## 서비스 그래프 문제

서비스 그래프는 서비스 종속성을 시각화하고 연결 전반의 요청 속도, 오류율, 지속 시간(RED 메트릭)을 강조합니다. Tempo 메트릭 생성기나 Grafana Alloy가 생성한 서비스 그래프 메트릭이 있는 연결된 Prometheus 데이터 소스가 필요합니다. 자세한 내용은 [서비스 그래프와 서비스 그래프 뷰](../service-graph.md)를 참고하세요.

### 서비스 그래프가 표시되지 않음

**원인:** 서비스 그래프 뷰에 데이터가 없거나 빈 그래프가 표시됩니다.

**해결 방법:**

1. [Additional settings](../configure-tempo-data-source/additional-settings.md)의 Tempo 데이터 소스 **Service Graph** 설정에 Prometheus 데이터 소스가 연결되어 있는지 확인합니다.
1. 자체 관리형 Tempo의 경우 메트릭 생성기가 서비스 그래프 메트릭을 생성하도록 설정되어 있는지 확인합니다. Tempo 문서의 [서비스 그래프 메트릭](https://grafana.com/docs/tempo/latest/metrics-generator/service-graph-view/)을 참고하세요.
1. Prometheus에 다음 서비스 그래프 메트릭이 존재하는지 확인합니다.
    - `traces_service_graph_request_total`
    - `traces_service_graph_request_failed_total`
    - `traces_service_graph_request_server_seconds_sum`
1. Grafana Alloy나 Tempo 메트릭 생성기가 이러한 메트릭을 생성하도록 설정되어 있는지 확인합니다. 이는 서비스 그래프 뷰 테이블에 사용되는 스팬 메트릭(`traces_spanmetrics_*`)과 다릅니다.
1. 메트릭이 존재하는지 확인하려면 Prometheus 데이터 소스를 선택한 상태로 Explore에서 다음 쿼리를 실행합니다.

    ```promql
    {__name__=~"traces_service_graph_request.*"}
    ```

1. Prometheus 데이터 소스 연결이 작동하는지 확인합니다.
1. Grafana Cloud Traces 사용자의 경우 [서비스 그래프와 RED 메트릭 문제 해결](https://grafana.com/docs/grafana-cloud/send-data/traces/troubleshoot/#troubleshoot-service-graph-and-red-metrics)을 참고하세요.

### 서비스 그래프 뷰 테이블이 비어 있음

**원인:** 서비스 그래프 노드 그래프는 올바르게 렌더링되지만 옆에 있는 RED 메트릭 테이블에 데이터가 표시되지 않습니다.

**해결 방법:**

1. 서비스 그래프 뷰 테이블은 노드 그래프와 다른 메트릭 집합을 사용합니다. Grafana 프런트엔드는 `traces_spanmetrics_calls_total`과 `traces_spanmetrics_latency_bucket`(네이티브 히스토그램의 경우 `traces_spanmetrics_latency`)을 쿼리합니다. 연결된 Prometheus 데이터 소스에 이러한 메트릭이 존재하는지 확인합니다.
1. Tempo나 Alloy 설정에서 스팬 메트릭 생성이 활성화되어 있는지 확인합니다. Tempo 문서의 [서비스 그래프 활성화하기](https://grafana.com/docs/tempo/latest/metrics-from-traces/service_graphs/enable-service-graphs/)를 참고하세요.

### 높은 카디널리티 경고

**원인:** 서비스 그래프나 스팬 메트릭 쿼리가 높은 카디널리티 경고나 느린 쿼리를 발생시킵니다.

**해결 방법:**

1. 서비스 그래프와 스팬 메트릭의 레이블 카디널리티를 검토합니다. 카디널리티가 높은 레이블(예: 고유한 Pod 이름이나 요청 ID)은 많은 시계열을 만들어 쿼리 성능을 저하시킵니다.
1. 레이블 카디널리티 관리에 대한 안내는 Tempo 문서의 [카디널리티](https://grafana.com/docs/tempo/latest/metrics-from-traces/metrics-generator/cardinality/)를 참고하세요.

### 서비스 그래프에 불완전한 데이터가 표시됨

**원인:** 일부 서비스나 연결이 그래프에서 누락되었습니다.

**해결 방법:**

1. 모든 서비스가 계측되어 스팬을 보내고 있는지 확인합니다.
1. 스팬 이름과 서비스 이름이 일관된지 확인합니다.
1. 시간 범위에 예상한 모든 서비스의 데이터가 포함되어 있는지 확인합니다.
1. Prometheus 데이터 소스에 모든 서비스의 메트릭이 있는지 확인합니다.

## 트레이스에서 로그/메트릭/프로파일로 문제

이러한 문제는 트레이스를 다른 텔레메트리 신호에 연결하는 상관관계 기능과 관련이 있습니다. 설정에 대한 자세한 내용은 [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md), [트레이스에서 메트릭으로](../configure-tempo-data-source/configure-trace-to-metrics.md), [트레이스에서 프로파일로](../configure-tempo-data-source/configure-trace-to-profiles.md)를 참고하세요.

### 트레이스에서 로그로 링크가 나타나지 않음

**원인:** 트레이스를 볼 때 로그 링크가 나타나지 않습니다.

**해결 방법:**

1. [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md) 설정에 Loki나 다른 로그 데이터 소스가 설정되어 있는지 확인합니다.
1. 설정된 태그가 스팬에 존재하는지 확인합니다.
1. 매핑된 태그 중 적어도 하나의 값이 스팬에서 비어 있지 않은지 확인합니다.
1. 사용자 지정 쿼리를 사용하는 경우 쿼리 구문이 대상 데이터 소스에 유효한지 확인합니다.
1. 사용자 지정 쿼리를 사용할 때 **Filter by trace ID**나 **Filter by span ID**가 활성화되어 있지 않은지 확인합니다.
1. Loki 파생 필드와 함께 **Filter by trace ID**를 사용하는 경우 파생 필드 정규 표현식이 로그에 사용된 트레이스 ID 필드 이름과 일치하는지 확인합니다. 계측 라이브러리마다 다른 필드 이름(`traceID`, `trace_id`, `traceId`)을 사용합니다. 계측 형식별 일반적인 정규 표현식 패턴은 [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md)를 참고하세요.

### Loki 로그 줄에 트레이스 링크가 표시되지 않음

**원인:** Loki 로그 줄에서 트레이스로 이동하는 반대 방향이 작동하지 않습니다. 로그 줄에 트레이스 링크가 나타나지 않습니다.

**해결 방법:**

1. Loki 데이터 소스의 **Additional settings > Derived fields**에 파생 필드가 설정되어 있는지 확인합니다. 파생 필드는 로그 줄에서 트레이스 ID를 추출하고 Tempo로 연결되는 링크를 만듭니다.
1. 파생 필드 정규 표현식이 로그의 트레이스 ID 형식과 일치하는지 확인합니다. 파생 필드 설정에서 **Show example log message**를 사용하여 샘플 로그 줄에 대해 정규 표현식을 테스트합니다.
1. **Internal link** 토글이 활성화되어 있고 올바른 Tempo 데이터 소스를 가리키는지 확인합니다.
1. 서비스마다 다른 트레이스 ID 필드 이름을 사용하면 형식별로 별도의 파생 필드 항목이 필요합니다. 형식별 정규 표현식 패턴은 [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md)를 참고하세요.

### 트레이스에서 메트릭으로 링크가 나타나지 않음

**원인:** 트레이스를 볼 때 메트릭 링크가 나타나지 않습니다.

**해결 방법:**

1. [트레이스에서 메트릭으로](../configure-tempo-data-source/configure-trace-to-metrics.md) 설정에 Prometheus나 다른 메트릭 데이터 소스가 설정되어 있는지 확인합니다.
1. 설정된 태그가 스팬에 존재하는지 확인합니다.
1. 사용자 지정 쿼리를 사용하는 경우 유효한 PromQL인지 확인합니다.
1. 사용자 지정 쿼리에 `$__tags` 변수가 올바르게 배치되어 있는지 확인합니다.

### 트레이스에서 프로파일로 링크가 나타나지 않음

**원인:** 트레이스를 볼 때 프로파일링 데이터 링크가 나타나지 않습니다.

**해결 방법:**

1. [트레이스에서 프로파일로](../configure-tempo-data-source/configure-trace-to-profiles.md) 설정에 Grafana Pyroscope 데이터 소스가 설정되어 있는지 확인합니다.
1. 설정된 태그가 스팬에 존재하는지 확인합니다.
1. 설정된 프로파일 유형이 Pyroscope에 데이터가 있는 유형과 일치하는지 확인합니다(예: `process_cpu:cpu:nanoseconds:cpu:nanoseconds`). 설정된 프로파일 유형과 사용 가능한 데이터가 일치하지 않으면 링크가 나타나지 않습니다.
1. **Span start time shift**와 **Span end time shift** 값을 좁힙니다. 프로파일은 일정한 간격으로 샘플링되므로 스팬 주변의 좁은 시간 구간이 넓은 구간보다 프로파일 데이터와 일치할 가능성이 높습니다.
1. 프로파일링 데이터 소스가 연결되어 있고 데이터를 반환하는지 확인합니다.

### 링크가 나타나지만 데이터를 반환하지 않음

**원인:** 생성된 쿼리가 대상 데이터 소스의 데이터와 일치하지 않습니다.

**해결 방법:**

1. **Span start time shift**와 **Span end time shift**를 조정하여 시간 범위를 넓힙니다.
1. 로그나 메트릭 레이블이 스팬 어트리뷰트와 일치하는지 확인합니다.
1. 태그 매핑이 데이터 소스 간에 어트리뷰트 이름을 올바르게 변환하는지 확인합니다. 스팬 어트리뷰트는 점을 사용하지만(예: `service.name`) Loki 레이블은 밑줄을 사용합니다(예: `service_name`). 태그 매핑이 이 차이를 고려하는지 확인합니다. 태그 매핑 설정은 [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md)를 참고하세요.
1. `pod` 같은 태그가 인덱싱된 레이블이 아니라 Loki [구조화된 메타데이터](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)로 저장되면 자동 생성된 스트림 선택기 `{pod="..."}`가 결과를 반환하지 않습니다. **Use custom query**를 활성화하고 태그를 파이프라인 필터로 옮깁니다. 사용자 지정 쿼리 예제는 [트레이스에서 로그로](../configure-tempo-data-source/configure-trace-to-logs.md)를 참고하세요.
1. 대상 데이터 소스의 Explore 뷰에서 생성된 쿼리를 직접 실행하여 트레이스 컨텍스트 밖에서 데이터를 반환하는지 확인합니다.
1. Query Inspector를 사용하여 생성된 쿼리를 보고 올바른지 확인합니다.

### 프로비저닝된 데이터 소스의 이름을 변경한 후 트레이스 링크가 끊어짐

**증상:**

- 프로비저닝된 Tempo나 Loki 데이터 소스의 이름을 변경한 후 로그에서 트레이스로 또는 트레이스에서 로그로 링크가 작동을 멈춥니다.
- 이전에 해석되던 상관관계나 파생 필드가 이제 더 이상 존재하지 않는 데이터 소스를 가리킵니다.

**원인:** 상관관계, 파생 필드, 트레이스에서 로그, 메트릭, 프로파일로 설정은 이름이 아니라 `uid`로 대상 데이터 소스를 참조합니다. 프로비저닝된 데이터 소스에 명시적인 `uid`가 설정되어 있지 않으면 Grafana가 데이터 소스 이름에서 이를 도출합니다. 프로비저닝 파일에서 데이터 소스의 이름을 변경하면 도출된 `uid`가 변경되므로 이전 `uid`를 참조하던 모든 링크가 끊어집니다.

**해결 방법:**

1. 데이터 소스의 이름을 변경해도 `uid`가 변경되지 않도록 YAML 파일에서 프로비저닝된 각 데이터 소스에 명시적이고 안정적인 `uid`를 설정합니다.

    ```yaml
    datasources:
      - name: Tempo
        type: tempo
        uid: tempo-prod
    ```

1. `uid`를 추가하거나 수정한 후, 이를 참조하는 상관관계, 파생 필드, 트레이스에서 로그, 메트릭, 프로파일로 설정이 현재 `uid`를 사용하도록 업데이트합니다.
1. 데이터 소스의 `uid`를 확인하려면 설정 페이지를 엽니다. `uid`는 페이지 URL에 나타납니다.

## 성능 문제

이러한 문제는 느린 쿼리나 높은 리소스 사용량과 관련이 있습니다.

### 느린 트레이스 쿼리

**원인:** 쿼리가 결과를 반환하는 데 오래 걸립니다.

**해결 방법:**

1. 대시보드나 Explore 시간 범위를 줄입니다.
1. 검색 범위를 좁히도록 더 구체적인 필터를 추가합니다.
1. 가능하면 TraceQL 쿼리에 인덱싱된 어트리뷰트를 사용합니다.
1. 결과를 사용할 수 있게 되는 대로 보려면 스트리밍을 활성화합니다.
1. 쿼리 최적화에 도움이 되는 **Search** 쿼리 빌더 사용을 고려합니다.

### 쿼리 중 높은 메모리 사용량

**원인:** 큰 트레이스나 결과 집합이 과도한 메모리를 소비합니다.

**해결 방법:**

1. 더 적은 트레이스를 반환하도록 쿼리 옵션에서 **Limit** 설정을 줄입니다.
1. 트레이스당 더 적은 스팬을 반환하도록 **Span Limit** 설정을 줄입니다.
1. 결과 집합 크기를 줄이도록 필터를 추가합니다.
1. 매우 넓은 시간 범위를 쿼리하지 않습니다.

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 자주 발생합니다.

### 노드 그래프가 표시되지 않음

**원인:** 노드 그래프 시각화가 트레이스 뷰 위에 나타나지 않습니다.

**해결 방법:**

1. [Additional settings](../configure-tempo-data-source/additional-settings.md)의 Tempo 데이터 소스 설정에서 **Node graph**가 활성화되어 있는지 확인합니다.
1. 트레이스에 상위-하위 관계가 있는 여러 스팬이 포함되어 있는지 확인합니다. 스팬에는 `traceID`와 `spanID`가 포함되어야 하며, 루트가 아닌 스팬에는 계층 구조를 설정하기 위한 `parentSpanID`가 포함되어야 합니다. 이러한 식별자가 누락되면 계측 수준에서 트레이스 데이터가 불완전하며 그래프를 렌더링할 수 없습니다.

### 자동 완성이 작동하지 않음

**원인:** TraceQL 편집기에 어트리뷰트나 값에 대한 제안이 표시되지 않습니다. 자동 완성을 사용하려면 Tempo가 태그를 열거해야 하며, 이를 위해서는 지원되는 스토리지 백엔드(`vParquet` 이상)가 필요합니다.

**해결 방법:**

1. 자체 관리형 Tempo의 경우 스토리지 백엔드가 태그 검색을 지원하는지 확인합니다. Tempo에서 태그 기반 검색과 자동 완성을 사용하려면 `vParquet` 형식 이상이 필요합니다. 자세한 내용은 [Parquet 설정](https://grafana.com/docs/tempo/latest/configuration/parquet/)을 참고하세요. Grafana Cloud Traces는 기본적으로 자동 완성을 지원합니다.
1. [데이터 소스 설정](../configure-tempo-data-source/additional-settings.md)에서 **Tags time range** 설정을 확인하여 최근 트레이스 데이터가 있는 기간을 포함하는지 확인합니다.
1. 고유한 어트리뷰트가 많으면 **Tag limit** 설정을 늘립니다.
1. 데이터 소스 설정에서 **Save & test**를 선택하여 Tempo 데이터 소스 연결이 작동하는지 확인합니다.

### TraceQL 경보를 사용할 수 없음

**원인:** Grafana 경보 규칙 빌더에서 Tempo 데이터 소스를 선택할 수 있지만, 표준 TraceQL 검색 쿼리는 숫자 시계열이 아니라 트레이스 데이터(스팬과 트레이스 ID)를 반환합니다. 경보 규칙이 임계값을 평가하려면 숫자 데이터가 필요하므로 트레이스 검색 쿼리로는 사용 가능한 경보 조건을 만들 수 없습니다.

**해결 방법:**

TraceQL 메트릭 쿼리(예: `{ } | rate()` 또는 `{ status = error } | count_over_time()`)는 숫자 시계열을 반환하므로 경보 임계값에 직접 사용할 수 있습니다. 그러나 TraceQL 경보에는 기본적으로 비활성화되어 있는 실험적 `tempoAlerting` 기능 플래그가 필요합니다. 활성화하려면 Grafana 설정에서 [`tempoAlerting` 기능 플래그](../../../setup-grafana/configure-grafana/index.md#feature_toggles)를 설정하세요. Grafana Cloud의 경우 활성화하려면 지원팀에 문의하세요. 단계별 설정은 [트레이스 기반 경보](../../../alerting/examples/trace-based-alerts.md)를 참고하세요.

!!! caution

    `tempoAlerting` 기능 플래그는 실험적입니다. 프로덕션 경보에는 아래에 설명된 Prometheus 기반 접근 방식을 고려하세요.

또는 Tempo 메트릭 생성기를 사용하여 트레이스 데이터에서 Prometheus 메트릭을 생성한 다음, 해당 메트릭을 저장하는 Prometheus 데이터 소스에 대해 경보 규칙을 만드세요.

1. 트레이스에서 메트릭을 생성하고 Prometheus 호환 백엔드에 원격 쓰기하도록 Tempo [메트릭 생성기](https://grafana.com/docs/tempo/latest/metrics-generator/)(`service-graphs`, `span-metrics`, `local-blocks` 프로세서 사용)를 설정합니다.
1. 해당 메트릭을 받는 Prometheus 데이터 소스에 대해 경보 규칙을 만듭니다. 예를 들어 `status_code="STATUS_CODE_ERROR"` 필터와 함께 `traces_spanmetrics_calls_total`을 사용하여 높은 오류율에 대해 경보를 발생시킵니다.
1. 경보 지원에 대한 자세한 내용은 [Tempo 데이터 소스 개요](../index.md)의 기능 지원 표를 참고하세요.

### 여러 Tempo 인스턴스 간 전환

**원인:** 여러 Tempo 데이터 소스가 설정되어 있지만(예: 환경별 또는 테넌트별로 하나씩), Explore나 대시보드에 이를 동적으로 전환할 수 있는 기본 제공 UI 드롭다운이 없습니다.

**임시 해결 방법:**

1. 대시보드에서 `tempo` 유형으로 필터링된 [데이터 소스 템플릿 변수](../../../visualizations/dashboards/variables/add-template-variables.md#add-a-data-source-variable)를 만듭니다. 그러면 보는 사람이 대시보드를 편집하지 않고도 Tempo 인스턴스를 전환할 수 있는 드롭다운이 추가됩니다.
1. Explore에서 상단 표시줄의 데이터 소스 선택기를 사용하여 설정된 Tempo 데이터 소스 간에 전환합니다.
1. 단일 Tempo 인스턴스의 멀티 테넌트 구성의 경우 별도의 데이터 소스 대신 `X-Scope-OrgID` 헤더 사용을 고려합니다. 설정에 대한 자세한 내용은 [멀티 테넌시](../configure-tempo-data-source/index.md)를 참고하세요.

## Private data source connect 문제(*Grafana Cloud 전용*)

이러한 문제는 Private data source connect(PDC)를 사용하여 비공개 Tempo 인스턴스에 연결하는 것과 관련이 있습니다. PDC는 Grafana Cloud에서만 사용할 수 있습니다.

!!! note

    Private data source connect를 사용하면 Grafana Cloud가 비공개 네트워크의 데이터 소스를 공개 인터넷에 노출하지 않고 안전하게 연결할 수 있습니다. 설정 방법은 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

### PDC 에이전트가 연결되지 않음

**오류 메시지:** `No healthy PDC agents available` 또는 `Private data source connect agent not connected`

**원인:** 비공개 네트워크에 설치된 PDC 에이전트가 실행되고 있지 않거나 Grafana Cloud에 연결할 수 없습니다.

**해결 방법:**

1. 비공개 네트워크에서 PDC 에이전트가 실행 중인지 확인합니다.
1. PDC 에이전트 로그에서 연결 오류를 확인합니다.
1. PDC 에이전트가 Grafana Cloud 엔드포인트에 아웃바운드 네트워크 접근을 할 수 있는지 확인합니다.
1. PDC 에이전트가 Grafana Cloud 인스턴스에 맞는 올바른 토큰을 사용하고 있는지 확인합니다.
1. 방화벽 규칙이 PDC 에이전트의 아웃바운드 HTTPS(포트 443) 연결을 허용하는지 확인합니다.
1. PDC 에이전트가 멈추거나 응답하지 않는 것처럼 보이면 재시작합니다.

자세한 내용은 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

### PDC를 통한 연결이 실패함

**오류 메시지:** `Failed to connect through private data source` 또는 `Connection refused via PDC`

**원인:** PDC 에이전트가 Grafana Cloud에 연결되어 있지만 비공개 네트워크의 Tempo 인스턴스에 연결할 수 없습니다.

**해결 방법:**

1. Tempo URL이 올바르고 PDC 에이전트를 실행하는 머신에서 접근할 수 있는지 확인합니다.
1. PDC 에이전트가 Tempo 호스트 이름을 해석할 수 있는지 확인합니다(DNS 해석).
1. PDC 에이전트에서 Tempo로의 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. Tempo 포트(기본값 `3200`)가 열려 있고 접근할 수 있는지 확인합니다.
1. `curl`이나 `telnet`을 사용하여 PDC 에이전트 호스트에서 Tempo로의 연결을 테스트합니다.

### PDC 타임아웃 오류

**오류 메시지:** `Request timed out via private data source connect`

**원인:** PDC 터널을 통한 쿼리가 타임아웃되고 있습니다.

**해결 방법:**

1. PDC 에이전트와 Tempo 사이의 네트워크 지연 시간을 확인합니다.
1. PDC 에이전트 호스트에 충분한 리소스(CPU, 메모리, 네트워크 대역폭)가 있는지 확인합니다.
1. PDC 에이전트와 Tempo 사이의 네트워크 장치가 오래 실행되는 연결을 끊고 있지 않은지 확인합니다.
1. 대규모 쿼리의 경우 시간 범위를 줄이거나 더 구체적인 필터를 추가하는 것을 고려합니다.
1. 여러 데이터 소스가 같은 PDC 에이전트를 공유하고 있는지 확인합니다. 이로 인해 리소스 경합이 발생할 수 있습니다.

### PDC 인증 불일치

**오류 메시지:** PDC를 사용할 때 `Unauthorized` 또는 `403 Forbidden`이 표시됩니다.

**원인:** 데이터 소스에 설정된 인증이 PDC 연결에서 작동하지 않습니다.

**해결 방법:**

1. Grafana Cloud 데이터 소스 설정에 인증 자격 증명이 올바르게 설정되어 있는지 확인합니다.
1. Tempo 인스턴스가 설정된 인증 방법을 허용하는지 확인합니다.
1. 필요한 헤더(예: 멀티 테넌트 Tempo의 `X-Scope-OrgID`)가 PDC를 통해 올바르게 전달되는지 확인합니다.
1. PDC 에이전트 호스트에서 직접 연결을 테스트하여 PDC 외부에서 자격 증명이 작동하는지 확인합니다.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. Grafana Cloud 사용자의 경우 [Grafana Assistant](https://grafana.com/docs/grafana-cloud/send-data/traces/investigate-traces-with-assistant/)를 사용하여 트레이스 문제를 대화형으로 조사해 봅니다(계정에서 활성화된 경우).
1. Alloy로 트레이스를 보내는 Grafana Cloud 사용자의 경우 수집 측 문제는 [Alloy 문제 해결 단계](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/traces-with-alloy/#troubleshoot)를 참고하세요.
1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)이나 [Grafana Community Slack](https://slack.grafana.com/)에서 질문합니다.
1. 알려진 버그가 있는지 [Grafana GitHub 이슈](https://github.com/grafana/grafana/issues)를 검토합니다.
1. [Tempo GitHub 이슈](https://github.com/grafana/tempo/issues)에서 Tempo 관련 버그를 검토합니다.
1. Grafana에서 [디버그 로깅](../../../setup-grafana/configure-grafana/index.md#log)을 활성화하여 자세한 오류 정보를 캡처합니다.
1. [Tempo 서버 로그](https://grafana.com/docs/tempo/latest/operations/monitor/)에서 추가 오류 세부 정보를 확인합니다.
1. Enterprise, Cloud Pro, Cloud Contracted 사용자이면 [Grafana 지원팀](https://grafana.com/contact/)에 문의합니다.

문제를 보고할 때는 다음을 포함하세요.

- Grafana 버전
- Tempo 버전
- 오류 메시지(민감한 정보는 가리기)
- 재현 단계
- TraceQL 쿼리 예제(민감한 데이터는 가림)
- 관련 설정
