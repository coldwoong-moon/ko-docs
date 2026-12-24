<!-- 원문: https://grafana.com/docs/grafana/latest/administration/correlations/correlation-configuration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 상관관계

각 상관관계는 다음 옵션으로 설정됩니다.

**Label**
: 시각화에 표시되는 링크 레이블

**Description**
: 선택적 설명

**Source data source**
: 링크가 표시되는 결과의 소스

**Results field**
: 시각화에서 링크가 표시되는 위치를 정의합니다

**Target query**
: 링크를 클릭하면 실행되는 대상 쿼리

**Transformations**
: 대상 쿼리에 전달되는 소스 데이터에 대한 선택적 조작

[Administration 페이지](../create-a-new-correlation/index.md#create-a-correlation-in-administration-page)나 [프로비저닝](../create-a-new-correlation/index.md#create-a-correlation-with-provisioning)을 사용하여 상관관계를 만드는 방법을 알아보세요.

## 소스 데이터 소스와 결과 필드

상관관계의 소스 데이터 소스에서 나온 결과에 대해 Explore 시각화에 링크가 표시됩니다. 링크는 상관관계 설정에서 지정한 결과의 필드 중 하나(결과 필드)에 할당됩니다. 각 시각화는 링크가 있는 필드를 다른 방식으로 표시합니다([로그 패널의 상관관계](../use-correlations-in-visualizations/index.md#correlations-in-logs-panel) 및 [테이블의 상관관계](../use-correlations-in-visualizations/index.md#correlations-in-table) 참고).

## 대상 쿼리

시각화에서 링크를 클릭하면 대상 쿼리가 실행됩니다. 선택한 대상 데이터 소스의 쿼리 편집기를 사용하여 대상 쿼리를 지정할 수 있습니다. 대상 쿼리 안에서 변수를 사용하여 소스 데이터 결과에 접근할 수 있습니다.

### 상관관계 변수

대상 쿼리 안에서 변수를 사용하여 쿼리와 관련된 소스 데이터에 접근할 수 있습니다. 상관관계는 [Grafana 변수 구문](../../../visualizations/dashboards/variables/variable-syntax.md)을 사용합니다. 링크를 클릭하면 변수가 소스 결과의 값으로 채워집니다. 사용할 수 있는 변수 유형은 두 가지입니다.

- [필드 변수](../../../visualizations/panels-visualizations/configure-data-links/index.md#field-variables)(필드 값과 레이블에 접근할 수 있음)
- 상관관계 변수(필드 값과 변환에 접근할 수 있음)

예: 소스 결과에 "employee"라는 필드가 있으면 다음을 사용하여 필드 값에 접근할 수 있습니다.

- 필드 변수 ${\_\_data.fields.employee}
- 위의 필드 값을 ${employee}에 매핑하는 상관관계 변수

필드 값을 더 짧은 변수 이름에 매핑하는 것 외에도 기존 필드에 변환을 적용하여 상관관계 변수를 더 만들 수 있습니다

자세한 내용은 [상관관계에서 변수와 변환 사용하기](../use-variables-and-transformations/index.md)의 예제를 참고하세요.

상관관계는 선택한 데이터 행에서 모든 변수에 값이 있는 경우에만 데이터 링크를 만듭니다. [내장 변수](../../../visualizations/dashboards/variables/built-in-variables.md)는 이 규칙의 예외이며 반환된 데이터로 채워질 필요가 없습니다. 이러한 변수는 데이터 소스가 자동으로 보간합니다.

### 상관관계 변환

상관관계는 필드 값에서 변수를 더 추출하는 방법을 제공합니다. 변환의 출력은 다른 변수처럼 접근할 수 있는 새 변수의 집합입니다.

변환 유형은 logfmt와 정규식 두 가지입니다.

각 변환은 선택한 필드 값을 입력으로 사용합니다. 변환의 출력은 변환의 유형과 옵션에 따른 새 변수의 집합입니다.

자세한 내용은 [상관관계에서 변수와 변환 사용하기](../use-variables-and-transformations/index.md)의 예제를 참고하세요.

### Logfmt 변환

logfmt 변환은 [logfmt 키/값 쌍](https://brandur.org/logfmt) 형식의 텍스트가 포함된 필드 값을 분해합니다. 각 쌍은 키를 이름으로 하는 변수가 됩니다.

logfmt 변환은 결과 필드가 아닌 다른 필드에 변환을 적용하려는 경우에만 입력 필드 이름을 지정하면 됩니다. field = "host=srv001 endpoint=/test app=foo"의 출력 변수 예는 다음과 같습니다.

| name | value |
| :------- | :----- |
| host | srv001 |
| endpoint | /test |
| app | foo |

### 정규식 변환

정규식 변환은 제공된 정규식을 기반으로 필드 값을 분해합니다.

정규식 변환 옵션은 다음과 같습니다.

**field**
: 입력 필드 이름

**expression**
: 정규식. 이름 있는 캡처 그룹은 그룹 이름과 일치하는 변수에 매핑됩니다. 이름 없는 일치 그룹을 사용하면 첫 번째 일치 항목으로 변수가 만들어집니다. 이 값은 입력 필드와 일치하는 변수를 재정의하거나, mapValue가 제공된 경우 새 변수가 만들어집니다(아래 예제 참고)

**mapValue**
: 이름 있는 일치 그룹이 없는 단순한 정규식 그룹과 함께 사용됩니다. 기본적으로 첫 번째 일치 항목은 입력으로 사용되는 필드의 이름을 가진 변수를 재정의합니다. 이 기본 동작을 변경하려면 mapValue 프로퍼티를 지정하면 됩니다. 제공된 이름은 새 변수를 만드는 데 사용됩니다. 대상 쿼리에 정확한 값과 변환으로 추출한 값의 일부가 모두 필요한 경우 유용할 수 있습니다.

예: 선택한 필드 이름이 "employee"이고 필드 값이 "John Doe"라고 가정합니다.

expression 및 mapValue 옵션에 따른 다양한 출력 변수는 다음과 같습니다.

| expression | mapValue | 출력 변수 | 설명 |
| :---------------- | :------- | :--------------------------- | :------------------------------------------------------------------------------------------------ |
| /\\w+ (\\w+)/ | - | employee=Doe | mapValue가 제공되지 않았습니다. 첫 번째 일치 항목이 기존 필드 이름 변수(employee)에 매핑됩니다 |
| /(\\w+) (\\w+)/ | name | name=John | 첫 번째 일치 항목이 "name"이라는 새 변수에 매핑됩니다 |
| /(?\\w+) (?\\w+)/ | - | firstName=John, lastName=Doe | 이름 있는 그룹을 사용하면 그룹 이름이 출력 변수의 이름이 되고 mapValue는 무시됩니다. |
| /(?\\w+) (?\\w+)/ | name | firstName=John, lastName=Doe | 위와 같습니다 |
