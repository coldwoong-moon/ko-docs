<!-- 원문: https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/configure-teamlbac-for-prometheus/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Prometheus 데이터 소스에 LBAC 설정하기

이 문서에서는 Prometheus 데이터 소스에 데이터 소스용 레이블 기반 접근 제어(Label-Based Access Control, LBAC)를 설정하는 방법을 설명합니다. 데이터 소스용 LBAC는 레이블을 기준으로 팀이 쿼리할 수 있는 메트릭을 필터링합니다. Grafana Cloud와 Grafana Enterprise 모두에서 설정할 수 있습니다.

## Grafana Cloud

데이터 소스용 LBAC는 Grafana Cloud에서 기본 인증으로 만든 Prometheus 데이터 소스에 정식 제공됩니다. [새 Prometheus 데이터 소스 설정하기](#configure-a-new-prometheus-data-source-on-grafana-cloud)에 설명된 대로 새 데이터 소스를 만듭니다. 현재 프로비저닝은 사용할 수 없습니다.

Grafana에서 프로비저닝한 데이터 소스에는 UI에서 LBAC 규칙을 설정할 수 없습니다. 프로비저닝된 데이터 소스의 설정을 새 데이터 소스에 복제한 다음, 새 데이터 소스에 LBAC 설정을 추가하는 것이 좋습니다.

### 시작하기 전에

데이터 소스용 LBAC를 설정하기 전에 다음을 갖추고 있는지 확인하세요.

- Grafana Cloud에서 Prometheus 테넌트를 만들 권한
- Grafana의 Admin 데이터 소스 권한

Grafana는 데이터 소스에 접근할 필요가 없는 역할과 팀의 모든 권한을 제거할 것을 권장합니다. 이렇게 하면 필요한 팀만 데이터 소스에 접근할 수 있습니다. 권장 권한은 관리자에게는 `Admin` 권한이며, 데이터 소스용 LBAC 규칙을 추가하려는 팀에는 `Query` 권한만입니다.

### Grafana Cloud에서 새 Prometheus 데이터 소스 설정하기

1. Grafana Cloud에서 스택의 Prometheus 데이터 소스 세부 정보에 접근합니다.
1. Prometheus 세부 정보를 복사하고 CAP를 만듭니다.
    - Prometheus 설정의 세부 정보를 복사합니다.
    - Grafana Cloud에서 Prometheus 데이터 소스에 대한 클라우드 접근 정책(Cloud Access Policy, CAP)을 만듭니다.
    - CAP에 `metrics:read` 권한이 포함되어 있는지 확인합니다.
    - CAP에 `labels` 규칙이 포함되어 있지 않은지 확인합니다.
1. 새 Prometheus 데이터 소스를 만듭니다.
    - Grafana에서 새 데이터 소스를 추가하고 유형으로 Prometheus를 선택합니다.
1. Prometheus 데이터 소스로 돌아갑니다.
    - 기본 인증을 사용하여 Prometheus 데이터 소스를 설정합니다. 사용자 이름으로 `userID`를 사용합니다. 비밀번호로 생성된 CAP `token`을 사용합니다.
    - **Save & test**를 선택합니다.
1. 데이터 소스 권한으로 이동합니다.
    - 새로 만든 Prometheus 데이터 소스의 **Permissions** 탭으로 이동합니다. 여기에서 데이터 소스용 LBAC 규칙 섹션을 찾을 수 있습니다.

Prometheus 데이터 소스에 데이터 소스용 LBAC 규칙을 설정하는 방법에 대한 자세한 내용은 [Prometheus 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)를 참고하세요.

## Grafana Enterprise

데이터 소스용 LBAC는 Grafana Enterprise에서 Grafana Enterprise Metrics(GEM)에 연결되고 기본 인증으로 만든 Prometheus에 사용할 수 있습니다.

Grafana에서 프로비저닝한 데이터 소스에는 UI에서 LBAC 규칙을 설정할 수 없습니다. 대신 프로비저닝된 데이터 소스의 설정을 새 데이터 소스에 복제한 다음, 새 데이터 소스에 LBAC 설정을 추가할 수 있습니다.

### 시작하기 전에

데이터 소스용 LBAC를 설정하기 전에 다음을 갖추고 있는지 확인하세요.

- Grafana에서 클러스터를 만들 권한
- Grafana의 Admin 플러그인 권한
- Grafana의 Admin 데이터 소스 권한

Grafana는 데이터 소스에 접근할 필요가 없는 역할과 팀의 모든 권한을 제거할 것을 권장합니다. 이렇게 하면 필요한 팀만 데이터 소스에 접근할 수 있습니다. 권장 권한은 관리자에게는 `Admin` 권한이며, 데이터 소스용 LBAC 규칙을 추가하려는 팀에는 `Query` 권한만입니다.

### Grafana Enterprise Metrics 테넌트와 접근 정책 설정하기

1. 플러그인 페이지에 접근하여 Grafana Enterprise Metrics 플러그인을 설치합니다.
1. 플러그인을 연결하고 앱을 클러스터로 사용합니다.
1. Grafana Enterprise Metrics 앱에 접근하여 테넌트를 설정합니다.
1. 기본 인증의 사용자 이름으로 사용할 테넌트의 `uid`를 저장합니다.
1. 앱 안의 정책 페이지에 접근하여 접근 정책을 만듭니다.
    - Prometheus 데이터 소스에 대한 접근 정책을 만듭니다.
    - 접근 정책에 `metrics:read` 권한이 포함되어 있는지 확인합니다.
    - 접근 정책에 `labels` 규칙이 포함되어 있지 않은지 확인합니다.
    - 인증 비밀번호로 사용할 `token`을 저장합니다.

### Grafana Enterprise에서 새 Prometheus 데이터 소스 설정하기

1. 새 Prometheus 데이터 소스를 만듭니다.
    - Grafana에서 새 데이터 소스를 추가하고 유형으로 Prometheus를 선택합니다.
1. Prometheus 데이터 소스로 돌아갑니다.
    - 기본 인증을 사용하여 Prometheus 데이터 소스를 설정합니다. 사용자 이름으로 `uid`를 사용합니다. 비밀번호로 생성된 `token`을 사용합니다.
    - **Save & test**를 선택합니다.
1. 데이터 소스 권한으로 이동합니다.
    - 새로 만든 Prometheus 데이터 소스의 **Permissions** 탭으로 이동합니다. 여기에서 데이터 소스용 LBAC 규칙 섹션을 찾을 수 있습니다.

Prometheus 데이터 소스에 데이터 소스용 LBAC 규칙을 설정하는 방법에 대한 자세한 내용은 [Prometheus 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)를 참고하세요.

## LBAC 규칙 예제

LBAC 규칙은 레이블을 기준으로 메트릭을 필터링하는 `logql` 쿼리입니다. 각 규칙은 팀 안의 다른 규칙과 별개로 자체 필터로서 독립적으로 작동합니다. 다음 예제는 일반적인 패턴을 보여 줍니다. 자세한 내용은 [Prometheus 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)를 참고하세요.

### 단일 규칙

단일 규칙의 여러 레이블 선택자는 `AND`로 결합됩니다. 다음 규칙은 `job="api-server"`와 `region="europe"`에 모두 일치하는 메트릭에 대한 접근 권한을 부여합니다.

```logql
{job="api-server", region="europe"}
```

### 여러 규칙

같은 팀에 할당된 여러 규칙은 `OR`로 결합됩니다. 다음 두 규칙은 `job="api-server"` 또는 `region="europe"`에 일치하는 메트릭에 대한 접근 권한을 부여합니다.

```logql
{job="api-server"}
{region="europe"}
```

### 정규식으로 여러 값 일치시키기

`=~` 연산자를 사용하여 레이블을 정규식과 대조할 수 있습니다. 다음 규칙은 `europe` 또는 `us-east` 리전의 메트릭에 대한 접근 권한을 부여합니다.

```logql
{region=~"europe|us-east"}
```

### 레이블 값 제외하기

`!=` 연산자를 사용하여 특정 레이블 값을 가진 메트릭을 제외할 수 있습니다. 다음 규칙은 `cluster="restricted"` 레이블이 지정된 메트릭을 제외한 모든 메트릭에 대한 접근 권한을 부여합니다.

```logql
{cluster!="restricted"}
```

### 여러 팀에 속한 사용자

여러 팀에 속한 사용자는 각 팀에 할당된 모든 규칙을 `OR`로 결합한 접근 권한을 받습니다. 예를 들어 팀 A에 `{region="europe"}`가 있고 팀 B에 `{region="us-east"}`가 있으면, 두 팀에 모두 속한 사용자는 `region="europe"` 또는 `region="us-east"`에 일치하는 메트릭에 접근할 수 있습니다.

## 관련 자료

- [데이터 소스용 LBAC 개요](../index.md)에서는 LBAC의 작동 방식, 지원되는 데이터 소스, 현재 제한 사항을 설명합니다.
- [지원되는 데이터 소스에 데이터 소스용 LBAC 규칙 만들기](../create-teamlbac-rules/index.md)에서는 규칙을 정의하고 관리하는 방법을 설명합니다.
