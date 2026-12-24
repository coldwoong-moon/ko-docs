<!-- 원문: https://grafana.com/docs/grafana/latest/administration/correlations/create-a-new-correlation/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 새 상관관계 만들기

## 시작하기 전에

새 상관관계를 추가할 권한이 있는지 확인하세요. 데이터 소스에 대한 쓰기 권한이 있는 사용자만 새 상관관계를 정의할 수 있습니다.

## Explore의 상관관계 편집기에서 상관관계 만들기

자세히 알아보려면 Explore에서 상관관계를 만드는 방법에 대한 Explore [문서](../../../visualizations/explore/correlations-editor-in-explore.md)를 참고하세요.

## Administration 페이지에서 상관관계 만들기

1. Grafana의 **Administration** 섹션으로 이동합니다.
1. **Plugins and data**에서 **Correlations** 페이지를 엽니다.
1. 오른쪽 위 모서리의 "Add" 버튼을 클릭합니다.
1. 상관관계의 **레이블**을 입력합니다.
1. 선택적으로 **설명**을 입력합니다.
1. 다음 페이지로 이동합니다.
1. **대상 데이터 소스**를 지정합니다.
1. 변수를 사용하여 **대상 쿼리**를 입력합니다.
1. 다음 페이지로 이동합니다.
1. **소스 데이터 소스**를 지정합니다.
1. **결과 필드**를 지정합니다.
1. 소스 데이터 소스의 필드가 아닌 변수가 필요하면 변환을 추가합니다.
1. "Add"를 클릭하여 새 변환을 추가합니다.
1. 변환의 유형을 선택합니다.
1. 선택한 유형에 따라 변환을 설정합니다.
1. 상관관계를 저장합니다.

같은 방법으로 상관관계를 편집할 수 있지만 선택한 데이터 소스는 변경할 수 없습니다.

## 프로비저닝으로 상관관계 만들기

프로비저닝된 데이터 소스를 확장하여 상관관계를 프로비저닝합니다. 상관관계는 소스 데이터 소스 설정의 하위 섹션으로 정의됩니다.

```yaml
datasources:
  - name: Data source name # source data source
    ...
    jsonData:
    ...
    correlations:
      - targetUID: uid
        label: "test"
        description: "..."
        type: query
        config:
          target:
            expr: "..."
          field: "name"
          transformations:
            - type: regex
              field: "test"
              expression: /\w+/
              mapValue: "other"
            - type: logfmt
              field: "test"
      - targetUID: uid2
        label: "test 2"
        description: "..."
        type: external
        config:
          target:
            url: "http://${example}"
          field: "name"
```

프로비저닝 프로퍼티에 대한 설명은 다음과 같습니다.

**targetUID**
: 대상 데이터 소스 UID

**label**
: 링크 레이블

**description**
: 선택적 설명

**type**
: 상관관계 유형. 유효한 값은 데이터 소스 쿼리로 연결하는 "query"와 외부 URL로 연결하는 "external"입니다.

**config**
: 설정 객체

**config.target**
: [대상 쿼리 모델](#determine-target-query-model-structure)

**config.field**
: 링크가 표시되는 필드의 이름

**config.transformations (list)**
: 변환 객체의 목록

**transformation.type**
: regex 또는 logfmt

**transformation.field**
: 변환할 필드. 정의하지 않으면 상관관계의 config.field에 있는 데이터에 변환이 적용됩니다.

**transformation.expression**
: 정규식 표현식(regex 변환에만 해당)

**transformation.mapValue**
: 첫 번째 정규식 일치 항목으로 만든 변수의 새 이름(regex 변환에만 해당)

### 대상 쿼리 모델 구조 확인하기

관리 페이지에서 상관관계를 설정할 때는 대상 쿼리 편집기를 사용할 수 있습니다. 프로비저닝을 사용할 때는 대상 쿼리의 구조를 알아야 할 수 있는데, 플러그인에 따라 문서화가 잘 되어 있지 않을 수 있습니다. 다음은 대상 쿼리 모델을 확인하는 간단한 단계별 안내입니다.

1. Explore를 엽니다.
1. 상관관계의 대상으로 사용할 데이터 소스를 선택합니다.
1. 인스펙터 탭을 열고 "Query"를 선택합니다.
1. 샘플 쿼리를 실행합니다.
1. 결과를 검사합니다.
1. "queries" 목록 객체를 찾습니다. 각 객체는 데이터 소스가 정의한 쿼리 모델 구조를 사용하여 만들어집니다. 프로비저닝 파일에서 같은 구조를 사용할 수 있습니다.

    [그림: 대상 쿼리 구조가 있는 쿼리 인스펙터](https://grafana.com/static/img/docs/correlations/determine-target-query-structure-inspector-10-0.png)

    이 예제의 쿼리 모델은 queries 목록의 첫 번째 항목으로 표현됩니다. "refId"와 "datasource" 프로퍼티는 런타임에 모든 쿼리에 추가되므로 생략할 수 있습니다.

    ```json
    {
      "scenario_id": "random_walk",
      "alias": "app",
      "seriesCount: 2
    }
    ```
