<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/alerting-migration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 관리형 규칙을 Grafana 관리형 규칙으로 가져오기

Mimir, Loki, Prometheus 같은 데이터 소스의 기존 경보 규칙을 Grafana 관리형 경보 규칙으로 변환할 수 있습니다. 이렇게 하면 Grafana 경보를 사용하여 이러한 규칙을 운영하고 관리할 수 있습니다.

이 안내서에서는 데이터 소스 관리형 규칙을 가져오는 두 가지 방법을 설명합니다.

- [Grafana 경보 사용자 인터페이스](#import-rules-with-grafana-alerting)를 사용하여 연결된 데이터 소스나 Prometheus 규칙 YAML 파일에서 규칙을 가져옵니다.

- `mimirtool`과 `cortextool` 같은 [명령줄 도구](#import-rules-with-command-line-tools)를 사용하여 YAML 파일에서 규칙을 가져옵니다.

규칙 가져오기는 안전한 작업입니다. 원래 데이터 소스 관리형 규칙은 원래 위치에 그대로 유지됩니다. 가져오는 동안 규칙은 설정과 동작을 유지하면서 Grafana 관리형 규칙으로 변환됩니다.

워크플로에 가장 적합한 방법을 선택하세요. 모든 경보 규칙을 마이그레이션하기 전에 가져오기 과정을 테스트하고 검증하는 것이 모범 사례입니다.

## 알림 설정 먼저 가져오기

규칙은 알림이 누군가에게 도달해야만 문제를 알려 줍니다. Grafana 관리형 규칙은 데이터 소스 관리형 규칙이 사용하던 Alertmanager가 아니라 Grafana Alertmanager를 통해 라우팅되므로, 가져온 규칙은 Grafana에 이미 있는 수신 지점과 알림 정책을 통해 알림을 보냅니다.

규칙을 가져오기 전에 [Alertmanager 설정을 가져오는 것](../configure-notifications/import-alertmanager-configuration.md)을 고려하세요. Grafana는 설정을 있는 그대로 가져와 Prometheus 또는 Mimir Alertmanager와 같은 방식으로 실행합니다. 그런 다음 가져온 정책 트리를 통해 가져온 규칙을 라우팅할 수 있습니다.

## 작동 방식

어떤 가져오기 방법을 사용하든 데이터 소스 관리형 규칙은 Grafana 관리형 규칙으로 다른 폴더에 복사됩니다.

원래 데이터 소스 관리형 규칙은 원래 위치에 그대로 유지됩니다.

복사된 규칙은 동등한 Grafana 관리형 기능을 사용하여 동작을 유지하면서 Grafana 관리형 규칙으로 변환됩니다. 변환 중에 다음 설정이 적용됩니다.

- **고유한 UID**

    새로 만든 규칙에는 고유한 UID가 할당됩니다.
    UID가 자동 생성되지 않게 하려면 `__grafana_alert_rule_uid__` 레이블을 사용하여 지정할 수 있습니다.
    Grafana는 이 레이블을 UID를 설정하는 데만 사용하며 가져온 규칙의 레이블에는 추가하지 않습니다.

- **쿼리 오프셋**

    각 규칙에 쿼리 오프셋이 적용됩니다. 예를 들어 `1m` 오프셋은 쿼리의 시간 범위를 `To: now-1m`으로 조정합니다.

    규칙 쿼리 오프셋은 규칙 그룹 설정의 `query_offset` 값에서 가져옵니다. 비어 있으면 기본적으로 `1m`인 [`rule_query_offset` 설정](../../setup-grafana/configure-grafana/index.md#rule_query_offset)을 기본값으로 사용합니다.

- **규칙 쿼리 변환**

    경보 규칙의 경우 Prometheus의 데이터 없음 동작을 유지하기 위해 `prometheus_math` 및 `threshold` 표현식을 추가하여 `query`가 데이터를 반환하지 않을 때 경보가 **Normal** 상태로 유지되게 합니다.

- **Missing series evaluations to resolve**

    Prometheus의 경보 제거 동작을 재현하기 위해 [Missing series evaluations to resolve](../fundamentals/alert-rule-evaluation/stale-alert-instances.md#configure-missing-series-evaluations-to-resolve) 설정이 `1`로 설정됩니다.

- **규칙 그룹 레이블**

    규칙 그룹 수준에서 정의된 레이블은 그룹 안의 가져온 각 규칙에 레이블로 추가됩니다.

- **순차 평가**

    가져온 규칙은 Prometheus 동작과 마찬가지로 각 규칙 그룹 안에서 순차적으로 평가됩니다. 이는 평가 순서가 강제되지 않는 네이티브 Grafana 관리형 경보 규칙과 다릅니다. 자세한 내용은 [평가 전략](../fundamentals/alert-rule-evaluation/index.md)을 참고하세요.

- **기능 호환성**

    규칙 그룹 `limit` 옵션과 경보 규칙 템플릿 안의 `query` 함수는 현재 Grafana 관리형 규칙에서 지원되지 않습니다. `limit` 옵션이 있으면 가져오기가 실패합니다. 하지만 템플릿에 `query`가 있는 규칙은 가져옵니다.

!!! note

    레이블 `__grafana_origin`이 있는 규칙은 규칙 가져오기에 포함되지 않습니다. 이러한 규칙은 일반적으로 **Kubernetes Monitoring**, **Synthetic Monitoring**, 기타 **Grafana 플러그인** 같은 앱이 만듭니다.

## Grafana 경보로 규칙 가져오기

Grafana 경보 사용자 인터페이스를 사용하여 다음 소스에서 규칙을 가져올 수 있습니다.

- ruler API가 활성화된 연결된 Mimir 및 Loki 데이터 소스
- Prometheus YAML 규칙 파일

이 방법으로 가져온 규칙은 사용자 인터페이스에서 편집할 수 있습니다. 일반 Grafana 관리형 규칙과 마찬가지로 나중에 프로비저닝용으로 내보낼 수 있습니다.

#### 시작하기 전에

Grafana 경보를 사용하여 규칙을 마이그레이션하려면 다음 [RBAC 권한](../../administration/roles-and-permissions/access-control/index.md)이 필요합니다.

- **Alerting**: `Rules Writer`, `Set provisioning status`.
- **Datasources**: `Reader`.
- **Folders**: `Creator`.

    폴더 권한은 선택 사항이며 대상 네임스페이스용 새 폴더를 만들려는 경우에만 필요합니다. 계정에 네임스페이스를 볼 권한이 없으면 도구가 새 네임스페이스를 만듭니다.

!!! note

    `alertingMigrationWizardUI` 기능 토글이 활성화되면 가져오기 마법사가 **Import to Grafana-managed rules** 페이지를 대체합니다. 마법사로 규칙을 가져오려면 **Alerting** > **Alert rules**로 이동하여 **More** > **Import alert rules**를 클릭합니다. 그러면 Grafana 경보 설정의 **Import** 탭에 있는 마법사의 **Rules** 단계가 열리며, 이 탭에는 조직 관리자 역할이 필요합니다. 자세한 정보는 [Grafana 경보 사용자 인터페이스로 가져오기](../configure-notifications/import-alertmanager-configuration.md#import-with-the-grafana-alerting-user-interface)를 참고하세요.

데이터 소스 관리형 경보 규칙을 Grafana 관리형 경보로 변환하려면 다음과 같이 합니다.

1. **Alerting > Alert rules**로 이동합니다.

2. 데이터 소스 관리형 경보 규칙 섹션으로 이동하여 **Import to Grafana-managed rules**를 클릭합니다.

3. 규칙을 가져올 **Import source**를 선택합니다.
    - ruler API가 활성화된 연결된 Mimir 또는 Loki 데이터 소스에서 규칙을 가져오려면 **Existing data source-managed rules**를 선택합니다.
    - Prometheus YAML 규칙 파일을 업로드하여 규칙을 가져오려면 **Prometheus YAML file**을 선택합니다.

4. **Data source** 드롭다운에서 가져온 경보 규칙이 쿼리할 데이터 소스를 선택합니다.

5. (선택 사항) Additional settings에서 대상 폴더를 선택하거나 규칙을 가져올 새 폴더를 지정합니다.

    기존 폴더로 규칙을 가져오는 경우 기존 경보 규칙이 덮어쓰일 수 있으므로 기존 경보 규칙이 있는 폴더를 선택하지 마세요.

6. (선택 사항) Namespace나 Group을 선택하여 가져올 규칙을 결정합니다.

7. (선택 사항) **Pause imported alerting rules**를 켭니다.

    일시 중지하면 경보 규칙 평가가 중지되고 새로 만든 Grafana 관리형 경보 규칙의 경보 인스턴스가 만들어지지 않습니다.

8. (선택 사항) **Pause imported recording rules**를 켭니다.

    일시 중지하면 새로 만든 Grafana 관리형 경보 규칙의 경보 규칙 평가 동작이 중지됩니다.

9. (선택 사항) **Recording rules** 섹션의 **Target data source**에서 가져온 기록 규칙이 메트릭을 쓸 데이터 소스를 선택할 수 있습니다. 기본값은 **Data source** 드롭다운에서 선택한 데이터 소스입니다.

10. **Import**를 클릭합니다.

    미리보기에 가져올 규칙이 표시됩니다. 대상 폴더에 가져온 폴더와 이름이 같은 폴더가 있으면 이를 알리는 경고가 표시됩니다. 경고를 살펴보면 덮어쓰일 수 있는 폴더 목록을 볼 수 있습니다.

    **Yes, import**를 클릭하여 규칙을 가져옵니다.

## 명령줄 도구로 규칙 가져오기

명령줄 도구를 사용하여 데이터 소스 관리형 규칙을 Grafana 관리형 규칙으로 가져올 수도 있습니다. Mimir 및 Prometheus 규칙에는 `mimirtool`을, Loki 규칙에는 `cortextool`을 사용합니다.

두 도구 모두 규칙 그룹을 가져오는 `rules` 명령을 제공합니다. 예를 들면 다음과 같습니다.

- `rules load`는 파일에서 규칙 그룹을 가져올 수 있습니다.
- `rules sync`는 규칙 파일을 읽고 기존 Grafana 관리형 규칙과 비교한 차이점만 적용할 수 있습니다. 이는 자동화 워크플로와 파이프라인에 유용합니다.

기본적으로 API나 명령줄 도구로 가져온 규칙은 **Provisioned** 상태이며 사용자 인터페이스에서 편집할 수 없습니다. 편집할 수 있게 하려면 [X-Disable-Provenance](#x-disable-provenance) 헤더를 활성화하세요.

#### 시작하기 전에

[`mimirtool`](https://grafana.com/docs/mimir/latest/manage/tools/mimirtool/) 또는 [`cortextool`](https://github.com/grafana/cortex-tools)(버전 `0.11.3` 이상)이 설치되어 있어야 합니다.

다음 [RBAC 권한](../../administration/roles-and-permissions/access-control/index.md)이 있는 서비스 계정이 필요합니다.

- **Alerting**: `Rules Reader`, `Rules Writer`, `Set provisioning status`.
- **Datasources**: `Reader`.
- **Folders**: `Creator`, `Reader`, `Writer`.

서비스 계정의 서비스 계정 토큰이 필요합니다. 자세한 내용은 [서비스 계정과 서비스 계정 토큰](../../administration/service-accounts/index.md)을 참고하세요.

### mimirtool

규칙을 변환하여 Grafana 인스턴스로 가져오려면 `mimirtool rules load` 명령을 사용할 수 있습니다.

```bash
MIMIR_ADDRESS=<GRAFANA_BASE_URL>/api/convert/ \
MIMIR_AUTH_TOKEN=<SERVICE_ACCOUNT_TOKEN> \
MIMIR_TENANT_ID=1 \
mimirtool rules load rule_file.yaml \
  --extra-headers "X-Grafana-Alerting-Datasource-UID=<DATASOURCE_UID_QUERY_TARGET>"
```

이 명령은 `rule_file.yaml`에 정의된 Prometheus 경보 규칙을 Grafana 관리형 경보 규칙으로 가져옵니다. 다음 사항을 알아 두는 것이 중요합니다.

1. `<GRAFANA_BASE_URL>/api/convert/` 엔드포인트를 사용할 때 `mimirtool`은 Mimir 인스턴스가 아니라 Grafana와 상호 작용합니다. 이 경우 `MIMIR_TENANT_ID`는 항상 `1`로 설정해야 합니다.
1. [`X-Grafana-Alerting-Datasource-UID` 헤더](#x-grafana-alerting-datasource-uid)는 가져온 경보 규칙이 쿼리할 데이터 소스를 설정합니다. 여러 `--extra-headers` 플래그를 사용하여 다른 [선택적 헤더](#optional-headers)를 포함할 수 있습니다.

마찬가지로 `rules sync` 명령은 Grafana 관리형 경보 규칙을 가져오고 업데이트할 수 있습니다.

```bash
MIMIR_ADDRESS=<GRAFANA_BASE_URL>/api/convert/ \
MIMIR_AUTH_TOKEN=<SERVICE_ACCOUNT_TOKEN> \
MIMIR_TENANT_ID=1 \
mimirtool rules sync rule_file.yaml \
  --extra-headers "X-Grafana-Alerting-Datasource-UID=<DATASOURCE_UID_QUERY_TARGET>" \
  --concurrency 1
```

기본값인 `8`은 API 오류를 일으킬 수 있으므로 `--concurrency` 플래그를 `1`로 설정해야 합니다.

이 `sync` 명령은 파일에서 규칙을 읽고 인스턴스의 기존 Grafana 관리형 규칙과 비교한 다음, 필요에 따라 규칙을 만들고, 업데이트하고, 삭제하여 차이점만 적용합니다.

```output
## Sync Summary: 0 Groups Created, 1 Groups Updated, 0 Groups Deleted
```

다른 Mimirtool 명령과 옵션에 대한 자세한 정보는 [Mimirtool 문서](https://grafana.com/docs/mimir/latest/manage/tools/mimirtool/#rules)와 [Mimir HTTP Rule API 문서](https://grafana.com/docs/mimir/latest/references/http-api/#ruler-rules:~:text=config/v1/rules-,Get%20rule%20groups%20by%20namespace,DELETE%20%3Cprometheus%2Dhttp%2Dprefix%3E/config/v1/rules/%7Bnamespace%7D,-Delete%20tenant%20configuration)를 참고하세요.

### cortextool

Loki 경보 규칙의 경우 `--backend=loki` 플래그와 함께 [`cortextool`](https://github.com/grafana/cortex-tools)(버전 `0.11.3` 이상)을 사용합니다. 예를 들면 다음과 같습니다.

```bash
CORTEX_ADDRESS=<GRAFANA_BASE_URL>/api/convert/ \
CORTEX_AUTH_TOKEN=<SERVICE_ACCOUNT_TOKEN> \
CORTEX_TENANT_ID=1 \
cortextool rules load loki_rules.yaml \
  --extra-headers "X-Grafana-Alerting-Datasource-UID=<LOKI_DATASOURCE_UID_QUERY_TARGET>" \
  --backend=loki
```

### 선택적 헤더

더 세밀한 가져오기 제어를 위한 추가 설정 헤더는 다음과 같습니다.

#### `X-Disable-Provenance`

이 헤더를 `true`로 설정하면 다음과 같습니다.

- 가져온 규칙이 프로비저닝된 것으로 표시되지 않습니다.
- 그러면 Grafana UI에서 편집할 수 있습니다.
- [`/api/convert` 엔드포인트](#compatible-endpoints)의 `GET` 및 `DELETE` 작업에서 제외됩니다.

`rules sync` 명령은 `GET` 및 `DELETE` 작업에 의존하여 기존 규칙을 감지하고 업데이트하므로 이 명령을 사용할 때는 이 헤더를 활성화하지 마세요.

#### `X-Grafana-Alerting-Alert-Rules-Paused`

경보 규칙을 일시 중지된 상태로 가져오려면 `true`로 설정합니다.

#### `X-Grafana-Alerting-Exec-Err-State`

가져온 경보 규칙의 오류 상태로 `OK`, `Alerting`, `Error`, `KeepLast` 중 하나입니다. 값은 대소문자를 구분하며 요청의 모든 경보 규칙에 적용됩니다. 설정하지 않으면 규칙은 `OK`를 사용합니다. 기록 규칙은 이를 무시합니다.

`KeepLast`를 사용하면 평가 오류가 발생해도 발생 중인 경보는 계속 발생 상태로 유지됩니다. 대기 중인 경보는 Pending 상태를 유지하며, 쿼리가 계속 실패하더라도 `for` 기간이 지나면 발생합니다. 다른 값으로 그룹을 다시 가져오면 규칙의 오류 상태가 업데이트되고 경보 상태가 한 번 초기화됩니다.

#### `X-Grafana-Alerting-Recording-Rules-Paused`

기록 규칙을 일시 중지된 상태로 가져오려면 `true`로 설정합니다.

#### `X-Grafana-Alerting-Datasource-UID`

경보 규칙 쿼리에 사용할 데이터 소스의 UID입니다.

헤더에 지정하지 않으면 Grafana는 `unified_alerting.prometheus_conversion.default_datasource_uid`에 설정된 기본값을 사용합니다. 헤더와 설정 옵션을 모두 제공하지 않으면 요청이 실패합니다.

#### `X-Grafana-Alerting-Target-Datasource-UID`

기록 규칙의 대상 데이터 소스 UID입니다. 지정하지 않으면 `X-Grafana-Alerting-Datasource-UID`의 값이 사용됩니다.

#### `X-Grafana-Alerting-Folder-UID`

가져온 규칙의 대상 폴더 UID를 입력합니다.

#### `X-Grafana-Alerting-Notification-Settings`

경보 규칙의 수신 지점을 설정할 수 있는 JSON으로 인코딩된 [`AlertRuleNotificationSettings` 객체](#alertrulenotificationsettings-object)입니다.

??? note "AlertRuleNotificationSettings 객체"

    ##### AlertRuleNotificationSettings 객체

    `X-Grafana-Alerting-Notification-Settings`를 설정할 때 헤더 값은 다음 키가 있는 JSON으로 인코딩된 객체여야 합니다.

    | 필드 | 유형 | 필수 | 예 | 설명 |
    | ----------------------- | ---------- | -------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
    | `receiver` | `string` | 예 | `"grafana-default"` | 경보가 라우팅되는 수신 지점(수신기)의 이름입니다. 가져오기 전에 Grafana에 있어야 합니다. |
    | `group_by` | `[]string` | 아니요 | `["alertname","grafana_folder","cluster"]` | Alertmanager가 경보를 단일 알림으로 집계하는 데 사용하는 레이블 집합입니다. |
    | `group_wait` | `duration` | 아니요 | `"30s"` | Alertmanager가 새 그룹의 첫 번째 알림을 보내기 전에 기다리는 시간입니다. |
    | `group_interval` | `duration` | 아니요 | `"5m"` | 기존 그룹의 다음 알림에 새 경보를 추가하기 전에 기다리는 시간입니다. |
    | `repeat_interval` | `duration` | 아니요 | `"4h"` | 이전에 보낸 알림을 반복하기 전의 최소 시간입니다. `group_interval`보다 작으면 안 됩니다. |
    | `mute_time_intervals` | `[]string` | 아니요 | `["maintenance"]` | 해당 기간 동안 경보를 사일런스하는 하나 이상의 음소거 시간 간격 이름입니다. |
    | `active_time_intervals` | `[]string` | 아니요 | `["maintenance"]` | 활성 시간 간격 이름의 목록입니다. 현재 시간이 그중 하나와 일치하지 않으면 경보가 억제됩니다. |

### 호환 엔드포인트

이 절에 나열된 API 엔드포인트는 Grafana에서 지원되며 앞에서 보았듯이 `mimirtool`과 `cortextool`이 사용합니다. 이 엔드포인트는 [Mimir HTTP API](https://grafana.com/docs/mimir/latest/references/http-api/)와 호환됩니다.

이 엔드포인트에서 "네임스페이스"는 Grafana의 폴더 제목에 해당합니다.

`POST` 엔드포인트를 사용하여 데이터 소스 관리형 경보 규칙을 가져올 수 있습니다. 이 엔드포인트는 YAML과 JSON 형식의 요청을 모두 받습니다. 미디어 유형을 지정하지 않으면 YAML로 간주합니다.

| 엔드포인트 | 메서드 | 요약 | Mimir의 해당 항목 |
| -------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| POST | `/convert/prometheus/config/v1/rules` | 여러 네임스페이스에 걸쳐 [여러 규칙 그룹을 만들거나 업데이트](#create-or-update-multiple-rule-groups)합니다. [`X-Grafana-Alerting-Datasource-UID`](#x-grafana-alerting-datasource-uid)가 필요합니다. | 없음 |
| POST | `/convert/prometheus/config/v1/rules/:namespaceTitle` | 네임스페이스에서 단일 규칙 그룹을 만들거나 업데이트합니다. [`X-Grafana-Alerting-Datasource-UID`](#x-grafana-alerting-datasource-uid)가 필요합니다. | [Set rule group](https://grafana.com/docs/mimir/latest/references/http-api/#set-rule-group) |

`GET` 및 `DELETE` 엔드포인트는 프로비저닝되고 가져온 경보 규칙에서만 동작합니다. 모든 `GET` 엔드포인트는 `Accept` 헤더에 따라 JSON과 YAML 응답 형식을 모두 지원합니다. JSON 응답에는 `application/json`을, YAML 응답에는 `application/yaml`을 사용하세요. `Accept` 헤더를 지정하지 않으면 YAML이 기본 형식입니다.

| 엔드포인트 | 메서드 | 요약 | Mimir의 해당 항목 |
| -------- | ------------------------------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| GET | `/convert/prometheus/config/v1/rules` | 모든 네임스페이스에서 가져온 모든 규칙 그룹을 조회합니다. | [List rule groups](https://grafana.com/docs/mimir/latest/references/http-api/#list-rule-groups) |
| GET | `/convert/prometheus/config/v1/rules/:namespaceTitle` | 특정 네임스페이스에서 가져온 규칙 그룹을 조회합니다. | [Get rule groups by namespace](https://grafana.com/docs/mimir/latest/references/http-api/#get-rule-groups-by-namespace) |
| GET | `/convert/prometheus/config/v1/rules/:namespaceTitle/:group` | 특정 네임스페이스에서 가져온 규칙 그룹을 조회합니다. | [Get rule group](https://grafana.com/docs/mimir/latest/references/http-api/#get-rule-group) |
| DELETE | `/convert/prometheus/config/v1/rules/:namespaceTitle` | 네임스페이스에서 가져온 모든 경보 규칙을 삭제합니다. | [Delete namespace](https://grafana.com/docs/mimir/latest/references/http-api/#delete-namespace) |
| DELETE | `/convert/prometheus/config/v1/rules/:namespaceTitle/:group` | 가져온 특정 규칙 그룹을 삭제합니다. | [Delete rule group](https://grafana.com/docs/mimir/latest/references/http-api/#delete-rule-group) |

#### 여러 규칙 그룹 만들기 또는 업데이트하기

```
POST /convert/prometheus/config/v1/rules
```

여러 네임스페이스에 걸쳐 여러 규칙 그룹을 만들거나 업데이트합니다. 이 엔드포인트는 네임스페이스 제목을 규칙 그룹 배열에 매핑한 맵이 담긴 요청을 예상하며 성공하면 `202`를 반환합니다.

이 엔드포인트에는 Mimir의 해당 항목이 없으며 대량 작업을 위한 Grafana 전용 엔드포인트입니다.

##### 예제 요청 본문

```yaml
namespace1:
  - name: MyGroupName1
    rules:
      - alert: MyAlertName1
        expr: up == 0
        labels:
          severity: warning
namespace2:
  - name: MyGroupName2
    rules:
      - alert: MyAlertName2
        expr: rate(http_requests_total[5m]) > 0.1
        labels:
          severity: critical
```
