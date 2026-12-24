<!-- 원문: https://docs.github.com/en/actions/tutorials/build-and-test-code/rust | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Rust 빌드와 테스트

Rust 프로젝트를 빌드하고 테스트하는 지속적 통합(CI) 워크플로를 만드는 방법을 알아보세요.

## 소개

이 가이드에서는 Rust 패키지를 빌드, 테스트, 게시하는 방법을 보여 줍니다.

GitHub 호스팅 러너에는 미리 설치된 소프트웨어가 포함된 도구 캐시가 있으며, 여기에는 Rust의 종속성이 포함됩니다. 최신 소프트웨어와 미리 설치된 Rust 버전의 전체 목록은 [GitHub 호스팅 러너](../../concepts/runners/github-hosted-runners.md#preinstalled-software-for-github-owned-images)를 참고하세요.

## 사전 요구 사항

YAML 구문과 GitHub Actions에서 이를 사용하는 방법을 이미 알고 있어야 합니다. 자세한 내용은 [GitHub Actions 워크플로 구문](../../reference/workflows-and-actions/workflow-syntax.md)을 참고하세요.

Rust 언어를 기본적으로 이해하고 있는 것이 좋습니다. 자세한 내용은 [Getting started with Rust](https://www.rust-lang.org/learn)를 참고하세요.

## Rust 워크플로 템플릿 사용하기

빠르게 시작하려면 리포지토리의 `.github/workflows` 디렉터리에 워크플로 템플릿을 추가하세요.

GitHub는 대부분의 기본적인 Rust 프로젝트에서 작동하는 Rust 워크플로 템플릿을 제공합니다. 이 가이드의 이후 섹션에서는 이 워크플로 템플릿을 사용자 지정하는 방법의 예를 제공합니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Actions**를 클릭합니다.

    !["github/docs" 리포지토리의 탭 스크린샷. "Actions" 탭이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/repository/actions-tab-global-nav-update.png.webp)

1. 리포지토리에 이미 워크플로가 있으면 **New workflow**를 클릭합니다.
1. "Choose a workflow" 페이지에 권장 워크플로 템플릿 모음이 표시됩니다. "Rust"를 검색합니다.
1. **Continuous integration**을 클릭해 워크플로 모음을 필터링합니다.
1. "Rust - by GitHub Actions" 워크플로에서 **Configure**를 클릭합니다.

    !["Choose a workflow" 페이지의 스크린샷. "Rust" 워크플로의 "Configure" 버튼이 주황색 윤곽선으로 강조되어 있습니다.](../../../../github-actions/img/help/actions/starter-workflow-rust.png.webp)

1. 워크플로를 필요에 따라 편집합니다. 예를 들어 Rust 버전을 변경합니다.
1. **Commit changes**를 클릭합니다.

    `rust.yml` 워크플로 파일이 리포지토리의 `.github/workflows` 디렉터리에 추가됩니다.

## Rust 버전 지정하기

GitHub 호스팅 러너에는 최신 버전의 Rust 툴체인이 포함되어 있습니다. rustup을 사용해 러너에 설치된 버전을 확인하고, 버전을 재정의하고, 다른 툴체인을 설치할 수 있습니다. 자세한 내용은 [The rustup book](https://rust-lang.github.io/rustup/)을 참고하세요.

이 예는 rust의 nightly 빌드를 사용하도록 러너 환경을 설정하고 버전을 확인하는 데 사용할 수 있는 단계를 보여 줍니다.

```yaml
      - name: Temporarily modify the rust toolchain version
        run: rustup override set nightly
      - name: Output rust version for educational purposes
        run: rustup --version
```

### 종속성 캐싱하기

Cache 액션을 사용해 종속성을 캐시하고 복원할 수 있습니다. 이 예에서는 리포지토리에 `Cargo.lock` 파일이 있다고 가정합니다.

```yaml
      - name: Cache
        uses: actions/cache@v4
        with:
          path: |
            ~/.cargo/registry
            ~/.cargo/git
            target
          key: ${{ runner.os }}-cargo-${{ hashFiles('**/Cargo.lock') }}
```

사용자 지정 요구 사항이 있거나 캐싱을 더 세밀하게 제어해야 하는 경우 [`cache` 액션](https://github.com/marketplace/actions/cache)의 다른 구성 옵션을 살펴보세요. 자세한 내용은 [종속성 캐싱 레퍼런스](../../reference/workflows-and-actions/dependency-caching.md)를 참고하세요.

## 코드 빌드 및 테스트하기

로컬에서 사용하는 것과 같은 명령을 사용해 코드를 빌드하고 테스트할 수 있습니다. 이 예제 워크플로는 작업에서 `cargo build`와 `cargo test`를 사용하는 방법을 보여 줍니다.

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        BUILD_TARGET: [release] # refers to a cargo profile
    outputs:
      release_built: ${{ steps.set-output.outputs.release_built }}
    steps:
      - uses: actions/checkout@v6
      - name: Build binaries in "${{ matrix.BUILD_TARGET }}" mode
        run: cargo build --profile ${{ matrix.BUILD_TARGET }}
      - name: Run tests in "${{ matrix.BUILD_TARGET }}" mode
        run: cargo test --profile ${{ matrix.BUILD_TARGET }}
```

이 예에서 사용하는 `release` 키워드는 cargo 프로필에 해당합니다. `Cargo.toml` 파일에 정의한 모든 [프로필](https://doc.rust-lang.org/cargo/reference/profiles.html)을 사용할 수 있습니다.

## crates.io에 패키지 또는 라이브러리 게시하기

코드를 빌드하고 테스트하도록 워크플로를 설정한 후에는 시크릿을 사용해 [crates.io](https://crates.io/)에 로그인하고 패키지를 게시할 수 있습니다.

```yaml
      - name: Login into crates.io
        run: cargo login ${{ secrets.CRATES_IO }}
      - name: Build binaries in "release" mode
        run: cargo build -r
      - name: "Package for crates.io"
        run: cargo package # publishes a package as a tarball
      - name: "Publish to crates.io"
        run: cargo publish # publishes your crate as a library that can be added as a dependency
```

크레이트를 빌드하고 패키징하는 데 오류가 있으면 매니페스트인 `Cargo.toml` 파일의 메타데이터를 확인하세요. [The Manifest Format](https://doc.rust-lang.org/cargo/reference/manifest.html)을 참고하세요. `Cargo.lock` 파일도 확인해야 합니다. [Cargo.toml vs Cargo.lock](https://doc.rust-lang.org/cargo/guide/cargo-toml-vs-cargo-lock.html)을 참고하세요.

## 워크플로 데이터를 아티팩트로 패키징하기

워크플로가 완료된 후 분석을 위해 또는 다른 워크플로에서 사용하기 위해 결과 아티팩트를 업로드할 수 있습니다. 다음 예제 단계를 워크플로에 추가해 다른 워크플로에서 사용할 애플리케이션을 업로드할 수 있습니다.

```yaml
      - name: Upload release artifact
        uses: actions/upload-artifact@v4
        with:
          name: <my-app>
          path: target/${{ matrix.BUILD_TARGET }}/<my-app>
```

업로드된 아티팩트를 다른 작업에서 사용하려면 워크플로에 리포지토리에 대한 올바른 권한이 있는지 확인하세요. [워크플로에서 GITHUB_TOKEN으로 인증하기](../authenticate-with-github_token.md)를 참고하세요. 다음 예제 단계를 사용해 이전 워크플로에서 만든 앱을 다운로드하고 GitHub에 게시할 수 있습니다.
