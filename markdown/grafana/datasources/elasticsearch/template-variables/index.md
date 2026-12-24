<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 대시보드 상단의 드롭다운 선택 상자에 이러한 변수를 나열하여 대시보드에 표시되는 데이터를 변경할 수 있게 합니다. Grafana에서는 이러한 변수를 템플릿 변수라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md) 및 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md) 문서를 참고하세요.

## 필터 사용하기

Elasticsearch는 필터 사용을 지원합니다.
이를 사용하여 원하는 수의 키/값 필터를 지정할 수 있으며, Grafana는 이를 모든 Elasticsearch 쿼리에 자동으로 적용합니다.

필터는 다음 연산자를 지원합니다.

| 연산자 | 설명 |
| -------- | ------------------------------------------------------------- |
| `=` | 같음. 쿼리에 `AND field:"value"`를 추가합니다. |
| `!=` | 같지 않음. 쿼리에 `AND -field:"value"`를 추가합니다. |
| `=~` | 정규식과 일치함. 쿼리에 `AND field:/value/`를 추가합니다. |
| `!~` | 정규식과 일치하지 않음. 쿼리에 `AND -field:/value/`를 추가합니다. |
| `>` | 보다 큼. 쿼리에 `AND field:>value`를 추가합니다. |
| `<` | 보다 작음. 쿼리에 `AND field:<value`를 추가합니다. |

자세한 내용은 [Filter and Group by 문서](../../../visualizations/dashboards/build-dashboards/filter-group-by/index.md)를 참고하세요.

## 변수 구문 선택하기

Elasticsearch 데이터 소스는 **Query** 필드에서 사용할 두 가지 변수 구문을 지원합니다.

- `hostname:$hostname` 같은 `$varname`은 읽고 쓰기 쉽지만 단어 중간에 변수를 사용할 수 없습니다.
- `hostname:[[hostname]]` 같은 `[[varname]]`

*Multi-value* 또는 *Include all value* 옵션을 활성화하면 Grafana는 레이블을 일반 텍스트에서 Lucene 호환 조건으로 변환합니다.
자세한 내용은 [다중 값 변수](../../../visualizations/dashboards/variables/add-template-variables.md#multi-value-variables) 문서를 참고하세요.

## 쿼리에서 변수 사용하기

Lucene 쿼리 필드, 메트릭 집계 필드, 버킷 집계 필드, 별칭 필드에서 변수를 사용할 수 있습니다.

### Lucene 쿼리의 변수

변수를 사용하여 Elasticsearch 쿼리를 동적으로 필터링합니다.

```
hostname:$hostname AND level:$level
```

### 변수 연결 또는 중첩하기

한 변수의 값이 다른 변수의 선택에 따라 달라지는 중첩 변수를 만들 수 있습니다.

이 예제는 선택한 `$environment`와 일치하는 호스트만 표시하는 `$host`라는 변수를 정의합니다.

```json
{ "find": "terms", "field": "hostname", "query": "environment:$environment" }
```

드롭다운에서 `$environment` 변수의 값을 변경할 때마다 Grafana는 선택한 환경으로 필터링된 호스트 이름만 포함하도록 `$host` 변수의 업데이트를 트리거합니다.

### 집계의 변수

버킷 집계 필드에서 변수를 사용하여 데이터 그룹화 방식을 동적으로 변경할 수 있습니다. 예를 들어 **Terms** 그룹화 기준 필드에 변수를 사용하여 사용자가 `hostname`, `service`, `datacenter` 기준 그룹화 사이를 전환할 수 있게 합니다.

## 템플릿 변수 예제

[그림: 템플릿 변수가 있는 쿼리](https://grafana.com/static/img/docs/elasticsearch/elastic-templating-query-7-4.png)

위 예제에서 Lucene 쿼리는 `$hostname`이라는 변수를 사용하여 `hostname` 프로퍼티를 기준으로 문서를 필터링합니다.
이 예제는 *Terms* 그룹화 기준 필드 입력 상자에도 변수를 사용하며, 이를 통해 데이터 그룹화 방식을 빠르게 변경할 수 있습니다.

## 쿼리 만들기

Elasticsearch 인덱스 매핑에서 [keyword](https://www.elastic.co/guide/en/elasticsearch/reference/current/keyword.html#keyword)로 매핑된 필드를 사용하여 사용자 지정 JSON 문자열로 쿼리를 작성합니다.

쿼리가 `text` 유형과 `keyword` 유형을 모두 가진 [다중 필드](https://www.elastic.co/guide/en/elasticsearch/reference/current/multi-fields.html)이면 `"field":"fieldname.keyword"`(때로는 `fieldname.raw`)를 사용하여 쿼리에 keyword 필드를 지정합니다.

| 쿼리 | 설명 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `{"find": "fields", "type": "keyword"}` | 인덱스 유형이 `keyword`인 필드 이름 목록을 반환합니다. |
| `{"find": "fields", "type": "number"}` | 숫자 필드 이름 목록을 반환합니다(`float`, `double`, `integer`, `long`, `scaled_float` 포함). |
| `{"find": "fields", "type": "date"}` | 날짜 필드 이름 목록을 반환합니다. |
| `{"find": "terms", "field": "hostname.keyword", "size": 1000}` | keyword 필드의 값 목록을 반환합니다. 현재 대시보드 시간 범위를 사용합니다. |
| `{"find": "terms", "field": "hostname", "query": "<Lucene query>"}` | Lucene 쿼리로 필터링된 값 목록을 반환합니다. 현재 대시보드 시간 범위를 사용합니다. |
| `{"find": "terms", "field": "status", "orderBy": "doc_count"}` | 문서 수로 정렬된 값을 반환합니다(기본값은 내림차순). |
| `{"find": "terms", "field": "status", "orderBy": "doc_count", "order": "asc"}` | 문서 수의 오름차순으로 정렬된 값을 반환합니다. |

`terms` 쿼리에는 기본적으로 결과 500개 제한이 있습니다. 사용자 지정 제한을 설정하려면 쿼리에서 `size` 프로퍼티를 설정합니다.

### 쿼리 결과 정렬하기

기본적으로 쿼리는 용어 순서로 결과를 반환합니다(이후 변수의 Sort 설정을 사용하여 알파벳순이나 숫자순으로 정렬할 수 있습니다).

문서 수로 정렬된 용어 목록(상위 N개 값 목록)을 만들려면 값이 `doc_count`인 `orderBy` 프로퍼티를 추가합니다. 그러면 내림차순 정렬이 자동으로 선택됩니다.

```json
{ "find": "terms", "field": "status", "orderBy": "doc_count" }
```

`order` 프로퍼티를 사용하여 오름차순이나 내림차순 정렬을 명시적으로 설정할 수도 있습니다.

```json
{ "find": "terms", "field": "hostname", "orderBy": "doc_count", "order": "asc" }
```

!!! note

    Elasticsearch는 부정확한 결과를 반환할 수 있으므로 문서 수의 오름차순 정렬을 [권장하지 않습니다](https://www.elastic.co/guide/en/elasticsearch/reference/current/search-aggregations-bucket-terms-aggregation.html#search-aggregations-bucket-terms-aggregation-order).

용어를 문서 수 순서로 유지하려면 변수의 Sort 드롭다운을 **Disabled**로 설정합니다. 또는 **Alphabetical** 같은 다른 정렬 기준을 사용하여 다시 정렬할 수 있습니다.
