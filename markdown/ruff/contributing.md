<!-- 원문: https://docs.astral.sh/ruff/contributing/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Ruff에 기여하기

환영합니다! 함께하게 되어 기쁩니다. Ruff에 기여해 주셔서 미리 감사드립니다.

!!! note "Note"


    이 가이드는 Ruff에 관한 것입니다. ty에 기여하려면 [ty 기여 가이드](https://github.com/astral-sh/ruff/blob/main/crates/ty/CONTRIBUTING.md)를 참고하세요.

## 도울 방법 찾기

처음 기여하는 사람에게 적합한 이슈에는 [`good first issue`](https://github.com/astral-sh/ruff/issues?q=is%3Aopen+is%3Aissue+label%3A%22good+first+issue%22) 레이블을 붙입니다. 이러한 이슈는 보통 Rust나 Ruff 코드베이스에 대한 상당한 경험을 요구하지 않습니다.

이후의 기여에 좋은 기회라고 생각하는 이슈에는 [`help wanted`](https://github.com/astral-sh/ruff/issues?q=is%3Aopen+is%3Aissue+label%3A%22help+wanted%22) 레이블을 붙입니다. 이러한 이슈는 Rust와 Ruff에 대해 다양한 수준의 경험을 요구합니다. 저희가 이루고 싶지만 직접 처리할 자원이 없는 작업인 경우가 많습니다.

위에서 설명한 대로 커뮤니티 기여에 적합하다고 레이블을 붙인 이슈는 저희 허락 없이 시작해도 됩니다. 다만 같은 문제를 여러 사람이 동시에 해결하려는 일을 피하기 위해 해당 이슈를 작업하겠다고 표시해 두는 것이 좋습니다.

커뮤니티 기여에 적합하다는 레이블이 붙지 않은 이슈는 작업을 시작하기 전에 저희에게 확인해 주세요. 다른 이슈에 대한 기여도 기꺼이 받지만, 먼저 문제의 해결책에 대한 합의가 있는지 확인하는 것이 중요합니다.

위 레이블이 붙은 이슈 외에는 [`bug`](https://github.com/astral-sh/ruff/issues?q=is%3Aopen+is%3Aissue+label%3A%22bug%22) 레이블이 붙은 이슈가 기여하기에 가장 좋은 후보입니다. 반대로 `needs-decision`이나 `needs-design` 레이블이 붙은 이슈는 기여하기에 좋은 후보가 *아닙니다*. 이러한 레이블이 붙은 이슈에 대해서는 풀 리퀘스트를 열지 마세요.

사전 논의 없이 새로운 기능에 대한 풀 리퀘스트를 열지 마세요. 새로운 기능을 탐색해 주시는 것은 감사하지만, 이러한 풀 리퀘스트는 즉시 닫는 경우가 많습니다. ruff에 새로운 기능을 추가하면 장기적인 유지 관리 부담이 생기므로, 구현 작업을 시작하기 전에 ruff 팀의 강한 합의가 필요합니다.

### 중복 작업 피하기

이슈 작업을 시작하기 전에 논의 내용과 사이드바에 있는 것을 포함한 연결된 풀 리퀘스트를 살펴보세요. 수정이 검토 중인 동안에도 이슈가 열려 있을 수 있습니다. 이전 시도가 닫혔더라도 새 PR을 제출하기 전에 반영할 수 있는 유용한 맥락이나 검토 의견이 담겨 있을 수 있습니다.

## AI 사용

**기여에서 AI를 사용하는 모든 경우에 저희 [AI 정책](https://github.com/astral-sh/.github/blob/main/AI_POLICY.md)을 따라야 합니다**.

기여가 정책을 따르지 않으면 닫힙니다.

### Codex 또는 Claude용 로컬 스킬

이 저장소에는 `.agents/skills` 아래에 ty 개발을 위한 로컬 에이전트 스킬이 포함되어 있습니다.

개발에 Codex를 사용하는 기여자의 경우 Codex가 스킬을 자동으로 발견하여 필요할 때 자동으로 사용합니다. Claude Code 사용자에게는 `ty-skills@ruff-agent-skills` 로컬 플러그인을 설치하라는 메시지가 표시될 수 있습니다. 스킬이 자동으로 설치되지 않으면 Claude Code 안에서 다음 슬래시 명령을 실행하여 저장소 루트에서 수동으로 설치하세요.

```text
/plugin marketplace add ./.agents
/plugin install ty-skills@ruff-agent-skills
```

## 기본 사항

### 사전 요구 사항

Ruff는 Rust로 작성되었습니다. 개발하려면 [Rust 툴체인](https://www.rust-lang.org/tools/install)을 설치해야 합니다.

Python 유틸리티 명령을 실행하려면 [uv](https://docs.astral.sh/uv/getting-started/installation/)가 필요합니다. uv는 저희 개발 툴체인도 관리합니다.

스냅샷 테스트를 업데이트하는 데 [Insta](https://insta.rs/docs/)를 사용합니다. Insta는 이미 개발 툴체인에 포함되어 있습니다.

```shell
uv run --only-dev cargo insta --version
```

선택적으로 훅을 설치하여 커밋할 때 유효성 검사를 자동으로 실행할 수 있습니다.

```shell
uv run --only-dev --locked prek install
```

필수는 아니지만 Ruff의 테스트 스위트를 실행하는 데 [nextest](https://nexte.st/)를 (`uv run --only-dev cargo nextest run`을 통해) 사용할 것을 권장합니다. 이 가이드 전체에서 `cargo test`를 사용하는 부분은 모두 `uv run --only-dev cargo nextest run`으로 바꿀 수 있습니다.

### 개발

저장소를 클론한 뒤 저장소 루트에서 다음과 같이 Ruff를 로컬로 실행합니다.

```shell
cargo run -p ruff -- check /path/to/file.py --no-cache
```

풀 리퀘스트를 열기 전에 코드가 자동으로 포매팅되었는지, 린트와 테스트 유효성 검사를 모두 통과하는지 확인하세요.

```shell
CARGO_BUILD_WARNINGS=deny cargo clippy --workspace --all-targets --all-features  # Rust linting
RUFF_UPDATE_SCHEMA=1 cargo test  # Rust testing and updating ruff.schema.json
uv run --only-dev --locked prek run --all-files  # Rust and Python formatting, Markdown and Python linting, etc.
```

이러한 검사는 풀 리퀘스트를 열면 GitHub Actions에서 실행되지만, 로컬에서 실행하면 시간을 절약하고 병합 과정을 앞당길 수 있습니다.

VS Code를 사용한다면 권장되는 [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer) 확장을 설치하여 편집하는 동안 이러한 검사를 받을 수도 있습니다.

많은 코드 변경에는 스냅샷 테스트 업데이트도 필요하며, 이는 다음과 같이 `cargo test`를 실행한 뒤 대화형으로 이루어진다는 점에 유의하세요.

```shell
uv run --only-dev cargo insta review
```

풀 리퀘스트가 특정 린트 규칙과 관련된 경우 다음 예와 같이 제목에 범주와 규칙 코드 또는 이름을 포함하세요.

- \[`flake8-bugbear`\] Avoid false positive for usage after `continue` (`B031`)
- \[`flake8-simplify`\] Detect implicit `else` cases in `needless-bool` (`SIM103`)
- \[`pycodestyle`\] Implement `redundant-backslash` (`E502`)
- \[`pedantic`\] Implement `pytest-fixture-autouse`

풀 리퀘스트는 메인테이너가 검토하며, 병합되기 전에 몇 차례 반복 작업이 필요할 수 있습니다.

### 프로젝트 구조

Ruff는 [플랫 크레이트 구조](https://matklad.github.io/2021/08/22/large-rust-workspaces.html)를 갖춘 모노레포로 구성되어 있어, 모든 크레이트가 평평한 `crates` 디렉터리에 들어 있습니다.

모든 린트 규칙을 포함한 코드의 대부분은 `ruff_linter` 크레이트(`crates/ruff_linter`에 위치)에 있습니다. 기여자에게 가장 관련이 깊은 크레이트입니다.

작성 시점에 저장소에는 다음 크레이트가 포함되어 있습니다.

- `crates/ruff_linter`: 모든 린트 규칙과 이를 실행하는 핵심 로직이 들어 있는 라이브러리 크레이트.
    규칙을 작업하고 있다면 바로 이 크레이트를 사용하면 됩니다.
- `crates/ruff_benchmark`: 마이크로 벤치마크를 실행하는 바이너리 크레이트.
- `crates/ruff_cache`: 린트 결과를 캐시하는 라이브러리 크레이트.
- `crates/ruff`: Ruff의 명령줄 인터페이스가 들어 있는 바이너리 크레이트.
- `crates/ruff_dev`: Ruff 자체의 개발에 사용하는 유틸리티(예: `cargo dev generate-all`)가 들어 있는 바이너리 크레이트. 아래의 [`cargo dev`](#cargo-dev) 섹션을 참고하세요.
- `crates/ruff_diagnostics`: 린트 진단 API의 규칙 독립적 추상화를 위한 라이브러리 크레이트.
- `crates/ruff_formatter`: 중간 표현을 기반으로 하는 언어 독립적 코드 포매팅 로직을 위한 라이브러리 크레이트. `ruff_python_formatter`의 백엔드입니다.
- `crates/ruff_index`: `rustc_index`에서 영감을 받은 라이브러리 크레이트.
- `crates/ruff_macros`: Ruff가 사용하는 매크로가 들어 있는 프로시저 매크로(proc macro) 크레이트.
- `crates/ruff_notebook`: Jupyter 노트북을 파싱하고 조작하는 라이브러리 크레이트.
- `crates/ruff_python_ast`: Python 전용 AST 타입과 유틸리티가 들어 있는 라이브러리 크레이트.
- `crates/ruff_python_codegen`: Python 소스 코드를 생성하는 유틸리티가 들어 있는 라이브러리 크레이트.
- `crates/ruff_python_formatter`: Python 포매터를 구현하는 라이브러리 크레이트. 각 노드의 중간 표현을 내보내며, `ruff_formatter`가 구성된 줄 길이에 따라 이를 출력합니다.
- `crates/ruff_python_semantic`: Ruff의 의미 모델을 포함하여 Python 전용 의미 분석 로직이 들어 있는 라이브러리 크레이트. "이 변수는 어떤 임포트를 가리키는가?" 같은 질의를 해결하는 데 사용합니다.
- `crates/ruff_python_stdlib`: 모든 내장 예외의 이름과 불변인 표준 라이브러리 타입 등 Python 전용 표준 라이브러리 데이터가 들어 있는 라이브러리 크레이트.
- `crates/ruff_python_trivia`: Python 전용 트리비아 유틸리티(예: 들여쓰기, 줄바꿈 등의 분석용)가 들어 있는 라이브러리 크레이트.
- `crates/ruff_python_parser`: Python 파서가 들어 있는 라이브러리 크레이트.
- `crates/ruff_wasm`: Ruff를 WebAssembly 모듈로 제공하는 라이브러리 크레이트. [Ruff Playground](https://play.ruff.rs/)를 구동합니다.

#### 새 크레이트 추가하기

`crates/` 아래에 워크스페이스 크레이트를 추가할 때는 먼저 Ruff 릴리스의 일부로 crates.io에 게시해야 하는지 결정하세요.

- 테스트, 벤치마크, 개발 및 기타 릴리스 대상이 아닌 크레이트는 `Cargo.toml`에 `publish = false`를 설정해야 합니다.
- 게시할 수 있는 크레이트는 워크스페이스 패키지 메타데이터를 상속하고 Ruff의 [크레이트 버전 관리 정책](https://docs.astral.sh/ruff/versioning/#crate-versioning)을 따라야 합니다. 크레이트가 `[workspace.dependencies]` 아래에 나열되어 있다면 경로와 일치하는 버전을 모두 지정하세요.

게시할 수 있는 크레이트의 경우 README를 생성하고 워크스페이스를 여전히 패키징할 수 있는지 확인하세요.

```shell
uv run scripts/generate-crate-readmes.py
cargo publish --workspace --dry-run
```

게시할 수 있는 크레이트를 병합하기 전에 [astral-sh/crates-policies](https://github.com/astral-sh/crates-policies#readme)에 등록하고, 그곳의 안내에 따라 크레이트를 부트스트랩하고 신뢰할 수 있는 게시(trusted publishing)를 구성하세요. 생성된 README를 새 크레이트와 함께 커밋하세요.

### 예: 새 린트 규칙 추가하기

[규칙 제안 지침](https://docs.astral.sh/ruff/rule-proposals/)에 따라 규칙이 제안되고 승인되면, 새 린트 규칙을 추가하는 단계는 다음과 같습니다.

1. 규칙을 위한 파일을 만듭니다(예: `crates/ruff_linter/src/rules/flake8_bugbear/rules/assert_false.rs`).

1. 해당 파일에서 위반 구조체를 정의합니다(예: `pub struct AssertFalse`). `#[derive(ViolationMetadata)]`를 grep으로 검색하면 예를 볼 수 있습니다. 또한 `ViolationMetadata` 구조체에 `#[violation_metadata(preview_since = "NEXT_RUFF_VERSION", category = Category::<variant>)]` 어트리뷰트를 추가하고, `crate::codes::Category`를 임포트하여 규칙에 알맞은 범주를 선택해야 합니다. 이렇게 하면 규칙이 미리 보기로 추가되며, 버전은 다음 릴리스에서 자동으로 채워집니다.

1. 해당 파일에서 규칙에 필요한 입력(예: `ast::StmtAssert` 노드)을 바탕으로 위반을 진단 목록에 적절히 추가하는 함수를 정의합니다(예: `pub(crate) fn assert_false`).

1. 진단을 호출하는 로직을 `crates/ruff_linter/src/checkers/ast/analyze`(AST 기반 규칙), `crates/ruff_linter/src/checkers/tokens.rs`(토큰 기반 규칙), `crates/ruff_linter/src/checkers/physical_lines.rs`(텍스트 기반 규칙), `crates/ruff_linter/src/checkers/filesystem.rs`(파일 시스템 기반 규칙) 등에 정의합니다. AST 기반 규칙의 경우 보통 `analyze/statement.rs`(임포트 같은 문의 분석에 기반한 규칙)나 `analyze/expression.rs`(함수 호출 같은 표현식의 분석에 기반한 규칙)를 수정하게 됩니다.

1. 위반 구조체를 `crates/ruff_linter/src/codes.rs`에 등록합니다(예: `B011`). 린트 규칙이 기존 린터에서 온 것이라면 그 린터에 매핑하고 코드를 부여할 수 있습니다. 그렇지 않으면 린터와 코드를 비워 두고 범주에만 등록할 수 있습니다. 예를 들면 다음과 같습니다.

    ```rust
    // Rules with linter groups and codes
    (Flake8Logging, "015") => rules::flake8_logging::rules::RootLoggerCall,

    // Rules with only a category
    () => rules::ruff::rules::PytestFixtureAutouse,
    ```

1. 규칙에 대한 적절한 [테스트](#rule-testing-fixtures-and-snapshots)를 추가합니다.

1. 생성된 파일(문서와 생성된 코드)을 업데이트합니다.

위반을 발생시키려면 보통 `crates/ruff_linter/src/checkers/ast.rs`의 로직을 보강하여 적절한 시점에 적절한 입력으로 새 함수를 호출해야 합니다. 그곳에 정의된 `Checker`는 Python AST 방문자로, AST를 순회하면서 의미 모델을 구축하고 린트 규칙 분석 함수를 호출합니다.

AST를 살펴봐야 한다면 Python 파일을 지정하여 `cargo dev print-ast`를 실행하거나 [playground](https://play.ruff.rs/?secondary=AST)의 AST 패널을 사용할 수 있습니다. 비슷한 다른 규칙이 어떻게 구현되어 있는지 이해하려면 `Checker::report_diagnostic` 호출을 grep으로 검색하세요.

코드가 만족스러우면 규칙에 대한 테스트를 추가하고([규칙 테스트](#rule-testing-fixtures-and-snapshots) 참고), `cargo dev generate-all`로 문서와 관련 자산(JSON 스키마 등)을 다시 생성하세요.

마지막으로 풀 리퀘스트를 제출하고, 다음과 같이 제목에 범주, 규칙 이름, (해당하는 경우) 규칙 코드를 포함하세요.

> \[`pycodestyle`\] Implement `redundant-backslash` (`E502`)

또는

> \[`pedantic`\] Implement `pytest-fixture-autouse`

#### 규칙 테스트: 픽스처와 스냅샷

규칙을 테스트하기 위해 Ruff는 원래 ty를 위해 개발된 mdtest 프레임워크를 사용합니다. mdtest는 설명 글과 함께 Python 코드와 TOML 구성 블록이 들어 있는 Markdown 파일로 작성됩니다. 일반적으로 린터마다 디렉터리가 하나씩 있고(예: `S` 규칙의 `flake8-bandit`) 그 안에 규칙별 파일이 있습니다(예: `S704`의 `unsafe-markup-use.md`). 이러한 파일 안에서 추가 Markdown 섹션을 정의하여 관련 테스트와 설정을 함께 묶을 수 있습니다.

mdtest가 지원하는 옵션에 대한 전체 설명은 [ty_test README](https://github.com/astral-sh/ruff/blob/main/crates/ty_test/README.md)에서 볼 수 있지만, 일반적으로는 `# error` 주석을 사용하여 특정 규칙이 해당 줄에서 발생하는지 단언해야 합니다. 대신 `# snapshot` 주석을 사용하면 결과 진단의 인라인 스냅샷도 생성할 수 있습니다. 테스트를 실행할 때 `MDTEST_UPDATE_SNAPSHOTS=1` 환경 변수를 설정하면 이러한 스냅샷 변경을 자동으로 수락할 수 있습니다. 테스트를 짧게 유지하는 데 도움이 되므로 대부분의 단언에는 `# error`를 사용하는 것이 좋지만, 해당하는 경우 진단이나 제안된 수정의 세부 사항을 담는 데 `# snapshot`을 사용할 수 있습니다.

예를 들어 `module-import-not-at-top-of-file`(`E402`)에 대한 최소한의 mdtest는 다음과 같습니다.

````markdown
<!-- crates/ruff_linter/resources/mdtest/pycodestyle/module-import-not-at-top-of-file.md -->

# `module-import-not-at-top-of-file` (`E402`)

## Basic examples

```toml
lint.select = ["E402"]
```

This is an example of code flagged by the rule:

```py
a = 1
import os  # snapshot: module-import-not-at-top-of-file
```

```snapshot
error[E402]: Module level import not at top of file
 --> src/mdtest_snippet.py:2:1
  |
2 | import os  # snapshot: module-import-not-at-top-of-file
  | ^^^^^^^^^
  |
```

Additional cases can just use `# error` since the diagnostics should look the same:

```py
b = 2
import something_else  # error: [module-import-not-at-top-of-file]
```

## More complicated configuration

If any of your tests require special configuration options, you can define additional TOML code
blocks. These blocks accept all of the configuration options that Ruff itself does:


```toml
target-version = "py310"

[lint]
select = ["E"]

[lint.pycodestyle]
max-line-length = 100
```
````

mdtest는 `ruff_mdtest` 크레이트의 일부로 일반적인 `cargo test` 호출에서 함께 실행됩니다.

#### 미리 보기 동작 테스트하기

Ruff는 TOML 구성에서 `preview`나 `lint.preview`를 설정하지 않는 한 각 mdtest를 안정 모드와 미리 보기 모드에서 모두 실행합니다. 새로운 미리 보기 동작을 테스트할 때는 전체에서 일반 `# error`와 `# snapshot` 단언을 사용할 수 있도록 `preview = true`를 설정한 전용 섹션을 사용하는 것이 좋습니다.

하나의 예제로 두 모드의 차이를 보여 줄 때는 미리 보기에서만 적용되는 단언에 `# error(preview)`나 `# snapshot(preview)`를 사용하세요. 안정 모드에서만 적용되는 단언에는 `(stable)`을 사용하세요.

두 모드 모두 스냅샷이 필요하고 출력이 서로 다르다면 `preview = false`와 `preview = true`로 섹션을 나누어 사용하세요.

### 예: 자동 수정 추가하기

린트 위반에는 소스 코드 편집 형태의 자연스러운 수정이 있는 경우가 있습니다. 이 제안을 사용자에게 표시하려면 `crates/ruff_linter/src/checkers/ast/mod.rs`에 있는 `DiagnosticGuard`의 헬퍼 메서드 중 하나(예: `set_fix`)를 사용하여 진단에 `Fix`를 첨부해야 합니다.

또한 이 수정을 언제 제공할지, 안전한 수정인지 안전하지 않은 수정인지도 결정해야 합니다. 안전한 수정을 제공할지 안전하지 않은 수정을 제공할지 결정하려면 [수정 안전성](https://docs.astral.sh/ruff/linter/#fix-safety) 문서를 참고하세요. 수정이 (때때로) 안전하지 않다면 `## Fix safety` 제목 아래에 설명을 추가하여 규칙의 문서를 업데이트하세요.

까다로운 작업은 대개 `Edit` 형태로 새로운 소스 코드를 생성하는 데 있습니다. 이를 수행하는 주요 방법은 세 가지입니다.

1. **AST 기반 편집**. 새 소스 코드가 파싱되어야 할 AST 노드를 구성한 다음, `checker.generator()`의 메서드를 사용하여 텍스트를 생성합니다. 이러한 편집의 장점은 본질적으로 구문 오류를 일으키지 않으며 포매팅이 예측 가능하다는 것입니다. 반면 AST 노드를 손으로 만드는 일이 번거로울 수 있고, 주석을 세밀하게 제어하기 어렵습니다.
1. **CST 기반 편집**. 위와 비슷하지만, LibCST를 활용하여 먼저 소스를 구체적 구문 트리(concrete syntax tree)로 파싱한 다음 필요에 따라 수정한다는 점이 다릅니다. AST 기반 편집의 다른 장점을 유지하면서 원본 소스의 포매팅을 더 많이 보존합니다. 그러나 오버헤드가 발생합니다.
1. **텍스트 기반 편집**. 대체 텍스트를 문자열로 직접 구성합니다. 편집 결과의 모양을 가장 잘 제어할 수 있고 성능이 더 좋은 경우가 많습니다. 그러나 특히 특이한 소스 코드에서 수정이 구문 오류를 일으키지 않도록 보장하기가 훨씬 어려울 수 있습니다. 이 방식을 택한다면 평소보다 더 많은 테스트 픽스처를 추가하세요.

일반적인 편집을 위한 헬퍼는 `crates/ruff_linter/src/fix/edits.rs`와 `crates/ruff_linter/src/fix/codemods.rs`에서 찾을 수 있습니다.

### 예: 새 구성 옵션 추가하기

Ruff의 사용자용 설정은 몇 군데에 나뉘어 있습니다.

첫째, 명령줄 옵션은 `crates/ruff/src/args.rs`의 `Args` 구조체로 정의됩니다.

둘째, `pyproject.toml` 옵션은 `crates/ruff_workspace/src/options.rs`(`Options` 구조체), `crates/ruff_workspace/src/configuration.rs`(`Configuration` 구조체), `crates/ruff_workspace/src/settings.rs`(`Settings` 구조체)에 정의되며, 마지막 구조체는 `LinterSettings` 구조체를 필드로 포함합니다.

이들은 각각 `pyproject.toml` 파일을 파싱하는 데 사용하는 스키마, 내부 중간 표현, Ruff를 구동하는 데 사용하는 최종 내부 표현을 나타냅니다.

새 구성 옵션을 추가하려면 보통 뒤의 몇 파일을 (해당하는 경우 `args.rs`와 함께) 수정하게 됩니다. 기존 예를 본보기로 삼으려면, 허용되는 미사용 변수(예: `_`)와 일치시키는 정규 표현식을 정의하는 `dummy_variable_rgx`를 grep으로 검색하세요.

플러그인별 구성 옵션은 자체 모듈에 정의된다는 점에 유의하세요(예: `crates/ruff_linter/src/flake8_unused_arguments/settings.rs`의 `Settings`와 짝을 이루는 `crates/ruff_workspace/src/options.rs`의 `Flake8UnusedArgumentsOptions`).

마지막으로 `cargo dev generate-all`로 문서와 생성된 코드를 다시 생성합니다.

### PR 열기

변경을 마친 다음 단계는 PR을 여는 것입니다. 기본적으로 PR 본문에는 요약과 검토자를 위한 선택적 메모, 두 섹션이 채워집니다.

#### 요약

요약은 메인테이너인 저희에게 PR에 대한 정보를 제공하기 위한 것입니다. 일반적으로 PR에서 다루는 관련 이슈의 링크와 함께, 이슈의 요약과 이를 수정하는 접근 방식을 포함해야 합니다. 접근 방식이나 설계에 대한 질문이 있거나 다른 접근 방식을 고려했다면 이를 포함하는 것도 도움이 됩니다.

AI는 PR의 코드와 요약을 생성하는 데 도움이 될 수 있지만, 성공적인 기여를 위해서는 PR을 제출하기 전에 직접 주의 깊게 검토하고 요약을 다듬어야 합니다. 훌륭한 요약은 충실하면서도 간결하며, PR을 검토하는 데 필요한 맥락을 제공합니다.

훌륭한 이슈와 PR의 예는 [`great writeup`](https://github.com/astral-sh/ruff/issues?q=label%3A%22great%20writeup%22) 레이블을 검색하여 찾을 수 있습니다.

#### 검토자를 위한 메모(선택 사항)

요약에 덧붙일 내용이 없다면 이 섹션을 생략하세요. PR이 더 큰 작업에서 어떤 위치에 있는지 설명하는 데 사용할 수 있습니다.

CI가 다루지 않는 것을 수동으로 테스트했다면 무엇을 발견했는지, 왜 그 검사를 자동화할 수 없었는지 설명하세요. LSP나 CLI 변경의 경우 스크린샷이나 녹화가 검토자가 실제 변경 모습을 확인하는 데 도움이 될 수 있습니다.

검토자는 PR에서 CI 결과를 볼 수 있으므로, CI가 이미 실행하는 검사는 나열하지 마세요.

#### 생태계 보고서

PR을 열면 CI의 일부로 생태계 보고서가 실행됩니다. 이 보고서는 PR의 변경 전후로 린터와 포매터 동작의 차이를 보여 줍니다. 이러한 변경을 살펴보고 발견한 내용을 PR 요약이나 추가 댓글로 알려 주시면 PR을 더 효율적으로 검토하는 데 도움이 됩니다. 문제를 발견했다면 PR에 반영할 새로운 테스트 케이스를 찾는 좋은 방법이기도 합니다.

#### PR 상태

PR이 다시 검토받을 준비가 되었음을 저희가 알 수 있도록, 작업하는 동안 PR을 초안으로 되돌리거나(이후 검토 준비 완료로 표시하면 이전 검토자에게 알림이 갑니다) 명시적으로 검토를 다시 요청해 주세요. 이렇게 하면 아직 작업 중인 PR을 다시 검토하는 일을 피하고, 확실히 검토 준비가 된 PR에 우선순위를 둘 수 있습니다.

저희가 남긴 의견을 처리했음을 알리려면 엄지척을 남기거나 해결됨으로 표시해도 됩니다.

## MkDocs

문서 변경 사항을 로컬에서 미리 보려면 다음과 같이 합니다.

1. [Rust 툴체인](https://www.rust-lang.org/tools/install)을 설치합니다.

1. 다음 명령으로 MkDocs 사이트를 생성합니다.

    ```shell
    uv run scripts/generate_mkdocs.py
    ```

1. 다음 명령으로 개발 서버를 실행합니다.

    ```shell
    uv run --only-group=docs mkdocs serve -f mkdocs.yml
    ```

그러면 문서를 로컬의 [http://127.0.0.1:8000/ruff/](http://127.0.0.1:8000/ruff/)에서 볼 수 있습니다.

## 릴리스 절차

현재 Ruff는 임시(ad hoc) 릴리스 절차를 따릅니다. 릴리스는 GitHub Actions를 통해 자주 만들어지며, GitHub Actions가 여러 아키텍처에 맞는 휠을 자동으로 생성하여 [PyPI](https://pypi.org/project/ruff/)에 게시합니다.

Ruff의 [버전 관리 정책](https://docs.astral.sh/ruff/versioning/)을 참고하세요.

### 도구 설치하기

1. `uv` 설치: `curl -LsSf https://astral.sh/uv/install.sh | sh`

1. `npm` 설치: `brew install npm` 또는 이와 비슷한 명령

### 새 릴리스 만들기

검토하기 쉽도록 이 과정의 각 단계를 따로 커밋하세요.

선택적으로 [Prepare release 워크플로](https://github.com/astral-sh/ruff/actions/workflows/release-prepare.yml)를 실행하여 버전 업데이트와 변경 로그를 생성하고 풀 리퀘스트를 열 수 있습니다. 풀 리퀘스트 레이블에서 다음 버전을 감지하려면 `version`을 비워 두고, 그렇지 않으면 명시적인 버전을 지정하세요. 생성된 변경 로그는 여전히 수동으로 검토하고 편집해야 합니다. 생성된 브랜치를 체크아웃하고 아래의 변경 로그 검토와 나머지 준비 단계를 계속 진행하세요. 릴리스를 로컬에서 준비하려면 `./scripts/release.sh`로 시작하세요.

1. `./scripts/release.sh`를 실행합니다. 이 명령은 다음을 수행합니다.

    - `rooster`가 포함된 임시 가상 환경 생성
    - `CHANGELOG.md`에 변경 로그 항목 생성
    - `pyproject.toml`과 `Cargo.toml`의 버전 업데이트
    - `README.md`와 문서의 버전 참조 업데이트
    - 릴리스의 기여자 표시

1. 그런 다음 일관성을 위해 변경 로그를 다듬어야 합니다.

    - 풀 리퀘스트에는 레이블이 없는 경우가 많으므로 수동으로 알맞은 섹션에 정리해야 합니다.
    - 변경 사항은 내부 세부 사항을 피하고 사용자를 위한 설명이 되도록 편집해야 합니다.
    - 대괄호(예: `[ruff]` 프로젝트 이름)는 `prek`이 자동으로 이스케이프합니다.

    마이너 릴리스의 경우 추가로 다음을 수행합니다.

    - `CHANGELOG.md`의 기존 내용을 `changelogs/0.MINOR.x.md`로 옮깁니다. 여기서 `MINOR`는 이전 마이너 릴리스입니다(예: 0.12.0 릴리스를 준비할 때는 `11`).
    - 가장 오래된 버전이 먼저 오도록 항목의 순서를 뒤집습니다(기본 변경 로그처럼 `0.MINOR.LATEST`가 아니라 `0.MINOR.0`이 먼저).
        - 이를 자동으로 수행하려면 uv 저장소의 [`reverse-changelog.py`](https://github.com/astral-sh/uv/blob/main/scripts/reverse-changelog.py) 스크립트를 사용합니다.

1. 호환되지 않는 변경 사항을 `BREAKING_CHANGES.md`에서 강조합니다.

1. `cargo check`를 실행합니다. 이렇게 하면 잠금 파일이 새 버전으로 업데이트됩니다.

1. 변경 로그와 버전 업데이트를 담은 풀 리퀘스트를 만듭니다.

1. PR을 병합합니다.

1. `main`에서 [릴리스 워크플로](https://github.com/astral-sh/ruff/actions/workflows/release.yml)를 실행합니다. 이 워크플로는 `crates/ruff/Cargo.toml`에서 버전을 읽으며, 이미 GitHub 릴리스가 있는 버전은 거부합니다. 게시하지 않고 릴리스 아티팩트를 빌드하려면 **dry-run**을 활성화하세요.

1. 다른 팀원에게 배포 승인을 요청합니다.

1. 릴리스 워크플로는 다음을 수행합니다.

    1. 모든 자산을 빌드합니다. (4단계에서 테스트했음에도) 실패하면 아직 태그를 지정하거나 업로드한 것이 없으므로 수정 사항을 푸시한 뒤 다시 시작할 수 있습니다. 빌드만 다시 실행하면 되는 경우에는 실패한 작업 하나만이 아니라 [실패한 모든 작업을 다시 실행](https://docs.github.com/en/actions/managing-workflow-runs/re-running-workflows-and-jobs#re-running-failed-jobs-in-a-workflow)해야 합니다.
    1. 앞서 언급한 승인을 기다립니다.
    1. PyPI에 업로드합니다.
    1. 결정된 버전에 대한 Git 태그를 만들고 푸시합니다. 태그는 삭제하거나 수정할 수 없으므로 휠을 빌드하고 PyPI에 업로드한 뒤에만 Git 태그를 만듭니다([#4468](https://github.com/astral-sh/ruff/issues/4468)).
    1. 초안 GitHub 릴리스에 아티팩트를 첨부합니다.
    1. 다운스트림 저장소를 트리거합니다. 필요하면 다운스트림 작업을 수동으로 실행할 수 있으므로 실패하더라도 치명적이지 않습니다.

1. GitHub 릴리스를 확인합니다.

    1. 변경 로그가 `CHANGELOG.md`의 내용과 일치해야 합니다.

1. 필요하면 [schemastore를 업데이트](https://github.com/astral-sh/ruff/blob/main/scripts/update_schemastore.py)합니다.

    1. `git diff old-version-tag new-version-tag -- ruff.schema.json`이 비어 있지 않은 diff를 반환하면 업데이트가 필요하다고 판단할 수 있습니다.
    1. `uv run scripts/update_schemastore.py --proto <https|ssh>`를 실행합니다.
    1. 성공적으로 실행되면 출력에 있는 링크를 따라가 PR을 만들어야 합니다.

1. 안정 Ruff 릴리스는 릴리스된 Ruff 버전으로 [VS Code 확장 준비 워크플로](https://github.com/astral-sh/ruff-vscode/actions/workflows/release-prepare.yml)를 시작합니다. 확장 빌드가 성공하면 `release-gate`를 승인하여 VS Code Marketplace와 Open VSX에 게시하세요. 필요한 경우 워크플로를 수동으로 시작하려면 [확장 릴리스 안내](https://github.com/astral-sh/ruff-vscode/blob/main/CONTRIBUTING.md#release)를 참고하세요.

## 생태계 CI

GitHub Actions는 GitHub의 여러 실제 프로젝트를 대상으로 변경 사항을 실행하고 린터나 포매터의 차이를 보고합니다. 다음과 같이 이러한 검사를 로컬에서 실행할 수도 있습니다.

```shell
uvx --from ./python/ruff-ecosystem ruff-ecosystem check ruff "./target/debug/ruff"
uvx --from ./python/ruff-ecosystem ruff-ecosystem format ruff "./target/debug/ruff"
```

자세한 내용은 [ruff-ecosystem 패키지](https://github.com/astral-sh/ruff/tree/main/python/ruff-ecosystem)를 참고하세요.

## Rust 업그레이드하기

1. `./rust-toolchain.toml`의 `channel`을 새 Rust 버전(`<latest>`)으로 변경합니다.
1. `./Cargo.toml`의 `rust-version`을 `<latest> - 2`로 변경합니다(예: 최신 버전이 1.86이면 1.84).
1. `cargo clippy --fix --allow-dirty --allow-staged`를 실행하여 새로운 clippy 경고를 수정합니다.
1. PR을 만들고 병합합니다.
1. Ruff의 conda forge 레시피에서 Rust 버전을 올립니다. 예는 [이 PR](https://github.com/conda-forge/ruff-feedstock/pull/266)을 참고하세요.
1. 새 Rust 버전을 즐기세요!

## Python 버전 업데이트하기

1. `crates/ruff_python_ast/src/python_version.rs`의 `PythonVersion::latest`를 최신 버전으로 업데이트합니다.

1. 해당 버전도 수명 종료(end-of-life)에 도달했다면 같은 파일의 `PythonVersion::default`를 업데이트합니다. 일정은 [여기](https://devguide.python.org/versions/#supported-versions)에서 확인할 수 있습니다.

1. `crates/ruff_workspace/src/options.rs`의 `Options::target_version` 메타데이터와 문서를 업데이트합니다.

1. 새 버전에 대한 미리 보기 경고를 제거합니다. 보통 `crates/ruff_linter/src/linter.rs`에 있습니다.

1. 테스트를 실행하고 스냅샷을 업데이트합니다.

    테스트가 의도적으로 특정 버전의 동작을 검증하고 있었다면, 커버리지를 유지하기 위해 테스트에서 버전을 고정하거나 새 테스트를 추가해야 할 수 있다는 점에 유의하세요. 그렇지 않은 경우에는 스냅샷을 그 자리에서 업데이트하는 것이 좋습니다.

1. 다음 위치에 있는 ty의 값도 업데이트하는 것을 고려하세요.

    - `crates/ruff_python_ast/src/python_version.rs`의 `PythonVersion::latest_ty`
    - `crates/ty_project/src/metadata/options.rs`에 있는 `EnvironmentOptions::python_version` 메타데이터의 기본값

1. `cargo dev generate-all`로 영향을 받는 스키마를 다시 생성합니다.

이전 예는 [#28792](https://github.com/astral-sh/ruff/pull/28792)와 [#20725](https://github.com/astral-sh/ruff/pull/20725)를 참고하세요.

### 지원되는 유니코드 버전 업데이트하기

새 Python 버전에 대한 지원을 추가할 때는 Ruff의 유니코드 데이터를 해당 Python 버전이 사용하는 유니코드 표준에 맞게 업데이트하세요. 필요한 버전을 알아보려면 대상 인터프리터의 `unicodedata.unidata_version`을 확인하세요.

`unicode-ident`와 `unicode-normalization` 의존성도 해당 유니코드 버전을 지원하는지 확인하세요. 파서는 이들을 사용하여 식별자를 인식하고 정규화합니다.

`\N{...}` 이스케이프에 사용하는 유니코드 이름과 별칭은 [`ruff_unicode_names2`](https://github.com/astral-sh/ruff/blob/main/crates/ruff_unicode_names2/README.md)에 내장(vendored)되어 있습니다. 업데이트하려면 다음과 같이 합니다.

1. `https://www.unicode.org/Public/<version>/ucd/`에서 `UnicodeData.txt`와 `NameAliases.txt`를 내려받아 `crates/ruff_unicode_names2/data/`의 두 파일을 교체합니다.

1. `crates/ruff_unicode_names2/src/lib.rs`와 해당 README의 유니코드 버전, 그리고 `crates/ruff_unicode_names2/build.rs`의 데이터 소스 URL을 업데이트합니다.

1. 새 유니코드 버전에 도입된 이름에 대한 파서 회귀 테스트를 추가합니다. 파서 테스트와 내장된 라이브러리의 전수 테스트를 실행합니다.

    ```shell
    cargo test -p ruff_python_parser
    cargo +nightly test -p ruff_unicode_names2 --lib
    ```

빌드 스크립트가 이 파일들에서 조회 테이블을 자동으로 다시 생성하므로 체크인할 생성된 테이블은 없습니다. 업스트림 변경을 가져올 때 내장된 크레이트의 엄격하고 대소문자를 구분하지 않는 일치 방식을 보존하세요. Python은 공백, 하이픈, 밑줄이 등록된 이름이나 별칭과 일치할 것을 요구합니다.

## 벤치마킹과 프로파일링

Ruff를 벤치마킹하고 프로파일링하는 방법은 여러 가지가 있습니다.

- CPython 코드베이스에서 Ruff를 다른 도구와 비교하는 주요 성능 벤치마크
- 개별 파일에 린터나 포매터를 실행하는 마이크로 벤치마크. 풀 리퀘스트에서 실행됩니다.
- 마이크로 벤치마크나 전체 프로젝트를 대상으로 하는 린터 프로파일링

> **참고**
> 벤치마크를 실행할 때는 CPU가 다른 작업을 하지 않는지 확인하세요(예: 웹 브라우저 같은 백그라운드
> 애플리케이션을 닫으세요). 특히 수명이 짧은 프로세스를 벤치마킹할 때는 CPU에 "성능" 모드가
> 있다면 그 모드로 전환하는 것도 좋습니다.

### CPython 벤치마크

먼저 [CPython](https://github.com/python/cpython)을 클론합니다. 크고 다양한 Python 코드베이스이므로 벤치마킹 대상으로 적합합니다.

```shell
git clone --branch 3.10 https://github.com/python/cpython.git crates/ruff_linter/resources/test/cpython
```

릴리스 빌드를 벤치마킹하려면 다음과 같이 합니다.

```shell
cargo build --release --bin ruff && uv run --only-dev hyperfine --warmup 10 \
  "./target/release/ruff check ./crates/ruff_linter/resources/test/cpython/ --no-cache -e" \
  "./target/release/ruff check ./crates/ruff_linter/resources/test/cpython/ -e"

Benchmark 1: ./target/release/ruff ./crates/ruff_linter/resources/test/cpython/ --no-cache
  Time (mean ± σ):     293.8 ms ±   3.2 ms    [User: 2384.6 ms, System: 90.3 ms]
  Range (min … max):   289.9 ms … 301.6 ms    10 runs

Benchmark 2: ./target/release/ruff ./crates/ruff_linter/resources/test/cpython/
  Time (mean ± σ):      48.0 ms ±   3.1 ms    [User: 65.2 ms, System: 124.7 ms]
  Range (min … max):    45.0 ms …  66.7 ms    62 runs

Summary
  './target/release/ruff ./crates/ruff_linter/resources/test/cpython/' ran
    6.12 ± 0.41 times faster than './target/release/ruff ./crates/ruff_linter/resources/test/cpython/ --no-cache'
```

생태계의 기존 도구와 비교하여 벤치마킹하려면 다음과 같이 합니다.

```shell
uv run --only-dev hyperfine --ignore-failure --warmup 5 \
  "./target/release/ruff check ./crates/ruff_linter/resources/test/cpython/ --no-cache" \
  "pyflakes crates/ruff_linter/resources/test/cpython" \
  "autoflake --recursive --expand-star-imports --remove-all-unused-imports --remove-unused-variables --remove-duplicate-keys resources/test/cpython" \
  "pycodestyle crates/ruff_linter/resources/test/cpython" \
  "flake8 crates/ruff_linter/resources/test/cpython"

Benchmark 1: ./target/release/ruff ./crates/ruff_linter/resources/test/cpython/ --no-cache
  Time (mean ± σ):     294.3 ms ±   3.3 ms    [User: 2467.5 ms, System: 89.6 ms]
  Range (min … max):   291.1 ms … 302.8 ms    10 runs

  Warning: Ignoring non-zero exit code.

Benchmark 2: pyflakes crates/ruff_linter/resources/test/cpython
  Time (mean ± σ):     15.786 s ±  0.143 s    [User: 15.560 s, System: 0.214 s]
  Range (min … max):   15.640 s … 16.157 s    10 runs

  Warning: Ignoring non-zero exit code.

Benchmark 3: autoflake --recursive --expand-star-imports --remove-all-unused-imports --remove-unused-variables --remove-duplicate-keys resources/test/cpython
  Time (mean ± σ):      6.175 s ±  0.169 s    [User: 54.102 s, System: 1.057 s]
  Range (min … max):    5.950 s …  6.391 s    10 runs

Benchmark 4: pycodestyle crates/ruff_linter/resources/test/cpython
  Time (mean ± σ):     46.921 s ±  0.508 s    [User: 46.699 s, System: 0.202 s]
  Range (min … max):   46.171 s … 47.863 s    10 runs

  Warning: Ignoring non-zero exit code.

Benchmark 5: flake8 crates/ruff_linter/resources/test/cpython
  Time (mean ± σ):     12.260 s ±  0.321 s    [User: 102.934 s, System: 1.230 s]
  Range (min … max):   11.848 s … 12.933 s    10 runs

  Warning: Ignoring non-zero exit code.

Summary
  './target/release/ruff ./crates/ruff_linter/resources/test/cpython/ --no-cache' ran
   20.98 ± 0.62 times faster than 'autoflake --recursive --expand-star-imports --remove-all-unused-imports --remove-unused-variables --remove-duplicate-keys resources/test/cpython'
   41.66 ± 1.18 times faster than 'flake8 crates/ruff_linter/resources/test/cpython'
   53.64 ± 0.77 times faster than 'pyflakes crates/ruff_linter/resources/test/cpython'
  159.43 ± 2.48 times faster than 'pycodestyle crates/ruff_linter/resources/test/cpython'
```

`LineTooLong`과 `DocLineTooLong` 같은 일부 규칙만 벤치마킹하려면 다음과 같이 합니다.

```shell
cargo build --release && uv run --only-dev hyperfine --warmup 10 \
  "./target/release/ruff check ./crates/ruff_linter/resources/test/cpython/ --no-cache -e --select W505,E501"
```

`uv venv --project ./scripts/benchmarks`를 실행하고 가상 환경을 활성화한 다음 `uv sync --project ./scripts/benchmarks`를 실행하여 위 작업을 위한 환경을 만들 수 있습니다. 보고된 모든 벤치마크는 Python 3.11에서 `./scripts/benchmarks/pyproject.toml`에 지정된 버전을 사용하여 측정했습니다.

Pylint를 벤치마킹하려면 CPython 저장소에서 다음 파일을 제거합니다.

```shell
rm Lib/test/bad_coding.py \
  Lib/test/bad_coding2.py \
  Lib/test/bad_getattr.py \
  Lib/test/bad_getattr2.py \
  Lib/test/bad_getattr3.py \
  Lib/test/badcert.pem \
  Lib/test/badkey.pem \
  Lib/test/badsyntax_3131.py \
  Lib/test/badsyntax_future10.py \
  Lib/test/badsyntax_future3.py \
  Lib/test/badsyntax_future4.py \
  Lib/test/badsyntax_future5.py \
  Lib/test/badsyntax_future6.py \
  Lib/test/badsyntax_future7.py \
  Lib/test/badsyntax_future8.py \
  Lib/test/badsyntax_future9.py \
  Lib/test/badsyntax_pep3120.py \
  Lib/test/test_asyncio/test_runners.py \
  Lib/test/test_copy.py \
  Lib/test/test_inspect.py \
  Lib/test/test_typing.py
```

그런 다음 `crates/ruff_linter/resources/test/cpython`에서 `time pylint -j 0 -E $(git ls-files '*.py')`를 실행합니다. 그러면 Pylint가 최대 병렬성으로 실행되고 오류만 보고합니다.

Pyupgrade를 벤치마킹하려면 `crates/ruff_linter/resources/test/cpython`에서 다음을 실행합니다.

```shell
uv run --only-dev hyperfine --shell=default --ignore-failure --warmup=5 \
  --prepare="git reset --hard HEAD" \
  "find . -type f -name \"*.py\" | xargs -P 0 pyupgrade --py311-plus"

Benchmark 1: find . -type f -name "*.py" | xargs -P 0 pyupgrade --py311-plus
  Time (mean ± σ):     30.119 s ±  0.195 s    [User: 28.638 s, System: 0.390 s]
  Range (min … max):   29.813 s … 30.356 s    10 runs
```

### 마이크로 벤치마크

`ruff_benchmark` 크레이트는 개별 파일에 대해 린터와 포매터를 벤치마킹합니다.

벤치마크는 다음과 같이 실행할 수 있습니다.

```shell
cargo benchmark
```

`cargo benchmark`는 `cargo bench -p ruff_benchmark --bench linter --bench formatter --`의 별칭입니다.

#### 벤치마크 주도 개발

Ruff는 벤치마크에 [Criterion.rs](https://bheisler.github.io/criterion.rs/book/)를 사용합니다. `--save-baseline=<name>`으로 초기 기준 벤치마크를 저장한 다음(예: `main`에서) `--benchmark=<name>`으로 그 벤치마크와 비교할 수 있습니다. Criterion은 해당 기준과 비교하여 벤치마크가 개선되었는지 저하되었는지 알려 주는 메시지를 출력합니다.

```shell
# Run once on your "baseline" code
cargo bench -p ruff_benchmark -- --save-baseline=main

# Then iterate with
cargo bench -p ruff_benchmark -- --baseline=main
```

#### PR 요약

`--save-baseline`과 `critcmp`를 사용하면 두 기록을 보기 좋게 비교할 수 있습니다. PR의 개선 사항을 보여 주는 데 유용합니다.

```shell
# On main
cargo bench -p ruff_benchmark -- --save-baseline=main

# After applying your changes
cargo bench -p ruff_benchmark -- --save-baseline=pr

critcmp main pr
```

비교하려면 [`critcmp`](https://github.com/BurntSushi/critcmp)를 설치해야 합니다.

```bash
cargo install --locked critcmp
```

#### 팁

- 특정 벤치마크만 실행하려면 `cargo bench -p ruff_benchmark <filter>`를 사용하세요. 예를 들어 `cargo bench -p ruff_benchmark lexer`는 렉서 벤치마크만 실행합니다.
- 더 정돈된 출력(통계적 유의성 없음)을 보려면 `cargo bench -p ruff_benchmark -- --quiet`를 사용하세요.
- 더 빠르게 결과(노이즈가 더 많음)를 얻으려면 `cargo bench -p ruff_benchmark -- --quick`을 사용하세요.

### 프로젝트 프로파일링

벤치마킹에는 위의 마이크로 벤치마크나 프로젝트 디렉터리를 사용할 수 있습니다. 프로파일링 도구는 매우 많으며, [The Rust Performance Book](https://nnethercote.github.io/perf-book/profiling.html)에 몇 가지 예가 나와 있습니다.

#### Linux

`perf`를 설치하고 `profiling` 프로파일로 `ruff_benchmark`를 빌드한 다음 perf로 실행합니다.

```shell
cargo bench -p ruff_benchmark --no-run --profile=profiling && perf record --call-graph dwarf -F 9999 cargo bench -p ruff_benchmark --profile=profiling -- --profile-time=1
```

또한 `ruff_dev` 실행기를 사용하여 저장소에서 `ruff check`를 여러 번 실행하면 좋은 플레임그래프를 만들기에 충분한 샘플을 모을 수 있습니다(샘플링 비율인 999와 검사 횟수인 30은 원하는 대로 변경하세요).

```shell
cargo build --bin ruff_dev --profile=profiling
perf record -g -F 999 target/profiling/ruff_dev repeat --repeat 30 --exit-zero --no-cache path/to/cpython > /dev/null
```

그런 다음 기록된 프로파일을 변환합니다.

```shell
perf script -F +pid > /tmp/test.perf
```

이제 변환된 파일을 [firefox profiler](https://profiler.firefox.com/)로 볼 수 있습니다. Firefox profiler에 대해 자세히 알아보려면 [Firefox profiler 프로파일링 가이드](https://profiler.firefox.com/docs/#/./guide-perf-profiling)를 읽어 보세요.

다른 방법은 [flamegraph](https://github.com/flamegraph-rs/flamegraph)(`cargo install flamegraph`)를 사용하여 perf 데이터를 `flamegraph.svg`로 변환하는 것입니다.

```shell
flamegraph --perfdata perf.data --no-inline
```

#### Mac

[`cargo-instruments`](https://crates.io/crates/cargo-instruments)를 설치합니다.

```shell
cargo install --locked cargo-instruments
```

그런 다음 다음과 같이 프로파일러를 실행합니다.

```shell
cargo instruments -t time --bench linter --profile profiling -p ruff_benchmark -- --profile-time=1
```

- `-t`: 무엇을 프로파일링할지 지정합니다. 유용한 옵션으로는 실제 경과 시간을 프로파일링하는 `time`과 메모리 할당을 프로파일링하는 `alloc`이 있습니다.
- 단일 테스트 파일을 실행하려면 추가 필터를 전달할 수 있습니다.

그 밖에는 linux 섹션의 안내를 따르세요.

## `cargo dev`

`cargo dev`는 `cargo run --package ruff_dev --bin ruff_dev`의 단축 명령입니다. 이를 통해 몇 가지 유용한 유틸리티를 실행할 수 있습니다.

- `cargo dev print-ast <file>`: Ruff의 [Python 파서](https://github.com/astral-sh/ruff/tree/main/crates/ruff_python_parser)를 사용하여 python 파일의 AST를 출력합니다. `if True: pass # comment`의 경우 구문 트리와 각 노드의 시작과 끝 바이트 오프셋을 볼 수 있으며, `:` 토큰, 주석, 공백이 더 이상 표현되지 않는 것도 볼 수 있습니다.

```text
[
    If(
        StmtIf {
            range: 0..13,
            test: Constant(
                ExprConstant {
                    range: 3..7,
                    value: Bool(
                        true,
                    ),
                    kind: None,
                },
            ),
            body: [
                Pass(
                    StmtPass {
                        range: 9..13,
                    },
                ),
            ],
            orelse: [],
        },
    ),
]
```

- `cargo dev print-tokens <file>`: AST의 기반이 되는 토큰을 출력합니다. 마찬가지로 `if True: pass # comment`의 경우는 다음과 같습니다.

```text
0 If 2
3 True 7
7 Colon 8
9 Pass 13
14 Comment(
    "# comment",
) 23
23 Newline 24
```

- `cargo dev print-cst <file>`: Ruff에서 RustPython 파서와 함께 사용하는 [LibCST](https://github.com/Instagram/LibCST)로 Python 파일의 CST를 출력합니다. 예를 들어 `if True: pass # comment`의 경우 공백을 포함한 모든 것이 표현됩니다.

```text
Module {
    body: [
        Compound(
            If(
                If {
                    test: Name(
                        Name {
                            value: "True",
                            lpar: [],
                            rpar: [],
                        },
                    ),
                    body: SimpleStatementSuite(
                        SimpleStatementSuite {
                            body: [
                                Pass(
                                    Pass {
                                        semicolon: None,
                                    },
                                ),
                            ],
                            leading_whitespace: SimpleWhitespace(
                                " ",
                            ),
                            trailing_whitespace: TrailingWhitespace {
                                whitespace: SimpleWhitespace(
                                    " ",
                                ),
                                comment: Some(
                                    Comment(
                                        "# comment",
                                    ),
                                ),
                                newline: Newline(
                                    None,
                                    Real,
                                ),
                            },
                        },
                    ),
                    orelse: None,
                    leading_lines: [],
                    whitespace_before_test: SimpleWhitespace(
                        " ",
                    ),
                    whitespace_after_test: SimpleWhitespace(
                        "",
                    ),
                    is_elif: false,
                },
            ),
        ),
    ],
    header: [],
    footer: [],
    default_indent: "    ",
    default_newline: "\n",
    has_trailing_newline: true,
    encoding: "utf-8",
}
```

- `cargo dev generate-all`: `ruff.schema.json`, `docs/configuration.md`, `docs/rules`를 업데이트합니다. `RUFF_UPDATE_SCHEMA=1`을 설정하여 `cargo test` 중에 `ruff.schema.json`을 업데이트할 수도 있습니다.
- `cargo dev generate-cli-help`, `cargo dev generate-docs`, `cargo dev generate-json-schema`: 각각 `docs/configuration.md`, `docs/rules`, `ruff.schema.json`만 업데이트합니다.
- `cargo dev generate-options`: 모든 `pyproject.toml` 옵션의 markdown 호환 표를 생성합니다. <https://docs.astral.sh/ruff/settings/>에 사용됩니다.
- `cargo dev generate-rules-table`: 모든 규칙의 markdown 호환 표를 생성합니다. <https://docs.astral.sh/ruff/rules/>에 사용됩니다.
- `cargo dev round-trip <python file or jupyter notebook>`: Python 파일이나 Jupyter Notebook을 읽어 파싱하고, 파싱된 표현을 직렬화하여 다시 씁니다. 수정이 파일의 관련 없는 부분을 다시 쓰지 않도록 저희 표현이 얼마나 좋은지 확인하는 데 사용됩니다.
- `cargo dev format_dev`: ruff_python_formatter README.md를 참고하세요.

## 하위 시스템

### 컴파일 파이프라인

Ruff를 입력이 Python 파일의 경로이고 출력이 진단인 컴파일러로 본다면, 현재의 컴파일 파이프라인은 다음과 같이 진행됩니다.

1. **파일 탐색**: `foo/` 같은 경로가 주어지면 계층적 설정 시스템과 `exclude` 옵션을 고려하여 지정된 하위 디렉터리의 모든 Python 파일을 찾습니다.

1. **패키지 해석**: 상위 디렉터리를 거슬러 올라가며 `__init__.py` 파일을 찾아 모든 파일의 "패키지 루트"를 결정합니다.

1. **캐시 초기화**: 모든 "패키지 루트"에 대해 빈 캐시를 초기화합니다.

1. **분석**: 모든 파일에 대해 병렬로 다음을 수행합니다.

    1. **캐시 읽기**: 파일이 캐시되어 있으면(즉 마지막으로 분석한 이후 수정 타임스탬프가 바뀌지 않았으면) 바로 끝내고 캐시된 진단을 반환합니다.

    1. **토큰화**: 파일에 렉서를 실행하여 토큰 스트림을 생성합니다.

    1. **인덱싱**: 토큰 스트림에서 주석 범위, `# noqa` 위치, `# isort: off` 위치, "문서 줄" 등의 메타데이터를 추출합니다.

    1. **토큰 기반 규칙 평가**: 토큰 스트림의 내용에 기반한 린트 규칙(예: 주석 처리된 코드)을 실행합니다.

    1. **파일 시스템 기반 규칙 평가**: 파일 시스템의 내용에 기반한 린트 규칙(예: 패키지에 `__init__.py` 파일이 없음)을 실행합니다.

    1. **논리적 줄 기반 규칙 평가**: 논리적 줄에 기반한 린트 규칙(예: 스타일 규칙)을 실행합니다.

    1. **파싱**: 토큰 스트림에 파서를 실행하여 AST를 생성합니다. (이 과정에서 토큰 스트림이 소비되므로 토큰 스트림에 의존하는 작업은 모두 파싱 전에 이루어져야 합니다.)

    1. **AST 기반 규칙 평가**: AST에 기반한 린트 규칙을 실행합니다. 린트 규칙의 대부분이 여기에 해당합니다. 이 단계의 일부로 AST를 순회하면서 현재 파일의 의미 모델도 구축합니다. 일부 린트 규칙은 AST를 순회하는 동안 즉시 평가되고, 다른 규칙은 초기 순회를 마친 뒤 지연 방식으로 평가됩니다(예: 사용하지 않는 임포트. 전체 파일의 분석을 마칠 때까지 임포트가 사용되지 않는지 판단할 수 없기 때문입니다).

    1. **임포트 기반 규칙 평가**: 모듈의 임포트에 기반한 린트 규칙(예: 임포트 정렬)을 실행합니다. 이론적으로는 AST 기반 규칙 평가 단계에 포함될 수 있지만 단순성을 위해 분리되어 있을 뿐입니다.

    1. **물리적 줄 기반 규칙 평가**: 물리적 줄에 기반한 린트 규칙(예: 줄 길이)을 실행합니다.

    1. **억제 적용**: `# noqa` 지시문이나 `per-file-ignores`로 억제된 위반을 제거합니다.

    1. **캐시 쓰기**: 파일을 키로 사용하여 생성된 진단을 패키지 캐시에 씁니다.

1. **보고**: 지정된 형식(텍스트, JSON 등)으로 지정된 출력 채널(표준 출력, 파일 등)에 진단을 출력합니다.

### 임포트 분류

Ruff의 임포트 분류 시스템을 이해하려면 먼저 두 가지 개념을 정의해야 합니다.

- "프로젝트 루트": `pyproject.toml`, `ruff.toml` 또는 `.ruff.toml` 파일이 있는 디렉터리로, 각 Python 파일에 대해 "가장 가까운" 그러한 디렉터리를 식별하여 찾습니다. (`ruff --config /path/to/pyproject.toml`로 실행하는 경우에는 현재 작업 디렉터리를 "프로젝트 루트"로 사용합니다.)
- "패키지 루트": 주어진 Python 파일을 포함하는 Python 패키지를 정의하는 최상위 디렉터리입니다. 주어진 Python 파일의 패키지 루트를 찾으려면 `__init__.py` 파일이 없는(그리고 [네임스페이스 패키지](https://docs.astral.sh/ruff/settings/#namespace-packages)로 표시된 하위 트리에 있지 않은) 상위 디렉터리에 도달할 때까지 상위 디렉터리를 거슬러 올라간 다음, 그 바로 앞의 디렉터리, 즉 패키지의 첫 번째 디렉터리를 택합니다.

예를 들어 다음과 같은 구조가 있다고 합시다.

```text
my_project
├── pyproject.toml
└── src
    └── foo
        ├── __init__.py
        └── bar
            ├── __init__.py
            └── baz.py
```

이때 `baz.py`를 분석하면 프로젝트 루트는 최상위 디렉터리(`./my_project`)이고 패키지 루트는 `./my_project/src/foo`입니다.

#### 프로젝트 루트

프로젝트 루트는 불러온 구성 파일 안의 모든 상대 경로가 프로젝트 루트를 기준으로 해석된다는 점 외에는 큰 영향이 없습니다.

예를 들어 위의 `bar`가 네임스페이스 패키지임을 나타내려면(실제로는 아니지만 그렇다고 가정합시다) `pyproject.toml`에 `namespace-packages = ["./src/foo/bar"]`를 나열하며, 이는 `my_project/src/foo/bar`로 해석됩니다.

`--config`로 구성 파일을 제공할 때에도 같은 논리가 적용됩니다. 이 경우 *현재 작업 디렉터리*가 프로젝트 루트로 사용되므로, 해당 구성 파일의 모든 경로는 현재 작업 디렉터리를 기준으로 해석됩니다. (일반적으로 저희는 어디서 어떻게 호출하든 Ruff가 동일하게 동작하도록 현재 작업 디렉터리에 대한 의존을 최대한 피하려고 하지만, 이 경우에는 피하기 어렵습니다.)

또한 `pyproject.toml` 파일이 다른 구성 파일을 *확장*하는 경우에도 Ruff는 여전히 그 `pyproject.toml` 파일이 있는 디렉터리를 프로젝트 루트로 사용합니다. 예를 들어 `./my_project/pyproject.toml`에 다음이 포함되어 있다고 합시다.

```toml
[tool.ruff]
extend = "/path/to/pyproject.toml"
```

그러면 구성 파일이 `/path/to/pyproject.toml`을 확장하더라도 Ruff는 `./my_project`를 프로젝트 루트로 사용합니다. 따라서 `/path/to/pyproject.toml`에 있는 구성 파일에 상대 경로가 포함되어 있으면 `./my_project`를 기준으로 해석됩니다.

프로젝트가 중첩된 구성 파일을 사용하면 Ruff는 구성 파일마다 하나씩 여러 프로젝트 루트를 감지합니다.

#### 패키지 루트

패키지 루트는 파일의 "모듈 경로"를 결정하는 데 사용됩니다. 다시 `baz.py`를 생각해 보겠습니다. 이 경우 `./my_project/src/foo`가 패키지 루트로 식별되었으므로 `baz.py`의 모듈 경로는 `foo.bar.baz`로 해석됩니다. 이는 패키지 루트(루트 자체 포함)로부터의 상대 경로를 취하여 계산한 것입니다. 모듈 경로는 "모듈을 임포트할 때 사용하는 경로"(예: `import foo.bar.baz`)로 생각할 수 있습니다.

패키지 루트와 모듈 경로는 예를 들어 상대 임포트를 절대 임포트로 변환하는 데 사용되며, 아래에서 설명하는 임포트 분류에도 사용됩니다.

#### 임포트 분류

임포트 블록을 정렬하고 포매팅할 때 Ruff는 모든 임포트를 다섯 가지 범주 중 하나로 분류합니다.

1. **"Future"**: `__future__` 임포트입니다. 임포트된 모듈의 이름만 보면 되므로 쉽습니다!
1. **"표준 라이브러리"**: Python 표준 라이브러리에서 오는 임포트입니다(예: `import os`). 이것도 쉽습니다. Ruff 자체에 알려진 모든 표준 라이브러리 모듈의 목록이 포함되어 있으므로 간단히 조회하면 됩니다.
1. **"로컬 폴더"**: 상대 임포트입니다(예: `from .foo import bar`). 이것도 쉽습니다. 임포트에 `level`(즉 점 접두사)이 포함되어 있는지만 확인하면 됩니다.
1. **"퍼스트 파티(first party)"**: 현재 프로젝트의 일부인 임포트입니다. (아래에서 자세히 설명합니다.)
1. **"서드 파티(third party)"**: 그 밖의 모든 임포트입니다.

진짜 어려운 문제는 임포트가 퍼스트 파티인지 판단하는 데 있습니다. 나머지는 모두 간단하거나, (서드 파티의 경우처럼) 단지 "퍼스트 파티가 아닌 것"으로 정의되기 때문입니다.

임포트가 "퍼스트 파티"로 분류될 수 있는 방법은 세 가지입니다.

1. **명시적 설정**: `known-first-party` 설정을 통해 임포트가 퍼스트 파티로 표시된 경우입니다. (일반적으로 이는 비상구로 여겨야 합니다.)
1. **같은 패키지**: 임포트된 모듈이 현재 파일과 같은 패키지에 있는 경우입니다. 여기서 다시 "패키지 루트"와 파일의 "모듈 경로"가 중요해집니다. 위의 `baz.py`를 분석한다고 상상해 보세요. `baz.py`에 `foo` 패키지에서 오는 것으로 보이는 임포트(예: `from foo import bar` 또는 `import foo.bar`)가 있으면 자동으로 퍼스트 파티로 분류됩니다. 이 검사는 현재 파일의 모듈 경로의 첫 번째 부분을 임포트의 첫 번째 부분과 비교하는 것만큼 간단합니다.
1. **소스 루트**: Ruff는 퍼스트 파티 임포트를 식별할 때 검색할 디렉터리를 설정하는 [`src`](https://docs.astral.sh/ruff/settings/#src) 설정을 지원합니다. 알고리즘은 단순합니다. `import foo` 같은 임포트가 주어지면 `src` 설정에 나열된 디렉터리를 순회하면서 각 디렉터리에 하위 디렉터리 `foo`나 파일 `foo.py`가 있는지 확인합니다.

기본적으로 `src`는 프로젝트 루트와 프로젝트 루트의 `"src"` 하위 디렉터리로 설정됩니다. 덕분에 Ruff는 플랫 레이아웃과 "src" 레이아웃을 모두 별도 설정 없이 지원합니다.
