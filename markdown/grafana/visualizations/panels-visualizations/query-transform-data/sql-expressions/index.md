<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/sql-expressions/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SQL 표현식

SQL 표현식은 MySQL과 유사한 구문을 사용하여 데이터 소스 쿼리의 결과를 조작하고 변환하는 서버 측 표현식입니다. 데이터 소스가 데이터를 반환한 후 SQL을 사용하여 데이터를 쉽게 쿼리하고 변환할 수 있으며, SQL은 단순한 필터부터 매우 복잡한 다단계 변환까지 모두 처리할 수 있는 친숙하고 강력한 구문을 제공합니다.

Grafana에서 서버 측 표현식은 Grafana가 데이터 소스에서 데이터를 가져온 후, 시각화를 위해 프런트엔드로 보내기 전에 데이터를 변환하거나 계산하는 방법입니다. Grafana는 이러한 표현식을 브라우저나 데이터 소스가 아니라 서버에서 평가합니다.

Grafana 표현식에 대한 일반적인 내용은 [표현식 쿼리 작성하기](../expression-queries/index.md)를 참고하세요.

[그림: 숨겨진 Prometheus 쿼리 A와 윈도 함수로 각 네임스페이스의 시리즈를 평활화하는 SQL 표현식이 있는 스택 뷰의 쿼리 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-sql-expressions-example-v13.3.png)

SQL 표현식을 사용한 필터링, 집계, JOIN 작업의 예제를 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: SQL 표현식 쇼케이스](https://play.grafana.org/d/mapr4nb/)

## 시작하기 전에

- Grafana는 기본적으로 SQL 표현식을 활성화합니다. 사용하기 위해 기능 토글을 설정하거나 설정을 변경할 필요가 없습니다.
- 백엔드 데이터 소스를 쿼리해야 합니다. SQL 표현식은 프런트엔드 전용 데이터 소스에서는 작동하지 않습니다.

## SQL 표현식으로 데이터 변환하기

SQL 표현식을 사용하면 다음을 수행할 수 있습니다.

- 원본 쿼리를 변경하지 않고 쿼리 결과의 형태를 바꾸고 변환하고 수정합니다.
- 여러 테이블의 데이터를 JOIN합니다.
- 변환된 데이터를 기반으로 경보나 기록 규칙을 만듭니다.
- 데이터셋에 다음을 포함한 최종 단계 수정을 수행합니다.
    - 열을 표시하거나 숨기거나 이름을 바꿉니다.
    - 조건을 기준으로 행을 필터링합니다.
    - 데이터를 집계합니다(예: 합계, 평균, 개수).
- 더 복잡한 로직을 지원하기 위해 하위 쿼리와 공통 테이블 표현식(**CTE**)을 작성합니다.
    - **하위 쿼리**는 필터링, 계산 또는 변환에 사용되는 중첩된 쿼리입니다.
    - **CTE**는 복잡한 쿼리의 가독성과 재사용성을 높이는 데 도움이 되는 이름 있는 임시 결과 집합입니다.

SQL 표현식의 핵심 기능은 여러 테이블의 데이터를 JOIN할 수 있다는 것입니다. 이를 통해 사용자는 복잡한 사용 사례에서도 예측 가능하고 사용자 친화적인 방식으로 데이터를 결합하고 변환할 수 있습니다. [입력 셀 제한](#known-limitations) 안에서 여러 데이터 소스 쿼리의 데이터를 JOIN할 수 있습니다.

SQL 표현식을 사용하려면 백엔드 데이터 소스의 데이터를 사용해야 합니다. Grafana에서 백엔드 데이터 소스란 브라우저(프런트엔드)에서 직접 통신하지 않고 Grafana 서버를 통해 데이터베이스, 서비스 또는 API와 통신하는 데이터 소스 플러그인이나 통합을 말합니다.

**[Dashboard](../../../../datasources/index.md#dashboard)** 데이터 소스 같은 프런트엔드 전용 데이터 소스는 지원되지 않습니다. SQL 표현식에서 참조하려는 쿼리에는 아래에 나열된 호환되는 데이터 소스 중 하나를 사용하세요.

## 호환되는 데이터 소스

호환되는 데이터 소스는 다음과 같습니다.

**완전 지원:** Grafana는 이러한 각 데이터 소스의 모든 쿼리 유형을 지원합니다.

- Elasticsearch
- MySQL
- Loki
- Graphite
- Google Sheets
- Amazon Athena
- PostgreSQL

**부분 지원:** 다음 데이터 소스는 제한적이거나 조건부로 지원됩니다. 일부는 서비스에 따라 여러 쿼리 유형을 지원합니다. 예를 들어 Azure Monitor는 각각 자체 쿼리 형식이 있는 여러 서비스를 쿼리할 수 있습니다. 경우에 따라 패널 안에서 쿼리 유형을 전환할 수도 있습니다.

- InfluxDB
- Infinity
- Azure Monitor
- TestData
- Tempo
- Prometheus
- CloudWatch
- GitHub
- BigQuery

## SQL 표현식 만들기

SQL 표현식을 만들려면 다음 단계를 완료하세요.

1. 왼쪽 메뉴에서 **Dashboards**로 이동합니다.
1. 대시보드를 선택하고 대시보드 패널을 엽니다.
1. 오른쪽 위의 줄임표를 클릭하고 **Edit**을 선택합니다.
1. 쿼리 편집기 사이드바에서 **Queries & Expressions** 옆의 더하기 아이콘을 클릭하고 **Add expression**을 선택합니다.
1. 편집기 창에서 **SQL**을 선택합니다.

SQL 표현식을 추가한 후에는 SQL 표현식에서 쿼리의 RefID를 SQL 데이터베이스의 테이블처럼 참조하여 다른 데이터 소스 쿼리에서 선택할 수 있습니다.

!!! note

    **RefID**는 Grafana 패널 안의 각 쿼리에 할당되는 고유 식별자로, 해당 쿼리 데이터의 참조 이름 역할을 합니다.

[그림: RefID에 대한 Edit query name 옵션과 함께 쿼리 A를 보여 주는 쿼리 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-using-refid-2-v13.3.png)

## SQL 표현식을 작성하는 작업 흐름

다음 작업 흐름을 사용하여 SQL 표현식을 만듭니다.

1. **기본 쿼리를 작성합니다.** 개별 쿼리를 만들고 의미 있는 이름을 지정합니다. SQL 표현식으로 결합하거나 변환할 데이터를 제공하는 쿼리(A, B 등)를 만듭니다.
1. **기본 쿼리를 숨깁니다.** 사이드바의 각 기본 쿼리 카드 위에 커서를 올리고 눈 아이콘을 클릭하여 시각화에서 숨깁니다. 이렇게 하면 SQL 표현식에서 데이터를 계속 사용할 수 있으면서도 패널이 깔끔하게 유지됩니다.
1. **테이블 뷰로 전환합니다**. SQL 표현식을 작성하고 다듬으면서 구조와 출력을 살펴보고 검토할 수 있도록 패널 시각화를 **Table**로 설정합니다.
1. **SQL 표현식을 추가합니다**. 표현식을 추가하고 유형으로 **SQL**을 선택합니다.  
    **입력을 검사합니다**. 입력 프레임의 형태를 이해하기 위해 간단한 테스트 쿼리로 시작합니다.

    ```sql
    SELECT * FROM A LIMIT 10
    ```

    이를 통해 `query A`에서 사용 가능한 열과 샘플 행을 볼 수 있습니다. 사용할 각 입력 쿼리에 대해 이를 반복합니다(예: `SELECT * FROM B LIMIT 10`).

1. **데이터를 검사합니다**. 각 입력 쿼리에 대해 이를 반복하여 작업 중인 열 구조와 데이터 유형을 이해합니다.

    ```sql
    SELECT * FROM <B, C, D, etc> LIMIT 10
    ```

1. **SQL 표현식을 구성합니다.** 데이터를 이해한 후에는 데이터를 조인하거나 필터링하거나 그 밖의 방식으로 변환하는 SQL 표현식을 작성할 수 있습니다.
1. **검증하고 반복합니다**. SQL 쿼리를 업데이트할 때마다 **Refresh**를 클릭하여 다시 평가하고 업데이트된 결과를 확인합니다.

시각화 유형을 선택할 때 **SQL 표현식이 필요한 형태로 데이터를 반환하는지 확인하세요**. 예를 들어 시계열 패널에는 시간 필드가 있는 열(예: 타임스탬프)과 숫자 값 열(예: `__value__`)이 필요합니다. 출력의 형태가 올바르지 않으면 시각화가 비어 보이거나 렌더링되지 않을 수 있습니다.

Grafana의 SQL 표현식 작업 흐름은 다음과 같이 동작합니다.

- **숨기지 않은 쿼리는 자동으로 시각화됩니다.** 입력 쿼리를 숨기지 않으면 Grafana는 SQL 표현식과 함께 렌더링하려고 시도합니다. 이로 인해 특히 테이블 시각화에서 출력이 복잡해질 수 있습니다.

- **SQL 표현식 결과가 바로 보이지 않을 수 있습니다.** 원시 쿼리와 SQL 표현식 결과 간에 전환하려면 데이터 프레임 선택기(테이블 패널 하단의 드롭다운)를 사용해야 할 수 있습니다.

- **테이블 형식이 아니거나 형태가 잘못된 데이터는 특정 패널에서 렌더링되지 않습니다.** 그래프나 게이지 같은 시각화에는 올바르게 구조화된 데이터가 필요합니다. 형식이 맞지 않으면 렌더링 문제나 데이터 누락이 발생합니다.

## SQL 표현식 편집기

SQL 표현식 편집기는 쿼리를 작성하고 실행하는 데 도움이 되는 여러 도구를 제공합니다.

- **Run query**: SQL 표현식을 실행하고 결과를 새로 고칩니다. 커서가 편집기에 있을 때 Ctrl+Enter를 누르거나 macOS에서 Cmd+Enter를 눌러도 됩니다.
- **Format query**: 템플릿 변수를 유지하면서 가독성을 위해 SQL의 형식을 지정합니다.
- **Copy query**: 현재 SQL을 클립보드에 복사합니다.

편집기는 SQL 키워드, [지원되는 함수](#supported-functions), 그리고 테이블 이름으로 쓰이는 다른 쿼리의 RefID를 자동 완성합니다. 열 자동 완성은 실험적이며 `sqlExpressionsColumnAutoComplete` 기능 토글이 필요합니다. 활성화하면 편집기가 데이터 소스에 필드를 쿼리하여 열 이름을 제안합니다.

!!! note

    CodeMirror를 기반으로 하는 향상된 편집기는 `sqlExpressionsCodeMirror` 기능 토글을 통해 실험적으로 사용할 수 있습니다. 이 편집기는 함수 시그니처 도움말과 테이블 별칭 해석 같은 컨텍스트 인식 열 제안을 추가합니다.

### Schema inspector

인스턴스에서 쿼리 서비스 API를 활성화하면 편집기에 **Schema inspector** 측면 패널이 포함됩니다. 편집기 옆의 눈 아이콘을 클릭하여 표시하거나 숨깁니다.

Schema inspector에는 소스 쿼리마다 탭이 있고 모든 열에 대해 다음 세부 정보를 나열하므로 SQL을 작성할 때 올바른 필드 이름과 유형을 참조할 수 있습니다.

- **Field**: 열 이름입니다.
- **Type**: MySQL 데이터 유형입니다.
- **Nullable**: 열에 null 값이 포함될 수 있는지 여부입니다.
- **Sample values**: 쿼리 결과의 예시 값입니다.

## SQL 표현식 예제

1. 다음 Prometheus 쿼리를 만듭니다.

    ```promql
    sum(
      rate(go_cpu_classes_gc_total_cpu_seconds_total{namespace=~"mimir-prod-5."}[$__rate_interval])
    ) by (namespace)
    ```

    패널은 Go 가비지 컬렉션(GC)의 시간별 CPU 사용량을 네임스페이스별로 나누어 표시합니다.

    [그림: Prometheus 쿼리의 네임스페이스별 Go 가비지 컬렉션 CPU 사용량을 보여 주는 시계열 패널](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-sql-expression-prom-query-ex-v13.3.png)

2. SQL 표현식 `SELECT * from A`를 추가합니다. RefID A에서 선택하는 SQL 표현식을 추가하면 Grafana가 이를 테이블 응답으로 변환합니다.

    [그림: 숨겨진 쿼리 A에서 모든 행을 선택하는 SQL 표현식의 결과를 보여 주는 테이블 패널](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-add-sql-expression-v13.3.png)

## SQL 변환 규칙

SQL 문 안에서 RefID를 참조하면(예: `SELECT * FROM A`) 시스템은 별도의 SQL 변환 과정을 호출합니다.

SQL 변환 경로는 다음과 같습니다.

- 쿼리 결과는 레이블이 없는 단일 데이터 프레임으로 나타나며 테이블 형식에 직접 매핑됩니다.
- 프레임 유형이 있고 숫자, 와이드 시계열 또는 멀티 프레임 시계열(예: 레이블이 있는 형식) 중 하나이면 Grafana는 데이터를 테이블 구조로 자동 변환합니다.
- 열 이름이 반복되면 뒤의 열에 `host_2`, `host_3`처럼 번호가 붙습니다. 일치 여부를 확인할 때 대소문자를 무시합니다.

## 데이터 소스 응답 형식

Grafana는 세 가지 유형의 데이터 소스 응답 형식을 지원합니다.

1. **단일 테이블 형식 프레임**:  
    SQL 쿼리에서 얻는 것과 비슷하게 모든 값을 행과 열로 구성하는 표준 테이블 구조로 반환된 데이터를 말합니다.
    - **예**: 형식이 Table로 설정된 SQL 데이터 소스(예: PostgreSQL, MySQL)에 대한 모든 쿼리.

2. **Dataplane: 시계열 형식**:  
    이 형식은 타임스탬프와 관련 값이 있는 시계열 데이터를 나타냅니다. 일반적으로 모니터링 데이터 소스에서 반환됩니다.
    - **예**: Prometheus 또는 Loki 범위 쿼리(시간에 따른 값 집합을 반환하는 쿼리).

3. **Dataplane: 숫자 롱 형식**:  
    이 형식은 특정 순간의 단일 값(또는 값 집합)을 반환하는 특정 시점(인스턴트) 메트릭 쿼리를 나타냅니다.
    - **예**: Prometheus 또는 Loki 인스턴트 쿼리(메트릭의 현재 값을 반환하는 쿼리).

이러한 형식에 대한 자세한 내용은 [Grafana Dataplane 문서](https://grafana.com/developers/dataplane)를 참고하세요.

다음과 같이 테이블 형식이 아닌 형식은 SQL 표현식에서 사용할 때 테이블 형식(`FullLong`)으로 자동 변환됩니다.

- **Time Series Wide**: 레이블 키가 열 이름이 됩니다.
- **Time Series Multi**: 레이블 값이 각 행의 값이 됩니다(레이블이 없으면 null).
- **Numeric Wide**: `__value__` 열에 숫자 메트릭 값이 포함됩니다.
- **Numeric Multi**: 표시 이름이 있으면 `__display_name__` 열에 나타납니다.

변환 중에는 다음이 적용됩니다.

- 레이블 키가 열 이름이 됩니다.
- 레이블 키가 `time`이나 `__value__`처럼 생성된 열 이름과 일치하면 해당 열의 이름은 `label_<LABEL_KEY>`가 됩니다(예: `label_time`). 일치 여부를 확인할 때 대소문자를 무시합니다.
- 레이블 값은 해당하는 행을 채웁니다(레이블이 없으면 null).
- `__value__` 열에는 숫자 메트릭이 포함됩니다.
- 사용 가능한 경우 `__display_name__` 열에는 사람이 읽을 수 있는 이름이 포함됩니다.
- `__metric_name__` 열에는 원시 메트릭 식별자가 저장됩니다.
- 시계열 데이터의 경우 Grafana는 타임스탬프가 있는 `time` 열을 포함합니다

## 지원되는 함수

Grafana는 지원되는 SQL 키워드, 연산자, 함수의 전체 목록을 SQL 표현식 쿼리 검증 코드에서 유지 관리합니다.

지원되는 모든 SQL 기능에 대한 최신 참조는 Grafana [코드베이스](https://github.com/grafana/grafana/blob/main/pkg/expr/sql/parser_allow.go)의 `allowedNode` 및 `allowedFunction` 정의를 참고하세요.

## 경보 및 기록 규칙

SQL 표현식은 경보 및 기록 규칙과 통합되어 표준 SQL 쿼리를 사용하여 복잡한 조건과 메트릭을 정의할 수 있습니다. 시스템은 쿼리 결과를 처리하고 반환된 데이터 구조를 기반으로 경보 인스턴스나 기록된 메트릭을 자동으로 만듭니다.

SQL 표현식이 경보 및 기록 규칙에서 제대로 작동하려면 쿼리가 다음을 반환해야 합니다.

- 정확히 하나의 숫자 열 - ***필수***. 경보를 트리거하거나 기록되는 값이 포함됩니다. 숫자 열을 반환하지 않거나 둘 이상 반환하면 쿼리가 실패합니다.
- 고유한 문자열 열 조합 - ***필수***. 각 행에는 고유한 문자열 열 값의 조합이 있어야 합니다.
- 하나 이상의 문자열 열 - *선택 사항*. 경보 인스턴스나 메트릭의 **레이블**이 됩니다. 예: `service`, `region`.

다음 쿼리 결과를 생각해 보세요.

```sql
error_count,service,region
25,auth-service,us-east
0,payment-service,us-west
15,user-service,eu-west
```

이 쿼리는 다음을 반환합니다.

- 숫자 열 `error_count`(값: 25, 0, 15)
- 문자열 열 `service`와 `region`

경보 규칙의 경우 다음과 같이 세 개의 경보 인스턴스가 만들어집니다.

- 첫 번째 인스턴스: 레이블 {service=auth-service, region=us-east}, 값 25(경보 트리거 - 높은 오류 수)
- 두 번째 인스턴스: 레이블 {service=payment-service, region=us-west}, 값 0(경보 없음 - 오류 0건)
- 세 번째 인스턴스: 레이블 {service=user-service, region=eu-west}, 값 15(경보 트리거 - 증가한 오류 수)

기록 규칙의 경우 시리즈가 세 개인 메트릭 하나가 만들어집니다.

- 첫 번째 시리즈: error_count_total{service=auth-service, region=us-east} 25
- 두 번째 시리즈: error_count_total{service=payment-service, region=us-west} 0
- 세 번째 시리즈: error_count_total{service=user-service, region=eu-west} 15

다음은 경보 및 기록 규칙의 모범 사례입니다.

- 숫자 값을 의미 있게 유지합니다(예: 오류 수, 요청 시간).
- 명확하고 설명적인 열 이름을 사용합니다. 이 이름이 레이블이 됩니다.
- 문자열 값을 짧고 일관되게 유지합니다.
- 높은 카디널리티를 초래할 수 있으므로 고유한 레이블 조합이 너무 많아지지 않게 합니다.
- 중복 레이블 오류를 피하려면 항상 `GROUP BY`를 사용합니다.
- 숫자 값을 논리적으로 집계합니다(예: `SUM(error_count)`).

## 알려진 제한 사항

- Grafana는 특정 데이터 소스를 지원합니다. 현재 목록은 [호환되는 데이터 소스](#compatible-data-sources)를 참고하세요.
- SQL 표현식은 데이터 소스 쿼리만 참조할 수 있습니다. 다른 표현식은 참조할 수 없으며, SQL 표현식의 출력을 다른 표현식의 입력으로 사용할 수 없습니다.
- 패널이나 경보마다 SQL 표현식을 하나만 사용할 수 있습니다.
- 각 SQL 표현식 쿼리에는 시간 범위가 포함되어야 합니다.
- SQL 표현식은 Grafana의 32비트 ARM 빌드에서 지원되지 않습니다.
- 자동 완성을 사용할 수 있지만, 열 및 필드 자동 완성에는 실험적인 `sqlExpressionsColumnAutoComplete` 기능 토글이 필요합니다.

### 쿼리 제한

Grafana는 SQL 표현식에 다음 제한을 적용합니다. 관리자는 Grafana 설정의 `[expressions]` 섹션에서 이를 설정할 수 있습니다. 자세한 내용은 [Grafana 설정하기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#expressions)를 참고하세요.

- **입력 셀**: 참조된 모든 쿼리에 걸친 전체 셀 수, 즉 행에 열을 곱한 값은 `sql_expression_cell_limit`를 초과할 수 없습니다. 기본값은 `100000`입니다. 입력이 이 제한을 초과하면 쿼리가 실패합니다.
- **출력 셀**: 반환되는 셀 수는 `sql_expression_output_cell_limit`를 초과할 수 없습니다. 기본값은 `100000`입니다. 출력이 이 제한을 초과하면 Grafana는 결과를 잘라 내고 경고를 반환합니다.
- **쿼리 길이**: SQL 텍스트는 `sql_expression_query_length_limit` 문자를 초과할 수 없습니다. 기본값은 `10000`입니다.
- **타임아웃**: Grafana는 `sql_expression_timeout`보다 오래 실행되는 SQL 표현식을 취소합니다. 기본값은 `10s`입니다.

각 제한에서 값 `0`은 제한 없음을 의미합니다.

### SQL 표현식의 정규식 제한 사항

SQL 표현식은 임베디드 SQL 엔진에서 실행됩니다. 이 엔진은 자체의 완전한 MySQL 호환 정규식 대신 RE2 구문을 사용하는 Go의 표준 `regexp` 패키지로 정규식을 평가합니다. 그 결과 일부 정규식 기능은 사용할 수 없습니다.

정규식 함수를 사용하는 SQL 표현식에는 다음과 같은 제한이 있습니다.

- 역참조가 없습니다.

- 전방탐색이나 후방탐색 어서션이 없습니다.

- 캐리지 리턴(`\r`) 문자의 처리 방식이 다릅니다.

그 밖에 사소한 차이도 있을 수 있습니다.

### 스키마 변경과 누락된 데이터

SQL 표현식에는 쿼리가 실패하거나 예상하지 못한 결과를 반환하게 할 수 있는 알려진 제한 사항이 있습니다. 이러한 제약은 기능의 작동 방식에 내재된 것이므로 쿼리를 작성할 때 염두에 두세요.

이러한 제한 사항은 다음 상황에 영향을 줍니다.

- **오류 응답**: 데이터 소스 쿼리가 오류를 반환하면 SQL 표현식은 결과를 해석할 수 없습니다.

- **데이터 없음 응답**: 쿼리가 행을 반환하지 않으면 SQL 표현식 엔진은 스키마를 추론할 수 없습니다.

- **동적 스키마 응답**: 쿼리 실행 간에 열이나 레이블의 집합이 변경되면, SQL 표현식이 열 변경을 스키마 변경으로 처리하므로 실패할 수 있습니다.

SQL 표현식은 각 쿼리 결과를 테이블로 취급하는 임베디드 SQL 엔진으로 구동됩니다. Grafana는 기본 데이터 소스가 반환하는 열에서 해당 테이블의 스키마를 도출합니다.

스키마가 보통 고정되어 있는 전통적인 SQL 데이터베이스와 달리, 많은 Grafana 데이터 소스(예: Prometheus)는 레이블 집합이 다양한 결과를 반환하거나 데이터를 전혀 반환하지 않을 수 있습니다.

이런 경우 다음과 같은 일이 발생합니다.

- 누락된 열은 SQL 엔진에 존재하지 않는 것처럼 보입니다.
- 완전히 비어 있는 결과는 이후 SQL 작업에 스키마를 제공하지 않습니다.
- 오류 응답은 쿼리가 테이블 형식 데이터를 반환한다는 가정을 깨뜨립니다.

그 결과 SQL 표현식은 스키마 변경이나 데이터 없음 상태를 원활하게 처리할 수 없습니다. 이러한 경우는 SQL이 의존하는 정적 스키마 모델을 위반하기 때문입니다.

#### 해결 방법

다음과 같은 방법으로 이러한 문제를 완화할 수 있습니다.

- `SELECT *`를 피합니다. 존재할 것으로 예상되는 열만 명시적으로 선택하세요.

- 일관된 스키마를 보장합니다. 가능하면 데이터가 없는 경우에도 항상 열을 반환하도록 쿼리를 설정하세요.

#### 예제: Prometheus 데이터 없음 처리하기

서로 다른 데이터 소스 인스턴스에서 같은 Prometheus 쿼리의 결과를 조인하는 경우 다음 패턴을 사용할 수 있습니다.

```sql
-- Prometheus query
sum by (cluster) (up{job=~".*zruler.*"})
or on (cluster) (
  (0/0) *
  (
    label_replace(vector(1), "cluster", "fake", "", "")
  )
)

-- SQL expression
SELECT
    COALESCE(a.time, b.time) AS time,
    COALESCE(a.cluster, b.cluster) AS cluster,
    COALESCE(a.up, 0) + COALESCE(b.up, 0) AS unified_up
FROM (
    SELECT time, cluster, __value__ AS up
    FROM A
    WHERE cluster != 'fake'
    ORDER BY time
    LIMIT 5
) a
FULL OUTER JOIN (
    SELECT time, cluster, __value__ AS up
    FROM B
    WHERE cluster != 'fake'
    ORDER BY time
    LIMIT 5
) b ON a.time = b.time;
```

이 접근 방식은 한 쿼리가 데이터를 반환하지 않는 경우에도 스키마가 존재하도록 보장합니다.

## Grafana Assistant 통합

[Grafana Assistant](https://grafana.com/docs/grafana/latest/administration/assistant/)는 SQL 표현식 작업 흐름에 AI 기반 지원을 제공합니다. Assistant는 SQL 표현식을 알고 있으므로 올바른 MySQL 방언 구문, 테이블 참조, 열 규칙을 사용하여 쿼리를 설명하고 구문 오류를 수정하고 개선 사항을 제안할 수 있습니다.

자연어를 사용하여 Assistant에 패널을 만들도록 요청할 수도 있습니다. 여러 쿼리의 데이터를 결합하거나 연관시키도록 요청하면 Assistant는 조인 변환보다 SQL 표현식을 우선하며 SQL 표현식을 패널에 직접 작성합니다.

!!! note

    Grafana Assistant는 Grafana Cloud에서 정식으로 제공되며 Grafana OSS와 Grafana Enterprise에서는 공개 미리 보기로 제공됩니다. Grafana Enterprise(버전 13.1 이상)에는 Assistant가 미리 설치되어 있으므로 Grafana Cloud 계정을 연결하기만 하면 사용할 수 있습니다. Grafana OSS에서는 플러그인 카탈로그에서 Assistant 앱을 설치하고 Grafana Cloud 스택에 연결하세요. 자세한 내용은 [Grafana Assistant 문서](https://grafana.com/docs/grafana/latest/administration/assistant/)를 참고하세요.

인스턴스에서 Grafana Assistant를 사용할 수 있으면 SQL 표현식 편집기의 **Run query** 버튼 오른쪽에 Assistant 버튼이 표시됩니다. 버튼을 사용하면 SQL 쿼리, 쿼리 오류, 스키마 열 메타데이터가 이미 컨텍스트로 포함된 상태로 Assistant가 사이드바에 열리므로 데이터의 실제 필드 이름과 유형을 참조할 수 있습니다. 거기에서 후속 질문, 대화 기록, Assistant의 내장 도구 사용을 포함한 전체 Assistant 환경을 이용할 수 있습니다.

- **Explain query**: 해석된 의미를 포함하여 쿼리가 수행하는 작업을 설명합니다.
- **Improve query**: 성능, 신뢰성, 가독성 개선을 제안하고 구문 오류를 수정합니다. 아직 쿼리를 작성하지 않았다면 **Generate suggestion**으로 나타나며, 사용 가능한 쿼리를 활용하여 조인, 집계, 필터, 백분위수, 시간 기반 윈도 함수 같은 시작 쿼리를 제안합니다.
