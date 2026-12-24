<!-- 원문: https://docs.github.com/en/actions/how-tos/manage-runners/github-hosted-runners/use-github-hosted-runners | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub 호스팅 러너 사용하기

GitHub에서 호스팅하는 가상 머신에서 실행되도록 작업을 할당할 수 있습니다.

## GitHub 호스팅 러너 사용하기

GitHub 호스팅 러너를 사용하려면 작업을 만들고 `runs-on`을 사용해 `ubuntu-latest`, `windows-latest`, `macos-latest`처럼 작업을 처리할 러너의 유형을 지정합니다. 러너 유형의 전체 목록은 [GitHub 호스팅 러너 레퍼런스](../../../reference/runners/github-hosted-runners.md#supported-runners-and-hardware-resources)를 참고하세요. 리포지토리에 대한 `repo: write` 액세스 권한이 있으면 리포지토리의 워크플로에서 사용할 수 있는 러너 목록을 볼 수 있습니다. 자세한 내용은 [리포지토리에서 사용 가능한 러너 보기](#viewing-available-runners-for-a-repository)를 참고하세요.

작업이 시작되면 GitHub는 해당 작업을 위한 새 VM을 자동으로 프로비저닝합니다. 작업의 모든 단계는 VM에서 실행되므로 해당 작업의 단계는 러너의 파일 시스템을 사용해 정보를 공유할 수 있습니다. 워크플로는 VM에서 직접 실행하거나 Docker 컨테이너에서 실행할 수 있습니다. 작업이 완료되면 VM은 자동으로 폐기됩니다.

다음 다이어그램은 워크플로의 두 작업이 서로 다른 두 GitHub 호스팅 러너에서 실행되는 방식을 보여 줍니다.

![두 개의 작업으로 구성된 워크플로의 다이어그램. 한 작업은 Ubuntu에서 실행되고 다른 작업은 Windows에서 실행됩니다.](../../../../../github-actions/img/help/actions/overview-github-hosted-runner.png.webp)

다음 예제 워크플로에는 `Run-npm-on-Ubuntu`와 `Run-PSScriptAnalyzer-on-Windows`라는 두 개의 작업이 있습니다. 이 워크플로가 트리거되면 GitHub는 각 작업에 대해 새 가상 머신을 프로비저닝합니다.

- `Run-npm-on-Ubuntu`라는 작업은 작업의 `runs-on:`이 `ubuntu-latest`를 지정하므로 Linux VM에서 실행됩니다.
- `Run-PSScriptAnalyzer-on-Windows`라는 작업은 작업의 `runs-on:`이 `windows-latest`를 지정하므로 Windows VM에서 실행됩니다.

```yaml
name: Run commands on different operating systems
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  Run-npm-on-Ubuntu:
    name: Run npm on Ubuntu
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v7
        with:
          node-version: '24'
      - run: npm help

  Run-PSScriptAnalyzer-on-Windows:
    name: Run PSScriptAnalyzer on Windows
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v6
      - name: Install PSScriptAnalyzer module
        shell: pwsh
        run: |
          Set-PSRepository PSGallery -InstallationPolicy Trusted
          Install-Module PSScriptAnalyzer -ErrorAction Stop
      - name: Get list of rules
        shell: pwsh
        run: |
          Get-ScriptAnalyzerRule
```

작업이 실행되는 동안 GitHub UI에서 로그와 출력을 볼 수 있습니다.

![워크플로 실행의 스크린샷. "Run PSScriptAnalyzer on Windows" 작업의 단계가 표시되어 있습니다.](../../../../../github-actions/img/help/repository/actions-runner-output.png.webp)

GitHub Actions 러너 애플리케이션은 오픈 소스입니다. [runner](https://github.com/actions/runner) 리포지토리에서 기여하고 이슈를 제출할 수 있습니다.

## 리포지토리에서 사용 가능한 러너 보기

리포지토리에 대한 `repo: write` 액세스 권한이 있으면 리포지토리에서 사용할 수 있는 러너 목록을 볼 수 있습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 왼쪽 사이드바의 "Management" 섹션에서 **Runners**를 클릭합니다.
1. 리포지토리에서 사용 가능한 GitHub 호스팅 러너 목록을 검토합니다.
1. 선택적으로 러너의 레이블을 복사해 워크플로에서 사용하려면 러너 오른쪽의 ![추가 옵션](../../../../../github-actions/img/octicon-kebab-horizontal.svg){width="16"}을 클릭한 다음 **Copy label**을 클릭합니다.

!!! note "Note"

    엔터프라이즈 및 조직 소유자는 이 페이지에서 러너를 만들 수 있습니다. 새 러너를 만들려면 러너 목록의 오른쪽 위에서 **New runner**를 클릭해 리포지토리에 러너를 추가합니다.

    자세한 내용은 [대형 러너 관리하기](../larger-runners/manage-larger-runners.md)와 [자체 호스팅 러너 추가하기](../self-hosted-runners/add-runners.md)를 참고하세요.
