<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/guides/provisioning-rate-limits/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 리소스를 프로비저닝할 때 API 속도 제한 피하기

Grafana 경보 리소스를 코드로 관리하면 Terraform, Crossplane Grafana 프로바이더, GitOps 엔진 같은 도구가 드리프트를 감지하기 위해 리소스를 반복해서 읽습니다. 규모가 커지면 이러한 조정(reconciliation) 루프가 API 속도 제한에 도달할 수 있으며, Grafana는 `429 Too Many Requests` 상태 코드로 초과 요청을 거부합니다.

이 페이지에서는 프로비저닝이 API 요청을 증폭시키는 이유와 제한을 넘지 않도록 도구를 조정하는 방법을 설명합니다.

시작하기 전에 다음이 있는지 확인하세요.

- 경보 리소스를 프로비저닝하는 Grafana 인스턴스 또는 Grafana Cloud 스택.
- 해당 리소스를 관리하는 Terraform, Crossplane 또는 GitOps 설정에 대한 관리 접근 권한.
- 오류를 보고하는 도구의 로그에 대한 접근 권한.

## 대규모 프로비저닝이 속도 제한을 트리거하는 이유

속도 제한은 일반적으로 관리하는 리소스 수가 아니라 도구가 리소스를 얼마나 자주 읽는지와 각 읽기에 필요한 요청 수에 따라 달라집니다. 다음 요인들이 서로 복합적으로 작용합니다.

- **조정 루프가 모든 리소스를 다시 읽음:** 도구는 아무것도 변경되지 않았더라도 실제 상태와 원하는 상태를 비교하기 위해 고정된 간격으로 Grafana를 폴링합니다. 요청량은 리소스 수에 폴링 빈도를 곱한 만큼 늘어납니다.
- **출처(provenance)를 읽는 데 규칙마다 요청이 필요함:** 리소스를 프로비저닝된 것으로 표시하는 출처는 규칙별로 반환됩니다. 규칙 그룹의 출처를 확인하기 위해 Grafana Terraform 프로바이더는 `GET /api/v1/provisioning/folder/{folderUID}/rule-groups/{group}`으로 그룹을 가져온 다음 `GET /api/v1/provisioning/alert-rules/{UID}`로 각 규칙을 가져옵니다. 규칙이 50개인 그룹은 조정할 때마다 51개의 요청을 보냅니다.
- **여러 도구가 하나의 스택을 공유함:** 여러 Kubernetes 클러스터에서 프로바이더 파드를 실행하거나 Crossplane 컨트롤러와 함께 CI에서 Terraform을 실행하면 모든 요청이 같은 제한에 합산됩니다.

## 속도 제한 오류 식별하기

속도가 제한된 요청은 `429 Too Many Requests` 상태 코드로 실패합니다. 도구의 로그에서 프로비저닝 엔드포인트와 함께 이 코드를 확인하세요. 예를 들어 Crossplane Grafana 프로바이더는 다음과 같이 보고합니다.

```text
observe failed: failed to observe the resource: [{0 [GET /v1/provisioning/alert-rules/acefead6586dbc] GetAlertRule (status 429): {} []}]
```

속도 제한은 엔드포인트와 배포에 따라 다릅니다. 요청이 스로틀링되면 다음 절을 사용하여 요청량을 줄이고, Grafana Support에 문의하여 스택에 적용되는 제한을 확인하세요.

## Terraform에서 속도가 제한된 요청 재시도하기

Grafana Terraform 프로바이더는 기본적으로 `429`를 포함한 실패한 API 호출을 재시도합니다. 재시도 횟수와 대기 시간을 늘리면 plan이나 apply가 짧은 스로틀링 버스트에서 복구될 수 있습니다.

```terraform
provider "grafana" {
  url  = "<GRAFANA_URL>"
  auth = "<SERVICE_ACCOUNT_TOKEN>"

  retries            = 10
  retry_wait         = 30
  retry_status_codes = ["429", "5xx"]
}
```

다음 값을 바꾸세요.

- `<GRAFANA_URL>`: Grafana 인스턴스 또는 Grafana Cloud 스택의 URL입니다.
- `<SERVICE_ACCOUNT_TOKEN>`: 경보 프로비저닝 API에 대한 권한이 있는 [서비스 계정 토큰](../../administration/service-accounts/index.md)입니다.

재시도 인수는 다음 동작을 제어합니다.

- **`retries`:** 실패한 API 호출을 재시도하는 횟수입니다.
- **`retry_wait`:** 재시도 사이에 기다리는 시간(초)입니다.
- **`retry_status_codes`:** 재시도를 트리거하는 상태 코드이며, `x`는 숫자 와일드카드입니다. 기본값은 `429`와 모든 `5xx` 코드입니다.

`GRAFANA_RETRIES`, `GRAFANA_RETRY_WAIT`, `GRAFANA_RETRY_STATUS_CODES` 환경 변수로도 이러한 값을 설정할 수 있습니다. 기본값은 프로바이더 버전에 따라 변경될 수 있으므로 프로바이더 문서에서 확인하세요.

## Crossplane 프로바이더 조정하기

Crossplane 컨트롤러는 계속해서 폴링하므로 재시도가 도움이 되지 않습니다. 대신 다음 플래그로 요청 속도를 낮추세요.

- **`--poll`:** 리소스의 드리프트를 확인하는 빈도입니다. 값을 늘리면 정상 상태의 요청량이 비례하여 줄어듭니다.
- **`--max-reconcile-rate`:** 리소스의 드리프트를 확인하는 초당 전역 최대 속도입니다. 값을 낮추면 컨트롤러가 시작되어 모든 것을 한꺼번에 조정할 때 발생하는 버스트가 완화됩니다.
- **`--sync`:** 컨트롤러 관리자의 동기화 주기입니다.

다음 예제는 프로바이더 기본값보다 긴 폴링 간격과 낮은 조정 속도를 설정합니다. 현재 기본값은 버전에 따라 변경될 수 있으므로 Crossplane 프로바이더 문서에서 확인하세요. `DeploymentRuntimeConfig`를 통해 플래그를 설정한 다음 프로바이더에서 이를 참조합니다.

```yaml
apiVersion: pkg.crossplane.io/v1beta1
kind: DeploymentRuntimeConfig
metadata:
  name: tuned-grafana-provider-config
spec:
  deploymentTemplate:
    spec:
      selector: {}
      template:
        spec:
          containers:
            - name: package-runtime
              args:
                - --poll=30m
                - --max-reconcile-rate=5
---
apiVersion: pkg.crossplane.io/v1
kind: Provider
metadata:
  name: provider-grafana
spec:
  package: <PROVIDER_PACKAGE>
  runtimeConfigRef:
    name: tuned-grafana-provider-config
```

`<PROVIDER_PACKAGE>`를 실행하는 프로바이더의 패키지 참조와 버전으로 바꾸세요.

컨테이너의 이름은 `package-runtime`이어야 합니다. 그렇지 않으면 Crossplane이 프로바이더를 조정하는 대신 컨테이너를 사이드카로 추가합니다. 프로덕션이 아닌 환경에서는 더 긴 간격을 사용하고 더 빠른 조정이 필요한 곳에서만 간격을 줄이세요.

## GitOps 엔진에서 중복 동기화 줄이기

GitOps 엔진은 컨트롤러의 폴링 위에 조정 주기를 추가합니다. 불필요한 작업을 건너뛰려면 변경된 리소스만 적용하고(Argo CD의 `ApplyOutOfSyncOnly=true`), 강제 재적용(`Force=true` 또는 `Replace=true`)을 피하고, 엔진의 조정 간격을 프로바이더의 `--poll` 값과 맞추세요.

## Grafana App Platform 경보 API로 마이그레이션하기

`/api/v1/provisioning/` 아래의 레거시 프로비저닝 엔드포인트는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 그때까지 마이그레이션을 계획하는 동안 조정된 레거시 설정을 계속 사용할 수 있습니다. Grafana App Platform 경보 API는 각 경보 규칙을 `/apis/rules.alerting.grafana.app/v0alpha1/namespaces/{namespace}/alertrules/{name}` 아래의 자체 리소스로 노출하여 규칙별 추가 출처 요청을 피합니다. Terraform에서 이에 해당하는 리소스는 `grafana_apps_rules_alertrule_v0alpha1`입니다.

## 다음 단계

- 전체 Terraform 워크플로는 [Terraform을 사용하여 경보 리소스 프로비저닝하기](../set-up/provision-alerting-resources/terraform-provisioning/index.md)를 참고하세요.
- 레거시 프로비저닝 엔드포인트와 그 사용 중단 상태는 [HTTP API를 사용하여 경보 리소스 관리하기](../set-up/provision-alerting-resources/http-api-provisioning/index.md)를 참고하세요.
- 모든 프로바이더 인수는 [Grafana Terraform 프로바이더 문서](https://registry.terraform.io/providers/grafana/grafana/latest/docs)를 참고하세요.
- `DeploymentRuntimeConfig`에 대한 자세한 내용은 [Crossplane 파드 런타임 안내서](https://docs.crossplane.io/latest/guides/pods/)를 참고하세요.
