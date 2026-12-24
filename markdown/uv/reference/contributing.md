<!-- 원문: https://docs.astral.sh/uv/reference/contributing/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 기여하기

## 도울 방법 찾기

후속 기여에 좋은 기회라고 생각하는 이슈에는
[`help wanted`](https://github.com/astral-sh/uv/issues?q=is%3Aopen+is%3Aissue+label%3A%22help+wanted%22)
레이블을 붙입니다. 이러한 이슈는 Rust와 uv에 대한 다양한 수준의 경험을 요구합니다. 이 작업들을 완수하고 싶지만 직접 할
여력이 없는 경우가 많습니다.

위에서 설명한 대로 커뮤니티 기여에 적합하다고 레이블을 붙인 이슈는 허락 없이 시작해도 됩니다. 다만 같은 문제를 동시에
해결하려는 시도를 피하기 위해 이슈를 작업할 것임을 알리는 것이 좋습니다.

커뮤니티 기여에 적합하다는 레이블이 붙지 않은 이슈는 작업을 시작하기 전에 먼저 문의해 주세요. 다른 이슈에 대한 기여도
기꺼이 받지만, 문제의 해결책에 대해 먼저 합의하는 것이 중요합니다.

위의 레이블이 붙은 이슈 외에는
[`bug`](https://github.com/astral-sh/uv/issues?q=is%3Aopen+is%3Aissue+label%3A%22bug%22) 레이블이 붙은 이슈가
기여하기에 가장 좋은 후보입니다. 반대로 `needs-decision`이나 `needs-design` 레이블이 붙은 이슈는 기여하기에 좋은 후보가
_아닙니다_. 이러한 레이블이 붙은 이슈에 대해서는 풀 리퀘스트를 열지 말아 주세요.

사전 논의 없이 새 기능에 대한 풀 리퀘스트를 열지 말아 주세요. 새 기능을 탐색해 주시는 것은 감사하지만, 이러한 풀
리퀘스트는 거의 항상 즉시 닫습니다. uv에 새 기능을 추가하면 장기적인 유지 관리 부담이 생기며, 구현 작업을 시작하는 것이
적절해지려면 먼저 uv 팀의 확고한 합의가 필요합니다.

## AI 사용

**기여에서 AI를 사용할 때는 모두 [AI 정책](https://github.com/astral-sh/.github/blob/main/AI_POLICY.md)을 따라야
합니다**.

기여가 정책을 따르지 않으면 닫힙니다.

## 설정

uv를 빌드하려면 [Rust](https://rustup.rs/)(와 C 컴파일러)가 필요합니다.

Ubuntu와 다른 Debian 기반 배포판에서는 다음과 같이 C 컴파일러를 설치할 수 있습니다:

```shell
sudo apt install build-essential
```

Fedora 기반 배포판에서는 다음과 같이 C 컴파일러를 설치할 수 있습니다:

```shell
sudo dnf install gcc
```

Windows에서 TLS 백엔드(`aws-lc-sys`)를 빌드하려면 [NASM](https://www.nasm.us/)이 필요합니다. NASM이 없으면
`aws-lc-sys`가 제공하는 미리 빌드된 blob이 대신 사용됩니다. WinGet으로 NASM을 설치할 수 있습니다:

```shell
winget install NASM.NASM
```

설치한 후 `C:\Program Files\NASM`을 `PATH`에 추가하세요. NASM이 발견되면 미리 빌드된 blob은 사용되지 않지만,
`AWS_LC_SYS_PREBUILT_NASM=0`을 설정하여 이 동작을 보장할 수 있습니다.

## 테스트

테스트를 실행할 때는 [nextest](https://nexte.st/)를 권장합니다.

이름으로 특정 테스트를 실행하려면 다음과 같이 합니다:

```shell
cargo nextest run -E 'test(test_name)'
```

테스트 스위트는 스냅샷이 오염되는 것을 피하기 위해 `RUST_LOG`를 무시합니다. 테스트 하위 프로세스에서 로깅을 활성화하려면
`UV_INTERNAL__TEST_RUST_LOG`를 사용하세요. 예:

```shell
UV_INTERNAL__TEST_RUST_LOG=uv=debug cargo nextest run -E 'test(test_name)'
```

모든 테스트를 실행하고 스냅샷 변경 사항을 수락하려면 다음과 같이 합니다:

```shell
cargo insta test --accept --test-runner nextest
```

특정 테스트의 스냅샷을 업데이트하려면 다음과 같이 합니다:

```shell
cargo insta test --accept --test-runner nextest -- <test_name>
```

### Python

uv를 테스트하려면 여러 특정 Python 버전이 필요하며, 다음과 같이 설치할 수 있습니다:

```shell
cargo run python install
```

스토리지 디렉터리는 `UV_PYTHON_INSTALL_DIR`로 구성할 수 있습니다. (절대 경로여야 합니다.)

### 스냅샷 테스트

uv는 스냅샷 테스트에 [insta](https://insta.rs/)를 사용합니다. 더 나은 스냅샷 검토 경험을 위해 `cargo-insta`를 사용하는
것을 권장하지만 필수는 아닙니다. 자세한 내용은 [설치 가이드](https://insta.rs/docs/cli/)를 참조하세요.

테스트에서 `uv_snapshot!` 매크로를 사용하면 uv 명령의 스냅샷을 간단하게 만들 수 있습니다. 예:

```rust
#[test]
fn test_add() {
    let context = TestContext::new("3.12");
    uv_snapshot!(context.filters(), context.add().arg("requests"), @"");
}
```

특정 스냅샷 테스트를 실행하고 검토하려면 다음과 같이 합니다:

```shell
cargo test --package <package> --test <test> -- <test_name> -- --exact
cargo insta review
```

CI의 결과를 기반으로 스냅샷을 업데이트하는 스크립트를 사용할 수 있습니다. 이는 테스트 스위트를 다시 실행하지 않고 스냅샷을
업데이트하거나 플랫폼별 스냅샷을 업데이트할 때 유용합니다.

```shell
./scripts/apply-ci-snapshots.sh
```

### Git과 Git LFS

uv 테스트의 일부를 제대로 실행하려면 [Git](https://git-scm.com)과 [Git LFS](https://git-lfs.com/)가 모두
필요합니다.

uv 기능 `git`이나 `git-lfs`를 끄면 이 테스트를 비활성화할 수 있습니다.

### 로컬 테스트

`cargo run -- <args>`로 개발 버전의 uv를 호출할 수 있습니다. 예:

```shell
cargo run -- venv
cargo run -- pip install requests
```

개발 빌드는 커밋이 재컴파일을 유발하지 않도록 버전 문자열에서 Git 메타데이터를 생략합니다. 커밋 해시와 날짜를 포함하려면
빌드할 때 `UV_INTERNAL__BUILD_GIT_INFO=1`을 설정하세요:

```shell
UV_INTERNAL__BUILD_GIT_INFO=1 cargo run -- --version
```

`release`를 상속하는 프로필을 포함한 릴리스 빌드에는 기본적으로 Git 메타데이터가 포함됩니다.

## 서식 지정

```shell
# Rust
cargo fmt --all

# Python
uv run --only-group=check ruff format .

# Markdown
uv run --locked --only-group=check rumdl fmt .
```

## 린팅

린팅하려면 [shellcheck](https://github.com/koalaman/shellcheck)와
[hawk](https://github.com/astral-sh/hawk/)를 별도로 설치해야 합니다. check와 dev 의존성 그룹에는 `jaq`가 포함되어
있습니다. 스크립트에서 이를 `PATH`에 두려면 `uv run --only-group=jaq <script>`를 사용하세요.

```shell
# Rust
CARGO_BUILD_WARNINGS=deny cargo clippy --workspace --all-targets --all-features --locked
cargo +1.100.0 hawk check -D warnings

# Python
uv run --only-group=check ruff check .

# Python type checking
TY_UV=scripts UV_LOCKED=1 uv run --only-group=check ty check

# Python project metadata and uv schema
./scripts/validate-pyproject.sh

# Generated files
cargo dev generate-all --mode dry-run

# Shell scripts
shellcheck <script>

# Spell checking
uv run --only-group=typos typos

# Unused Rust dependencies
uv run --only-group=check cargo-shear
```

### Unix에서 Windows용으로 컴파일하기

Linux나 macOS에서 Windows 타깃에 대해 clippy를 실행하려면 `cargo-xwin`을 사용할 수 있습니다. 개발 도구 체인의 일부로
`cargo-xwin` 빌드를 제공하지만, Windows 타깃을 하나 이상 설치해야 합니다:

```shell
# Add the Windows target
rustup target add x86_64-pc-windows-msvc

# Run clippy for Windows
CARGO_BUILD_WARNINGS=deny uv run --only-dev cargo xwin clippy --workspace --all-targets --all-features --locked
```

## 크레이트 구조

Rust는 크레이트 간의 순환 의존성을 허용하지 않습니다. 크레이트 계층 구조를 시각화하려면
[cargo-depgraph](https://github.com/jplatte/cargo-depgraph)와 graphviz를 설치한 다음 실행하세요:

```shell
cargo depgraph --dedup-transitive-deps --workspace-only | dot -Tpng > graph.png
```

## Docker 컨테이너 안에서 실행하기

소스 배포판은 빌드할 때 임의의 코드를 실행할 수 있고 시스템을 원치 않게 수정할 수
있습니다([Blogspot의 "Someone's Been Messing With My Subnormals!"](https://moyix.blogspot.com/2022/09/someones-been-messing-with-my-subnormals.html),
[PyPI의 "nvidia-pyindex"](https://pypi.org/project/nvidia-pyindex/)). 이는 요구 사항을 해결하기만 해도 발생할 수
있습니다. 이를 방지하기 위해 명령을 실행할 수 있는 Docker 컨테이너가 있습니다:

```console
$ docker build -t uv-builder -f crates/uv-dev/builder.dockerfile --load .
# Build for musl to avoid glibc errors, might not be required with your OS version
cargo build --bin uv --target x86_64-unknown-linux-musl --profile profiling
docker run --rm -it -v "$(pwd):/app" uv-builder \
    /app/target/x86_64-unknown-linux-musl/profiling/uv --config-file /app/test/uv.toml \
    pip compile /app/test/requirements/trio.in --cache-dir /app/cache-docker
```

해결하거나 설치하려는 패키지의 의존성 트리를 신뢰하지 않는다면 이 컨테이너를 사용하는 것을 권장합니다.

## 프로파일링과 벤치마킹

Ruff의
[프로파일링 가이드](https://github.com/astral-sh/ruff/blob/main/CONTRIBUTING.md#profiling-projects)를
참조하세요. uv에도 적용됩니다.

리졸버를 테스트하고 벤치마크하기 위한 다양한 요구 사항 집합을 `test/requirements`에서, 설치 프로그램을 위한 것을
`test/requirements/compiled`에서 제공합니다.

`scripts/benchmark`를 사용하여 미리 정의된 작업을 uv 버전 간에, 그리고 다른 도구와 비교하여 벤치마크할 수 있습니다. 예를
들어 `scripts/benchmark` 디렉터리에서 다음과 같이 합니다:

```shell
uv run resolver \
    --uv-pip \
    --poetry \
    --benchmark \
    resolve-cold \
    ../test/requirements/trio.in
```

### CI 벤치마크

`astral-sh/uv-dev`에서 풀 리퀘스트에 `test:benchmarks`를 추가하면 이후 푸시에서 시뮬레이션 벤치마크와 실제 시간
벤치마크가 활성화됩니다. 이 레이블은 초안 풀 리퀘스트에도 적용됩니다. `test:skip`이 우선합니다. 앞으로의 푸시에서
벤치마크를 비활성화하려면 `test:benchmarks`를 제거하세요.

### 동시성 분석하기

[tracing-durations-export](https://github.com/konstin/tracing-durations-export)를 사용하여 병렬 요청을 시각화하고
uv가 CPU에 묶이는 지점을 찾을 수 있습니다. 다음은 각각 `uv`와 `uv-dev`를 사용한 예입니다:

```shell
RUST_LOG=uv=info TRACING_DURATIONS_FILE=target/traces/jupyter.ndjson cargo run --features tracing-durations-export --profile profiling -- pip compile test/requirements/jupyter.in
```

```shell
RUST_LOG=uv=info TRACING_DURATIONS_FILE=target/traces/jupyter.ndjson cargo run --features tracing-durations-export --bin uv-dev --profile profiling -- resolve jupyter
```

### trace 수준 로깅

`RUST_LOG` 환경 변수를 사용하여 `trace` 수준 로깅을 활성화할 수 있습니다. 즉, 다음과 같이 합니다.

```shell
RUST_LOG=trace uv
```

## 문서

문서의 변경 사항을 로컬에서 미리 보려면 다음과 같이 합니다:

1. [Rust 도구 체인](https://www.rust-lang.org/tools/install)을 설치합니다.

2. `cargo dev generate-all`을 실행하여 생성된 문서를 업데이트합니다.

3. 개발 서버를 시작합니다.

   ```shell
   uv run --only-group docs mkdocs serve -f mkdocs.yml
   ```

그러면 로컬에서 [http://127.0.0.1:8000/uv/](http://127.0.0.1:8000/uv/)로 문서를 볼 수 있습니다.

문서는 릴리스할 때 [Astral 문서](https://github.com/astral-sh/docs) 저장소에 게시되어 자동으로 배포되며, 이 저장소
자체는 Cloudflare Pages를 통해 배포됩니다.

문서를 편집한 후에는 rumdl로 [Markdown 파일의 서식을 지정](#formatting)하세요.

## macOS에서의 개발용 코드 서명

코드 서명은 Astral 팀원만 수행할 수 있습니다.

macOS에서 코드 서명을 하면 테스트를 실행할 때 개발자 경험이 개선될 수 있습니다. 예를 들어 macOS 키체인에 접근하는 테스트를
실행할 때, 서명된 바이너리는 한 번만 승인하면 되지만 서명되지 않은 바이너리는 다시 컴파일할 때마다 승인해야 합니다.

### 개발 인증서 얻기

1. [인증서 요청](https://developer.apple.com/help/account/certificates/create-a-certificate-signing-request)을
   생성합니다
2. [Apple Developer 포털](https://developer.apple.com/account/resources/certificates/list)에서 인증서를
   만듭니다
3. 인증서를 다운로드하여 로그인 키체인에 설치합니다

   ```shell
   security import ~/Downloads/mac_development.cer -k ~/Library/Keychains/login.keychain-db
   ```

4. 코드 서명 ID를 확인합니다

   ```shell
   security find-identity -v -p codesigning
   ```

5. 위에서 ID를 찾지 못하면 중간 인증서를 설치합니다

   ```shell
   curl -sLO "https://www.apple.com/certificateauthority/AppleWWDRCAG3.cer"
   security import AppleWWDRCAG3.cer -k ~/Library/Keychains/login.keychain-db
   rm AppleWWDRCAG3.cer
   ```

6. `UV_TEST_CODESIGN_IDENTITY`를 설정합니다

   ```shell
   export UV_TEST_CODESIGN_IDENTITY="Mac Developer: Your Name (TEAM_ID)"
   ```

`UV_TEST_CODESIGN_IDENTITY`는 `nextest`를 통해서만 지원됩니다.

## 릴리스

릴리스는 Astral 팀원만 수행할 수 있습니다.

변경 로그 항목과 버전 올리기는 자동화되어 있습니다. 먼저 다음을 실행하세요:

```shell
./scripts/release.sh
```

릴리스 준비 과정에서 새 워크스페이스 크레이트가 감지되면
[`astral-sh/crates-policies`](https://github.com/astral-sh/crates-policies)에 추가하세요.

그런 다음 항목의 스타일이 일관되도록 `CHANGELOG.md` 파일을 다듬으세요.

그런 다음 `Bump version to ...` 같은 풀 리퀘스트를 여세요.

바이너리 빌드는 릴리스를 위해 자동으로 테스트됩니다.

풀 리퀘스트를 병합한 후
[릴리스 워크플로](https://github.com/astral-sh/uv/actions/workflows/release.yml)를 실행하세요. 워크플로는 프로젝트
메타데이터에서 버전을 읽고 이미 GitHub 릴리스가 있는 버전은 거부합니다. 게시하지 않고 아티팩트를 빌드하려면 `dry-run`을
활성화하세요. 그렇지 않으면 다른 모든 것이 게시된 후 GitHub에 릴리스가 자동으로 만들어집니다.
