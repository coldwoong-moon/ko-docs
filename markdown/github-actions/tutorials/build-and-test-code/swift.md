<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/swift | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Swift 빌드와 테스트

Swift 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Swift 패키지를 빌드하고 테스트하는 방법을 보여 줍니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, Ubuntu 및 macOS 러너에는 Swift 패키지를 빌드하기 위한 종속성이 포함되어 있습니다. 최신 소프트웨어와 미리 설치된 Swift 및 Xcode 버전의 전체 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML 구문과 GitHub Actions에서 이를 사용하는 방법을 이미 알고 있어야 합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.

Swift 패키지를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 Apple 개발자 문서의 [Swift Packages](https://developer.apple.com/documentation/xcode/swift-packages)를 참고하세요.

## Swift 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 Swift 프로젝트에서 작동하는 Swift용 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "swift"를 검색합니다.
1. **Continuous integration**을 클릭해 워크플로 모음을 필터링합니다.
1. "Swift" 워크플로에서 **Configure**를 클릭합니다.

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 워크플로가 실행될 브랜치를 변경합니다.
1. **Commit changes**를 클릭합니다.

    `swift.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Swift 버전 지정하기

GitHub 호스팅 러너에 미리 설치된 특정 버전의 Swift를 사용하려면 `swift-actions/setup-swift` 액션을 사용하세요. 이 액션은 러너의 도구 캐시에서 특정 버전의 Swift를 찾아 필요한 바이너리를 `PATH`에 추가합니다. 이러한 변경은 작업의 나머지 기간 동안 유지됩니다. 자세한 내용은 [`swift-actions/setup-swift`](https://github.com/marketplace/actions/setup-swift) 액션을 참고하세요.

자체 호스팅 러너를 사용하는 경우 원하는 Swift 버전을 설치하고 `PATH`에 추가해야 합니다.

아래 예는 `swift-actions/setup-swift` 액션을 사용하는 방법을 보여 줍니다.

### 여러 Swift 버전 사용하기

매트릭스에서 여러 버전의 Swift를 사용하도록 작업을 구성할 수 있습니다.

```yaml

# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.

# GitHub recommends pinning actions to a commit SHA.
# To get a newer version, you will need to update the SHA.
# You can also reference a tag or branch, but the action may change without warning.

name: Swift

on: [push]

jobs:
  build:
    name: Swift ${{ matrix.swift }} on ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, macos-latest]
        swift: ["5.2", "5.3"]
    runs-on: ${{ matrix.os }}
    steps:
      - uses: swift-actions/setup-swift@65540b95f51493d65f5e59e97dcef9629ddf11bf
        with:
          swift-version: ${{ matrix.swift }}
      - uses: actions/checkout@v6
      - name: Build
        run: swift build
      - name: Run tests
        run: swift test
```

### 특정 Swift 버전 하나 사용하기

`5.3.3`처럼 특정 버전의 Swift 하나를 사용하도록 작업을 구성할 수 있습니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
  - uses: swift-actions/setup-swift@65540b95f51493d65f5e59e97dcef9629ddf11bf
    with:
      swift-version: "5.3.3"
  - name: Get swift version
    run: swift --version # Swift 5.3.3
```

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 Swift로 코드를 빌드하고 테스트할 수 있습니다. 이 예는 작업에서 `swift build`와 `swift test`를 사용하는 방법을 보여 줍니다.

```yaml
# This workflow uses actions that are not certified by GitHub.
# They are provided by a third-party and are governed by
# separate terms of service, privacy policy, and support
# documentation.
steps:
  - uses: actions/checkout@v6
  - uses: swift-actions/setup-swift@65540b95f51493d65f5e59e97dcef9629ddf11bf
    with:
      swift-version: "5.3.3"
  - name: Build
    run: swift build
  - name: Run tests
    run: swift test
```
