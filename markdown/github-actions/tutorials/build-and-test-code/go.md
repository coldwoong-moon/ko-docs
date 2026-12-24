<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/go | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Go 빌드와 테스트

Go 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Go 패키지를 빌드, 테스트, 게시하는 방법을 보여 줍니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 Go의 종속성이 포함됩니다. 최신 소프트웨어와 미리 설치된 Go 버전의 전체 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML 구문과 GitHub Actions에서 이를 사용하는 방법을 이미 알고 있어야 합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.

Go 언어를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [Getting started with Go](https://golang.org/doc/tutorial/getting-started)를 참고하세요.

## Go 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Go 프로젝트에서 작동하는 Go 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "go"를 검색합니다.
1. **Continuous integration**을 클릭해 워크플로 모음을 필터링합니다.
1. "Go - by GitHub Actions" 워크플로에서 **Configure**를 클릭합니다.

    !["Choose a workflow" 페이지의 스크린샷. "Go" 워크플로의 "Configure" 버튼이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/actions/starter-workflow-go.png.webp)

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 Go 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `go.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Go 버전 지정하기

Go 버전을 지정하는 가장 쉬운 방법은 GitHub에서 제공하는 `setup-go` 액션을 사용하는 것입니다. 자세한 내용은 [`setup-go` 액션](https://github.com/actions/setup-go/)을 참고하세요.

GitHub 호스팅 러너에 미리 설치된 Go 버전을 사용하려면 관련 버전을 `setup-go` 액션의 `go-version` 프로퍼티에 전달하세요. 이 액션은 각 러너의 도구 캐시에서 특정 버전의 Go를 찾아 필요한 바이너리를 `PATH`에 추가합니다. 이러한 변경은 작업의 나머지 기간 동안 유지됩니다.

`setup-go` 액션은 여러 러너와 여러 Go 버전에서 일관된 동작을 보장하는 데 도움이 되므로 GitHub Actions에서 Go를 사용하는 권장 방법입니다. 자체 호스팅 러너를 사용하는 경우 Go를 설치하고 `PATH`에 추가해야 합니다.

### 여러 버전의 Go 사용하기

```yaml
name: Go

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        go-version: [ '1.19', '1.20', '1.21.x' ]

    steps:
      - uses: actions/checkout@v6
      - name: Setup Go ${{ matrix.go-version }}
        uses: actions/setup-go@v5
        with:
          go-version: ${{ matrix.go-version }}
      # You can test your matrix by printing the current Go version
      - name: Display Go version
        run: go version
```

### 특정 Go 버전 사용하기

`1.20.8`처럼 특정 버전의 Go를 사용하도록 작업을 구성할 수 있습니다. 또는 유의적 버전 구문을 사용해 최신 부 릴리스를 가져올 수 있습니다. 이 예에서는 Go 1.21의 최신 패치 릴리스를 사용합니다.

```yaml
      - name: Setup Go 1.21.x
        uses: actions/setup-go@v5
        with:
          # Semantic version range syntax or exact version of Go
          go-version: '1.21.x'
```

## 종속성 설치하기

`go get`을 사용해 종속성을 설치할 수 있습니다.

```yaml
    steps:
      - uses: actions/checkout@v6
      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version: '1.21.x'
      - name: Install dependencies
        run: |
          go get .
          go get example.com/octo-examplemodule
          go get example.com/octo-examplemodule@v1.3.4
```

### 종속성 캐싱하기

[`setup-go` 액션](https://github.com/actions/setup-go)을 사용해 종속성을 캐시하고 복원할 수 있습니다. `setup-go` 액션을 사용하면 기본적으로 캐싱이 활성화됩니다.

`setup-go` 액션은 리포지토리 루트에서 종속성 파일인 `go.sum`을 검색하고 종속성 파일의 해시를 캐시 키의 일부로 사용합니다.

여러 종속성 파일을 사용하거나 종속성 파일이 서로 다른 하위 디렉터리에 있는 경우 `cache-dependency-path` 매개변수를 사용할 수 있습니다.

```yaml
      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version: '1.17'
          cache-dependency-path: subdir/go.sum
```

사용자 지정 요구 사항이 있거나 캐싱을 더 세밀하게 제어해야 하는 경우 [`cache` 액션](https://github.com/marketplace/actions/cache)을 사용할 수 있습니다. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다. 이 예제 워크플로는 작업에서 `go build`와 `go test`를 사용하는 방법을 보여 줍니다.

```yaml
name: Go
on: [push]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v6
      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version: '1.21.x'
      - name: Install dependencies
        run: go get .
      - name: Build
        run: go build -v ./...
      - name: Test with the Go CLI
        run: go test
```

## 워크플로 데이터를 아티팩트로 패키징하기

워크플로가 완료된 후 분석을 위해 결과 아티팩트를 업로드할 수 있습니다. 예를 들어 로그 파일, 코어 덤프, 테스트 결과 또는 스크린샷을 저장해야 할 수 있습니다. 다음 예는 `upload-artifact` 액션을 사용해 테스트 결과를 업로드하는 방법을 보여 줍니다.

자세한 내용은 [워크플로 아티팩트로 데이터 저장하고 공유하기](../store-and-share-data.md)를 참고하세요.

```yaml
name: Upload Go test results

on: [push]

jobs:
  build:

    runs-on: ubuntu-latest
    strategy:
      matrix:
        go-version: [ '1.19', '1.20', '1.21.x' ]

    steps:
      - uses: actions/checkout@v6
      - name: Setup Go
        uses: actions/setup-go@v5
        with:
          go-version: ${{ matrix.go-version }}
      - name: Install dependencies
        run: go get .
      - name: Test with Go
        run: go test -json > TestResults-${{ matrix.go-version }}.json
      - name: Upload Go test results
        uses: actions/upload-artifact@v4
        with:
          name: Go-results-${{ matrix.go-version }}
          path: TestResults-${{ matrix.go-version }}.json
```
