<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/rule-sequences/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 규칙 시퀀스 설정하기

!!! note

    규칙 시퀀스는 현재 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/) 상태입니다.

# 규칙 시퀀스 설정하기

기록 규칙이나 경보 규칙이 다른 기록 규칙의 결과에 의존하는 경우 Grafana 경보에서 규칙 시퀀스를 사용하세요. 규칙 시퀀스는 기존 Grafana 관리형 규칙을 참조하고 평가 순서와 공유 평가 간격을 정의합니다.

Grafana 경보 API 또는 Terraform을 통해 규칙 시퀀스를 만들고 관리할 수 있습니다. API는 `v0alpha1`을 사용하며 변경될 수 있습니다.

## 시작하기 전에

시퀀스를 만들기 전에 다음을 확인하세요.

- **Grafana 버전:** Grafana Cloud 또는 Grafana OSS나 Enterprise 13.1 이상을 사용합니다.
- **규칙:** Grafana 관리형 기록 규칙을 하나 이상 만들고 종속된 기록 규칙이나 경보 규칙을 만듭니다. 모든 규칙을 같은 폴더에 둡니다.
- **기록 규칙 저장소:** 기록 규칙이 Prometheus 호환 데이터 소스에 쓰는지 확인합니다. Grafana Cloud에서 명시적 대상이 없는 규칙은 기본적으로 관리형 Prometheus 데이터 소스에 씁니다. 자체 관리형 Grafana에서는 대상 데이터 소스나 기본 대상을 설정합니다. 자세한 내용은 [Grafana 관리형 기록 규칙 만들기](create-recording-rules/create-grafana-managed-recording-rules.md)를 참고하세요.
- **API 접근:** 폴더의 경보 규칙을 관리할 권한이 있는 인증된 계정을 사용합니다. 인증 옵션은 [HTTP API의 인증 옵션](../../developer-resources/api-reference/http-api/authentication.md)을 참고하세요.

## 평가 순서 이해하기

각 평가 간격마다 Grafana는 두 단계로 규칙을 평가합니다.

1. `spec.recordingRules`에 나열된 순서대로 기록 규칙을 평가합니다.
1. 기록 규칙 다음에 `spec.alertingRules`에 나열된 순서대로 경보 규칙을 평가합니다.

예를 들어 요청 비율을 계산하는 기록 규칙을 평가한 다음, 그 메트릭을 사용하여 오류 비율을 계산하는 기록 규칙을 평가하고, 그다음 오류 비율을 쿼리하는 경보 규칙을 평가할 수 있습니다.

시퀀스의 `spec.trigger.interval`은 시퀀스에 있는 모든 규칙의 평가 간격을 설정하며, 규칙이 시퀀스에 속해 있는 동안 각 규칙의 개별 간격을 재정의합니다. 각 규칙의 쿼리, 표현식, 기타 설정은 계속 별도로 관리합니다.

시퀀스 밖의 규칙은 기존 평가 동작을 유지합니다. 시퀀스는 범용 구성 그룹이 아니라 평가 순서를 정의합니다.

평가 순서는 앞선 규칙이 새 데이터를 생성한다고 보장하지 않습니다. Grafana는 기록 규칙이 실패하거나 데이터를 반환하지 않더라도 다음 규칙으로 계속 진행합니다. 종속된 규칙은 쿼리와 대상 데이터 소스에 따라 이전 데이터를 쿼리하거나 데이터를 받지 못할 수 있습니다. 이에 맞게 오류 및 데이터 없음 처리를 설정하세요.

기록 규칙이 성공하더라도 샘플을 즉시 쿼리할 수 없을 수 있습니다. Grafana는 쓰기 요청이 완료될 때까지 기다리지만 다음 규칙을 평가하기 전에 대상 데이터 소스가 샘플을 반환할 수 있는지 확인하지 않습니다. 시퀀스는 쓰기 후 읽기 일관성이 아니라 평가 순서를 보장합니다.

## API로 시퀀스 만들기

규칙을 이름으로 참조하는 `RuleSequence` 리소스를 만듭니다. 경보 규칙과 기록 규칙에는 규칙 UID에 해당하는 각 리소스의 `metadata.name`을 사용합니다.

`Content-Type: application/json` 헤더와 다음 본문을 사용하여 `/apis/rules.alerting.grafana.app/v0alpha1/namespaces/{namespace}/rulesequences`로 `POST` 요청을 보냅니다.

```json
{
  "apiVersion": "rules.alerting.grafana.app/v0alpha1",
  "kind": "RuleSequence",
  "metadata": {
    "name": "request-error-sequence",
    "namespace": "<NAMESPACE>",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "trigger": {
      "interval": "1m"
    },
    "recordingRules": [{ "name": "<REQUEST_RATE_RULE_UID>" }, { "name": "<ERROR_RATIO_RULE_UID>" }],
    "alertingRules": [{ "name": "<ALERT_RULE_UID>" }]
  }
}
```

자리 표시자를 다음 값으로 바꾸세요.

- **`<NAMESPACE>`:** 요청 경로와 본문 모두에 Grafana 인스턴스의 네임스페이스를 사용합니다. 네임스페이스 형식은 [Grafana의 API 구조](../../developer-resources/api-reference/http-api/apis.md#namespace-namespace)를 참고하세요.
- **`<FOLDER_UID>`:** 참조된 모든 규칙이 있는 폴더의 UID를 사용합니다.
- **`<REQUEST_RATE_RULE_UID>`:** 요청 비율을 계산하는 기록 규칙의 UID를 사용합니다.
- **`<ERROR_RATIO_RULE_UID>`:** 요청 비율 메트릭을 쿼리하여 오류 비율을 계산하는 기록 규칙의 UID를 사용합니다.
- **`<ALERT_RULE_UID>`:** 오류 비율 메트릭을 쿼리하는 경보 규칙의 UID를 사용합니다.

이 예제는 1분마다 세 규칙을 그 순서대로 평가합니다. 앞선 기록 규칙이 생성한 메트릭을 쿼리하도록 종속된 규칙을 설정하세요. 시퀀스에 규칙을 추가해도 쿼리가 변경되거나 다른 규칙의 출력에 자동으로 연결되지는 않습니다.

시퀀스를 조회하려면 `/apis/rules.alerting.grafana.app/v0alpha1/namespaces/{namespace}/rulesequences/{name}`으로 `GET` 요청을 보냅니다. 이 예제에서는 `{name}`으로 `request-error-sequence`를 사용합니다.

## Terraform으로 시퀀스 만들기

`grafana_apps_rules_rulesequence_v0alpha1` 리소스를 사용하여 Terraform에서 시퀀스를 관리합니다. `metadata.folder_uid`를 규칙이 있는 폴더로 설정하고 `spec.recording_rules`와 `spec.alerting_rules`에서 규칙의 UID를 참조합니다.

전체 예제와 리소스 필드는 [grafana_apps_rules_rulesequence_v0alpha1](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/apps_rules_rulesequence_v0alpha1)을 참고하세요.

## 시퀀스 업데이트 또는 제거하기

API를 통해 순서, 구성원 또는 간격을 변경하려면 현재 시퀀스를 조회하고 업데이트된 리소스를 `PUT` 요청으로 `/apis/rules.alerting.grafana.app/v0alpha1/namespaces/{namespace}/rulesequences/{name}`에 보냅니다. 응답의 `metadata.resourceVersion`을 유지하세요.

시퀀스를 제거하려면 `/apis/rules.alerting.grafana.app/v0alpha1/namespaces/{namespace}/rulesequences/{name}`으로 `DELETE` 요청을 보냅니다. 시퀀스를 삭제해도 시퀀스가 참조하는 규칙은 삭제되지 않습니다.

Grafana가 변경 사항을 반영하면 시퀀스에서 제거된 규칙은 저장된 평가 간격과 그룹 설정으로 돌아갑니다.

Terraform으로 시퀀스를 관리하는 경우 대신 Terraform 설정에서 시퀀스를 업데이트하거나 제거하세요.

## 시퀀스 제약 조건

시퀀스를 만들거나 업데이트할 때 다음 제약 조건을 따르세요.

- **기록 규칙:** 기록 규칙을 하나 이상 포함합니다. 경보 규칙은 선택 사항입니다.
- **폴더:** 시퀀스와 참조된 모든 규칙을 같은 폴더에 둡니다.
- **구성원:** 각 규칙을 한 번만 참조합니다. 규칙은 하나의 시퀀스에만 속할 수 있습니다.
- **규칙 변경:** 규칙을 삭제하거나 다른 폴더로 옮기기 전에 시퀀스에서 제거합니다.
- **간격:** 인스턴스의 기본 평가 간격의 정수배인 양수 간격을 사용합니다. 예를 들어 기본 간격이 `10s`이면 `10s`, `30s` 또는 `1m`은 사용할 수 있지만 `15s`는 사용할 수 없습니다. API는 유효하지 않은 간격을 조정하지 않고 거부합니다.
- **자체 관리형 평가 지터:** Grafana OSS와 Enterprise에서 규칙 시퀀스를 사용할 때는 `jitterAlertRulesWithinGroups` 기능 토글을 비활성화된 상태로 유지합니다. 이 토글은 순차 평가를 비활성화하며 기본적으로 비활성화되어 있습니다.

## 관련 자료

기록 규칙과 평가 동작에 대한 자세한 정보는 다음 리소스를 참고하세요.

- [Grafana 관리형 기록 규칙 만들기](create-recording-rules/create-grafana-managed-recording-rules.md)
- [그룹 안에서 규칙이 평가되는 방식](../fundamentals/alert-rule-evaluation/evaluation-within-a-group.md)
