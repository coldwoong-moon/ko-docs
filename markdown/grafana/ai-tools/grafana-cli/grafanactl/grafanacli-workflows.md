<!-- 원문: https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/grafanactl/grafanacli-workflows/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# `grafanactl`로 리소스 관리하기

!!! caution

    `grafanactl`은 사용 중단될 예정이며, 그동안 배운 점과 경험을 모두 새롭고 개선된 CLI 도구인 [`gcx`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)에 반영하고 있습니다. GitHub의 `grafanactl` 저장소는 보관 처리될 예정입니다. 현재 상태는 [저장소](https://github.com/grafana/grafanactl)에서 확인하세요.

    `grafanactl`에서 `gcx`로 마이그레이션하려면 `grafanactl`을 `gcx`로 검색하여 바꾸세요. `grafanactl resources serve`는 대신 `gcx dev serve`를 사용하세요.

## 환경 간에 리소스 마이그레이션하기

`config`와 `resources` 옵션을 사용하여 한 환경에서 다른 환경으로, 예를 들어 개발 환경에서 프로덕션 환경으로 Grafana 리소스를 마이그레이션할 수 있습니다.
`config` 옵션을 사용하면 설정 컨텍스트를 정의할 수 있습니다.
`resources`를 `pull`, `push`, `serve`와 함께 사용하면 한 인스턴스에서 정의된 리소스를 가져와 다른 인스턴스로 푸시할 수 있습니다. `Serve`를 사용하면 푸시하기 전에 변경 사항을 로컬에서 미리 볼 수 있습니다.

다음 단계에 따라 환경 간에 리소스를 마이그레이션합니다.

!!! note

    현재 `serve` 명령은 대시보드에서만 작동합니다.

다음 단계에 따라 환경 간에 리소스를 마이그레이션합니다.

!!! note

    리소스는 기본적으로 `./resources` 디렉터리로 가져오고 그 디렉터리에서 푸시합니다.
    디스크의 사용자 지정 경로를 지정하려면 `-p, --path` 플래그로 설정할 수 있습니다.

1. **개발 인스턴스**에서 Grafana UI를 사용하여 대시보드와 기타 리소스를 변경합니다.
1. 개발 환경에서 로컬 컴퓨터로 해당 리소스를 가져옵니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources pull --path ./resources/ -o yaml
    ```

1. (선택 사항) 푸시하기 전에 리소스를 로컬에서 미리 봅니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources serve ./resources/
    ```

1. **프로덕션 인스턴스**로 전환하고 리소스를 푸시합니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources push -p ./resources/
    ```

## Grafana 리소스 백업하기

이 워크플로는 한 인스턴스의 모든 Grafana 리소스를 백업하고 나중에 복원하는 데 도움이 됩니다. 설정을 복제하거나 재해 복구를 수행할 때 유용합니다.

1. `grafanactl`을 사용하여 대상 환경에서 모든 리소스를 가져옵니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources pull --path ./resources/ -o yaml
    ```

1. 내보낸 리소스를 버전 관리 시스템이나 클라우드 스토리지에 저장합니다.

## Grafana 리소스 복원하기

1. (선택 사항) 백업을 로컬에서 미리 봅니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources serve ./resources/
    ```

1. 나중에 리소스를 복원하거나 다른 인스턴스에 복원하려면 저장된 리소스를 푸시합니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources push -p ./resources/
    ```

## 코드로 대시보드 관리하기

이 워크플로를 사용하면 대시보드를 코드로 정의하고 관리하며 Git과 같은 버전 관리 시스템에 저장할 수 있습니다. 변경 이력을 유지하고, 대시보드 설계에 협업하고, 환경 간 일관성을 보장하려는 팀에 유용합니다.

1. 대시보드 생성 스크립트를 사용합니다(예: [Foundation SDK](https://github.com/grafana/grafana-foundation-sdk) 사용). 구현 예시는 코드형 Grafana [실습 저장소](https://github.com/grafana/dashboards-as-code-workshop/tree/main/part-one-golang-starter)에서 찾을 수 있습니다.

1. 대시보드 생성기의 출력을 로컬에서 서빙하고 미리 봅니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources serve --script 'go run scripts/generate-dashboard.go' --watch './scripts'
    ```

1. 출력이 올바르게 보이면 대시보드 매니페스트 파일을 생성합니다.

    ```bash
    go run scripts/generate-dashboard.go --generate-resource-manifests --output './resources'
    ```

1. 생성된 리소스를 Grafana 인스턴스로 푸시합니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    grafanactl resources push -p ./resources/
    ```

## 터미널에서 리소스 탐색 및 수정하기

이 섹션에서는 Grafana CLI를 사용하여 터미널에서 직접 Grafana 리소스와 상호 작용하는 방법을 설명합니다. 이러한 명령을 사용하면 Grafana UI를 사용하지 않고도 리소스를 탐색하고, 살펴보고, 업데이트하고, 삭제할 수 있습니다. 이 방식은 리소스를 더 효율적으로 관리하거나 Grafana 작업을 자동화된 워크플로에 통합하려는 고급 사용자에게 유용합니다.

### 잘못된 데이터 소스를 사용하는 대시보드 찾아 삭제하기

이 워크플로를 사용하여 잘못되었거나 오래된 데이터 소스를 참조하는 대시보드를 식별하고 필요한 경우 제거합니다.

1. 컨텍스트를 적절한 환경으로 설정합니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    ```

1. 특정 데이터 소스를 사용하는 대시보드를 찾습니다.

    ```bash
    grafanactl resources get dashboards -ojson | jq '.items | map({ uid: .metadata.name, datasources: .spec.panels | map(.datasource.uid)  })'
    [
       {
          "uid": "important-production-dashboard",
          "datasources": [
             "mimir-prod"
          ]
       },
       {
          "uid": "test-dashboard-from-dev",
          "datasources": [
             "mimir-prod",
             "mimir-dev"
          ]
       },
       {
          "uid": "test-dashboard-from-stg",
          "datasources": [
             "mimir-prod",
             "mimir-stg",
             "mimir-dev"
          ]
       }
    ]
    ```

    이 명령은 대시보드 UID를 패널에서 사용하는 데이터 소스 UID와 함께 나열합니다. 이를 통해 잘못되었거나 예상치 못한 데이터 소스를 사용하는 대시보드를 식별할 수 있습니다.

1. 식별한 대시보드를 직접 삭제합니다.

    ```bash
    grafanactl resources delete dashboards/test-dashboard-from-stg,test-dashboard-from-dev
    ✔ 2 resources deleted, 0 errors
    ```

### 이전 API 버전을 사용하는 대시보드 찾아 사용 중단으로 표시하기

이 워크플로를 사용하여 사용 중단된 API 버전을 사용하는 대시보드를 찾아 그에 맞게 표시합니다.

1. 컨텍스트를 적절한 환경으로 설정합니다.

    ```bash
    grafanactl config use-context YOUR_CONTEXT
    ```

1. 사용 가능한 모든 리소스 유형과 버전을 나열합니다.

    ```bash
    grafanactl resources list
    ```

    이 명령은 버전, 유형, 수량을 포함한 리소스 목록을 반환합니다.

    ```bash
    GROUP                               VERSION   KIND
    folder.grafana.app                  v1        folder
    dashboard.grafana.app               v1        dashboard
    dashboard.grafana.app               v1        librarypanel
    dashboard.grafana.app               v2        dashboard
    dashboard.grafana.app               v2        librarypanel
    playlist.grafana.app                v1        playlist
    ```

1. 사용 중단된 API 버전을 여전히 사용하는 대시보드를 찾습니다.

    ```bash
    grafanactl resources get dashboards.v1.dashboard.grafana.app
    ```

    이 명령은 리소스 유형, 리소스 이름, 연결된 네임스페이스를 표시하는 표를 반환합니다.

    ```bash
    KIND         NAME                                   NAMESPACE
    dashboards   really-old-dashboard                   default
    ```

1. 이러한 대시보드를 각각 편집하여 `deprecated` 태그를 추가합니다.

    ```bash
    grafanactl resources edit dashboards.v1.dashboard.grafana.app/really-old-dashboard -p '{"spec":{"tags":["deprecated"]}}'
    ```

!!! tip

    `grafanactl --help` 명령을 사용하여 도움말을 볼 수 있습니다.
