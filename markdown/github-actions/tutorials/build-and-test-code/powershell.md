<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/powershell | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# PowerShell 빌드와 테스트

PowerShell 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 CI에 PowerShell을 사용하는 방법을 보여 줍니다. Pester를 사용하고, 종속성을 설치하고, 모듈을 테스트하고, PowerShell Gallery에 게시하는 방법을 설명합니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 PowerShell과 Pester가 포함됩니다.

최신 소프트웨어와 미리 설치된 PowerShell 및 Pester 버전의 전체 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML과 GitHub Actions 구문을 잘 알고 있어야 합니다. 자세한 내용은 [워크플로 작성하기](../../how-tos/write-workflows/index.md)를 참고하세요.

PowerShell과 Pester를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 다음을 참고하세요.

- [Getting started with PowerShell](https://docs.microsoft.com/powershell/scripting/learn/ps101/01-getting-started)
- [Pester](https://pester.dev)

## Pester용 워크플로 추가하기

PowerShell과 Pester로 테스트를 자동화하려면 변경 사항이 리포지토리에 푸시될 때마다 실행되는 워크플로를 추가하면 됩니다. 다음 예에서는 `Test-Path`를 사용해 `resultsfile.log`라는 파일이 있는지 확인합니다.

이 예제 워크플로 파일은 리포지토리의 `.github/workflows/` 디렉터리에 추가해야 합니다.

```yaml
name: Test PowerShell on Ubuntu
on: push

jobs:
  pester-test:
    name: Pester test
    runs-on: ubuntu-latest
    steps:
      - name: Check out repository code
        uses: actions/checkout@v6
      - name: Perform a Pester test from the command-line
        shell: pwsh
        run: Test-Path resultsfile.log | Should -Be $true
      - name: Perform a Pester test from the Tests.ps1 file
        shell: pwsh
        run: |
          Invoke-Pester Unit.Tests.ps1 -Passthru
```

- `shell: pwsh` - `run` 명령을 실행할 때 PowerShell을 사용하도록 작업을 구성합니다.
- `run: Test-Path resultsfile.log` - 리포지토리의 루트 디렉터리에 `resultsfile.log`라는 파일이 있는지 확인합니다.
- `Should -Be $true` - Pester를 사용해 예상 결과를 정의합니다. 결과가 예상과 다르면 GitHub Actions는 이를 실패한 테스트로 표시합니다. 예를 들면 다음과 같습니다.

    ![Pester 테스트의 워크플로 실행 실패를 보여 주는 스크린샷. 테스트가 "Expected $true, but got $false"와 "Error: Process completed with exit code 1."을 보고합니다.](../../../../github-actions/img/help/repository/actions-failed-pester-test-updated.png.webp)

- `Invoke-Pester Unit.Tests.ps1 -Passthru` - Pester를 사용해 `Unit.Tests.ps1`이라는 파일에 정의된 테스트를 실행합니다. 예를 들어 위에서 설명한 것과 같은 테스트를 수행하려면 `Unit.Tests.ps1`에 다음 내용이 포함됩니다.

    ```powershell
    Describe "Check results file is present" {
        It "Check results file is present" {
            Test-Path resultsfile.log | Should -Be $true
        }
    }
    ```

## PowerShell 모듈 위치

아래 표는 각 GitHub 호스팅 러너에 있는 다양한 PowerShell 모듈의 위치를 설명합니다.

|| Ubuntu | macOS | Windows |
|------|-------|------|----------|
|**PowerShell 시스템 모듈** |`/opt/microsoft/powershell/7/Modules/*`|`/usr/local/microsoft/powershell/7/Modules/*`|`C:\program files\powershell\7\Modules\*`|
|**PowerShell 추가 기능 모듈**|`/usr/local/share/powershell/Modules/*`|`/usr/local/share/powershell/Modules/*`|`C:\Modules\*`|
|**사용자가 설치한 모듈**|`/home/runner/.local/share/powershell/Modules/*`|`/Users/runner/.local/share/powershell/Modules/*`|`C:\Users\runneradmin\Documents\PowerShell\Modules\*`|

!!! note "Note"

    Ubuntu 러너에서 Azure PowerShell 모듈은 PowerShell 추가 기능 모듈의 기본 위치(즉, `/usr/local/share/powershell/Modules/`) 대신 `/usr/share/`에 저장됩니다.

## 종속성 설치하기

GitHub 호스팅 러너에는 PowerShell 7과 Pester가 설치되어 있습니다. 코드를 빌드하고 테스트하기 전에 `Install-Module`을 사용해 PowerShell Gallery에서 추가 종속성을 설치할 수 있습니다.

!!! note "Note"

    GitHub 호스팅 러너에서 사용하는 미리 설치된 패키지(예: Pester)는 정기적으로 업데이트되며 중대한 변경 사항이 도입될 수 있습니다. 따라서 `-MaximumVersion`과 함께 `Install-Module`을 사용해 필요한 패키지 버전을 항상 지정하는 것이 좋습니다.

종속성을 캐시해 워크플로 속도를 높일 수도 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

예를 들어 다음 작업은 `SqlServer`와 `PSScriptAnalyzer` 모듈을 설치합니다.

```yaml
jobs:
  install-dependencies:
    name: Install dependencies
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Install from PSGallery
        shell: pwsh
        run: |
          Set-PSRepository PSGallery -InstallationPolicy Trusted
          Install-Module SqlServer, PSScriptAnalyzer
```

!!! note "Note"

    기본적으로 PowerShell은 어떤 리포지토리도 신뢰하지 않습니다. PowerShell Gallery에서 모듈을 설치할 때는 `PSGallery`의 설치 정책을 명시적으로 `Trusted`로 설정해야 합니다.

### 종속성 캐싱하기

고유 키를 사용해 PowerShell 종속성을 캐시할 수 있으며, 이렇게 하면 [`cache`](https://github.com/marketplace/actions/cache) 액션으로 향후 워크플로에서 종속성을 복원할 수 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

PowerShell은 러너의 운영 체제에 따라 서로 다른 위치에 종속성을 캐시합니다. 예를 들어 다음 Ubuntu 예에서 사용하는 `path` 위치는 Windows 운영 체제에서는 다릅니다.

```yaml
steps:
  - uses: actions/checkout@v6
  - name: Setup PowerShell module cache
    id: cacher
    uses: actions/cache@v4
    with:
      path: "~/.local/share/powershell/Modules"
      key: ${{ runner.os }}-SqlServer-PSScriptAnalyzer
  - name: Install required PowerShell modules
    if: steps.cacher.outputs.cache-hit != 'true'
    shell: pwsh
    run: |
      Set-PSRepository PSGallery -InstallationPolicy Trusted
      Install-Module SqlServer, PSScriptAnalyzer -ErrorAction Stop
```

## 코드 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다.

### PSScriptAnalyzer를 사용해 코드 린트하기

다음 예는 `PSScriptAnalyzer`를 설치하고 이를 사용해 리포지토리의 모든 `ps1` 파일을 린트합니다. 자세한 내용은 [GitHub의 PSScriptAnalyzer](https://github.com/PowerShell/PSScriptAnalyzer)를 참고하세요.

```yaml
  lint-with-PSScriptAnalyzer:
    name: Install and run PSScriptAnalyzer
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Install PSScriptAnalyzer module
        shell: pwsh
        run: |
          Set-PSRepository PSGallery -InstallationPolicy Trusted
          Install-Module PSScriptAnalyzer -ErrorAction Stop
      - name: Lint with PSScriptAnalyzer
        shell: pwsh
        run: |
          Invoke-ScriptAnalyzer -Path *.ps1 -Recurse -Outvariable issues
          $errors   = $issues.Where({$_.Severity -eq 'Error'})
          $warnings = $issues.Where({$_.Severity -eq 'Warning'})
          if ($errors) {
              Write-Error "There were $($errors.Count) errors and $($warnings.Count) warnings total." -ErrorAction Stop
          } else {
              Write-Output "There were $($errors.Count) errors and $($warnings.Count) warnings total."
          }
```

## 워크플로 데이터를 아티팩트로 패키징하기

워크플로가 완료된 후 볼 수 있도록 아티팩트를 업로드할 수 있습니다. 예를 들어 로그 파일, 코어 덤프, 테스트 결과 또는 스크린샷을 저장해야 할 수 있습니다. 자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

다음 예는 `upload-artifact` 액션을 사용해 `Invoke-Pester`에서 받은 테스트 결과를 보관하는 방법을 보여 줍니다. 자세한 내용은 [`upload-artifact` 액션](https://github.com/actions/upload-artifact)을 참고하세요.

```yaml
name: Upload artifact from Ubuntu

on: [push]

jobs:
  upload-pester-results:
    name: Run Pester and upload results
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Test with Pester
        shell: pwsh
        run: Invoke-Pester Unit.Tests.ps1 -Passthru | Export-CliXml -Path Unit.Tests.xml
      - name: Upload test results
        uses: actions/upload-artifact@v4
        with:
          name: ubuntu-Unit-Tests
          path: Unit.Tests.xml
    if: ${{ always() }}
```

`always()` 함수는 테스트 실패가 있더라도 처리를 계속하도록 작업을 구성합니다. 자세한 내용은 [워크플로와 액션에서 표현식 평가하기](../../reference/workflows-and-actions/expressions.md#always)를 참고하세요.

## PowerShell Gallery에 게시하기

CI 테스트가 통과하면 PowerShell 모듈을 PowerShell Gallery에 게시하도록 워크플로를 구성할 수 있습니다. 시크릿을 사용해 패키지를 게시하는 데 필요한 토큰이나 자격 증명을 저장할 수 있습니다. 자세한 내용은 [GitHub Actions에서 시크릿 사용하기](../../how-tos/write-workflows/choose-what-workflows-do/use-secrets.md)를 참고하세요.

다음 예는 패키지를 만들고 `Publish-Module`을 사용해 PowerShell Gallery에 게시합니다.

```yaml
name: Publish PowerShell Module

on:
  release:
    types: [created]

jobs:
  publish-to-gallery:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - name: Build and publish
        env:
          NUGET_KEY: ${{ secrets.NUGET_KEY }}
        shell: pwsh
        run: |
          ./build.ps1 -Path /tmp/samplemodule
          Publish-Module -Path /tmp/samplemodule -NuGetApiKey $env:NUGET_KEY -Verbose
```
