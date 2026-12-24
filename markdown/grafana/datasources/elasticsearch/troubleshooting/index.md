<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/troubleshooting/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 데이터 소스 문제 해결하기

이 문서에서는 Grafana에서 Elasticsearch 데이터 소스를 사용할 때 발생할 수 있는 일반적인 오류의 문제 해결 정보를 제공합니다.

## 연결 오류

다음 오류는 Grafana가 Elasticsearch에 대한 연결을 설정하거나 유지할 수 없을 때 발생합니다.

### Elasticsearch에 연결하지 못함

**오류 메시지:** "Health check failed: Failed to connect to Elasticsearch"

**원인:** Grafana가 Elasticsearch 서버에 네트워크 연결을 설정할 수 없습니다.

**해결 방법:**

1. 데이터 소스 설정에서 Elasticsearch URL이 올바른지 확인합니다.
1. Elasticsearch가 실행 중이고 Grafana 서버에서 접근할 수 있는지 확인합니다.
1. 연결을 차단하는 방화벽 규칙이 없는지 확인합니다.
1. 프록시를 사용하는 경우 프록시 설정이 올바른지 확인합니다.
1. Grafana Cloud의 경우 Elasticsearch 인스턴스에 공개적으로 접근할 수 없다면 [Private data source connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 설정했는지 확인합니다.

### 요청 타임아웃

**오류 메시지:** "Health check failed: Elasticsearch data source is not healthy. Request timed out"

**원인:** 응답을 받기 전에 Elasticsearch 연결이 타임아웃되었습니다.

**해결 방법:**

1. Grafana와 Elasticsearch 간의 네트워크 지연 시간을 확인합니다.
1. Elasticsearch에 과부하가 걸리거나 성능 문제가 발생하지 않았는지 확인합니다.
1. 필요하면 데이터 소스 설정에서 타임아웃 설정을 늘립니다.
1. 네트워크 장치(로드 밸런서, 프록시)가 연결을 타임아웃시키는지 확인합니다.

### 데이터 소스 URL 파싱 실패

**오류 메시지:** "Failed to parse data source URL"

**원인:** 데이터 소스 설정에 입력한 URL이 유효하지 않습니다.

**해결 방법:**

1. URL 형식이 올바른지 확인합니다(예: `http://localhost:9200` 또는 `https://elasticsearch.example.com:9200`).
1. URL에 프로토콜(`http://` 또는 `https://`)이 포함되어 있는지 확인합니다.
1. URL에서 후행 슬래시나 유효하지 않은 문자를 제거합니다.

## 인증 오류

다음 오류는 인증 자격 증명이나 권한에 문제가 있을 때 발생합니다.

### Unauthorized(401)

**오류 메시지:** "Health check failed: Elasticsearch data source is not healthy. Status: 401 Unauthorized"

**원인:** 인증 자격 증명이 유효하지 않거나 없습니다.

**해결 방법:**

1. 사용자 이름과 비밀번호가 올바른지 확인합니다.
1. API 키를 사용하는 경우 키가 유효하고 만료되지 않았는지 확인합니다.
1. 선택한 인증 방법이 Elasticsearch 설정과 일치하는지 확인합니다.
1. 사용자에게 Elasticsearch 클러스터에 접근하는 데 필요한 권한이 있는지 확인합니다.

### Forbidden(403)

**오류 메시지:** "Health check failed: Elasticsearch data source is not healthy. Status: 403 Forbidden"

**원인:** 인증된 사용자에게 요청한 리소스에 접근할 권한이 없습니다.

**해결 방법:**

1. 사용자에게 지정한 인덱스에 대한 읽기 권한이 있는지 확인합니다.
1. Elasticsearch 보안 설정과 역할 매핑을 확인합니다.
1. 사용자에게 `_cluster/health` 엔드포인트에 접근할 권한이 있는지 확인합니다.
1. AWS에서 호스팅되는 Elasticsearch 호환 도메인에 SigV4 인증을 사용하는 경우 IAM 정책이 필요한 권한을 부여하는지 확인합니다.

## 클러스터 상태 오류

다음 오류는 Elasticsearch 클러스터가 비정상이거나 사용할 수 없을 때 발생합니다.

### 클러스터 상태가 red임

**오류 메시지:** "Health check failed: Elasticsearch data source is not healthy"

**원인:** Elasticsearch 클러스터 상태가 red이며, 이는 하나 이상의 프라이머리 샤드가 할당되지 않았음을 나타냅니다.

**해결 방법:**

1. `GET /_cluster/health`를 사용하여 Elasticsearch 클러스터 상태를 확인합니다.
1. Elasticsearch 로그에서 오류를 검토합니다.
1. 클러스터의 모든 노드가 실행 중이고 연결되어 있는지 확인합니다.
1. `GET /_cat/shards?v&h=index,shard,prirep,state,unassigned.reason`을 사용하여 할당되지 않은 샤드가 있는지 확인합니다.
1. 클러스터의 리소스를 늘리거나 샤드 수를 줄이는 것을 고려합니다.

### Bad Gateway(502)

**오류 메시지:** "Health check failed: Elasticsearch data source is not healthy. Status: 502 Bad Gateway"

**원인:** Grafana와 Elasticsearch 사이의 프록시나 로드 밸런서가 오류를 반환했습니다.

**해결 방법:**

1. 연결 경로에 있는 프록시나 로드 밸런서의 상태를 확인합니다.
1. Elasticsearch가 실행 중이고 연결을 수락하는지 확인합니다.
1. 자세한 내용은 프록시/로드 밸런서 로그를 검토합니다.
1. 프록시 타임아웃이 Elasticsearch 요청에 적절하게 설정되어 있는지 확인합니다.

## 인덱스 오류

다음 오류는 설정된 인덱스나 인덱스 패턴에 문제가 있을 때 발생합니다.

### 인덱스를 찾을 수 없음

**오류 메시지:** "Error validating index: `index_not_found`"

**원인:** 지정한 인덱스나 인덱스 패턴이 기존 인덱스와 일치하지 않습니다.

**해결 방법:**

1. 데이터 소스 설정에서 인덱스 이름이나 패턴을 확인합니다.
1. `GET /_cat/indices`를 사용하여 인덱스가 존재하는지 확인합니다.
1. 시간 기반 인덱스 패턴(예: `[logs-]YYYY.MM.DD`)을 사용하는 경우 선택한 시간 범위의 인덱스가 존재하는지 확인합니다.
1. 사용자에게 인덱스에 접근할 권한이 있는지 확인합니다.

### 시간 필드를 찾을 수 없음

**오류 메시지:** "Could not find time field '@timestamp' with type date in index"

**원인:** 지정한 시간 필드가 인덱스에 없거나 `date` 유형이 아닙니다.

**해결 방법:**

1. 데이터 소스 설정의 시간 필드 이름이 인덱스의 필드와 일치하는지 확인합니다.
1. `GET /<index>/_mapping`을 사용하여 필드 매핑을 확인합니다.
1. 시간 필드가 `text`나 `keyword`가 아닌 `date` 유형으로 매핑되어 있는지 확인합니다.
1. 필드 이름이 다르면(예: `@timestamp` 대신 `timestamp`) 데이터 소스 설정을 업데이트합니다.

## 쿼리 오류

다음 오류는 쿼리 구문이나 설정에 문제가 있을 때 발생합니다.

### 버킷이 너무 많음

**오류 메시지:** "Trying to create too many buckets. Must be less than or equal to: [65536]."

**원인:** 쿼리가 Elasticsearch에서 허용하는 것보다 많은 집계 버킷을 생성하고 있습니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 날짜 히스토그램 간격을 늘립니다(예: `10s`에서 `1m`으로 변경). **Interval**이 `Auto`로 설정된 중첩 집계의 경우, 최신 플러그인 버전은 쿼리가 `max_buckets`를 초과할 때 자동 간격을 넓힙니다.
1. 필터를 추가하여 집계되는 문서 수를 줄입니다.
1. Elasticsearch에서 `search.max_buckets` 설정을 늘립니다(클러스터 관리자 권한 필요).
1. 이전 버전을 사용 중이면 Elasticsearch 플러그인을 업데이트합니다. [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.

### 필수 필드 누락

**오류 메시지:** "Required one of fields [field, script], but none were specified."

**원인:** 필드를 지정하지 않고 메트릭 집계(Average, Sum, Min 등)를 추가했습니다.

**해결 방법:**

1. 쿼리 편집기에서 메트릭 집계에 사용할 필드를 선택합니다.
1. 선택한 필드가 인덱스에 존재하고 숫자 데이터를 포함하는지 확인합니다.

### 지원되지 않는 간격

**오류 메시지:** "unsupported interval '&lt;interval&gt;'"

**원인:** 인덱스 패턴에 지정한 간격이 유효하지 않습니다.

**해결 방법:**

1. 지원되는 간격인 `Hourly`, `Daily`, `Weekly`, `Monthly`, `Yearly` 중 하나를 사용합니다.
1. 시간 기반 인덱스 패턴이 필요하지 않으면 `No pattern`을 사용하고 정확한 인덱스 이름을 지정합니다.

## 버전 오류

다음 오류는 Elasticsearch 버전 호환성 문제가 있을 때 발생합니다.

### 지원되지 않는 Elasticsearch 버전

**오류 메시지:** "Support for Elasticsearch versions after their end-of-life (currently versions &lt; 7.17) was removed. Using unsupported version of Elasticsearch may lead to unexpected and incorrect results."

**원인:** 해당 Elasticsearch 버전은 Grafana 데이터 소스에서 더 이상 지원되지 않습니다.

**해결 방법:**

1. Elasticsearch를 지원되는 버전(7.17+, 8.x 또는 9.x)으로 업그레이드합니다.
1. 버전 지원 정보는 [Elastic 제품 지원 종료 날짜](https://www.elastic.co/support/eol)를 참고합니다.
1. 쿼리가 계속 작동할 수 있지만, Grafana는 지원되지 않는 버전에 대해 기능을 보장하지 않는다는 점에 유의합니다.

### Elastic Cloud Serverless 상태 확인이 410 Gone을 반환함

**오류 메시지:** Elastic Cloud Serverless에 연결할 때 상태 확인이 `410 Gone` 상태로 실패합니다.

**원인:** 이전 버전의 Elasticsearch 플러그인이 Elastic Cloud Serverless에서 더 이상 허용하지 않는 상태 확인 요청을 사용했습니다.

**해결 방법:**

1. Elasticsearch 플러그인을 **12.8.0** 이상으로 업데이트합니다. [플러그인 업데이트](../index.md#plugin-updates)를 참고하세요.
1. 다시 시작할 때 Grafana가 최신 플러그인을 설치하도록 `preinstall_auto_update`가 활성화되어 있는지 확인하거나, **Plugins and data** > **Plugins**에서 수동으로 업데이트합니다.
1. 플러그인을 업데이트한 후 **Save & test**를 다시 클릭합니다.

## 기타 일반적인 문제

다음 문제는 특정 오류 메시지를 생성하지 않지만 자주 발생합니다.

### 빈 쿼리 결과

**원인:** 쿼리가 데이터를 반환하지 않습니다.

**해결 방법:**

1. 시간 범위에 인덱스의 데이터가 포함되는지 확인합니다.
1. Lucene 쿼리 구문에 오류가 있는지 확인합니다.
1. `_search` API를 사용하여 Elasticsearch에서 쿼리를 직접 테스트합니다.
1. 쿼리 필터와 일치하는 문서가 인덱스에 있는지 확인합니다.

### 느린 쿼리 성능

**원인:** 쿼리를 실행하는 데 시간이 오래 걸립니다.

**해결 방법:**

1. 쿼리의 시간 범위를 줄입니다.
1. 더 구체적인 필터를 추가하여 스캔하는 데이터를 제한합니다.
1. 날짜 히스토그램 간격을 늘립니다.
1. Elasticsearch 클러스터 성능과 리소스 사용률을 확인합니다.
1. 더 나은 쿼리 라우팅을 위해 인덱스 별칭이나 데이터 스트림을 사용하는 것을 고려합니다.

### 브라우저 접근 모드 비활성화됨

**오류 메시지:** 직접 브라우저 접근을 더 이상 사용할 수 없거나, 브라우저 접근으로 설정된 데이터 소스가 실패합니다.

**원인:** 브라우저 접근 모드는 Grafana 9.2.0에서 제거되었습니다. Elasticsearch 데이터 소스는 Grafana 백엔드가 Elasticsearch에 연결하도록 Server(프록시) 접근을 사용해야 합니다.

**해결 방법:**

1. Grafana에서 데이터 소스 설정을 엽니다.
1. 접근 모드가 **Server**(프록시)로 설정되어 있는지 확인합니다. 프로비저닝된 데이터 소스는 `access: proxy`를 사용해야 합니다.
1. **Save & test**를 클릭하여 연결을 확인합니다.
1. 브라우저 CORS 오류가 계속 표시되면 Grafana와 Elasticsearch 플러그인을 업그레이드합니다. 브라우저에서 Elasticsearch로 직접 요청을 시도하던 이전 설정은 더 이상 지원되지 않습니다.

## 추가 도움 받기

이 문제 해결 가이드를 따른 후에도 문제가 계속되면 다음과 같이 하세요.

1. API 관련 지침은 [Elasticsearch 문서](https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html)를 확인합니다.
1. [Grafana 커뮤니티 포럼](https://community.grafana.com/)에서 비슷한 문제를 검토합니다.
1. Enterprise 라이선스가 있는 경우 Grafana 지원팀에 문의합니다.
