<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/export-alerting-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 리소스 내보내기

단일 폴더와 단일 그룹을 자동으로 가져오는 프로비저닝을 위해 경보 규칙, 수신 지점, 알림 정책 같은 경보 리소스를 내보냅니다.

경보 리소스를 내보내는 방법은 여러 가지가 있습니다.

- [Grafana UI](#export-from-the-grafana-ui)는 Terraform 형식과 파일 프로비저닝용 YAML 또는 JSON 형식으로 내보냅니다.
- [HTTP Alerting API](#http-alerting-api)는 HTTP Alerting API에서 사용하는 JSON API 형식으로 내보냅니다.
- [HTTP Alerting API - Export 엔드포인트](#export-api-endpoints)는 파일 프로비저닝용 YAML 또는 JSON 형식으로 내보냅니다.
- [`gcx`](#export-with-gcx)는 명령줄에서 YAML, JSON 또는 Terraform(HCL) 형식으로 내보냅니다.

!!! note

    [파일 프로비저닝](../file-provisioning/index.md)으로 가져온 경보 리소스는 Grafana UI에서 편집할 수 없습니다. 이는 UI에서 변경한 내용이 Grafana를 다시 시작할 때 파일 프로비저닝으로 덮어쓰이는 것을 방지합니다.

    Grafana에서 프로비저닝된 경보 리소스를 수정해야 하는 경우 [Grafana UI에서 HTTP API 경보 리소스 편집하기](../http-api-provisioning/index.md#edit-resources-in-the-grafana-ui), [Grafana UI에서 Terraform 경보 리소스 편집하기](../terraform-provisioning/index.md#enable-editing-resources-in-the-grafana-ui) 또는 [`gcx`로 프로비저닝한 리소스의 편집 제어하기](../gcx-provisioning/index.md#disable-updates-in-the-grafana-ui)를 참고하세요.

## Grafana UI에서 내보내기

아래에 나열된 내보내기 옵션을 사용하면 리소스를 YAML, JSON 또는 Terraform 형식으로 다운로드하여 [설정 파일](../file-provisioning/index.md)이나 [Terraform](../terraform-provisioning/index.md)을 통해 쉽게 프로비저닝할 수 있습니다.

### 경보 규칙 내보내기

Grafana UI에서 경보 규칙을 내보내려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alert rules**를 클릭합니다.
1. 모든 Grafana 관리형 규칙을 내보내려면 **Export rules**를 클릭합니다.
1. 폴더를 내보내려면 **View as**를 **List**로 변경합니다.
1. 내보낼 폴더를 선택하고 **Export rules folder** 아이콘을 클릭합니다.
1. 그룹을 내보내려면 **View as**를 **Grouped**로 변경합니다.
1. 내보낼 그룹을 찾아 **Export rule group** 아이콘을 클릭합니다.
1. 내보낼 형식을 선택합니다.

    내보낸 경보 규칙 데이터가 YAML, JSON, Terraform의 여러 형식으로 표시됩니다.

1. **Copy Code** 또는 **Download**를 클릭합니다.

### 변경 사항을 저장하지 않고 경보 규칙을 수정하고 규칙 그룹 내보내기

!!! note

    이 기능은 Grafana 관리형 경보 규칙에만 해당합니다. Admin, Viewer, Editor 역할에서 사용할 수 있습니다.

**Modify export** 모드를 사용하면 경보 규칙을 업데이트하지 않고 편집하고 내보낼 수 있습니다. 내보낸 데이터에는 동일한 경보 그룹 안의 모든 경보 규칙이 포함됩니다.

수정 사항을 저장하지 않고 수정된 경보 규칙을 내보내려면 Grafana UI에서 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alert rules**를 클릭합니다.
1. 편집할 경보 규칙을 찾아 **More** -> **Modify Export**를 클릭하여 Alert Rule 양식을 엽니다.
1. Alert Rule 양식에서 변경할 필드를 편집합니다. 변경한 내용은 경보 규칙에 적용되지 않습니다.
1. **Export**를 클릭합니다.
1. 내보낼 형식을 선택합니다.

    내보낸 경보 규칙 그룹이 YAML, JSON, Terraform의 여러 형식으로 표시됩니다.

1. **Copy Code** 또는 **Download**를 클릭합니다.

### 변경 사항을 저장하지 않고 새 경보 규칙 정의 내보내기

!!! note

    Terraform(HCL) 형식으로만 내보낼 수 있습니다.

코드를 수동으로 작성하는 대신 기존의 프로비저닝된 규칙 그룹에 새 경보 규칙 정의를 추가하세요. 그런 다음 이를 Terraform 파이프라인에 복사하여 코드형 인프라의 일부로 경보 규칙을 빠르게 배포하고 관리할 수 있습니다.

경보 규칙 정의는 경보 규칙을 정의하되 저장하지 않는다는 점에서 경보 규칙과 다릅니다. Terraform을 사용하여 프로비저닝한 후에야 저장된 경보 규칙이 됩니다.

경보 규칙 정의를 Terraform(HCL) 형식으로 내보내려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alert rules**를 클릭합니다.
2. **Export rule definition**을 클릭합니다.
3. 경보 규칙 세부 정보를 입력합니다.
4. 경보 규칙 정의를 추가할 프로비저닝된 폴더와 그룹을 선택합니다.
5. **Export**를 클릭합니다.
6. 코드를 복사하여 Terraform 파이프라인에 붙여 넣어 새 경보 규칙을 만듭니다.

### 수신 지점 내보내기

Grafana UI에서 수신 지점을 내보내려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Contact points**를 클릭합니다.
1. 내보낼 수신 지점을 찾아 **More** -> **Export**를 클릭합니다.
1. 내보낼 형식을 선택합니다.

    내보낸 수신 지점이 YAML, JSON, Terraform의 여러 형식으로 표시됩니다.

1. **Copy Code** 또는 **Download**를 클릭합니다.

### 알림 템플릿 그룹 내보내기

Grafana는 현재 이 문서에 소개된 다른 경보 리소스와 달리 알림 템플릿 그룹에 대한 내보내기 UI나 [Export 엔드포인트](#export-api-endpoints)를 제공하지 않습니다.

그러나 Grafana UI에서 알림 템플릿 그룹의 내용과 이름을 수동으로 복사하여 내보낼 수 있습니다.

1. **Alerts & IRM** -> **Contact points** -> **Notification templates** 탭을 클릭합니다.
1. 내보낼 알림 템플릿 그룹을 찾습니다.
1. 내용과 이름을 복사합니다.
1. [파일 프로비저닝 형식](../file-provisioning/index.md#import-templates)이나 [Terraform 리소스](../terraform-provisioning/index.md#import-contact-points-and-templates)에 맞게 조정합니다.

### 알림 정책 트리 내보내기

모든 알림 정책은 알림 정책 트리의 루트라는 단일 리소스를 통해 프로비저닝됩니다.

!!! warning

    정책 트리는 단일 리소스이므로 프로비저닝하면 알림 정책 트리의 모든 정책을 덮어씁니다. 그러나 경보 규칙이 수신 지점을 직접 선택할 때 만들어지는 내부 정책에는 영향을 주지 않습니다.

Grafana UI에서 알림 정책 트리를 내보내려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Notification policies**를 클릭합니다.
2. **Default notification policy** 섹션에서 **...** -> **Export**를 클릭합니다.
3. 내보낼 형식을 선택합니다.

    내보낸 알림 정책 트리가 YAML, JSON, Terraform의 여러 형식으로 표시됩니다.

4. **Copy Code** 또는 **Download**를 클릭합니다.

개별 [명명된 라우팅 트리](../../../configure-notifications/create-notification-policy.md#manage-multiple-notification-policy-trees)를 내보낼 수도 있습니다.

1. **Alerts & IRM** -> **Notification policies**를 클릭합니다.
1. 목록에서 내보낼 라우팅 트리를 찾습니다.
1. **More actions** 메뉴 항목을 클릭하고 **Export**를 선택합니다.
1. 내보내기 형식을 선택하고 **Copy Code** 또는 **Download**를 클릭합니다.

### 음소거 시간 내보내기

Grafana UI에서 음소거 시간을 내보내려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Notification policies**를 클릭한 다음 **Mute timings** 탭을 클릭합니다.
1. 내보낼 음소거 시간을 찾아 **Export**를 클릭합니다.
1. 내보낼 형식을 선택합니다.

    내보낸 수신 지점이 YAML, JSON, Terraform의 여러 형식으로 표시됩니다.

1. **Copy Code** 또는 **Download**를 클릭합니다.

## HTTP Alerting API

[Alerting HTTP API](../http-api-provisioning/index.md)를 사용하여 기존 경보 리소스를 JSON으로 반환받고 동일한 엔드포인트를 사용하여 다른 Grafana 인스턴스로 가져올 수 있습니다.

| 리소스 | URI |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| [경보 규칙](../http-api-provisioning/index.md#alert-rules) | /api/v1/provisioning/alert-rules |
| [수신 지점](../http-api-provisioning/index.md#contact-points) | /api/v1/provisioning/contact-points |
| [알림 정책 트리](../http-api-provisioning/index.md#notification-policies) | /api/v1/provisioning/policies |
| [알림 템플릿 그룹](../http-api-provisioning/index.md#notification-template-groups) | /api/v1/provisioning/templates |
| [음소거 시간](../http-api-provisioning/index.md#mute-timings) | /api/v1/provisioning/mute-timings |

그러나 표준 엔드포인트는 아래에 나열된 `/export` 엔드포인트를 제외하면 설정 파일이나 Terraform을 통한 프로비저닝과 호환되지 않는 JSON 형식을 반환한다는 점에 유의하세요.

### Export API 엔드포인트

**Alerting HTTP API**는 경보 리소스를 YAML이나 JSON으로 내보내 [설정 파일을 통한 프로비저닝](../file-provisioning/index.md)을 쉽게 하거나, Terraform(HCL)으로 내보내는 특정 엔드포인트를 제공합니다.

| 리소스 | 메서드 / URI | 요약 |
| ------------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 경보 규칙 | GET /api/v1/provisioning/alert-rules/export | [모든 경보 규칙을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-alert-rules-exportspan-export-all-alert-rules-in-provisioning-file-format-_routegetalertrulesexport_). |
| 경보 규칙 | GET /api/v1/provisioning/folder/:folderUid/rule-groups/:group/export | [경보 규칙 그룹을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-alert-rule-group-exportspan-export-an-alert-rule-group-in-provisioning-file-format-_routegetalertrulegroupexport_). |
| 경보 규칙 | GET /api/v1/provisioning/alert-rules/:uid/export | [경보 규칙을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-alert-rule-exportspan-export-an-alert-rule-in-provisioning-file-format-_routegetalertruleexport_). |
| 수신 지점 | GET /api/v1/provisioning/contact-points/export | [모든 수신 지점을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-contactpoints-exportspan-export-all-contact-points-in-provisioning-file-format-_routegetcontactpointsexport_). |
| 알림 정책 트리 | GET /api/v1/provisioning/policies/export | [알림 정책 트리를 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-policy-tree-exportspan-export-the-notification-policy-tree-in-provisioning-file-format-_routegetpolicytreeexport_). |
| 음소거 시간 | GET /api/v1/provisioning/mute-timings/export | [모든 음소거 시간을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-mute-timings-exportspan-export-all-mute-timings-in-provisioning-file-format-_routegetmutetimingsexport_). |
| 음소거 시간 | GET /api/v1/provisioning/mute-timings/:name/export | [음소거 시간을 프로비저닝 파일 형식으로 내보냅니다](../http-api-provisioning/index.md#span-idroute-get-mute-timing-exportspan-export-a-mute-timing-in-provisioning-file-format-_routegetmutetimingexport_). |

이러한 엔드포인트는 내보낸 리소스가 들어 있는 파일을 다운로드하는 `download` 매개변수를 받습니다.

## gcx로 내보내기

[`gcx`](../gcx-provisioning/index.md)를 사용하여 수신 지점, 음소거 시간, 알림 정책 트리를 프로비저닝 형식으로 내보낼 수 있습니다. `--format` 플래그를 사용하여 `yaml`, `json` 또는 `hcl`을 선택합니다.

```bash
gcx alert contact-points export --format yaml > contact-points.yaml
gcx alert mute-timings export --format yaml > mute-timings.yaml
gcx alert notification-policies export --format hcl > policies.tf
```

[파일 프로비저닝](../file-provisioning/index.md)에는 YAML 출력을, [Terraform](../terraform-provisioning/index.md)에는 HCL 출력을 사용하세요.

경보 규칙, 알림 라우팅 트리, 시간 간격, 템플릿 그룹을 매니페스트 파일로 내보내려면 `gcx resources pull`을 사용하세요. 자세한 내용은 [gcx를 사용하여 경보 리소스 관리하기](../gcx-provisioning/index.md)를 참고하세요.
