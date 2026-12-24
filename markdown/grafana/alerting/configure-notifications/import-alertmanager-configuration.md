<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/import-alertmanager-configuration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Alertmanager 설정을 Grafana 관리형 알림으로 가져오기

기존 Prometheus 또는 Mimir Alertmanager 설정을 Grafana 경보로 가져올 수 있습니다. Grafana는 가져온 수신기를 Mimir Alertmanager v0 통합으로 실행하고, 설정을 수신 지점, 알림 정책 트리, 알림 템플릿, 시간 간격, 억제 규칙 같은 Grafana 알림 리소스로 표시합니다. 알림 설정은 Grafana에서 운영합니다.

가져오기는 안전한 작업입니다. 소스 Alertmanager는 설정을 유지하며 Grafana는 소스에 다시 쓰지 않습니다.

가져오기는 두 단계로 진행됩니다.

- **스테이징(Stage)**: Grafana는 가져온 설정을 자체 단위로 유지하고 런타임에 Grafana 리소스와 결합합니다.
- **승격(Promote)**: Grafana는 가져온 설정을 Grafana 설정에 영구적으로 병합합니다. 가져온 모든 리소스는 편집 가능한 일반 Grafana 리소스가 되며, 더 이상 한 번의 작업으로 가져오기를 되돌릴 수 없습니다.

Grafana는 스테이징된 설정을 별도로 유지하므로 리소스별로 처리하는 대신 한꺼번에 되돌리거나 다시 가져올 수 있습니다. 해당 리소스는 읽기 전용이며 어떤 Grafana 리소스도 참조할 수 없습니다. 가져온 정책 트리는 예외로, 경보 규칙이 이름으로 라우팅할 수 있습니다. 규칙이 라우팅하기 전까지 기존 알림은 변경되지 않습니다.

!!! note

    가져오기 API는 기본적으로 비활성화된 `alertingImportAlertmanagerAPI` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)로 제어됩니다. 사용자 인터페이스는 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/#public-preview) 상태이며 역시 기본적으로 비활성화된 `alertingMigrationWizardUI`로 제어됩니다. Grafana Cloud에서 사용자 인터페이스를 활성화하려면 Support에 문의하세요.

## 시작하기 전에

Alertmanager 설정을 가져오기 전에 다음이 있는지 확인하세요.

- **Grafana가 읽을 수 있는 소스**: 템플릿 파일이 있는 설정 YAML 파일 또는 설정된 Mimir Alertmanager 데이터 소스입니다. Prometheus Alertmanager 데이터 소스는 지원되지 않습니다.
- **권한**: 가져오기를 만들고, 읽고, 업데이트하고, 삭제하려면 해당하는 범위가 지정된 Alertmanager 가져오기 권한이 필요합니다. 가져오기를 승격하려면 가져오기에 대한 읽기 및 삭제 권한, 수신 지점과 알림 정책 트리에 대한 만들기 권한, 설정에 있는 알림 템플릿, 시간 간격, 억제 규칙에 대한 쓰기 권한이 필요합니다. Admin 역할에는 기본적으로 이러한 권한이 있습니다. 자세한 내용은 [RBAC 권한](../../administration/roles-and-permissions/access-control/index.md)을 참고하세요.

모든 Alertmanager 설정을 그대로 가져올 수 있는 것은 아닙니다. 시작하기 전에 [제한 사항](#limitations)을 참고하세요.

## 작동 방식

Grafana는 [지원되는 버전](#limitations)의 설정을 있는 그대로 가져와 소스 Alertmanager와 같은 방식으로 평가합니다. Grafana가 수신기를 네이티브 Grafana 통합으로 다시 작성하지 않고 Mimir 호환 통합으로 실행하므로, 수신기는 Alertmanager 필드를 유지하고 같은 로직과 메시지 형식으로 알림을 보냅니다.

Mimir 호환 통합은 [알림의 이미지](template-notifications/images-in-notifications.md)처럼 네이티브 Grafana 통합이 추가로 제공하는 기능을 제공하지 않습니다. 이러한 기능을 사용하려면 가져오기를 승격한 다음 수신 지점을 Grafana 수신 지점으로 다시 구성하세요.

### 가져오는 항목

Grafana는 수신기, 라우팅 트리, 템플릿 파일, 시간 간격, 억제 규칙 등 설정의 모든 필드를 가져옵니다. [이름 충돌](#name-conflicts)에서 설명하는 이름 변경을 제외하고 필드는 이름과 값을 유지합니다. `time_intervals`와 사용 중단된 `mute_time_intervals`는 모두 시간 간격이 됩니다.

`global` 섹션은 자체 위치가 없는 유일한 부분입니다. Grafana는 설정을 파싱할 때 그 값을 해당 값에 의존하는 각 통합의 설정으로 해석하므로 전역으로 설정한 기본값이 계속 적용됩니다.

### 라우팅

Grafana는 가져온 라우팅 트리를 기본 알림 정책 및 다른 이름이 지정된 정책 트리와 함께 자체 이름이 지정된 정책 트리로 추가합니다. 경보 규칙이 이름으로 라우팅할 때만 경보가 이 트리에 도달합니다. 그러면 가져온 트리 안의 매처가 소스 Alertmanager에서와 같은 방식으로 해당 경보를 라우팅합니다. 두 개 이상의 정책 트리를 제공하는 방법에 대한 자세한 내용은 [여러 알림 정책 관리하기](create-notification-policy.md#manage-multiple-notification-policy-trees)를 참고하세요.

가져온 루트 라우트에 `group_wait`, `group_interval` 또는 `repeat_interval`이 설정되어 있지 않으면 Grafana는 [기본 알림 타이밍 값](create-notification-policy.md#edit-the-default-notification-policy)을 사용합니다.

가져올 때 트리 이름을 선택합니다. 이 이름은 가져오기의 식별자이기도 하므로 `mimir-prod`처럼 알아볼 수 있는 이름을 선택하세요. 이름은 `default`이거나 다른 이름이 지정된 정책 트리와 같을 수 없습니다. 유효한 DNS 하위 도메인 이름이어야 하며 길이가 제한됩니다. 자세한 내용은 [제한 사항](#limitations)을 참고하세요.

### 이름 충돌

수신 지점, 시간 간격, 알림 템플릿은 이름으로 식별되며, 가져온 설정이 이미 있는 이름을 재사용할 수 있습니다. Grafana는 실패하거나 덮어쓰는 대신 들어오는 리소스의 이름을 변경합니다.

1. Grafana는 이름에 `_`와 가져오기 식별자를 추가합니다. 예를 들어 `default`는 `default_mimir-prod`가 됩니다.
1. 그 이름도 사용 중이면 Grafana는 숫자를 추가합니다. 예를 들면 `default_mimir-prod_01`입니다.

이름이 변경된 리소스에 대한 모든 참조는 가져온 설정 전체에서 업데이트되므로 라우팅은 계속 올바른 수신 지점을 가리킵니다.

템플릿은 충돌을 다르게 계산합니다. 가져온 템플릿은 같은 이름의 Grafana 관리형 템플릿과는 절대 충돌하지 않으며 다른 가져온 설정의 템플릿과만 충돌합니다. 자세한 내용은 [제한 사항](#limitations)을 참고하세요.

### 스테이징된 리소스는 읽기 전용

가져오기가 스테이징된 동안 해당 리소스는 Grafana 경보 사용자 인터페이스와 알림 API에 **Imported** 상태로 표시되며 개별적으로 편집하거나 삭제할 수 없습니다. 사용 중단된 프로비저닝 API는 예외로, 이 리소스를 전혀 반환하지 않습니다.

또한 Grafana 리소스에서 가져온 리소스를 참조할 수 없습니다. 예를 들어 Grafana 알림 정책에서 가져온 수신 지점을 선택할 수 없습니다. 가져온 정책 트리는 예외로, 가져오기가 스테이징된 동안 경보 규칙이 이름으로 라우팅할 수 있습니다.

가져온 리소스를 편집하고 참조할 수 있게 하려면 가져오기를 승격하세요.

### 한 번에 하나의 가져오기

Grafana는 조직당 하나의 가져온 설정을 저장합니다. 다른 설정을 스테이징하기 전에 기존 설정을 승격하거나 되돌리세요. 가져오는 동안 기존 설정을 명시적으로 교체할 수도 있습니다.

## Grafana 경보 사용자 인터페이스로 가져오기

Grafana 경보 사용자 인터페이스는 하나의 흐름에서 알림 설정과 규칙을 가져옵니다. `alertingMigrationWizardUI` [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md)이 필요합니다. 알림 설정을 가져오려면 `alertingImportAlertmanagerAPI` 기능 토글도 필요합니다. 이 토글이 없으면 알림 설정 단계를 사용할 수 없으며 규칙만 가져올 수 있습니다.

가져오기 마법사는 Grafana 경보 설정의 **Import** 탭에 있으며 조직 관리자 역할이 필요합니다.

1. **Alerting** > **Settings**로 이동합니다.
1. **Import** 탭을 클릭합니다.
1. **Import notification configuration** 단계에서 **Import source**를 선택합니다.
    - **YAML file**은 설정 파일을 업로드합니다. 선택적으로 설정이 참조하는 템플릿 파일을 업로드합니다. 각 파일은 파일 이름을 딴 템플릿으로 가져옵니다.
    - **Data source**는 설정된 Alertmanager 데이터 소스에서 설정을 읽습니다.
1. **Policy tree name**을 입력합니다.

    양식을 작성하는 동안 Grafana가 설정의 유효성을 검사하고 충돌을 보고합니다. 양식에는 가져오기 전에 Grafana가 이름을 변경하는 리소스가 나열됩니다.

1. **Continue**를 클릭합니다. **Rules** 단계에서 [규칙 가져오기](../alerting-rules/alerting-migration.md)를 설정하거나 **Skip**을 클릭합니다.
1. 요약을 검토한 다음 **Start import**를 클릭합니다.

설정이 이미 스테이징된 경우 **Import notification configuration** 단계에는 가져오기 양식 대신 해당 설정이 표시됩니다. 다른 설정을 가져오기 전에 [승격하거나 되돌리거나](#review-promote-or-revert-a-staged-configuration), **Continue**를 클릭하여 규칙만 가져오세요.

## Alertmanager 설정 자동 동기화하기

자동 동기화는 스테이징된 알림 설정을 Mimir 또는 Cortex Alertmanager 데이터 소스와 함께 최신 상태로 유지합니다. Grafana는 주기적으로 소스 설정을 읽고 소스에 다시 쓰지 않으면서 스테이징된 리소스에 변경 사항을 적용합니다. 자동 동기화는 경보 규칙을 가져오거나 동기화하지 않습니다.

!!! note

    `alerting.syncExternalAlertmanager` 기능 토글은 기본적으로 비활성화되어 있으며 활성화하면 Grafana를 재시작해야 합니다. **Settings** > **Import**에 접근하려면 `alertingMigrationWizardUI`와 `alertingImportAlertmanagerAPI`도 활성화하세요.

### 자동 동기화 활성화하기

시작하기 전에 Mimir 또는 Cortex Alertmanager 데이터 소스를 설정하세요. 자동 동기화는 이러한 데이터 소스만 지원합니다. 식별자가 다른 스테이징된 설정이 이미 있으면 먼저 승격하거나 되돌리세요.

범위가 `configs:uid:default`인 다음 권한이 필요합니다.

- 설정과 동기화 상태를 읽기 위한 `notifications.alerting.grafana.app/configs:get`.
- 자동 동기화를 활성화하거나 비활성화하기 위한 `notifications.alerting.grafana.app/configs:update`.

조직 관리자에게는 기본적으로 이러한 권한이 있습니다. [RBAC](../../administration/roles-and-permissions/access-control/index.md)를 통해 부여할 수도 있습니다.

1. **Alerting** > **Settings**로 이동합니다.
1. **Import** 탭을 클릭합니다.
1. **Import notification configuration** 단계에서 **Import source**로 **Data source**를 선택한 다음 Alertmanager 데이터 소스를 선택합니다.
1. **Auto-sync**를 선택합니다.
1. **Continue**를 클릭합니다. 규칙 가져오기를 설정하거나 **Skip**을 클릭합니다.
1. 요약을 검토한 다음 **Enable auto-sync**를 클릭합니다.

Grafana는 가져오기와 가져오기가 만드는 알림 정책 트리의 이름을 데이터 소스에 따라 지정합니다. 예를 들어 **Mimir Prod**라는 데이터 소스의 경우 `mimir-prod`입니다. Grafana는 이름을 40자로 자릅니다. 정책 트리가 이미 그 이름을 사용하거나 이름이 기본 정책용으로 예약된 경우 동기화는 `identifier_taken`으로 실패하고 아무것도 가져오지 않습니다. 데이터 소스나 정책 트리의 이름을 변경하세요. 그러면 다음 동기화가 계속됩니다. 나중에 데이터 소스의 이름을 변경해도 이 이름은 바뀌지 않습니다. 이 이름 지정 방식 이전에 동기화를 시작한 설정은 대신 데이터 소스 UID를 사용합니다. 가져온 리소스는 스테이징된 동안 읽기 전용으로 유지됩니다. 가져온 정책 트리를 통해 알림을 보내려면 Grafana 관리형 경보 규칙을 해당 트리로 라우팅하세요.

자동 동기화를 활성화하면 **Import notification configuration** 단계에 데이터 소스, 동기화 상태, 마지막 동기화 시도의 오류가 동기화가 스테이징한 리소스와 함께 하나의 카드에 표시됩니다. Grafana가 업데이트를 가져오거나 검증할 수 없으면 마지막으로 성공한 동기화의 설정을 유지합니다.

자동 동기화가 활성화된 동안에는 다른 데이터 소스를 선택할 수 없습니다. 다른 데이터 소스에서 동기화하려면 자동 동기화를 비활성화하고, 스테이징된 설정을 승격하거나 되돌린 다음, 새 데이터 소스를 선택하세요.

### 자동 동기화 중지 또는 설정 승격하기

자동 동기화가 설정된 동안에는 다른 알림 설정을 수동으로 가져올 수 없으며, 사용자 인터페이스는 동기화로 관리되는 설정의 **Revert**를 숨깁니다. 규칙은 계속 가져올 수 있습니다. **Import notification configuration** 단계에는 동기화된 설정과 동기화 상태가 표시됩니다. **Continue**를 클릭하여 규칙 가져오기로 이동하세요.

동기화를 중지하려면 스테이징된 설정에서 **Disable sync**를 클릭하고 확인합니다. 동기화를 비활성화해도 스테이징된 설정은 삭제되지 않습니다. 그런 다음 [검토하거나, 승격하거나, 되돌릴](#review-promote-or-revert-a-staged-configuration) 수 있습니다.

[동기화로 관리되는 설정을 승격](#promote-a-staged-configuration)하면 해당 데이터 소스로부터의 동기화가 중지됩니다.

스테이징된 설정에 **Managed by operator**가 표시되면 사용자 인터페이스를 통해 설정을 변경할 수 없습니다. Grafana Cloud에서 자동 동기화를 변경하거나 비활성화하려면 Support에 문의하세요.

## API로 가져오기

Alertmanager 가져오기 엔드포인트는 [Mimir Alertmanager HTTP API](https://grafana.com/docs/mimir/latest/references/http-api/#alertmanager)와 호환되므로 `mimirtool`이나 일반 HTTP 요청을 사용할 수 있습니다.

이 엔드포인트에서 가져오기는 식별자로 지정되며, 식별자는 `X-Grafana-Alerting-Config-Identifier` 헤더로 설정하고 기본값은 `imported`입니다.

| 메서드 | 엔드포인트 | 요약 |
| ------ | ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| POST | `/api/convert/api/v1/alerts` | Alertmanager 설정을 가져오고 선택적으로 같은 요청에서 승격합니다. |
| GET | `/api/convert/api/v1/alerts` | 스테이징된 설정을 조회합니다. 시크릿은 마스킹됩니다. |
| DELETE | `/api/convert/api/v1/alerts` | 스테이징된 설정을 삭제합니다. Grafana 설정은 영향을 받지 않습니다. |
| POST | `/api/convert/api/v1/alerts/{Identifier}/promote` | 스테이징된 설정을 Grafana 설정으로 승격합니다. |

`POST` 엔드포인트는 YAML과 JSON을 받습니다. 미디어 유형을 지정하지 않으면 YAML로 간주합니다. 요청 본문은 Mimir Alertmanager 설정 API와 같은 형태입니다.

```yaml
template_files:
  default.tmpl: '{{ define "custom" }}Custom message{{ end }}'
alertmanager_config: |
  route:
    receiver: webhook
  receivers:
    - name: webhook
      webhook_configs:
        - url: 'https://example.com/webhook'
```

### 설정 유효성 검사 오류

Grafana는 제출된 Alertmanager 설정을 스테이징하거나 승격하기 전에 유효성을 검사합니다. 유효성 검사는 엄격합니다.

- Grafana는 알 수 없는 필드가 포함된 설정에서 해당 필드를 무시하지 않고 설정을 거부합니다. 단일 오류 응답이 여러 개의 알 수 없는 필드를 보고할 수 있습니다.
- Grafana는 지원되지 않는 통합 유형을 거부합니다. 오류 응답은 `*_configs` 필드처럼 지원되지 않는 통합 설정 필드를 식별합니다.
- 오류 응답은 문제가 되는 필드나 통합 유형을 식별하며, 사용할 수 있는 경우 YAML 줄 번호를 포함합니다.

예를 들어 다음 설정에는 알 수 없는 이메일 필드와 지원되지 않는 통합 유형이 포함되어 있습니다.

```yaml
route:
  receiver: email
receivers:
  - name: email
    email_configs:
      - to: alerts@example.com
        typo_field: value
    foo_configs: [{}]
```

오류 메시지는 두 문제를 모두 보고합니다.

```text
yaml: unmarshal errors:
  line 7: field typo_field not found in type config.plain
  line 8: field foo_configs not found in type config.plain
```

Alertmanager는 설정을 파싱하는 동안 의미 유효성 검사도 수행합니다. 따라서 알 수 없는 필드에 대한 오류보다 의미 유효성 검사 오류가 먼저 나타날 수 있습니다. 보고된 오류를 수정하고 설정을 다시 제출하여 남은 오류를 찾으세요.

유효성 검사가 실패하면 Grafana는 제출된 설정을 스테이징하거나 승격하지 않습니다. 기존의 스테이징된 설정과 활성 설정은 변경되지 않습니다. 지원되는 필드와 통합 유형을 사용하는 유효한 설정은 이전과 같이 계속 가져옵니다.

가져오기가 성공하면 병합 결과를 반환합니다.

```json
{
  "status": "success",
  "stats": {
    "added_route": "mimir-prod",
    "added_receivers": ["webhook"],
    "added_templates": ["default.tmpl"]
  }
}
```

### 자동 동기화를 설정하고 상태 읽기

자동 동기화는 전용 알림 설정 API를 사용합니다. [자동 동기화 권한](#enable-auto-sync)이 있는 자격 증명을 사용하세요.

!!! note

    이 API를 사용하기 전에 `alerting.syncExternalAlertmanager` 기능 토글을 활성화하세요. 사용 가능 여부와 재시작 요구 사항은 [Alertmanager 설정 자동 동기화하기](#auto-sync-an-alertmanager-configuration)를 참고하세요.

이 설정은 `default`라는 조직별 리소스입니다. Grafana가 자동으로 만듭니다.

`GET /apis/notifications.alerting.grafana.app/v0alpha1/namespaces/{namespace}/configs/default`로 설정과 상태를 읽습니다.

```sh
curl \
  -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  "<GRAFANA_BASE_URL>/apis/notifications.alerting.grafana.app/v0alpha1/namespaces/<NAMESPACE>/configs/default"
```

이 예제에서 다음 자리 표시자를 바꾸세요.

- `<GRAFANA_BASE_URL>`: Grafana 인스턴스의 기본 URL입니다.
- `<SERVICE_ACCOUNT_TOKEN>`: 필요한 설정 권한이 있는 서비스 계정 토큰입니다.
- `<NAMESPACE>`: Grafana 조직의 API 네임스페이스입니다.
- `<DATASOURCE_UID>`: 동기화할 Mimir 또는 Cortex Alertmanager 데이터 소스의 UID입니다.

`PATCH /apis/notifications.alerting.grafana.app/v0alpha1/namespaces/{namespace}/configs/default`로 자동 동기화를 활성화합니다. JSON 패치로 `spec.externalAlertmanagerSync.datasourceUid`를 설정합니다.

```sh
curl -X PATCH \
  -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  -H "Content-Type: application/json-patch+json" \
  "<GRAFANA_BASE_URL>/apis/notifications.alerting.grafana.app/v0alpha1/namespaces/<NAMESPACE>/configs/default" \
  --data '[{"op":"add","path":"/spec/externalAlertmanagerSync","value":{"datasourceUid":"<DATASOURCE_UID>"}}]'
```

패치가 성공하면 설정이 저장되지만 첫 번째 동기화가 완료되었다는 의미는 아닙니다. 리소스를 다시 읽어 다음 상태 필드를 살펴보세요.

- `status.externalAlertmanagerSync.datasourceUid`: 마지막 동기화 시도에 사용된 데이터 소스 UID입니다.
- `status.externalAlertmanagerSync.origin`: 소스가 API를 통해 설정되었는지 또는 운영자가 관리하는지를 나타냅니다. Grafana Cloud에서 운영자가 관리하는 소스를 변경하거나 비활성화하려면 Support에 문의하세요.
- `status.conditions`: `type`이 `ExternalAlertmanagerSynced`로 설정된 조건을 찾습니다. `status`는 동기화가 성공하면 `True`, 시도가 실패하면 `False`, 동기화가 설정되지 않은 경우 `Unknown`입니다. 자세한 내용은 `reason`과 `message`를 읽으세요. `MergeCommitted` 이유는 설정이 승격되었고 동기화가 중지되었음을 의미합니다.

상태 업데이트는 비동기적이며 설정 변경보다 늦을 수 있습니다.

API로 설정한 동기화를 비활성화하려면 같은 PATCH 엔드포인트로 설정을 지웁니다.

```sh
curl -X PATCH \
  -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  -H "Content-Type: application/json-patch+json" \
  "<GRAFANA_BASE_URL>/apis/notifications.alerting.grafana.app/v0alpha1/namespaces/<NAMESPACE>/configs/default" \
  --data '[{"op":"add","path":"/spec/externalAlertmanagerSync","value":{}}]'
```

설정을 지우면 이후의 동기화가 중지되지만 스테이징된 알림 리소스는 삭제되지 않습니다. 운영자가 관리하는 소스는 재정의하지 않습니다. 상태를 다시 읽어 동기화가 더 이상 설정되어 있지 않은지 확인하세요. `default` 설정 리소스를 삭제하거나 상태를 쓰지 마세요. Grafana가 수명 주기와 상태를 모두 관리합니다.

### 선택적 헤더

더 세밀하게 가져오기를 제어하려면 다음 헤더를 사용하세요.

#### `X-Grafana-Alerting-Config-Identifier`

가져오기의 식별자이며, 가져오기가 만드는 알림 정책 트리의 이름이기도 합니다. 소문자 영숫자, `-`, `.`만 사용하는 최대 40자의 유효한 DNS 하위 도메인 이름이어야 합니다. 기본값은 `imported`입니다.

#### `X-Grafana-Alerting-Dry-Run`

아무것도 저장하지 않고 설정의 유효성을 검사하고 병합 결과를 보고하려면 `true`로 설정합니다. 가져오기 전에 이름 변경을 미리 보는 데 사용하세요.

#### `X-Grafana-Alerting-Promote`

설정을 스테이징하는 대신 같은 요청에서 승격하려면 `true`로 설정합니다. `X-Grafana-Alerting-Dry-Run`과 결합하면 승격이 실제 설정에 무엇을 병합하는지 미리 볼 수 있습니다.

#### `X-Grafana-Alerting-Config-Force-Replace`

식별자가 다른 기존 스테이징된 설정을 교체하려면 `true`로 설정합니다. 이 헤더가 없으면 두 번째 설정을 가져올 때 실패합니다.

### `mimirtool`

`mimirtool alertmanager load`를 사용하여 설정과 템플릿 파일을 가져옵니다.

```bash
MIMIR_ADDRESS=<GRAFANA_BASE_URL>/api/convert/ \
MIMIR_AUTH_TOKEN=<SERVICE_ACCOUNT_TOKEN> \
MIMIR_TENANT_ID=1 \
mimirtool alertmanager load alertmanager.yaml default.tmpl \
  --extra-headers "X-Grafana-Alerting-Config-Identifier=mimir-prod"
```

다음 자리 표시자를 바꾸세요.

- `<GRAFANA_BASE_URL>`: Grafana 인스턴스의 기본 URL입니다.
- `<SERVICE_ACCOUNT_TOKEN>`: 알림 리소스를 가져올 권한이 있는 서비스 계정 토큰입니다.

주소가 `<GRAFANA_BASE_URL>/api/convert/`를 가리키면 `mimirtool`은 Mimir 인스턴스가 아니라 Grafana와 통신하므로 `MIMIR_TENANT_ID`는 항상 `1`이어야 합니다.

`mimirtool alertmanager get`과 `mimirtool alertmanager delete`는 같은 방식으로 스테이징된 설정을 읽고 제거합니다.

### 스테이징된 설정 승격하기

이미 스테이징된 설정을 승격하려면 식별자와 함께 승격 엔드포인트를 호출합니다.

```bash
curl -X POST \
  -H "Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>" \
  <GRAFANA_BASE_URL>/api/convert/api/v1/alerts/mimir-prod/promote
```

승격한 뒤에는 스테이징된 설정이 더 이상 존재하지 않습니다. 해당 리소스는 Grafana 설정의 일부입니다. 일반 알림 API와 사용자 인터페이스를 통해 편집할 수 있습니다.

## 스테이징된 설정 검토, 승격 또는 되돌리기

스테이징된 설정은 Grafana 경보 설정에서 관리합니다.

1. **Alerting** > **Settings**로 이동합니다.
1. **Import** 탭을 클릭합니다.

**Import notification configuration** 단계의 **Staged configuration** 섹션에는 가져오기에 포함된 수신 지점, 알림 정책, 템플릿, 시간 간격, 억제 규칙이 나열되며, 승격하기 전에 살펴볼 수 있도록 각 리소스에 대한 링크가 제공됩니다.

가져오기와 가져오기가 추가한 모든 것을 폐기하려면 **Revert**를 클릭합니다. Grafana 설정은 영향을 받지 않습니다. [자동 동기화](#auto-sync-an-alertmanager-configuration)로 관리되는 설정의 경우 되돌리기 전에 자동 동기화를 비활성화하세요. 자동 동기화가 활성화된 동안 사용자 인터페이스는 **Revert**를 숨깁니다. API를 통해 스테이징된 설정을 삭제해도 자동 동기화는 비활성화되지 않습니다. 소스 설정이 변경되거나 Grafana가 재시작되면 Grafana가 설정을 다시 가져올 수 있습니다.

!!! warning

    되돌리면 가져온 알림 정책 트리가 삭제됩니다. 해당 트리로 라우팅하는 경보 규칙은 대상을 잃으며 그 경보는 기본 알림 정책의 루트로 대체됩니다. 되돌리기 전에 이러한 규칙이 다른 곳을 가리키도록 업데이트하세요.

## 제한 사항

Alertmanager 설정을 가져올 때 다음을 고려하세요.

- **Mimir 버전**: Grafana는 Grafana Mimir 3.0.x까지의 알림 설정 가져오기를 지원합니다. 이후 Mimir 버전에서는 가져온 수신기가 지원하지 않는 통합과 필드를 사용할 수 있습니다.
- **Prometheus Alertmanager 버전**: Grafana는 Prometheus Alertmanager v0.27까지의 알림 설정 가져오기를 지원합니다. 이후 버전에는 가져온 수신기가 지원하지 않는 통합과 필드가 추가되었습니다.
- **지원되지 않는 수신기 필드**: 모든 `*_file` 및 `*_ref` 변형을 포함하여 다른 곳에서 값을 읽는 통합 필드는 Grafana에 해당하는 항목이 없습니다. Grafana는 이러한 필드가 포함된 설정을 거부하므로 아무것도 가져오지 않습니다. 대신 일치하는 필드에 값을 인라인으로 제공하고 `_file` 또는 `_ref` 변형을 제거하세요.
- **데이터 소스 지원**: Grafana는 Mimir Alertmanager 데이터 소스에서 설정을 읽습니다. 업스트림 Prometheus Alertmanager는 설정 API를 노출하지 않으므로 해당 데이터 소스는 지원되지 않습니다. 대신 설정 YAML 파일을 가져오세요.
- **전역 설정**: 가져오기를 승격한 뒤에는 `global` 섹션이 더 이상 자체 섹션으로 존재하지 않습니다. Grafana가 그 값을 해당 값에 의존하는 각 통합 설정으로 해석했으므로, 승격된 수신 지점에는 `global`에 대한 참조가 아니라 해석된 값이 들어 있습니다.
- **정책 트리 이름**: 가져오기 식별자이기도 한 가져온 정책 트리의 이름은 소문자 영숫자, `-`, `.`만 사용하는 최대 40자의 유효한 DNS 하위 도메인 이름이어야 합니다.
- **한 번에 하나의 스테이징된 설정**: Grafana는 조직당 하나의 스테이징된 설정을 저장합니다. 다른 설정을 스테이징하기 전에 기존 설정을 승격하거나 되돌리세요. 가져오는 동안 기존 설정을 명시적으로 교체할 수도 있습니다.
- **가져오기 간의 템플릿 이름 충돌**: Grafana는 충돌하는 템플릿 파일의 이름을 변경하지만 해당 파일 안에 정의된 템플릿은 하나의 네임스페이스를 공유합니다. 이전 가져오기가 `X`를 렌더링하는 `default.email`이라는 템플릿을 정의하고, 새 가져오기가 다른 이름의 파일에서 `Y`를 렌더링하는 `default.email`을 다시 정의한다고 가정해 보겠습니다. 어떤 정의가 우선하는지는 결정적이지 않으며 해당 템플릿을 사용하는 모든 수신 지점이 우선한 정의를 사용합니다. 그 결과 이전 가져오기의 수신 지점이 잘못된 내용을 보내기 시작할 수 있습니다. 두 번째 설정을 가져오기 전에 파일 이름뿐만 아니라 정의한 템플릿의 이름도 확인하세요.
- **사용 중단된 프로비저닝 API**: 스테이징된 설정은 사용 중단된 프로비저닝 API에 표시되지 않으며, 이 API는 해당 설정의 수신 지점, 템플릿, 시간 간격을 반환하지 않습니다. 대신 Grafana 경보 알림 API(`notifications.alerting.grafana.app`)를 사용하세요.
- **억제 규칙**: 가져온 억제 규칙은 API를 통해서만 지원됩니다. 이를 만들거나 편집하는 사용자 인터페이스는 없습니다. 자세한 내용은 [억제 규칙 설정하기](inhibition-rules.md)를 참고하세요.

## 다음 단계

알림 설정을 가져온 뒤에는 다음을 수행하세요.

- [데이터 소스 관리형 경보 규칙을 가져오고](../alerting-rules/alerting-migration.md) 가져온 정책 트리를 통해 라우팅합니다.
- 가져온 [수신 지점](manage-contact-points/index.md), [알림 정책](create-notification-policy.md), [템플릿](template-notifications/index.md), [시간 간격](mute-timings.md)을 검토합니다.
