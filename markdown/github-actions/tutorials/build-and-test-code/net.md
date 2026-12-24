<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/net | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# .NET 빌드와 테스트

.NET 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 .NET 패키지를 빌드, 테스트, 게시하는 방법을 보여 줍니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 .NET Core SDK가 포함됩니다. 최신 소프트웨어와 미리 설치된 .NET Core SDK 버전의 전체 목록은 [GitHub 호스팅 러너에 설치된 소프트웨어](../../concepts/runners/github-hosted-runners.md)를 참고하세요.

## 사전 요구 사항

YAML 구문과 GitHub Actions에서 이를 사용하는 방법을 이미 알고 있어야 합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.

.NET Core SDK를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [Getting started with .NET](https://dotnet.microsoft.com/learn)을 참고하세요.

## .NET 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 .NET 프로젝트에서 작동하는 .NET용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "dotnet"을 검색합니다.
1. ".NET" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 .NET 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `dotnet.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## .NET 버전 지정하기

GitHub 호스팅 러너에 미리 설치된 .NET Core SDK 버전을 사용하려면 `setup-dotnet` 액션을 사용하세요. 이 액션은 각 러너의 도구 캐시에서 특정 버전의 .NET을 찾아 필요한 바이너리를 `PATH`에 추가합니다. 이러한 변경은 작업의 나머지 기간 동안 유지됩니다.

`setup-dotnet` 액션은 여러 러너와 여러 .NET 버전에서 일관된 동작을 보장하므로 GitHub Actions에서 .NET을 사용하는 권장 방법입니다. 자체 호스팅 러너를 사용하는 경우 .NET을 설치하고 `PATH`에 추가해야 합니다. 자세한 내용은 [`setup-dotnet`](https://github.com/marketplace/actions/setup-net-core-sdk) 액션을 참고하세요.

### 여러 .NET 버전 사용하기

```yaml
name: dotnet package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        dotnet-version: [ '3.1.x', '6.0.x' ]

    steps:
      - uses: actions/checkout@v6
      - name: Setup dotnet ${{ matrix.dotnet-version }}
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: ${{ matrix.dotnet-version }}
      # You can test your matrix by printing the current dotnet version
      - name: Display dotnet version
        run: dotnet --version
```

### 특정 .NET 버전 사용하기

`6.0.22`처럼 특정 버전의 .NET을 사용하도록 작업을 구성할 수 있습니다. 또는 유의적 버전 구문을 사용해 최신 부 릴리스를 가져올 수 있습니다. 이 예에서는 .NET 6의 최신 부 릴리스를 사용합니다.

```yaml
    - name: Setup .NET 6.x
      uses: actions/setup-dotnet@v4
      with:
        # Semantic version range syntax or exact version of a dotnet version
        dotnet-version: '6.x'
```

## 종속성 설치하기

GitHub 호스팅 러너에는 NuGet 패키지 관리자가 설치되어 있습니다. 코드를 빌드하고 테스트하기 전에 dotnet CLI를 사용해 NuGet 패키지 레지스트리에서 종속성을 설치할 수 있습니다. 예를 들어 아래 YAML은 `Newtonsoft` 패키지를 설치합니다.

```yaml
steps:
- uses: actions/checkout@v6
- name: Setup dotnet
  uses: actions/setup-dotnet@v4
  with:
    dotnet-version: '6.0.x'
- name: Install dependencies
  run: dotnet add package Newtonsoft.Json --version 12.0.1
```

### 종속성 캐싱하기

선택적 `cache` 입력을 사용해 향후 워크플로를 위해 NuGet 종속성을 캐시할 수 있습니다. 캐싱에는 `packages.lock.json` 파일이 필요합니다. 액션이 일치하는 잠금 파일을 찾을 수 없으면 실패합니다.

캐싱을 활성화하기 전에 다음을 수행하세요.

1. 프로젝트나 솔루션이 포함된 디렉터리에서 로컬로 잠금 파일을 생성합니다.

    ```shell
    dotnet restore --use-lock-file
    ```

1. 생성된 `packages.lock.json` 파일을 리포지토리에 커밋해 워크플로가 실행될 때 사용할 수 있게 합니다.

자세한 내용은 NuGet 문서의 [Locking dependencies](https://learn.microsoft.com/nuget/consume-packages/package-references-in-project-files#locking-dependencies)를 참고하세요.

기본적으로 `setup-dotnet`은 리포지토리 루트에서 잠금 파일을 찾습니다. 하위 디렉터리의 잠금 파일이나 여러 잠금 파일을 지정하려면 `cache-dependency-path`를 사용하세요. 다음 예는 리포지토리 전체의 잠금 파일을 사용해 NuGet `global-packages` 폴더를 캐시한 다음 잠금 모드로 종속성을 복원합니다.

자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

```yaml
steps:
- uses: actions/checkout@v6
- name: Setup dotnet
  uses: actions/setup-dotnet@v4
  with:
    dotnet-version: '6.x'
    cache: true
    cache-dependency-path: '**/packages.lock.json'
- name: Restore dependencies
  run: dotnet restore --locked-mode
```

!!! note "Note"

    종속성의 수에 따라 종속성 캐시를 사용하는 것이 더 빠를 수 있습니다. 크기가 큰 종속성이 많은 프로젝트는 다운로드에 필요한 시간이 줄어들므로 성능이 향상됩니다. 종속성이 적은 프로젝트는 성능이 크게 향상되지 않을 수 있으며, NuGet이 캐시된 종속성을 설치하는 방식 때문에 성능이 약간 저하될 수도 있습니다. 성능은 프로젝트마다 다릅니다.

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다. 이 예는 작업에서 `dotnet build`와 `dotnet test`를 사용하는 방법을 보여 줍니다.

```yaml
steps:
- uses: actions/checkout@v6
- name: Setup dotnet
  uses: actions/setup-dotnet@v4
  with:
    dotnet-version: '6.0.x'
- name: Install dependencies
  run: dotnet restore
- name: Build
  run: dotnet build --no-restore
- name: Test with the dotnet CLI
  run: dotnet test --no-build
```

## 워크플로 데이터를 아티팩트로 패키징하기

워크플로가 완료된 후 분석을 위해 결과 아티팩트를 업로드할 수 있습니다. 예를 들어 로그 파일, 코어 덤프, 테스트 결과 또는 스크린샷을 저장해야 할 수 있습니다. 다음 예는 `upload-artifact` 액션을 사용해 테스트 결과를 업로드하는 방법을 보여 줍니다.

자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

```yaml
name: dotnet package

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        dotnet-version: [ '3.1.x', '6.0.x' ]

    steps:
      - uses: actions/checkout@v6
      - name: Setup dotnet
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: ${{ matrix.dotnet-version }}
      - name: Install dependencies
        run: dotnet restore
      - name: Test with dotnet
        run: dotnet test --no-restore --logger trx --results-directory "TestResults-${{ matrix.dotnet-version }}"
      - name: Upload dotnet test results
        uses: actions/upload-artifact@v4
        with:
          name: dotnet-results-${{ matrix.dotnet-version }}
          path: TestResults-${{ matrix.dotnet-version }}
        # Use always() to always run this step to publish test results when there are test failures
        if: ${{ always() }}
```

## 패키지 레지스트리에 게시하기

CI 테스트가 통과하면 .NET 패키지를 패키지 레지스트리에 게시하도록 워크플로를 구성할 수 있습니다. 리포지토리 시크릿을 사용해 바이너리를 게시하는 데 필요한 토큰이나 자격 증명을 저장할 수 있습니다. 다음 예는 `dotnet core cli`를 사용해 패키지를 만들고 GitHub Packages에 게시합니다.

```yaml
name: Upload dotnet package

on:
  release:
    types: [created]

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      packages: write
      contents: read
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '6.0.x' # SDK Version to use.
          source-url: https://nuget.pkg.github.com/<owner>/index.json
        env:
          NUGET_AUTH_TOKEN: ${{secrets.GITHUB_TOKEN}}
      - run: dotnet build --configuration Release <my project>
      - name: Create the package
        run: dotnet pack --configuration Release <my project>
      - name: Publish the package to GPR
        run: dotnet nuget push <my project>/bin/Release/*.nupkg
```
