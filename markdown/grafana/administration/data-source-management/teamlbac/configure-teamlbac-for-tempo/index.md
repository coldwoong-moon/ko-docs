<!-- 원문: https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/configure-teamlbac-for-tempo/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Tempo 또는 Cloud Traces에 LBAC 설정하기

!!! note

    트레이스용 레이블 기반 접근 제어는 현재 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/) 상태입니다.

이 문서에서는 Tempo 또는 Cloud Traces 데이터 소스에 데이터 소스용 레이블 기반 접근 제어(Label-Based Access Control, LBAC)를 설정하는 방법을 설명합니다. 데이터 소스용 LBAC를 사용하면 트레이스 어트리뷰트를 기반으로 규칙을 정의하여 팀이 접근할 수 있는 스팬을 제한할 수 있으며, 단일 테넌트 안에서 세분화된 팀 기반 접근 제어를 제공합니다. 이는 Grafana Cloud의 로그 및 메트릭 LBAC에 사용되는 환경과 같습니다.

Grafana는 모든 데이터 소스의 레이블 기반 접근 제어를 포괄하는 용어로 LBAC를 사용합니다. 트레이스는 접근 제어에 레이블이 아니라 **어트리뷰트**를 사용하지만, Grafana UI는 일관성을 위해 이 기능을 LBAC로 표시합니다.

!!! note

    트레이스용 LBAC에는 트레이스 백엔드로 Grafana Cloud Traces가 필요합니다. Grafana Cloud 또는 Grafana Enterprise v12.3 이상이 Grafana Cloud Traces에 연결될 때 작동합니다. 자체 관리형 Tempo 또는 Grafana Enterprise Traces에서는 작동하지 않습니다.

    클라우드 접근 정책을 통한 데이터 소스 수준 LBAC도 지원하는 로그 및 메트릭과 달리, 트레이스 LBAC는 팀 수준에서만 사용할 수 있습니다.

## LBAC의 작동 방식

사용자가 트레이싱 데이터 소스를 쿼리하면 Grafana는 사용자의 팀 멤버십과 해당 팀에 할당된 LBAC 규칙을 평가합니다. Grafana가 이러한 규칙을 요청에 추가하므로 Cloud Traces 데이터 소스는 허용된 스팬이나 어트리뷰트만 반환합니다.

LBAC 규칙은 다음과 같은 어트리뷰트 선택자를 사용합니다.

```traceql
{ resource.service.name="checkout", resource.env="prod" }
```

같은 규칙의 여러 조건은 `AND`(`,`)로 결합되고, 여러 팀에 걸친 여러 규칙은 `OR`로 결합됩니다.

사용자의 어떤 팀에도 데이터 소스에 대한 LBAC 규칙이 없으면 해당 사용자는 데이터 소스 권한에 따라 모든 트레이스를 쿼리할 수 있습니다.

## 시작하기 전에

데이터 소스용 LBAC를 설정하기 전에 다음을 갖추고 있는지 확인하세요.

- Grafana Cloud에서 Tempo 또는 Cloud Traces 테넌트를 만들 권한
- Grafana의 관리자 권한
- Grafana에 설정된 팀

## 알려진 제한 사항

트레이스 LBAC의 다음 제한 사항에 유의하세요.

- 트레이스용 LBAC는 팀 수준에서만 사용할 수 있습니다. 클라우드 접근 정책을 통해 설정하는 데이터 소스 수준 LBAC 규칙은 현재 트레이스에 지원되지 않습니다. 이는 팀 수준과 데이터 소스 수준 규칙을 모두 지원하는 로그 및 메트릭 LBAC와 다릅니다.
- 검색의 자동 완성은 아직 개발 중입니다.
- 규칙은 리소스 범위 어트리뷰트로 제한됩니다.
- 여러 규칙이 있는 사용자는 약간의 성능 저하를 겪을 수 있습니다.

## 새 Tempo 또는 Cloud Traces 데이터 소스 설정하기

새 데이터 소스를 추가할 때 이 워크플로를 따르세요. 데이터 소스는 자체 관리형이 아니라 Grafana에서 호스팅해야 합니다.

1. Grafana Cloud 인스턴스를 시작합니다.
1. 스택의 Tempo 또는 Cloud Traces 데이터 소스 세부 정보에 접근합니다.
1. [Tempo 또는 Cloud Traces 설정의 세부 정보](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/locate-url-user-password/)를 복사합니다.
1. Grafana Cloud에서 **Administration** > **Users and access** > **Cloud Access Policies**로 이동합니다.
    - Tempo 또는 Cloud Traces 데이터 소스에 대한 접근 정책을 만듭니다.
    - 접근 정책에 `traces:read` 권한이 포함되어 있는지 확인합니다.
    - 접근 정책에 `labels` 규칙이 포함되어 있지 않은지 확인합니다. 트레이스에는 데이터 소스 수준 LBAC가 지원되지 않으므로 접근 정책의 모든 `labels` 규칙은 무시됩니다.
1. Grafana에서 Tempo 또는 Cloud Traces 데이터 소스를 선택하거나 새로 만듭니다.
1. Tempo 또는 Cloud Traces 데이터 소스로 돌아갑니다.
    - 기본 인증을 사용하여 데이터 소스를 설정합니다. 사용자 이름으로 [userID 또는 tenantID](https://grafana.com/docs/grafana-cloud/send-data/traces/set-up/locate-url-user-password/)를 사용합니다. 비밀번호로 접근 정책의 토큰을 사용합니다.
    - **Save & test**를 선택합니다.
1. 새로 만든 데이터 소스의 **Permissions** 탭으로 이동합니다. 여기에서 데이터 소스용 LBAC 규칙 섹션을 찾을 수 있습니다.
1. **Team** 드롭다운에서 팀을 선택합니다.
1. 다음과 같은 어트리뷰트 선택자를 입력합니다.

    ```traceql
    { resource.service.name="checkout", resource.env="prod" }
    ```

1. **Save**를 선택합니다.

## LBAC 규칙 예제

트레이스용 LBAC 규칙은 트레이스 어트리뷰트를 기준으로 스팬을 필터링하는 어트리뷰트 선택자입니다. 각 규칙은 팀 안의 다른 규칙과 별개로 자체 필터로서 독립적으로 작동합니다.

규칙을 작성할 때 다음 지침을 따르세요.

- 리소스 범위 어트리뷰트만 사용합니다. 예: `{ resource.env="prod" }`.
- 문자열 값에는 큰따옴표를 사용합니다. 문자열 값만 지원됩니다.
- 정규식 일치에는 `=~` 연산자를 사용합니다. 예: `{ resource.team =~ "team-a|team-b" }`.
- 부정(`!=` 또는 `!~`)을 사용하는 경우 [누락된 서비스 트레이스 문제 해결](#troubleshoot-missing-service-traces)을 참고하세요. 어트리뷰트가 없을 때 TraceQL의 부정은 PromQL과 다르게 동작합니다.
- 단일 규칙에는 `AND` 연산자로 작동하는 쉼표(`,`)로 구분하여 조건을 두 개까지 사용합니다.

자세한 내용은 [지원되는 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)를 참고하세요.

### 단일 규칙

단일 규칙의 여러 조건은 `AND`로 결합됩니다. 다음 규칙은 `resource.service.name="payments-api"`와 `resource.env="prod"`에 모두 일치하는 스팬에 대한 접근 권한을 부여합니다.

```traceql
{ resource.service.name="payments-api", resource.env="prod" }
```

### 정규식으로 여러 값 일치시키기

`=~` 연산자를 사용하여 어트리뷰트를 정규식과 대조할 수 있습니다. 다음 규칙은 `team-a` 또는 `team-b`의 스팬에 대한 접근 권한을 부여합니다.

```traceql
{ resource.team =~ "team-a|team-b" }
```

### 여러 규칙

같은 팀에 할당된 여러 규칙은 `OR`로 결합됩니다. 다음 두 규칙은 `prod` 환경의 스팬 또는 `billing` 팀의 스팬에 대한 접근 권한을 부여합니다.

```traceql
{ resource.env="prod" }
{ resource.team="billing" }
```

### 여러 팀에 속한 사용자

여러 팀에 속한 사용자는 각 팀에 할당된 모든 규칙을 `OR`로 결합한 접근 권한을 받습니다. 예를 들어 팀에 다음과 같은 규칙이 있다고 가정합니다.

- 팀 A: `{ resource.cluster="us-east-1" }`
- 팀 B: `{ resource.service.name="frontend" }`

두 팀에 모두 속한 사용자는 `resource.cluster="us-east-1"` 또는 `resource.service.name="frontend"`에 일치하는 스팬에 접근할 수 있습니다.

## LBAC가 반환 데이터에 미치는 영향

LBAC가 데이터를 필터링하는 방식은 엔드포인트에 따라 다릅니다.

- **ID로 트레이스 조회**는 일치하지 않는 스팬의 처리 방식을 제어하는 세 가지 수정(redaction) 모드 중 하나를 사용하며, 각 모드는 다음 섹션에서 설명합니다.
- **검색, 메트릭, 자동 완성 엔드포인트**는 설정된 수정 모드와 관계없이 항상 LBAC 규칙에 일치하는 스팬만 반환합니다.

Cloud Traces는 ID로 트레이스를 조회할 때 세 가지 수정 모드를 지원합니다. 활성 모드는 테넌트별로 설정됩니다. 조직의 모드를 변경하려면 Grafana Support에 문의하세요.

| 모드 | 일치하지 않는 스팬 | 적합한 용도 |
| -------------------- | -------------------------------------------- | ------------------------------------------------ |
| Attributes(기본값) | 유지되지만 어트리뷰트와 내장 필드가 가려짐 | 트레이스 구조 보존 |
| Spans | 완전히 제거됨 | 스팬의 존재 숨기기(트레이스가 끊어질 수 있음) |
| Error | 전체 요청이 `404`를 반환함 | 엄격한 전부 아니면 전무 방식의 가시성 |

### Attributes 모드(기본값)

일치하지 않는 스팬이 응답에 포함되지만 해당 어트리뷰트와 내장 필드(intrinsics)는 가려집니다. 가려진 스팬에는 다음과 같은 최소한의 필드만 표시됩니다.

- `traceId`, `spanId`, `parentId`
- `name`, `kind`
- `timestamps`
- `status`

절대 가려지지 않는 범위 지정 어트리뷰트와 내장 필드의 목록을 설정하는 `allowed_attributes`를 구성하여 항상 표시되는 필드 집합을 확장할 수 있습니다. 예를 들어 `span:name`, `resource.service.name`, `event:name` 또는 `scope.version`을 설정하면 일치하지 않는 스팬에서도 가려지지 않습니다. 조직의 `allowed_attributes`를 설정하려면 Grafana Support에 문의하세요.

### Spans 모드

일치하지 않는 스팬이 응답에서 완전히 제거됩니다. 이로 인해 반환된 스팬에 일치하는 부모가 없어 스팬 트리에 틈이 생기는 끊어진 트레이스가 나타날 수 있습니다.

### Error 모드

요청한 트레이스에 LBAC 정책과 일치하지 않는 스팬이 하나라도 있으면 전체 요청이 `404` 오류를 반환합니다. 가장 엄격한 모드이며 트레이스의 부분적인 가시성이 허용되지 않는 환경에 적합합니다.

## 누락된 서비스 트레이스 문제 해결

팀이 예상한 서비스의 트레이스를 볼 수 없다면, 부정 규칙과 누락된 어트리뷰트가 함께 작용하여 해당 스팬이 제외되고 있을 수 있습니다.

PromQL 레이블 일치에 익숙하다면, TraceQL 어트리뷰트 선택자는 부정에 대해 다르게 동작한다는 점에 유의하세요.

PromQL에서 `labelFoo != "abc"`는 `labelFoo`가 없거나 `"abc"` 이외의 값을 가진 시계열과 일치합니다.
TraceQL에서 `resource.attr != "abc"`와 `resource.attr !~ "abc"`는 `resource.attr`이 **있고** 그 값이 조건과 일치하는 스팬하고만 일치합니다.
해당 어트리뷰트가 포함되지 않은 스팬은 반환되지 않습니다.

이 차이는 한 규칙에서 `,`(AND)로 어트리뷰트를 결합할 때 중요합니다.
예를 들어 이 규칙은 `resource.k8s.namespace.name` 어트리뷰트도 있는 `checkout-api`의 스팬하고만 일치합니다.
`resource.k8s.namespace.name`을 설정하지 않는 `checkout-api` 같은 서비스는 포함하고 싶더라도 일치하지 않습니다.

```
{ resource.service.name="checkout-api", resource.k8s.namespace.name !~ "prod-main" }
```

어트리뷰트를 설정하지 않는 서비스를 포함하려면 서비스마다 별도의 규칙을 추가합니다.
팀의 여러 규칙은 **OR**로 결합됩니다.

```
{ resource.service.name="checkout-api", resource.k8s.namespace.name !~ "prod-main" }
{ resource.service.name="checkout-api" }
```

네임스페이스 어트리뷰트를 설정하지 않는 다른 서비스에도 비슷한 OR 규칙을 추가합니다.

어트리뷰트를 설정하지 않는 서비스를 찾으려면 Grafana Explore에서 다음 쿼리를 실행합니다.

```
{ resource.k8s.namespace.name = nil } | rate() by (resource.service.name)
```

이 쿼리는 `resource.k8s.namespace.name`이 설정되지 않은 서비스를 반환합니다.

## LBAC 규칙 관리하기

데이터 소스의 **Permissions** 탭에서 기존 LBAC 규칙을 편집하거나 삭제할 수 있습니다.

### LBAC 규칙 편집하기

1. 스택을 열고 **Tempo** 또는 **Cloud Traces** 데이터 소스를 선택합니다.
1. **Permissions**를 선택합니다.
1. **Data access**까지 스크롤합니다.
1. 편집할 규칙을 선택하고 연필(편집) 아이콘을 선택합니다.
1. **Attribute filters**를 수정합니다.
1. **Save**를 선택합니다.

### LBAC 규칙 삭제하기

1. 스택을 열고 **Tempo** 또는 **Cloud Traces** 데이터 소스를 선택합니다.
1. **Permissions**를 선택합니다.
1. **Data access**까지 스크롤합니다.
1. 삭제할 규칙을 선택합니다.
1. **X**(삭제) 아이콘을 선택합니다.
1. 삭제를 확인합니다.

## 관련 자료

- [데이터 소스용 LBAC 개요](../index.md)에서는 LBAC의 작동 방식, 지원되는 데이터 소스, 현재 제한 사항을 설명합니다.
- [지원되는 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)에서는 규칙을 정의하고 관리하는 방법을 설명합니다.
- [TraceQL 쿼리 구성하기](https://grafana.com/docs/tempo/latest/traceql/construct-traceql-queries/)에서는 `!=`, `!~`, `= nil`을 포함한 어트리뷰트 선택자 구문을 설명합니다.
- [쿼리 빌더를 사용하여 트레이스 검색하기](../../../../datasources/tempo/query-editor/traceql-search.md)에서는 Explore에서 진단 쿼리를 실행하는 방법을 설명합니다.
