<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/elasticsearch/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Elasticsearch 어노테이션

어노테이션은 대시보드 그래프에 이벤트 데이터를 겹쳐 표시하여 로그 이벤트와 메트릭을 연관 짓는 데 도움을 줍니다.
Elasticsearch를 어노테이션의 데이터 소스로 사용하여 배포, 경보, 기타 중요한 사건 같은 이벤트를 시각화에 표시할 수 있습니다.

어노테이션에 대한 일반 정보는 [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)를 참고하세요.

## 시작하기 전에

Elasticsearch 어노테이션을 만들기 전에 다음이 있는지 확인합니다.

- Grafana에 설정된 Elasticsearch 데이터 소스
- 타임스탬프 필드가 있는 이벤트 데이터를 포함하는 Elasticsearch 문서
- 이벤트가 포함된 Elasticsearch 인덱스에 대한 읽기 권한

## 어노테이션 쿼리 만들기

대시보드에 Elasticsearch 어노테이션을 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.
1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란의 선택을 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 대시보드의 어디에 표시될지 제어합니다.
1. **Show in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 표시되는 패널을 제어합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 **Elasticsearch** 데이터 소스를 선택합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## Query

쿼리 필드를 사용하여 어떤 Elasticsearch 문서가 어노테이션으로 나타날지 필터링합니다. 쿼리는 [Lucene 쿼리 구문](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl-query-string-query.html#query-string-syntax)을 사용합니다.

**예:**

| 쿼리 | 설명 |
| ---------------------------------------- | ---------------------------------------------------- |
| `*` | 모든 문서와 일치합니다. |
| `type:deployment` | 배포 이벤트만 표시합니다. |
| `level:error OR level:critical` | 오류 및 심각 이벤트를 표시합니다. |
| `service:api AND environment:production` | 특정 서비스와 환경의 이벤트를 표시합니다. |
| `tags:release` | 릴리스로 태그가 지정된 이벤트를 표시합니다. |

어노테이션 쿼리에 템플릿 변수를 사용할 수 있습니다. 예를 들어 `service:$service`는 선택한 서비스 변수를 기준으로 어노테이션을 필터링합니다.

## 필드 매핑

필드 매핑은 어떤 Elasticsearch 필드에 어노테이션 데이터가 포함되어 있는지 Grafana에 알려 줍니다.

### Time

**Time** 필드는 어노테이션 타임스탬프가 포함된 필드를 지정합니다.

- **기본값:** `@timestamp`
- **형식:** 필드에는 Elasticsearch가 인식하는 날짜 값이 포함되어야 합니다.

### Time End

**Time End** 필드는 범위 어노테이션의 종료 시간이 포함된 필드를 지정합니다. 범위 어노테이션은 그래프에 하나의 세로선 대신 음영 영역으로 표시됩니다.

- **기본값:** 비어 있음(단일 지점 어노테이션)
- **사용 사례:** 유지 관리 기간, 인시던트 또는 지속 시간이 있는 모든 이벤트를 표시합니다.

### 텍스트

**Text** 필드는 어노테이션 위로 마우스를 가져갈 때 표시되는 어노테이션 설명이 포함된 필드를 지정합니다.

- **기본값:** `tags`
- **팁:** `message`, `description`, `summary` 같은 설명 필드를 사용하세요.

### Tags

**Tags** 필드는 어노테이션의 태그가 포함된 필드를 지정합니다. 태그는 어노테이션을 분류하고 필터링하는 데 도움이 됩니다.

- **기본값:** 비어 있음
- **형식:** 필드에는 쉼표로 구분된 문자열이나 문자열 배열이 포함될 수 있습니다.

## 예제: 배포 어노테이션

배포 이벤트를 어노테이션으로 표시하려면 다음을 수행합니다.

1. 다음 설정으로 어노테이션 쿼리를 만듭니다.
    - **Query:** `type:deployment`
    - **Time:** `@timestamp`
    - **Text:** `message`
    - **Tags:** `environment`

이 설정은 메시지를 어노테이션 텍스트로, 환경을 태그로 사용하여 배포 이벤트를 표시합니다.

## 예제: 인시던트의 범위 어노테이션

지속 시간이 있는 인시던트를 표시하려면 다음을 수행합니다.

1. 다음 설정으로 어노테이션 쿼리를 만듭니다.
    - **Query:** `type:incident`
    - **Time:** `start_time`
    - **Time End:** `end_time`
    - **Text:** `description`
    - **Tags:** `severity`

이 설정은 인시던트를 시작 시간부터 종료 시간까지 음영 영역으로 표시합니다.
