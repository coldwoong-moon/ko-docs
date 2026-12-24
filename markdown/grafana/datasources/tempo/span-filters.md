<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/tempo/span-filters/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 스팬 필터

트레이스, 특히 매우 많은 수의 스팬으로 구성된 트레이스를 다룰 때는 관심 있는 특정 스팬을 정확히 찾아내기가 벅찰 수 있습니다.
이때 스팬 필터링이 필요합니다.
트레이스 타임라인 뷰어 위에 있는 **Filters** 막대를 사용하면 특정 기준에 따라 표시되는 스팬을 좁힐 수 있습니다.
특정 서비스의 스팬, 특정 기간을 초과하는 스팬, 특정 어트리뷰트로 태그된 스팬 중 무엇을 찾든 스팬 필터링으로 과정을 간소화할 수 있습니다.

필터를 많이 추가할수록 결과가 더 구체적이 됩니다.

!!! tip

    [Service Graph](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/)에서 이동해 왔다면 **service.name** 및 **status = error** 필터를 사용하여 오류를 표시하는 특정 서비스 노드를 자세히 살펴보세요.

[그림: 필터 드롭다운, Critical path, Errors, High latency 빠른 필터 버튼, 탐색 화살표, 일치 수, Show all spans 토글을 보여 주는 트레이스 타임라인 뷰어의 Filters 섹션.](https://grafana.com/media/docs/grafana/data-sources/tempo/screenshot-tempo-datasource-span-filters.png)

## 필터 유형

**Filters** 텍스트 상자에서 키를 고르고, 연산자를 선택하고, 값을 입력하거나 선택할 수 있습니다.

사용할 수 있는 필터 키는 다음과 같습니다.

- **Text search**: 스팬 내용 전체에 대한 자유 텍스트 검색
- **duration**: 스팬 기간으로 필터링(연산자: `=`, `>=`, `<=`, `>`, `<`)
- **service.name**: 스팬을 생성한 서비스
- **span.name**: 스팬의 작업 이름
- **status**: 스팬 상태(`ok`, `error`, `unset`)
- **kind**: 스팬 종류(예: `server`, `client`, `internal`)
- 트레이스에 있는 모든 스팬 태그, 프로세스 태그 또는 로그 필드 키

대부분의 어트리뷰트 키에 사용할 수 있는 연산자는 `=`, `!=`, `=~`(정규 표현식 일치), `!~`(정규 표현식 불일치)입니다.

!!! note

    필터 키로 사용할 수 있는 것과 같은 어트리뷰트(예: `span.name`, `service.name`, `duration`)를 [TraceQL 쿼리](https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/traceql-editor/)에서 직접 사용할 수 있습니다.

## 빠른 필터 버튼

텍스트 상자 아래에 있는 세 개의 빠른 필터 버튼을 사용하면 클릭 한 번으로 일반적인 필터를 적용할 수 있습니다.

| 버튼 | 효과 |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Critical path** | 임계 경로에 있는 스팬을 강조 표시합니다. 임계 경로는 트레이스의 최소 기간을 결정하는 가장 긴 종속 작업 시퀀스입니다. |
| **Errors** | `status = error`인 스팬을 선택합니다. |
| **High latency** | 트레이스에서 가장 긴 10%의 스팬을 선택합니다(p90 임계값). |

버튼을 클릭하면 필터가 켜지거나 꺼집니다.

## 스팬 필터 사용하기

**Filters** 막대는 항상 트레이스 타임라인 뷰어 위에 표시됩니다.
필터를 추가하려면 다음을 수행합니다.

1. **Filters** 텍스트 상자(자리 표시자 텍스트: *Filter by attribute or text*)를 클릭합니다.
1. 드롭다운에서 키를 선택합니다(예: **service.name** 또는 **duration**).
1. 연산자를 선택합니다(예: `=` 또는 `>=`).
1. 값을 선택하거나 입력합니다. 텍스트 상자는 현재 트레이스에서 추출한 값을 제안합니다.

필터를 추가하면 트레이스 타임라인 뷰어가 업데이트되어 일치하는 스팬을 강조 표시합니다.

### 모든 스팬 표시하기

기본적으로 **Show all spans** 토글이 활성화되어 있어 모든 스팬이 계속 표시되고 일치하는 스팬이 강조 표시됩니다.
일치하지 않는 스팬을 숨기고 필터 기준을 충족하는 스팬만 표시하려면 **Show all spans**를 끕니다.
이 기능은 수천 개의 스팬을 살펴볼 때 특히 유용하며, 정말 중요한 스팬에 집중할 수 있게 해 줍니다.

활성화된 필터가 없으면 토글이 비활성화됩니다.

### 일치 항목 간 이동하기

일치 수 옆에 있는 위쪽 및 아래쪽 화살표 버튼을 사용하여 트레이스 타임라인에서 일치하는 스팬 사이를 이동합니다.
일치 수에는 현재 위치와 전체 일치 수가 표시됩니다(예: *2/5 matches*).

### 필터 제거하기

필터를 제거하려면 **Filters** 텍스트 상자 아래에 있는 필터 칩의 **×**를 클릭합니다.

## 일반적인 사용 사례

특정 서비스의 모든 오류를 찾으려면 `service.name` = `checkout`을 선택한 다음 **Errors** 버튼을 클릭합니다.

느린 데이터베이스 호출을 가려내려면 `span.name` =~ `db\..*`를 선택한 다음 `duration` > `200ms`를 선택합니다.

임계 경로로만 좁히려면 **Critical path** 버튼을 클릭한 다음 **Show all spans**를 끕니다.

## 다음 단계

- [Service Graph](https://grafana.com/docs/grafana/latest/datasources/tempo/service-graph/): 서비스 관계를 시각화하고 오류를 발생시키는 노드를 식별합니다.
- [쿼리 편집기](https://grafana.com/docs/grafana/latest/datasources/tempo/query-editor/): 스팬 필터 키로 사용할 수 있는 것과 같은 어트리뷰트를 사용하여 TraceQL 쿼리를 작성합니다.
- [Tempo 데이터 소스 설정하기](https://grafana.com/docs/grafana/latest/datasources/tempo/configure-tempo-data-source/): Tempo 데이터 소스와 트레이스 상관관계를 설정합니다.
