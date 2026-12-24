<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/gcx-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# gcx를 사용하여 경보 리소스 관리하기

[gcx](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)는 사용자와 코딩 에이전트가 Grafana 리소스를 관리하는 데 사용할 수 있는 명령줄 인터페이스(CLI)입니다. 경보 리소스를 관리하는 두 가지 방법을 제공합니다.

- [`gcx alert`](#manage-resources-with-gcx-alert) 명령은 수신 지점, 알림 정책, 템플릿 같은 경보 리소스를 검사하고 관리합니다. CLI나 코딩 에이전트에서 이 명령을 사용하여 경보 규칙의 상태를 확인하고, 경보 인스턴스와 이력을 검토하고, 일회성 변경을 수행하고, 수신 지점처럼 `gcx resources`가 지원하지 않는 리소스를 관리하세요.

- [`gcx resources`](#manage-resources-with-gcx-resources) 명령은 경보 리소스를 매니페스트 파일로 내보내고 프로비저닝합니다. 이 명령을 사용하여 경보 규칙을 버전 관리하고, 적용하기 전에 변경 사항을 검토하고, 같은 경보 규칙을 다른 Grafana 인스턴스에 적용하세요. 프로비저닝된 경보 규칙과 기록 규칙은 Grafana UI에서 편집할 수 없습니다.

## 시작하기 전에

1. [`gcx`를 설치합니다](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/installation/).

1. Grafana 인스턴스에 선호하는 방법으로 [`gcx`를 인증합니다](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/authentication/).

1. `gcx`가 사용하는 설정을 확인하려면 다음을 실행합니다.

    ```bash
    gcx config view
    ```

## `gcx alert`로 리소스 관리하기

`gcx alert`를 사용하여 경보 리소스를 검사하고 관리합니다. 각 리소스 유형에는 자체 명령이 있습니다.

| 리소스 | 목적 | 작업 |
| -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------- |
| [contact-points](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points) | 수신 지점 관리 | `list`, `get`, `create`, `update`, `delete`, `export` |
| [groups](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-groups) | Grafana 관리형 경보 규칙 그룹 검사(읽기 전용) | `list`, `get`, `status` |
| [instances](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-instances) | 경보 인스턴스 나열(읽기 전용) | `list` |
| [mute-timings](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-mute-timings) | 음소거 시간 관리 | `list`, `get`, `create`, `update`, `delete`, `export` |
| [notification-history](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-notification-history) | 전달된 경보 알림 검사(읽기 전용) | `list`, `list-alerts` |
| [notification-policies](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-notification-policies) | 알림 정책 트리 관리 | `get`, `set`, `reset`, `export` |
| [routing-trees](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-routing-trees) | 기본 트리를 포함한 알림 라우팅 트리 관리 | `list`, `get`, `create`, `update`, `delete` |
| [ruler](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-ruler) | 데이터 소스 관리형(Mimir 및 Loki) 규칙 관리 | `groups`, `namespaces` |
| [rules](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-rules) | Grafana 관리형 경보 규칙 상태와 헬스 검사(읽기 전용) | `list`, `get` |
| [state-history](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-state-history) | 경보 규칙 상태 전환 쿼리(읽기 전용) | `list` |
| [template-groups](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-template-groups) | 네이티브 알림 템플릿 그룹 관리 | `list`, `get`, `create`, `update`, `delete` |
| [templates](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-templates) | 알림 템플릿 관리 | `list`, `get`, `upsert`, `delete` |
| [time-intervals](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-time-intervals) | 알림 시간 간격 관리 | `list`, `get`, `create`, `update`, `delete` |

!!! note

    `gcx alert` 명령은 활발히 개발 중입니다.

    `gcx alert --help` 또는 `gcx alert <RESOURCE> --help`를 실행하여 사용 중인 버전이 지원하는 내용을 확인하세요.

!!! caution

    수신 지점에는 자격 증명이 포함될 수 있습니다.

    Grafana는 보안 필드를 `[REDACTED]`로 내보내므로 내보낸 파일에는 시크릿이 포함되지 않습니다. 프로비저닝하기 전에 이러한 자리 표시자를 필요한 값으로 바꾸세요.

### CRUD 작업으로 리소스 관리하기

각 리소스 유형에서 사용할 수 있는 작업으로 리소스를 만들고, 읽고, 업데이트하고, 삭제합니다. 다음 예제에서는 수신 지점을 사용합니다.

- 파일에서 수신 지점을 [**만듭니다**](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points-create). 예를 들어 다음 정의를 `contact-point.yaml`로 저장합니다.

    ```yaml
    name: team-webhook
    type: webhook
    settings:
      url: https://example.com/alerts
    ```

    그런 다음 수신 지점을 만듭니다.

    ```bash
    gcx alert contact-points create --filename contact-point.yaml
    ```

- 수신 지점을 [**나열**](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points-list)하여 새 수신 지점이 있는지 확인합니다.

    ```bash
    gcx alert contact-points list
    ```

    이 명령은 UID, 이름, 유형, 출처 상태와 함께 수신 지점을 반환합니다.

    ```
    ┌──────────────────┬─────────────────┬──────────┬─────────────┐
    │ UID              │ NAME            │ TYPE     │ PROVENANCE  │
    ├────-─────────────┼──────-──────────┼──────────┼─────────────┤
    │ dg40y30b347wgb   │ team-webhook    | webhook  │             │
    └──────-───────────┴─────────────────┴──────────┴─────────────┘
    ```

- 기존 수신 지점을 [**가져와**](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points-get) 편집할 수 있도록 파일로 저장합니다. `-o`(`--output`)를 사용하여 출력 형식 `json` 또는 `yaml`을 선택합니다.

    ```bash
    gcx alert contact-points get <UID> -o yaml > contact-point.yaml
    ```

- 수신 지점을 [**업데이트합니다**](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points-update). 파일을 편집하고 수신 지점 `UID`로 `update`를 실행합니다.

    ```bash
    gcx alert contact-points update <UID> --filename contact-point.yaml
    ```

- `UID`로 수신 지점을 [**삭제합니다**](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-contact-points-delete).

    ```bash
    gcx alert contact-points delete <UID>
    ```

    `gcx`는 수신 지점을 삭제하기 전에 확인을 요청합니다. 확인 메시지를 건너뛰려면 `--force`를 추가합니다.

일부 작업은 기존 데이터를 교체하거나 업데이트합니다.

- [`gcx alert notification-policies set`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-notification-policies-set)은 전체 알림 정책 트리를 교체합니다. 실행하기 전에 현재 트리를 내보내세요.
- [`gcx alert templates upsert`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/cli-reference/#gcx-alert-templates-upsert)는 템플릿을 만들거나 같은 이름의 템플릿이 있으면 업데이트합니다.

### 프로비저닝용으로 리소스 내보내기

`export`를 사용하여 기존 리소스를 Grafana 프로비저닝 형식으로 저장합니다.

```bash
gcx alert contact-points export --format yaml > contact-points.yaml
```

`yaml` 형식은 [파일 프로비저닝](../file-provisioning/index.md)에, `hcl` 형식은 [Terraform](../terraform-provisioning/index.md)에 사용합니다.

### Grafana UI에서 업데이트 비활성화하기

기본적으로 `gcx alert`로 쓴 리소스는 Grafana UI에서 편집할 수 있습니다.

프로비저닝을 통해서만 리소스를 변경할 수 있도록 UI 업데이트를 막으려면 `--allow-ui-updates=false`를 설정합니다.

```bash
gcx alert contact-points create --filename contact-point.yaml --allow-ui-updates=false
```

`allow-ui-updates` 플래그는 다음 명령에서 사용할 수 있습니다.

- `gcx alert contact-points create`와 `update`
- `gcx alert mute-timings create`와 `update`
- `gcx alert templates upsert`
- `gcx alert notification-policies set`

## `gcx resources`로 리소스 관리하기

`gcx resources`를 사용하여 버전 관리에 저장할 수 있는 매니페스트 파일로 경보 리소스를 내보내고 프로비저닝합니다.

`pull`을 사용하여 기존 경보 규칙을 로컬 디렉터리로 내보냅니다.

```bash
gcx resources pull alertrules --path ./config/
```

```output
✔ 3 resources pulled, 0 errors
```

기본적으로 `gcx resources pull`은 JSON을 쓰고 각 파일의 이름을 `metadata.name`에 따라 지정합니다.

`push`를 사용하여 디렉터리에 저장된 경보 규칙을 프로비저닝합니다.

```bash
gcx resources push alertrules --path ./config/
```

```output
✔ 3 resources pushed, 0 errors
```

리소스 하나를 푸시하려면 선택자에 해당 `metadata.name`을 추가합니다.

```bash
gcx resources push alertrules/<UID> --path ./config/
```

```output
✔ 1 resources pushed, 0 errors
```

!!! note

    기존 리소스를 푸시하면 해당 리소스가 교체됩니다.

    프로비저닝된 경보 규칙과 기록 규칙은 Grafana UI에서 **Provisioned**로 표시되며 거기서 편집할 수 없습니다. 이렇게 하면 리소스가 다시 프로비저닝될 때 덮어쓰일 UI 변경을 막을 수 있습니다.

### 지원되는 경보 리소스

`gcx resources`는 경보 리소스 유형의 일부를 지원합니다.

지원되는 유형은 Grafana 버전이 제공하는 API에 따라 다릅니다. 수신 지점처럼 시크릿이 포함된 리소스는 현재 제외됩니다.

인스턴스가 제공하는 리소스 유형을 나열하려면 다음을 실행합니다.

```bash
gcx resources list-types --no-schema -o text | grep alerting | grep -w v1beta1
```

```output
notifications.alerting.grafana.app   v1beta1   routingtrees
notifications.alerting.grafana.app   v1beta1   templategroups
notifications.alerting.grafana.app   v1beta1   timeintervals
rules.alerting.grafana.app           v1beta1   alertrules
rules.alerting.grafana.app           v1beta1   recordingrules
rules.alerting.grafana.app           v1beta1   rulesequences
```

### 새 Grafana 인스턴스에 경보 규칙 프로비저닝하기

새 Grafana 인스턴스에 경보 규칙을 푸시하기 전에 다음 요구 사항을 확인하세요.

1. 폴더를 포함합니다.

    경보 규칙은 폴더에 속하며 해당 폴더가 대상 인스턴스에 있어야 합니다. 폴더가 없으면 다음 오류와 함께 푸시가 실패합니다.

    ```output
    403 Forbidden: alertrules.rules.alerting.grafana.app "<UID>" is forbidden: folder does not exist
    ```

    폴더와 경보 규칙을 같은 디렉터리로 가져와 함께 푸시할 수 있습니다. `gcx`는 다른 리소스보다 폴더를 먼저 푸시합니다.

    ```bash
    gcx resources pull folders alertrules --path ./config/
    gcx --context <NEW_INSTANCE> resources push folders alertrules --path ./config/
    ```

1. 그룹 레이블을 제거합니다.

    가져온 규칙에는 `grafana.com/group`과 `grafana.com/group-index` 레이블이 포함될 수 있습니다. 대상 인스턴스는 규칙을 만들 때 이러한 레이블이 있는 규칙을 거부합니다.

    ```output
    403 Forbidden: alertrules.rules.alerting.grafana.app "<UID>" is forbidden: cannot set group when creating a new rule
    ```

    이 오류로 푸시가 실패하면 경보 규칙 파일에서 `grafana.com/group`과 `grafana.com/group-index` 레이블을 제거하고 다시 푸시하세요.
