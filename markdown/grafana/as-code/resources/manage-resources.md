<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/resources/manage-resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 관리형 리소스 다루기

Git Sync나 `gcx` 같은 코드형 도구가 소스를 기반으로 Grafana에 리소스를 생성하면 도구는 리소스를 *프로비저닝*합니다. 이후에도 도구가 리소스를 소스와 동기화된 상태로 유지하면 도구는 리소스를 *관리*합니다.
Grafana가 항상 둘을 구분할 수 있는 것은 아닙니다. `gcx` 같은 CLI는 한 번만 실행될 수도 있고, Grafana를 Git 저장소와 동기화된 상태로 유지하는 CI 파이프라인에서 실행될 수도 있습니다.
두 개념에 대한 자세한 내용은 [프로비저닝된 리소스와 관리형 리소스](index.md#provisioned-and-managed-resources)를 참고하세요.

Grafana는 프로비저닝된 리소스와 관리형 리소스를 담당하는 도구를 같은 어노테이션으로 기록하므로 이 페이지에서는 둘 다 다룹니다. Grafana UI는 *Cannot save provisioned dashboard* 메시지에서처럼 두 종류의 리소스를 모두 *프로비저닝된* 리소스라고 합니다.

이 페이지에서는 Grafana가 이러한 리소스를 추적하는 방법, 어떤 코드형 도구가 리소스를 소유하는지, Grafana UI에서 리소스를 편집할 수 있는지, 도구에서 리소스를 해제하거나 다른 도구로 옮기는 방법을 알아봅니다. 아직 도구를 선택하지 않았다면 [코드형 및 프로비저닝 개요](../index.md)를 참고하세요.

## Grafana가 관리형 리소스를 추적하는 방법

Grafana는 다음 어노테이션 그룹으로 관리형 리소스를 추적합니다.

- **관리자:** `grafana.app/managedBy`와 `grafana.app/managerId`는 리소스를 관리하는 도구와 해당 인스턴스를 기록합니다.
- **관리자 동작:** `grafana.app/managerAllowsEdits`와 `grafana.app/managerSuspended`는 다른 주체가 리소스를 편집할 수 있는지와 관리자가 업데이트를 일시 중지하는지를 제어합니다.
- **소스:** `grafana.app/sourcePath`, `grafana.app/sourceChecksum`, `grafana.app/sourceTimestamp`는 리소스 정의의 원본 파일을 기록합니다.

각 어노테이션의 값과 세부 정보는 [어노테이션 레퍼런스](#annotations-reference)를 참고하세요.

## 관리형 리소스 식별하기

Grafana는 `grafana.app/managedBy`와 `grafana.app/managerId`가 모두 있는 리소스를 *관리형*으로 취급하며, 이 기록을 사용하여 UI에서 리소스를 변경할 수 있는지와 외부 소스와 조정할지를 결정합니다. 이러한 어노테이션은 대부분 Grafana가 도출하므로, 직접 설정하기 전에 각 도구가 어노테이션을 사용하는 방식을 이해하세요.

다음 표에는 사용 가능한 코드형 도구, 관리형 리소스의 어노테이션을 설정하는 주체, 도구가 사용하는 리소스 관리자(`grafana.app/managedBy`), 리소스 관리자의 인스턴스(`grafana.app/managerId`), Grafana가 리소스 정의 소스 파일을 기록하는지 여부가 요약되어 있습니다.

| 도구 | 어노테이션 설정 주체 | 리소스 관리자 | 인스턴스 | 리소스 정의 |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------ | --------------------------- | ----------------------- | ------------------- |
| [Git Sync](../git-sync/index.md) | Grafana | `repo` | 저장소 이름 | 예 |
| [온프레미스 파일 프로비저닝](../provision-resources/index.md) | Grafana | `repo` | 저장소 이름 | 예 |
| [Terraform](../terraform/index.md) | 호출자 | `terraform` | 프로바이더 식별자 | 아니요 |
| Kubernetes 매니페스트 | 호출자 | `kubectl` | 직접 설정하는 식별자 | 아니요 |
| 플러그인 | Grafana | `plugin` | 플러그인 식별자 | 아니요 |
| Grafana(고정 역할처럼 자체 소유한 리소스) | Grafana | `grafana` | 리소스 이름 | 아니요 |
| [`bootstrap_path`](../../setup-grafana/configure-grafana/index.md#bootstrap_path) | Grafana | `file-provisioning` | `bootstrap` | 아니요 |
| [클래식 파일 프로비저닝](../../administration/provisioning/index.md) | Grafana | `classic-file-provisioning` | 프로비저너 이름 | 예 |

## 리소스 관리자는 누구인가

**Grafana는 Git Sync 같은 대부분의 코드형 도구에 대해 리소스 관리자를 자동으로 설정합니다.**

온프레미스 파일 프로비저닝은 유형이 `local`로 설정된, Git Sync와 같은 `Repository` 리소스를 사용하므로 둘 다 리소스 관리자로 `repo`를 사용합니다.

클래식 파일 프로비저닝은 이전의 설정 파일 메커니즘이며, 이름은 비슷하지만 온프레미스 파일 프로비저닝과 관련이 없습니다. `classic-file-provisioning`, `classic-api-provisioning`, `classic-converted-prometheus`는 사용 중단되었으며 마이그레이션용으로만 존재합니다. 마지막 두 개는 레거시 Alerting 프로비저닝 HTTP API와 Alerting Convert Prometheus API의 리소스를 표시하며, 둘 다 호출한 도구를 기록하지 않으므로 관리자 ID를 기록하지 않습니다.

`bootstrap_path`는 해당 설정이 구성하는 `Repository` 리소스만 표시하므로 UI에서 해당 설정을 편집할 수 없습니다. 이를 통해 프로비저닝되는 대시보드와 폴더는 해당 저장소가 관리하며 계속 편집할 수 있습니다.

### 리소스 관리자를 직접 설정하기

Terraform과 `kubectl`을 사용하는 경우 리소스 관리자를 직접 설정해야 합니다. Grafana는 어노테이션을 읽고 적용하지만 매니페스트나 상태 파일을 기준으로 리소스를 조정하지는 않습니다.

```yaml
apiVersion: dashboard.grafana.app/v1
kind: Dashboard
metadata:
  name: my-dashboard
  annotations:
    grafana.app/managedBy: kubectl
    grafana.app/managerId: my-cluster
spec:
  title: My dashboard
```

*`my-cluster`* 값을 리소스를 소유하는 도구나 클러스터의 식별자로 바꾸고, 나중에 변경할 수 없으므로 안정적으로 유지하세요.
Grafana CLI인 `gcx`도 아직 자체 관리자 종류가 없으므로 `kubectl`로 푸시합니다.

Grafana는 다른 모든 값을 도출하며, 파일 프로비저너가 아닌 다른 주체가 `classic-file-provisioning`을 설정하는 쓰기를 거부합니다.

### 관리자에서 리소스 해제하기

관리자 어노테이션을 제거하면 리소스는 일반 UI 관리로 돌아갑니다. 다음 사항에 유의하세요.

- **가능하면 Grafana가 아니라 도구에서 제거하세요.** 리소스가 여전히 목록에 있는 도구는 다음 실행 때 리소스를 다시 생성하거나 덮어씁니다.
- **저장소로 관리되는 리소스를 해제하려면 관리자(administrator) 역할이 필요합니다.** 고아 리소스를 대신 해제해 주는 것은 없으므로 관리자 역할이 있는 사용자만 직접 분리할 수 있습니다.
- **리소스를 그 자리에서 한 도구에서 다른 도구로 넘길 수 없습니다.** Grafana는 기존 리소스의 두 어노테이션 중 하나라도 변경하는 쓰기를 거부합니다. 먼저 관리자 어노테이션을 제거한 다음 새 값으로 다시 쓰세요. 유일한 예외는 사용 중단된 User-Agent ID에서 안정적인 ID로 마이그레이션하는 Terraform 프로바이더입니다.

알림의 경우 Terraform, `kubectl` 또는 레거시 프로비저닝 API에서 온 규칙만 해제할 수 있습니다. 저장소나 클래식 파일 프로비저닝에서 온 규칙은 외부의 단일 정보 출처가 소유하므로 Grafana 내부의 쓰기로 재설정할 수 없습니다.

## 리소스 정의 파일 사용하기

**리소스 정의** 열은 Grafana가 리소스 정의의 원본 파일을 기록하는지 보여 줍니다.
리소스 정의에 대한 자세한 내용은 [리소스 정의](index.md#resource-definitions)를 참고하세요.

- 값이 **예**이면 도구가 저장소나 디스크에 있는 대시보드 JSON 파일 같은 파일을 기준으로 Grafana를 조정하며, 해당 파일이 단일 정보 출처입니다. Grafana는 파일 경로를 `grafana.app/sourcePath`에, 내용의 체크섬을 `grafana.app/sourceChecksum`에, 마지막으로 변경된 시간을 `grafana.app/sourceTimestamp`에 저장하므로 리소스가 어떤 파일에서 왔는지와 파일이 변경되었는지 알 수 있습니다. 자세한 내용은 [소스 어노테이션](#source-annotations)을 참고하세요.
- 값이 **아니요**이면 Grafana가 소스 파일을 기록하지 않습니다. Terraform과 `kubectl`은 정의를 파일에 보관하지만 Grafana에는 결과로 만들어진 API 요청만 보냅니다. 플러그인과 Grafana 자체는 리소스를 직접 생성하며, `bootstrap_path`는 시작할 때 읽는 파일을 추적하지 않습니다.

## 관리형 리소스 편집하기

Grafana는 `grafana.app/managerAllowsEdits` 어노테이션을 읽어 관리자가 아닌 요청자가 리소스를 변경할 수 있는지 결정합니다.
Grafana는 값이 `true`일 때만 어노테이션을 쓰므로, 어노테이션이 없는 것과 `false`는 모두 허용하지 않음을 의미합니다. 즉, 리소스 관리자만 리소스를 편집할 수 있습니다.
검색 결과처럼 관리자 프로퍼티를 노출하는 API 응답에서는 같은 값이 `allowEdits` 필드로 나타납니다.

| 관리자 | UI에서 편집 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Git Sync | 허용됩니다. Grafana가 변경 사항을 커밋으로 저장소에 보냅니다. |
| 온프레미스 파일 프로비저닝 | 허용됩니다. Grafana가 변경 사항을 파일에 다시 씁니다. |
| Terraform, `kubectl` | 호출자가 `grafana.app/managerAllowsEdits`를 `true`로 설정하면 허용됩니다. |
| 클래식 파일 프로비저닝 | 프로비저닝 설정에서 [`allowUiUpdates`](../../administration/provisioning/index.md#make-changes-to-a-provisioned-dashboard)를 `true`로 설정하면 허용되며, Grafana는 이를 어노테이션으로 저장합니다. |
| 플러그인, Grafana | 허용되지 않습니다. |

관리자가 허용하지 않는 편집은 *Cannot save provisioned dashboard* 메시지와 함께 실패합니다.

!!! caution

    편집을 허용한다고 해서 변경 사항이 영구적으로 유지되는 것은 아닙니다. 관리자가 소스를 기준으로 조정하는 경우 해당 소스가 계속 기준이 되며, 다음 조정 때 UI에서 저장한 내용을 덮어씁니다.

## Alerting 출처

Alerting 리소스는 아직 관리자 프로퍼티를 읽지 않는 도구를 위해 이전의 `grafana.com/provenance` 어노테이션도 채워진 상태로 유지합니다. 이는 덜 세분화된 보기이므로 여러 관리자가 하나의 값으로 합쳐집니다.

| 관리자 | `grafana.com/provenance` |
| ----------------------------------------------- | ------------------------ |
| Terraform, `kubectl`, 레거시 프로비저닝 API | `api` |
| Git Sync, 온프레미스 및 클래식 파일 프로비저닝 | `file` |
| Convert Prometheus API | `converted_prometheus` |

## 어노테이션 레퍼런스

관리형 리소스에는 어떤 관리자가 리소스를 소유하는지, 리소스 관리자가 어디에 있는지, 리소스 정의가 어디에서 오는지, 해당 도구 외부에서 편집할 수 있는지를 기록하는 어노테이션이 있습니다.
Grafana 리소스에 있는 다른 어노테이션은 HTTP API 문서의 [어노테이션](../../developer-resources/api-reference/http-api/apis.md#annotations)을 참고하세요.

이 레퍼런스에서는 다음 어노테이션을 다룹니다.

- [관리자 어노테이션](#manager-annotations): `grafana.app/managedBy`, `grafana.app/managerId`
- [관리자 동작 어노테이션](#manager-behavior-annotations): `grafana.app/managerAllowsEdits`, `grafana.app/managerSuspended`
- [소스 어노테이션](#source-annotations): `grafana.app/sourcePath`, `grafana.app/sourceChecksum`, `grafana.app/sourceTimestamp`
- [사용 중단된 저장소 어노테이션](#deprecated-repository-annotations): `grafana.app/repoName`, `grafana.app/repoPath`, `grafana.app/repoHash`, `grafana.app/repoTimestamp`

### 관리자 어노테이션

다음 어노테이션을 사용하여 리소스의 관리자를 식별합니다.

| 어노테이션 | 설명 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `grafana.app/managedBy` | 리소스를 관리하는 도구의 종류입니다. 사용 가능한 값은 [리소스 관리자 값](#resource-manager-values)을 참고하세요. |
| `grafana.app/managerId` | 해당 도구의 인스턴스입니다. Git Sync의 경우 저장소 리소스의 이름입니다. Terraform의 경우 프로바이더 식별자입니다(예: `grafana-terraform-provider`). |

!!! important

    `grafana.app/managedBy` 어노테이션만으로는 리소스가 관리형으로 표시되지 않습니다. **Grafana는 `grafana.app/managerId`에 비어 있지 않은 값이 있을 때만 리소스를 관리형으로 취급합니다.**

#### 리소스 관리자 값

`grafana.app/managedBy` 어노테이션은 다음 값을 받습니다.

| 값 | 설명 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `repo` | Git Sync 또는 온프레미스 파일 프로비저닝의 저장소가 리소스를 관리하며, `grafana.app/managerId`에 저장소 이름이 들어 있습니다. |
| `terraform` | Terraform 프로바이더가 리소스를 관리합니다. |
| `kubectl` | `kubectl`로 적용한 Kubernetes 매니페스트가 리소스를 관리합니다. |
| `plugin` | 플러그인이 리소스를 관리합니다. |
| `grafana` | Grafana가 리소스를 직접 관리합니다. |
| `file-provisioning` | `bootstrap_path`가 등록하는 저장소처럼 인스턴스를 시작할 때 사용한 파일이 리소스를 설정합니다. |

`terraform`과 `kubectl`만 수동으로 설정할 수 있습니다. 나머지는 Grafana가 도출하며, 파일 프로비저너가 아닌 다른 호출자가 `classic-file-provisioning`을 설정하는 쓰기를 거부합니다.

Grafana는 레거시 프로비저닝, 즉 클래식 파일 프로비저닝, 레거시 Alerting 프로비저닝 HTTP API, Alerting Convert Prometheus API의 리소스에 사용 중단된 `classic-file-provisioning`, `classic-api-provisioning`, `classic-converted-prometheus` 값도 설정합니다. 이 값은 마이그레이션용으로만 존재하며, 새 리소스는 앞의 표에 있는 값 중 하나를 사용합니다.

### 관리자 동작 어노테이션

다음 어노테이션을 사용하여 다른 주체가 관리형 리소스로 할 수 있는 작업과 관리자가 리소스로 수행하는 작업을 제어합니다.

| 어노테이션 | 설명 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `grafana.app/managerAllowsEdits` | `true`이면 관리자가 아닌 요청자가 리소스를 편집할 수 있습니다. 어노테이션이 없거나 `false`로 설정된 경우 Grafana는 리소스를 관리자 외부에서 읽기 전용으로 취급합니다. |
| `grafana.app/managerSuspended` | `true`이면 관리자가 리소스 업데이트를 건너뜁니다. 관리자를 제거하지 않고 조정을 일시 중지하는 데 사용합니다. |

각 도구가 `grafana.app/managerAllowsEdits`를 설정하는 방법은 [관리형 리소스 편집하기](#edit-a-managed-resource)를 참고하세요.

### 소스 어노테이션

Git Sync 같은 일부 코드형 도구는 단일 정보 출처인 리소스 정의 파일과 Grafana를 동기화된 상태로 유지합니다. Grafana는 프로비저닝된 리소스가 어떤 파일에서 왔는지를 다른 정보와 함께 다음 어노테이션에 기록합니다.

| 어노테이션 | 설명 |
| ----------------------------- | ------------------------------------------------------------------------------------------------- |
| `grafana.app/sourcePath` | 소스에 있는 리소스 정의의 경로입니다(예: `dashboards/my-dashboard.json`). |
| `grafana.app/sourceChecksum` | Git 커밋 해시 같은 소스에 있는 리소스 정의의 체크섬입니다. |
| `grafana.app/sourceTimestamp` | 소스에서 리소스 정의가 마지막으로 변경된 시간이며, 밀리초 단위의 Unix 타임스탬프입니다. |

### 사용 중단된 저장소 어노테이션

이전 버전의 Grafana는 다음 어노테이션으로 Git Sync 소유권을 기록했습니다. Grafana는 여전히 이를 읽지만 대신 관리자 어노테이션과 소스 어노테이션을 씁니다.

| 사용 중단된 어노테이션 | 대체 어노테이션 |
| --------------------------- | ------------------------------------------------------------------- |
| `grafana.app/repoName` | `grafana.app/managedBy`가 `repo`로 설정된 `grafana.app/managerId` |
| `grafana.app/repoPath` | `grafana.app/sourcePath` |
| `grafana.app/repoHash` | `grafana.app/sourceChecksum` |
| `grafana.app/repoTimestamp` | `grafana.app/sourceTimestamp` |
