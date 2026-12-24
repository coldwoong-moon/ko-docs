<!-- 원문: https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/create-teamlbac-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스용 LBAC 규칙 만들기

데이터 소스용 LBAC는 기본 인증을 사용하는 지원되는 데이터 소스에서 작동합니다. 파일로 프로비저닝된 데이터 소스에는 LBAC 규칙을 추가할 수 없으며, 프로비저닝된 데이터 소스는 UI에서 읽기 전용입니다. 먼저 데이터 소스를 만든 다음 **Permissions** 탭에서 LBAC 규칙을 추가하거나 Grafana Terraform 공급자로 프로비저닝하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추고 있는지 확인하세요.

- **테넌트 권한:** Grafana Cloud 또는 Grafana Enterprise Metrics나 Grafana Enterprise Logs에서 Loki 테넌트와 같은 데이터 소스용 테넌트를 만들 권한
- **데이터 소스 권한:** Grafana에서 해당 데이터 소스에 대한 `Admin` 권한
- **팀:** Grafana에 설정된 하나 이상의 팀

## 팀에 대한 데이터 소스용 LBAC 규칙 만들기

팀에 LBAC 규칙을 추가하려면 다음과 같이 합니다.

1. 데이터 소스로 이동합니다.
1. **Permissions** 탭을 선택합니다. 이 탭에 데이터 소스용 LBAC 규칙 섹션이 표시됩니다.
1. 데이터 소스용 LBAC 규칙 섹션에서 팀에 대한 새 규칙을 추가합니다.
1. 규칙의 레이블 선택자를 정의합니다. 선택자 구문은 [LBAC 규칙](#lbac-rules)을 참고하세요. 데이터 소스별 안내는 [다음 단계](#next-steps)의 설정 안내서를 참고하세요.

## LBAC 규칙

LBAC 규칙은 레이블을 기준으로 로그나 메트릭을 필터링하는 LogQL 쿼리입니다. 각 규칙은 팀 안의 다른 규칙과 별개로 자체 필터로서 독립적으로 작동합니다.

예를 들면 다음과 같습니다.

- **로그:** `{namespace="dev", cluster="us-west-0"}`는 `namespace="dev"`와 `cluster="us-west-0"`에 모두 일치하는 로그 줄을 반환합니다.
- **메트릭:** `{job="api-server", region="europe"}`는 `job="api-server"`와 `region="europe"`에 모두 일치하는 메트릭 데이터 포인트를 반환합니다.

단일 규칙 안에서 쉼표로 구분된 선택자는 **AND**로 결합됩니다. 예를 들어 규칙 `{namespace="dev", cluster="us-west-0"}`는 `namespace="dev"` **AND** `cluster="us-west-0"`인 데이터와 일치합니다.

팀 전체에서 여러 규칙은 **OR**로 결합됩니다. 예를 들어 두 규칙 `{namespace="dev"}`와 `{cluster="us-west-0"}`는 `namespace="dev"` **OR** `cluster="us-west-0"`인 데이터와 일치합니다.

!!! note

    LBAC 규칙이 있는 하나 이상의 팀에 속한 `Admin` 사용자는 해당 팀의 규칙이 허용하는 로그나 메트릭에만 접근할 수 있습니다. LBAC 규칙이 있는 어떤 팀에도 속하지 않은 `Admin` 사용자는 모든 로그나 메트릭에 접근할 수 있습니다.

### 트레이스 규칙

Tempo와 Cloud Traces의 경우 규칙은 LogQL 레이블 대신 어트리뷰트 선택자를 사용합니다. 이 기능은 공개 프리뷰 상태이며, 트레이스 LBAC는 팀 수준에서만 사용할 수 있습니다. 리소스 범위 어트리뷰트를 사용하세요. 예를 들면 다음과 같습니다.

```
{ resource.service.name="checkout", resource.env="prod" }
```

로그와 메트릭에도 같은 논리가 적용됩니다. 한 규칙 안에서 쉼표로 구분된 조건은 **AND**로 결합되고, 팀 전체의 여러 규칙은 **OR**로 결합됩니다. 자세한 내용은 [Tempo 또는 Cloud Traces에 LBAC 설정하기](../configure-teamlbac-for-tempo/index.md)를 참고하세요.

### 모범 사례

규칙을 설정할 때 다음 권장 사항을 따르세요.

- 데이터 소스를 사용해야 하는 팀에만 `Query` 권한을 부여하고, 관리자에게만 `Admin` 권한을 부여합니다.
- 제한해야 하는 모든 팀에 자체 규칙을 지정합니다. `Query` 권한은 있지만 규칙이 없는 팀은 모든 로그나 메트릭을 쿼리할 수 있습니다.
- 데이터 소스의 클라우드 접근 정책에서 레이블 선택자를 제거합니다. 클라우드 접근 정책 규칙은 데이터 소스용 LBAC 규칙을 재정의합니다.
- 접근 권한은 모든 규칙의 합집합이므로, 처음 설정할 때는 팀별로 가능한 한 적은 규칙을 만들고 데이터를 제외하는 규칙보다 접근 권한을 부여하는 규칙을 우선합니다.
- 구분이 명확하도록 LBAC 전용 데이터 소스를 사용하고, 전체 접근을 위해 LBAC가 없는 별도의 데이터 소스를 유지합니다.
- 반복 가능하고 검토 가능한 설정을 위해 Grafana Terraform 공급자를 사용하여 규칙을 코드로 관리합니다.
- 규칙을 검증하려면 [Explore](../../../../visualizations/explore/index.md)에서 테스트합니다. Explore는 규칙이 반환하는 로그나 메트릭을 보여 줍니다.

## 예제

다음 예제는 다양한 규칙과 팀 구성이 접근에 어떤 영향을 미치는지 보여 줍니다. 별도로 명시하지 않는 한 각 팀은 데이터 소스에 대한 `Query` 권한이 있고 관리자는 `Admin` 권한만 있습니다.

### 팀마다 규칙 하나

일반적인 사용 사례는 특정 레이블이 있는 데이터에 대한 접근 권한을 팀에 부여하는 것입니다. 이 예제에서 팀 A와 팀 B에는 각각 규칙이 하나씩 있습니다.

- 팀 A에는 규칙 `namespace="dev"`가 있습니다.
- 팀 B에는 규칙 `namespace="prod"`가 있습니다.

팀 A의 사용자는 `namespace="dev"`에 일치하는 로그나 메트릭에 접근할 수 있습니다. 팀 A와 팀 B에 모두 속한 사용자는 `namespace="dev"` **OR** `namespace="prod"`에 일치하는 데이터에 접근할 수 있습니다.

### 한 팀에 여러 규칙

팀에는 규칙이 둘 이상 있을 수 있으며, 팀 구성원은 그중 어느 하나에라도 일치하는 데이터에 접근할 수 있습니다. 이 예제에서 팀 A에는 규칙이 두 개 있습니다.

- 규칙 1: `namespace="dev"`
- 규칙 2: `namespace="prod"`

팀 A의 사용자는 `namespace="dev"` **OR** `namespace="prod"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

### 팀에 대해 레이블 제외하기

특정 레이블이 있는 데이터를 제외할 수 있습니다. 예를 들어 `secret="true"` 레이블이 지정된 모든 로그 줄을 제외하려면 선택자 `secret!="true"`를 추가합니다. 이 예제에서 팀 A에는 규칙이 하나 있습니다.

- 팀 A에는 규칙 `secret!="true"`가 있습니다.

팀 A의 사용자는 `secret!="true"`에 일치하는 로그나 메트릭, 즉 `secret="true"` 레이블이 지정된 데이터를 제외한 모든 데이터에 접근할 수 있습니다.

### 여러 조건이 있는 규칙

단일 규칙은 여러 조건을 **AND**로 결합할 수 있습니다. 이 예제에서 팀 A와 팀 B에는 각각 규칙이 하나씩 있습니다.

- 팀 A에는 규칙 `cluster="us-west-0", namespace=~"dev|prod"`가 있습니다.
- 팀 B에는 규칙 `cluster="us-west-0", namespace="staging"`이 있습니다.

`=~` 연산자는 정규식과 대조하므로 `namespace=~"dev|prod"`는 `dev` 또는 `prod`와 일치합니다.

팀 A에만 속한 사용자는 `cluster="us-west-0"` **AND** (`namespace="dev"` **OR** `namespace="prod"`)에 일치하는 로그나 메트릭에 접근할 수 있습니다.

팀 B에만 속한 사용자는 `cluster="us-west-0"` **AND** `namespace="staging"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

팀 A와 팀 B에 모두 속한 사용자는 `cluster="us-west-0"` **AND** (`namespace="dev"`, `namespace="prod"` 또는 `namespace="staging"`)에 일치하는 로그나 메트릭에 접근할 수 있습니다. 팀 간의 규칙은 **OR**로 결합되기 때문입니다.

어떤 팀에도 속하지 않은 `Editor` 또는 `Viewer` 역할의 사용자는 로그나 메트릭을 쿼리할 수 없습니다. 이 설정에서는 팀에만 데이터 소스에 대한 `Query` 권한이 있기 때문입니다.

### 겹치는 규칙

두 팀의 규칙이 겹칠 수 있습니다. 이 예제는 다음과 같습니다.

- 팀 A에는 규칙 `namespace="dev"`가 있습니다.
- 팀 B에는 규칙 `namespace!="dev"`가 있습니다.

팀 A의 사용자는 `namespace="dev"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

팀 B의 사용자는 `namespace!="dev"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

!!! note

    팀 A와 팀 B에 모두 속한 사용자는 모든 데이터에 접근할 수 있습니다. 규칙이 `namespace="dev"` **OR** `namespace!="dev"`로 결합되기 때문입니다.

### 규칙이 없는 팀

팀에 LBAC 규칙이 없으면 팀 구성원은 데이터 소스 권한에 따라 모든 로그나 메트릭에 접근할 수 있습니다. 이 예제에서 `Editor` 및 `Viewer` 역할에는 `Query` 권한이 있습니다.

- 팀 A에는 규칙 `namespace="dev"`가 있습니다.
- 팀 B에는 설정된 규칙이 없습니다.

팀 A에만 속한 사용자는 `namespace="dev"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

팀 A와 팀 B에 모두 속한 사용자는 `namespace="dev"`에 일치하는 로그나 메트릭에 접근할 수 있습니다.

팀 B에만 속하고 `Editor` 또는 `Viewer` 역할인 사용자는 모든 로그나 메트릭에 접근할 수 있습니다. 팀 B에 규칙이 없고 사용자에게 `Query` 권한이 있기 때문입니다.

### 규칙이 있는 팀의 관리자

관리자가 규칙이 있는 팀의 구성원인 경우 관리자의 기본 역할은 LBAC 규칙을 우회하지 않습니다. 이 예제에서 사용자 A는 `Admin` 기본 역할을 가지며 팀 B의 구성원입니다.

- 팀 B에는 할당된 역할이 없습니다.
- 팀 B에는 데이터 소스에 대한 `Query` 권한이 있습니다.
- 팀 B에는 규칙 `{ project_id="project-dev" }`가 있습니다.

사용자 A는 `{ project_id="project-dev" }`에 일치하는 로그나 메트릭에만 접근할 수 있습니다.

## 다음 단계

다음 안내에 따라 자신의 데이터 소스에 데이터 소스용 LBAC를 설정하세요.

- [Loki에 데이터 소스용 LBAC 설정하기](../configure-teamlbac-for-loki/index.md)
- [Prometheus에 데이터 소스용 LBAC 설정하기](../configure-teamlbac-for-prometheus/index.md)
- [Tempo 또는 Cloud Traces에 LBAC 설정하기](../configure-teamlbac-for-tempo/index.md)
