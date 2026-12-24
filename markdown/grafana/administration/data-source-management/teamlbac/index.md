<!-- 원문: https://grafana.com/docs/grafana/latest/administration/data-source-management/teamlbac/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스용 레이블 기반 접근 제어(LBAC)

데이터 소스용 레이블 기반 접근 제어(LBAC)는 데이터가 있는 데이터 소스가 아니라 데이터에 붙은 레이블을 기준으로 누가 어떤 데이터를 쿼리할 수 있는지 제어합니다. 레이블은 `namespace="prod"` 또는 `cluster="us-east"`처럼 로그와 메트릭에 붙은 키-값 쌍입니다. 트레이스는 레이블 대신 `resource.service.name` 같은 리소스 어트리뷰트를 사용합니다. 레이블 또는 어트리뷰트 규칙을 정의하여 팀에 할당하면, Grafana가 모든 쿼리를 필터링하여 각 팀이 자신의 규칙에 일치하는 데이터만 볼 수 있게 합니다.

이러한 규칙으로 접근이 적용되므로 권한이 서로 다른 여러 데이터 소스 대신 단일 데이터 소스를 유지할 수 있습니다. Grafana는 사용자의 팀 멤버십에 따라 규칙을 적용하므로 접근 권한은 팀을 따릅니다.

데이터 소스용 LBAC는 다음과 같은 도움을 줍니다.

- **팀별 접근 제어:** 각 팀에 할당한 규칙을 사용하여 로그, 메트릭, 트레이스를 필터링합니다.
- **데이터 소스 관리 간소화:** 수백 개의 데이터 소스를 하나로 통합하고 각 팀이 자신의 데이터만 보게 합니다.
- **대시보드 재사용:** 여러 팀이 같은 대시보드를 공유하고 각 팀의 접근은 자체 규칙으로 관리합니다.

!!! note

    Grafana Cloud에는 레이블 기반 접근 제어라는 기능이 두 가지 있습니다. 이 페이지에서는 **Grafana 팀**이 공유 데이터 소스에서 쿼리할 수 있는 대상을 제한하는 데이터 소스용 LBAC를 다룹니다. [접근 정책을 사용하는 LBAC](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/authentication-and-permissions/access-policies/label-access-policies/)는 **토큰**이 읽을 수 있는 대상을 제한합니다. 비교 내용은 [두 종류의 LBAC](https://grafana.com/docs/grafana-cloud/platform/security-and-account-management/security-and-access/authentication-and-permissions/plan-access-management/how-access-controls-work-together/#the-two-kinds-of-lbac)를 참고하세요.

## 지원되는 데이터 소스

데이터 소스용 LBAC는 Loki와 Prometheus에 정식 제공됩니다. Tempo 또는 Cloud Traces를 통한 트레이스 지원은 공개 프리뷰 상태이며 트레이스 백엔드로 Grafana Cloud Traces가 필요합니다. 향후 업데이트에서 추가 데이터 소스에 대한 지원이 추가될 수 있습니다.

| 데이터 소스 | Grafana Cloud | Grafana Enterprise | 테넌트 간 쿼리 지원 |
| ----------- | -------------- | ---------------------------------------------- | -------------------------- |
| Loki | GA | GA(GEL - Grafana Enterprise Logs 필요) | 아니요 |
| Prometheus | GA | GA(GEM - Grafana Enterprise Metrics 필요) | 아니요 |
| Tempo | 공개 프리뷰 | 공개 프리뷰(Cloud Traces 필요) | 아니요 |

!!! note

    트레이스 LBAC는 공개 프리뷰 상태이며 트레이스 백엔드로 Grafana Cloud Traces가 필요합니다. Grafana Cloud 또는 Grafana Enterprise v12.3 이상이 Grafana Cloud Traces에 연결될 때 작동합니다. 자체 호스팅 Tempo OSS 또는 Grafana Enterprise Traces(GET)에서는 작동하지 않습니다.

Grafana Enterprise에서 데이터 소스용 LBAC를 사용하려면 메트릭에는 Grafana Enterprise Metrics(GEM)가, 로그에는 Grafana Enterprise Logs(GEL)가 필요합니다. 트레이스 LBAC에는 Grafana Enterprise에서도 트레이스 백엔드로 Grafana Cloud Traces가 필요합니다.

## LBAC의 작동 방식

Grafana는 데이터 소스를 통한 각 쿼리 요청에 LBAC 규칙을 추가합니다. 사용자의 팀 멤버십을 평가하고 해당 팀에 할당된 규칙을 적용하므로 백엔드는 사용자가 볼 수 있도록 허용된 데이터만 반환합니다.

팀에 여러 규칙을 설정하면 Grafana는 각 규칙을 따로 평가하며, 결과에는 어느 규칙에라도 일치하는 데이터가 모두 포함됩니다. 단일 규칙 안에서는 모든 선택자가 일치해야 하므로 `{namespace="dev", cluster="us-west-0"}`는 두 레이블에 모두 일치하는 데이터만 반환합니다.

규칙은 레이블 또는 어트리뷰트 선택자로 정의합니다.

- **로그:** `namespace` 또는 `cluster` 같은 LogQL 레이블 선택자를 사용하여 로그 줄에 대한 접근을 제어합니다.
- **메트릭:** `__name__` 레이블을 포함하여 `job` 또는 `region` 같은 레이블 선택자를 사용하여 메트릭 데이터 포인트에 대한 접근을 제어합니다.
- **트레이스:** `resource.service.name` 또는 `resource.env` 같은 리소스 범위 어트리뷰트를 사용하는 TraceQL 형식의 어트리뷰트 선택자로 스팬에 대한 접근을 제어합니다. 트레이스는 레이블이 아닌 어트리뷰트를 사용하며, 트레이스 LBAC는 팀 수준에서만 사용할 수 있습니다.

### 데이터 소스 권한

데이터 소스 권한은 누가 데이터 소스를 쿼리할 수 있는지 제어합니다. 관리자가 데이터 소스 수준에서 이러한 권한을 설정하면 데이터 소스에 할당된 모든 팀과 사용자가 권한을 상속합니다. 데이터 소스 권한은 데이터 소스를 쿼리할 수 있는 능력을 부여하고, LBAC 규칙은 그 접근 범위 안에서 각 팀이 볼 수 있는 데이터를 필터링합니다.

LBAC 규칙을 변경하려면 데이터 소스 권한을 편집할 때와 같은 접근 수준이 필요하므로 `Admin` 데이터 소스 권한이 있는 사용자만 **Data source permissions** 탭에서 LBAC 규칙을 편집할 수 있습니다.

Grafana는 LBAC를 사용하는 데이터 소스와 사용하지 않는 데이터 소스가 명확히 구분되도록 단일 데이터 소스를 LBAC 전용으로 지정할 것을 권장합니다. 접근이 필요한 팀에는 `Query` 권한만 부여하고, 전체 접근이 필요한 팀을 위해 LBAC가 없는 별도의 데이터 소스를 만드세요.

## 시작하기 전에

데이터 소스용 LBAC를 설정하기 전에 다음을 갖추고 있는지 확인하세요.

- **지원되는 백엔드:** Grafana Cloud(메트릭용 Mimir, 로그용 Loki) 또는 GEM이나 GEL을 사용하는 Grafana Enterprise. Loki와 Prometheus에는 기능 토글이 필요하지 않습니다.
- **Admin 데이터 소스 권한:** LBAC 규칙을 만들거나 편집하려면 데이터 소스에 대한 `Admin` 권한이 필요합니다.
- **수동으로 만든 데이터 소스:** LBAC를 사용하는 데이터 소스는 수동으로 만들어야 합니다. 데이터 소스 자체의 프로비저닝은 지원되지 않습니다.

데이터 소스에 설정된 클라우드 접근 정책(CAP)에서 레이블 선택자를 모두 제거하세요. 그러지 않으면 CAP 레이블 선택자가 LBAC 규칙을 재정의합니다. 자세한 내용은 [접근 정책에 레이블 기반 접근 제어(LBAC) 사용하기](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/label-access-policies/)를 참고하세요.

## 제한 사항

데이터 소스용 LBAC에는 다음과 같은 제한 사항이 있습니다.

- 데이터 소스는 규칙의 크기에 따라 제한된 수의 규칙을 지원합니다. 상한은 약 5,000~6,000개입니다.
- 사용자의 어떤 팀에도 LBAC 규칙이 적용되지 않으면 해당 사용자는 모든 로그나 메트릭을 쿼리할 수 있습니다. 권한은 가산적이므로 규칙이 있는 팀과 규칙이 없는 팀에 모두 속한 사용자도 여전히 규칙의 제한을 받습니다.
- 관리자가 LBAC 규칙이 있는 팀에 속하면 해당 규칙이 관리자의 요청에 적용됩니다.
- 클라우드 접근 정책(CAP)의 LBAC 규칙은 LBAC 규칙을 재정의합니다. CAP는 Grafana Cloud의 접근 제어입니다.
- 이러한 데이터 소스는 수동으로 만들어야 합니다. 데이터 소스 프로비저닝은 지원되지 않지만 Terraform으로 LBAC 규칙을 프로비저닝할 수 있습니다. [LBAC 규칙 프로비저닝하기](#provision-lbac-rules)를 참고하세요.
- 테넌트 간 쿼리는 지원되지 않습니다.
- Tempo와 Cloud Traces의 경우 LBAC는 팀 수준에서만 사용할 수 있습니다. 클라우드 접근 정책을 통해 설정하는 데이터 소스 수준 LBAC 규칙은 트레이스에 지원되지 않으며, 규칙은 리소스 범위 어트리뷰트로 제한됩니다.

## 데이터 소스용 LBAC 설정하기

데이터 소스용 LBAC를 설정하려면 해당 데이터 소스의 안내서를 참고하세요.

- **Loki:** [Loki 데이터 소스에 LBAC 설정하기](configure-teamlbac-for-loki/index.md)
- **Prometheus:** [Prometheus 데이터 소스에 LBAC 설정하기](configure-teamlbac-for-prometheus/index.md)
- **Tempo 또는 Cloud Traces:** [Tempo 또는 Cloud Traces에 LBAC 설정하기](configure-teamlbac-for-tempo/index.md)

지원되는 데이터 소스의 규칙을 작성하는 방법은 [데이터 소스용 LBAC 규칙 만들기](create-teamlbac-rules/index.md)를 참고하세요.

## LBAC 규칙 프로비저닝하기

LBAC를 사용하는 데이터 소스는 수동으로 만들지만, 기존 데이터 소스의 LBAC 규칙은 Grafana Terraform 공급자로 프로비저닝할 수 있습니다. Grafana는 규칙 관리에 Terraform 공급자를 사용할 것을 권장합니다. [`grafana_data_source_config_lbac_rules`](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source_config_lbac_rules) 리소스에는 Grafana v11.5.0 이상이 필요합니다.

!!! caution

    이 리소스는 데이터 소스의 전체 LBAC 규칙 집합을 관리하며 기존 규칙을 모두 덮어씁니다. 다른 곳에서 설정한 규칙이 제거되지 않도록 데이터 소스의 모든 규칙을 한곳에서 관리하세요.

다음 예제는 팀, Loki 데이터 소스, 해당 팀에 적용되는 규칙을 만듭니다.

```terraform
resource "grafana_team" "team" {
  name = "Team Name"
}

resource "grafana_data_source" "loki" {
  type                = "loki"
  name                = "loki-from-terraform"
  url                 = "https://<LOKI_URL>"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  json_data_encoded = jsonencode({
    authType = "default"
  })

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}

resource "grafana_data_source_config_lbac_rules" "rules" {
  datasource_uid = grafana_data_source.loki.uid
  rules = jsonencode({
    "${grafana_team.team.team_uid}" = [
      "{ cluster = \"dev-us-central-0\", namespace = \"hosted-grafana\" }",
    ]
  })

  depends_on = [
    grafana_team.team,
    grafana_data_source.loki,
  ]
}
```

다음 자리 표시자를 바꾸세요.

- *`<LOKI_URL>`*: Loki 인스턴스의 URL입니다.
- *`<USERNAME>`* 및 *`<PASSWORD>`*: 사용자 ID와 클라우드 접근 정책 토큰 같은 데이터 소스의 기본 인증 자격 증명입니다.

`rules` 인수는 각 팀의 UID를 LBAC 규칙 문자열 목록에 매핑합니다. 각 문자열은 UI에서 사용하는 것과 같은 레이블 또는 어트리뷰트 선택자 구문을 사용합니다.

대신 프로그래밍 방식으로 규칙을 관리하려면 [데이터 소스 LBAC 규칙 HTTP API](../../../developer-resources/api-reference/http-api/api-legacy/datasource_lbac_rules.md)를 사용하세요.
