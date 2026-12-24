<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/provision-resources/file-path-setup/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 파일 프로비저닝 설정하기

!!! note

    온프레미스 파일 프로비저닝은 Grafana v12 이상의 오픈 소스 및 Enterprise 에디션에서 사용할 수 있습니다. **Grafana Cloud에서는 사용할 수 없습니다**. 이 새로운 파일 프로비저닝 기능은 대시보드에만 사용할 수 있으며 당분간은 기존 프로비저닝을 대체하지 않습니다.

    설정 파일을 사용하는 기존 프로비저닝은 [Grafana 프로비저닝하기](../../administration/provisioning/index.md)를 참고하세요.

로컬 파일 프로비저닝을 사용하여 로컬 파일 시스템에 저장한 리소스를 Grafana 인스턴스에 포함합니다.

로컬 경로 마운트를 `repository`라고 합니다. 파일 프로비저닝은 [Git Sync](../git-sync/index.md)와 같은 `Repository` 리소스를 사용하며, 저장소 `type`은 `local`로 설정하고 `path`는 Grafana 서버 파일 시스템의 디렉터리를 가리킵니다.

로컬 경로를 사용하면 S3 버킷을 로컬 경로로 마운트할 수 있는 `fuse` 같은 도구와도 함께 사용할 수 있습니다. `restic` 같은 도구를 사용하여 선호하는 백업 스토리지 솔루션에 대시보드를 자동으로 백업할 수도 있습니다.

파일 프로비저닝은 두 가지 방법으로 설정할 수 있습니다.

- **Administration** > **Provisioning**을 통해 [UI 사용](#set-up-file-provisioning-using-the-ui)
- Grafana CLI인 `gcx`로 [코드로](#set-up-file-provisioning-as-code) 설정하여 GitOps 스타일 워크플로에서 설정 관리

두 방법 모두 먼저 Grafana 설정 파일에서 [허용된 경로를 설정](#configure-permitted-paths)해야 합니다.

!!! note

    UI에서는 이 기능을 *파일 프로비저닝*이라고 하고 저장 위치를 *로컬 스토리지*라고 합니다. `Repository` 리소스에서 해당하는 저장소 `type` 값은 `local`이며 경로는 `spec.local.path`에 설정됩니다.

## 새로운 파일 프로비저닝 기능

**Administration** > **Provisioning**을 사용하는 로컬 파일 프로비저닝은 Grafana가 대시보드 파일을 위해 로컬 파일 시스템을 참조하는 데 사용해 온 기존 방법을 결국 대체할 예정입니다.

!!! note

    프로덕션 시스템에서는 로컬 파일 시스템의 대시보드를 Grafana 인스턴스에 포함하는 데 **Administration** > **Provisioning** 대신 `folderFromFilesStructure` 기능을 사용하세요. 자세한 내용은 [Grafana 프로비저닝하기](../../administration/provisioning/index.md#provision-folders-structure-from-filesystem-to-grafana)를 참고하세요.

## 시작하기 전에

파일 프로비저닝을 설정하려면 다음이 필요합니다.

- Grafana 조직의 관리 권한
- 대시보드를 저장할 로컬 디렉터리. GitHub 저장소를 사용하려면 [Git Sync 설정하기](../git-sync/git-sync-setup/index.md)를 참고하세요.
- `custom.ini`의 `permitted_provisioning_paths` 섹션 업데이트
- 로컬 파일 프로비저닝의 제한 사항에 대한 이해. 자세한 내용은 [작동 방식](index.md#how-it-works)을 참고하세요.
- 파일 프로비저닝을 코드로 설정하려면 Grafana 인스턴스 세부 정보로 설정된 `gcx`도 필요합니다. 설정 지침은 [Grafana CLI 문서](../../ai-tools/grafana-cli/index.md)를 참고하세요.

## 허용된 경로 설정하기

`provisioning` 기능 토글은 Grafana Cloud에서 기본적으로 활성화되어 있으며, Grafana v13부터는 OSS와 Enterprise에서도 활성화되어 있습니다. 기능 토글을 수동으로 설정할 필요가 없습니다.

로컬 설정은 상대 경로여야 하며 해당 상대 경로가 `permitted_provisioned_paths` 설정 옵션에 설정되어 있어야 합니다.
이 설정 옵션은 작업 디렉터리, 즉 Grafana를 실행하는 위치를 기준으로 합니다. 일반적으로 `/usr/share/grafana` 또는 이와 비슷한 위치입니다.

로컬 파일 경로는 설정에서 허용하는 모든 디렉터리를 가리킬 수 있습니다.
기본 경로는 `grafana` 설치 디렉터리의 `devenv/dev-dashboards`와 `conf/provisioning`입니다.

경로는 선택한 시스템에서 표준 파일 디렉터리로 동작해야 합니다.
모든 하위 디렉터리가 자동으로 포함됩니다.

`permitted_provisioning_paths`에 입력한 값은 **Connect to local storage** 마법사 또는 `Repository` 리소스의 `spec.local.path` 필드에 로컬 경로를 입력할 때 기준 경로가 됩니다.

1. Grafana 설정 파일인 `grafana.ini` 또는 `custom.ini`를 엽니다. 운영 체제에 따른 파일 위치는 [설정 파일 위치](../../setup-grafana/configure-grafana/index.md)를 참고하세요.
1. `[paths]` 섹션을 찾거나 추가합니다. 둘 이상의 위치를 추가하려면 파이프 문자(`|`)로 경로를 구분합니다. 목록에 빈 경로나 끝에 붙은 파이프가 있으면 안 됩니다. 다음 값을 추가합니다.

    ```ini
    [paths]
    ; This is devenv/dev-dashboards and conf/provisioning by default.
    permitted_provisioning_paths = grafana/ | /etc/grafana/provisioning/
    ```

1. 파일의 변경 사항을 저장하고 Grafana를 시작합니다.

## UI로 파일 프로비저닝 설정하기

파일 기반 프로비저닝을 사용하려면 저장소에서 대시보드가 저장된 `grafana` 폴더의 파일 경로가 필요합니다.

파일 기반 프로비저닝 설정을 시작하는 방법은 다음과 같습니다.

1. Grafana Admin 플래그가 설정된 계정으로 Grafana 서버에 로그인합니다.
1. 왼쪽 메뉴에서 **Administration**을 선택한 다음 **Provisioning**을 선택합니다.
1. [Configure file provisioning](#set-up-file-provisioning-using-the-ui)을 선택합니다.

### 로컬 스토리지에 연결하기

로컬 경로는 설정에서 허용하는 모든 디렉터리를 가리킬 수 있습니다.
자세한 내용은 [허용된 경로 설정하기](#configure-permitted-paths)를 참고하세요.

시작 경로는 항상 작업 중인 `grafana` 디렉터리입니다.
입력해야 하는 접두사는 `permitted_provisioning_paths`에 설정된 위치에 따라 결정됩니다.
기본 경로는 `grafana` 설치 디렉터리의 `devenv/dev-dashboards`와 `conf/provisioning`입니다.
Grafana UI에 입력하는 값은 설정된 값 중 하나로 *시작해야* 합니다. 예를 들어 `conf/provisioning/test`는 유효하지만 `conf/test`는 유효하지 않습니다.

1. **Local path**를 입력합니다(예: `grafana/`). 설정된 `permitted_provisioned_paths` 중 하나로 시작해야 합니다.
1. **Choose what to synchronize**를 선택합니다.

설정 프로세스가 경로를 확인하고 문제가 발생하면 오류 메시지를 제공합니다.

### 동기화할 항목 선택하기

#### 동기화 제한 사항

전체 인스턴스 동기화를 사용하려면 해당 옵션을 명시적으로 활성화해야 합니다.

다음 사항이 적용됩니다.

- 설정이 완료된 후에는 새 알림이나 라이브러리 패널을 생성할 수 없습니다.
- 전체 인스턴스 동기화를 선택했는데 알림과 라이브러리 패널을 사용하려면 프로비저닝된 저장소를 삭제하고 폴더 동기화로 다시 연결해야 합니다.

#### 동기화 설정하기

인스턴스의 나머지 부분에 영향을 주지 않고 외부 리소스를 새 폴더에 동기화할 수 있습니다.

동기화를 설정하는 방법은 다음과 같습니다.

1. 동기화할 리소스를 선택합니다.

1. 저장소 연결의 **Display name**을 입력합니다. 이 연결에 저장된 리소스는 Grafana UI에서 선택한 표시 이름 아래에 나타납니다.

1. **Synchronize**를 클릭하여 계속합니다.

1. 최대 10개의 연결에 대해 이 과정을 반복할 수 있습니다.

!!! note

    선택적으로 관리되지 않는 리소스를 프로비저닝된 폴더로 내보낼 수 있습니다. 방법은 [외부 스토리지와 동기화하기](#synchronize-with-external-storage)를 참고하세요.

### 외부 스토리지와 동기화하기

이 단계에서는 이전 단계에서 선택한 리소스를 동기화합니다. 선택적으로 **Migrate existing resources** 상자를 선택하여 관리되지 않는 대시보드를 프로비저닝된 폴더로 마이그레이션할 수 있습니다.

**Begin synchronization**을 선택하여 프로세스를 시작합니다. 이 일회성 단계 이후에는 모든 업데이트가 로컬 파일 경로에 자동으로 저장되고 인스턴스에 다시 프로비저닝됩니다.

초기 동기화 중에는 대시보드를 일시적으로 사용할 수 없습니다. 데이터나 설정은 손실되지 않습니다.
프로세스에 걸리는 시간은 관련된 리소스의 수에 따라 다릅니다.

### 추가 설정 선택하기

원하는 경우 동기화된 파일을 **Read only**로 설정하여 Grafana를 통해 리소스를 변경할 수 없게 할 수 있습니다.
Grafana 외부에서 만들어 로컬 저장소에 저장한 리소스는 Grafana에 반영됩니다.

**Finish**를 선택합니다.

## 코드로 파일 프로비저닝 설정하기

파일 프로비저닝은 Git Sync와 같은 `Repository` 사용자 지정 리소스 정의(CRD)를 사용하여 코드로 관리되므로 YAML 파일에 정의하고 `gcx`로 Grafana에 푸시할 수 있습니다. 이 방식을 사용하면 Grafana UI를 사용하는 대신 자동화된 GitOps 스타일 워크플로로 파일 프로비저닝을 관리할 수 있습니다.

`gcx`로 파일 프로비저닝을 코드로 설정하려면 다음 단계를 따르세요.

1. [저장소 리소스를 생성합니다](#create-the-repository-resource).
1. [리소스를 Grafana에 푸시합니다](#push-the-resource-to-grafana).
1. [저장소 리소스를 관리합니다](#manage-the-repository-resource).
1. [Grafana에서 대시보드를 확인합니다](#verify-your-dashboards-in-grafana).

### 저장소 리소스 생성하기

파일 프로비저닝 설정을 정의하는 `repository.yaml` 파일을 생성합니다. 저장소 `type`을 `local`로 설정하고 `spec.local.path`에 대시보드가 있는 디렉터리를 지정합니다.

```yaml
apiVersion: provisioning.grafana.app/v0alpha1
kind: Repository
metadata:
  name: '<REPOSITORY_NAME>'
spec:
  title: '<REPOSITORY_TITLE>'
  type: local
  local:
    path: '<LOCAL_PATH>'
  sync:
    enabled: true
    intervalSeconds: 60
    target: folder
  workflows:
    - write
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<REPOSITORY_NAME>`_: 이 저장소 리소스의 고유 식별자입니다.
- _`<REPOSITORY_TITLE>`_: Grafana UI에 표시되는 사람이 읽을 수 있는 이름입니다.
- _`<LOCAL_PATH>`_: 대시보드가 있는 디렉터리의 경로입니다. 설정된 `permitted_provisioning_paths` 중 하나로 시작해야 합니다(예: `grafana/`).

!!! note

    파일 프로비저닝은 두 가지 동기화 대상을 지원합니다. `target: folder`(기본값)는 저장소 이름을 딴 폴더를 생성하고 동기화된 리소스를 그 안에 배치하며, `target: folderless`는 래퍼 폴더를 생성하지 않고 동기화된 리소스를 최상위 수준에 배치합니다. 자세한 내용은 [동기화 대상](../git-sync/key-concepts.md#sync-targets)을 참고하세요.

### 설정 매개변수

다음 설정 매개변수를 사용할 수 있습니다.

| 필드 | 설명 |
| --------------------------- | ------------------------------------------------------------------------------ |
| `metadata.name` | 이 저장소 리소스의 고유 식별자 |
| `spec.title` | Grafana UI에 표시되는 사람이 읽을 수 있는 이름 |
| `spec.type` | 저장소 유형. 파일 프로비저닝에서는 `local`로 설정 |
| `spec.local.path` | 허용된 경로 안에서 대시보드가 있는 디렉터리의 경로 |
| `spec.sync.enabled` | 동기화 활성화(true/false) |
| `spec.sync.intervalSeconds` | 초 단위 동기화 간격 |
| `spec.sync.target` | 동기화된 대시보드를 배치할 위치(`folder` 또는 `folderless`) |
| `spec.workflows` | 활성화된 워크플로: `write`(직접 변경). 읽기 전용 마운트의 경우 비워 둠 |

### 리소스를 Grafana에 푸시하기

리소스를 푸시하기 전에 Grafana 인스턴스 세부 정보로 `gcx`를 설정합니다. 설정 지침은 [Grafana CLI 문서](../../ai-tools/grafana-cli/index.md)를 참고하세요.

저장소 설정을 푸시합니다.

```sh
gcx resources push --path <DIRECTORY>
```

`--path` 매개변수는 `repository.yaml` 파일이 있는 디렉터리를 가리켜야 합니다.

푸시한 후 Grafana는 다음을 수행합니다.

1. 저장소 리소스를 생성합니다.
1. 설정된 로컬 경로에서 대시보드를 읽습니다.
1. 설정된 간격으로 동기화를 시작합니다.

### 저장소 리소스 관리하기

다음 명령을 사용하여 파일 프로비저닝 저장소를 관리합니다.

모든 저장소를 나열하려면 다음을 실행합니다.

```sh
gcx resources get repositories
```

특정 저장소의 세부 정보를 가져오려면 다음을 실행합니다.

```sh
gcx resources get repository/<REPOSITORY_NAME>
gcx resources get repository/<REPOSITORY_NAME> -o json
gcx resources get repository/<REPOSITORY_NAME> -o yaml
```

저장소를 업데이트하려면 다음을 실행합니다.

```sh
gcx resources edit repository/<REPOSITORY_NAME>
```

저장소를 삭제하려면 다음을 실행합니다.

```sh
gcx resources delete repository/<REPOSITORY_NAME>
```

## Grafana에서 대시보드 확인하기

지정한 위치에서 대시보드를 사용할 수 있는지 확인하려면 **Dashboards**를 클릭합니다. 대시보드 이름은 **Name** 열에 나열됩니다.
