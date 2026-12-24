<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/larger-runners/use-larger-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 대형 러너에서 작업 실행하기

사용 가능한 대형 러너를 파악한 다음 러너 그룹과 워크플로 레이블을 사용해 작업을 적절한 러너로 라우팅하세요.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    대형 러너는 GitHub Team 또는 GitHub Enterprise Cloud 요금제를 사용하는 조직과 엔터프라이즈만 사용할 수 있습니다.

## 리포지토리에서 사용 가능한 러너 파악하기

리포지토리에 대한 `repo: write` 액세스 권한이 있으면 리포지토리에서 사용할 수 있는 러너 목록을 볼 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바의 "Management" 섹션에서 **Runners**를 클릭합니다.
1. 리포지토리에서 사용 가능한 러너 목록을 검토합니다.
1. 선택적으로 러너의 레이블을 복사해 워크플로에서 사용하려면 러너 오른쪽의 ![추가 옵션](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}을 클릭한 다음 **Copy label**을 클릭합니다.

!!! note "Note"

    엔터프라이즈 및 조직 소유자는 이 페이지에서 러너를 만들 수 있습니다. 새 러너를 만들려면 러너 목록의 오른쪽 위에서 **New runner**를 클릭해 리포지토리에 러너를 추가합니다.

    자세한 내용은 [대형 러너 관리하기](manage-larger-runners.md)와 [자체 호스팅 러너 추가하기](../self-hosted-runners/add-runners.md)를 참고하세요.

## 워크플로에서 대형 러너를 대상으로 지정하기

사용하려는 대형 러너를 파악한 후에는 러너 그룹, 워크플로 레이블 또는 둘 다를 사용해 워크플로에서 해당 러너를 대상으로 지정할 수 있습니다. 작업을 러너 집합으로 라우팅하려면 러너 그룹을, 특정 레이블이 있는 러너를 대상으로 지정하려면 워크플로 레이블을, 작업이 두 조건을 모두 충족해야 하면 둘 다를 사용하세요.

관리자가 표준 GitHub 호스팅 러너를 비활성화한 경우 러너 그룹만 사용할 수 있습니다.

### 러너 그룹으로 대상 지정하기

워크플로에서 러너 그룹 이름을 참조합니다. 특정 그룹에서 사용 가능한 아무 러너로나 작업을 라우팅하려는 경우에 사용하세요.

=== "Linux"

    이 예제에서는 러너가 `build-runners`라는 그룹에 추가되었습니다. `runs-on` 키는 `build-runners` 그룹에서 사용할 수 있는 러너로 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on: 
          group: build-runners
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '14'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "Windows"

    이 예제에서는 러너가 `build-runners`라는 그룹에 추가되었습니다. `runs-on` 키는 `build-runners` 그룹에서 사용할 수 있는 러너로 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on: 
          group: build-runners
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '14'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "macOS"

    이 예에서 `runs-on` 키는 `macos-build-runners` 그룹에서 사용 가능한 아무 러너로나 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-swift-version:
        runs-on:
          group: macos-build-runners
        steps:
          - uses: actions/checkout@v6
          - name: Build
            run: swift build
          - name: Run tests
            run: swift test
    ```

### 워크플로 레이블로 대상 지정하기

특정 레이블을 공유하는 러너로 작업을 라우팅하려면 워크플로에서 워크플로 레이블을 참조합니다.

대형 러너에는 러너 이름과 일치하는 워크플로 레이블이 자동으로 할당됩니다.

=== "Linux"

    이 예에서 `runs-on` 키는 `ubuntu-24.04-16core` 레이블이 할당된 사용 가능한 아무 러너로나 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on:
          labels: ubuntu-24.04-16core
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '24'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "Windows"

    이 예에서 `runs-on` 키는 `windows-2022-16core` 레이블이 할당된 사용 가능한 아무 러너로나 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on:
          labels: windows-2022-16core
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '24'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "macOS"

    macOS 대형 러너의 경우 GitHub에서 정의한 워크플로 레이블이나, 러너를 만들 때 설정한 대형 러너 이름에서 자동으로 할당되는 워크플로 레이블을 사용할 수 있습니다. 사용 가능한 macOS 워크플로 레이블 목록은 [대형 러너 레퍼런스](../../../reference/runners/larger-runners.md#available-macos-larger-runners-and-labels)를 참고하세요.

    이 예에서 `runs-on` 키는 `macos-26-xlarge` 레이블이 할당된 사용 가능한 아무 러너로나 작업을 보냅니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-swift-version:
        runs-on: macos-26-xlarge
        steps:
          - uses: actions/checkout@v6
          - name: Build
            run: swift build
          - name: Run tests
            run: swift test
    ```

### 레이블과 그룹을 사용해 작업이 실행되는 위치 제어하기

작업이 특정 그룹에 속하면서 특정 레이블도 있는 러너에서만 실행되어야 하면 레이블과 그룹을 모두 사용하세요. 러너가 작업을 실행하려면 두 요구 사항을 모두 충족해야 합니다.

=== "Linux"

    그룹과 레이블을 결합하면 러너는 두 요구 사항을 모두 충족해야 작업을 실행할 수 있습니다.

    이 예제에서 `runs-on` 키는 `group`과 `labels`를 결합해, 그룹 안에서 일치하는 레이블도 있는 사용 가능한 러너로 작업을 라우팅합니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on:
          group: ubuntu-runners
          labels: ubuntu-24.04-16core
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '14'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "Windows"

    그룹과 레이블을 결합하면 러너는 두 요구 사항을 모두 충족해야 작업을 실행할 수 있습니다.

    이 예제에서 `runs-on` 키는 `group`과 `labels`를 결합해, 그룹 안에서 일치하는 레이블도 있는 사용 가능한 러너로 작업을 라우팅합니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-bats-version:
        runs-on:
          group: ubuntu-runners
          labels: ubuntu-24.04-16core
        steps:
          - uses: actions/checkout@v6
          - uses: actions/setup-node@v7
            with:
              node-version: '14'
          - run: npm install -g bats
          - run: bats -v
    ```

=== "macOS"

    이 예제에서 `runs-on` 키는 `group`과 `labels`를 결합해, 그룹 안에서 일치하는 레이블도 있는 사용 가능한 러너로 작업을 라우팅합니다.

    ```yaml
    name: learn-github-actions
    on: [push]
    jobs:
      check-swift-version:
        runs-on:
          group: macos-runners
          labels: macos-26-xlarge
        steps:
          - uses: actions/checkout@v6
          - name: Build
            run: swift build
          - name: Run tests
            run: swift test
    ```

## 더 읽을거리

`runs-on` 키의 구문에 대한 자세한 내용은 [GitHub Actions 워크플로 구문](../../../reference/workflows-and-actions/workflow-syntax.md#jobsjob_idruns-on)을 참고하세요.

사양, 레이블, 제한 사항, 문제 해결 정보는 [대형 러너 레퍼런스](../../../reference/runners/larger-runners.md)를 참고하세요.
