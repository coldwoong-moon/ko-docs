<!-- 원문: https://docs.pydantic.dev/2.14/contributing/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

여러분이 Pydantic에 기여해 주시면 정말 좋겠습니다!

## 이슈

질문, 기능 요청, 버그 보고는 모두 [논의 또는 이슈](https://github.com/pydantic/pydantic/issues/new/choose)로 환영합니다.
**단, 보안 취약점을 신고하려면 [보안 정책](https://github.com/pydantic/pydantic/security/policy)을 참조하세요.**

가능한 한 간단하게 도와드릴 수 있도록, 이슈에 다음 호출의 출력을 포함해 주세요:

```bash
python -c "import pydantic.version; print(pydantic.version.version_info())"
```

**v2.0** 이전의 Pydantic을 사용한다면 다음을 사용하세요:

```bash
python -c "import pydantic.utils; print(pydantic.utils.version_info())"
```

Pydantic을 설치할 수 없거나 질문 또는 기능 요청과 관련이 없음을 **확실히 아는** 경우가 아니라면,
항상 위의 내용을 포함하도록 해 주세요.

## 풀 리퀘스트

시작해서 풀 리퀘스트를 만드는 것은 매우 간단할 것입니다.

변경 사항이 사소한 것(오타, 문서 수정 등)이 아니라면, 풀 리퀘스트를 만들기 전에 변경 사항을 논의할 이슈를
만들어 주세요. 먼저 할당받지 않고 기존 이슈를 수정하는 풀 리퀘스트는 자동으로
닫힙니다.

!!! note "Pydantic V1은 유지 관리 모드입니다"
    Pydantic v1은 유지 관리 모드이며, 버그 수정과 보안 수정만 받는다는 의미입니다.
    새 기능은 Pydantic v2를 대상으로 해야 합니다.

    Pydantic v1에 수정 사항을 제출하려면 [`1.10.X-fixes`](https://github.com/pydantic/pydantic/tree/1.10.X-fixes)를 대상 브랜치로 사용하세요.

가능한 한 쉽고 빠르게 기여하려면 테스트와 린팅을 로컬에서 실행하는 것이 좋습니다. 다행히
Pydantic은 의존성이 적고, 컴파일이 필요 없으며, 테스트에 데이터베이스 등에 대한 접근이 필요하지 않습니다.
따라서 테스트를 설정하고 실행하는 것은 매우 간단할 것입니다.

!!! tip
    **요약**: `make format`으로 형식을 수정하고, `make`로 테스트와 린팅을 실행하고, `make docs`로
    문서를 빌드하세요.

## AI 정책

Pydantic에 기여할 때 AI를 사용하는 것을 환영합니다. 그러나 사용자는 제출하는 코드를 완전히 이해하고 있음을 보증해야 합니다.
우리는 추가적인 설명 없이 재량에 따라 풀 리퀘스트를 닫을 권리를 보유합니다. 여기에는 다음과 같은 경우가 포함되지만 이에 국한되지 않습니다:

* 기여가 우리의 품질 기준을 충족하지 않는 경우,
* 작성자가 여러 저장소에 걸쳐 풀 리퀘스트를 대량으로 제출하는 것으로 보이는 경우(스팸),
* 풀 리퀘스트 설명이 AI로 생성되었고 *또한* 일관성이 없거나 터무니없는 경우.

이러한 행동은 조직에서 영구적으로 차단되는 결과로 이어질 수도 있습니다.

### 사전 요구 사항

다음과 같은 사전 요구 사항이 필요합니다:

* **Python 3.10에서 3.14** 사이의 모든 Python 버전
* [**uv**](https://docs.astral.sh/uv/getting-started/installation/)
* [**git**](https://git-scm.com/) - 버전 관리용
* [**make**](https://www.gnu.org/software/make/) - 개발 명령 실행용(Windows에서는 `nmake` 사용)
* [**Rust**](https://rustup.rs/) - Rust stable(커버리지에는 nightly)

### 설치와 설정

GitHub에서 저장소를 포크하고 포크를 로컬에 복제하세요.

```bash
# Clone your fork and cd into the repo directory
git clone git@github.com:<your username>/pydantic.git
cd pydantic

# Install UV and pre-commit
# We use uv here, for other options see:
# https://docs.astral.sh/uv/getting-started/installation/
# https://pre-commit.com/#install
curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install pre-commit

# Install pydantic, dependencies, test dependencies and doc dependencies
make install
```

### 새 브랜치를 체크아웃하고 변경하기

변경 사항을 위한 새 브랜치를 만드세요.

```bash
# Checkout a new branch and make your changes
git switch -c my-new-feature-branch
# Make your changes...
```

### 테스트와 린팅 실행하기

모든 것이 예상대로 동작하는지 확인하기 위해 테스트와 린팅을 로컬에서 실행하세요.

```bash
# Run automated code formatting and linting
make format
# Pydantic uses ruff, an awesome Python linter written in Rust
# https://github.com/astral-sh/ruff

# Run tests and linting
make
# There are a few sub-commands in Makefile like `test`, `testcov` and `lint`
# which you might want to use, but generally just `make` should be all you need.
# You can run `make help` to see more options.
```

`pydantic-core` 테스트 모음은 심볼릭 링크로 `tests/pydantic-core`에 있습니다. 동작하게 하려면 Git의
[`core.symlinks`](https://git-scm.com/docs/git-config#Documentation/git-config.txt-coresymlinks) 옵션을
활성화해야 할 수 있습니다.

### 문서 빌드하기

문서를 변경했다면(API 문서에 나타나는 함수 시그니처, 클래스 정의, 독스트링의 변경 포함) 문서가 성공적으로 빌드되는지 확인하세요.

우리는 소셜 미리 보기를 지원하기 위해 `mkdocs-material[imaging]`을 사용합니다([플러그인 문서](https://squidfunk.github.io/mkdocs-material/plugins/requirements/image-processing/) 참조).

```bash
# Build documentation
make docs
# If you have changed the documentation, make sure it builds successfully.
# You can also use `uv run mkdocs serve` to serve the documentation at localhost:8000
```

이미징 플러그인 문제로 동작하지 않는다면, `mkdocs.yml`에서 `social` 플러그인 줄을 주석 처리하고 `make docs`를 다시 실행해 보세요.

#### 문서 업데이트하기

우리는 마이너 릴리스마다 문서의 새 버전을 푸시하고, `main`에 커밋할 때마다 `dev` 경로에 푸시합니다.

마이너 릴리스 주기와 별개로 문서를 업데이트하고 변경 사항이 `latest`에 반영되기를 원한다면
다음과 같이 하세요:

1. 문서 변경 사항으로 `main`에 대해 PR을 엽니다
2. PR이 병합되면 `docs-update` 브랜치를 체크아웃합니다. 이 브랜치는 최신 패치 릴리스와 같은 최신 상태여야 합니다.
예를 들어 최신 릴리스가 `v2.9.2`라면 `docs-update`가 `v2.9.2` 태그와 같은 최신 상태인지 확인해야 합니다.
3. `docs-update`에서 새 브랜치를 체크아웃하고 이 브랜치에 변경 사항을 체리픽합니다.
4. 변경 사항을 푸시하고 `docs-update`에 대해 PR을 엽니다.
5. PR이 병합되면 새 문서가 빌드되고 배포됩니다.

!!! note
    메인테이너를 위한 지름길 - 메인테이너라면 두 번째 PR을 건너뛰고 `docs-update` 브랜치에 직접 체리픽할 수 있습니다.

### 변경 사항 커밋하고 푸시하기

변경 사항을 커밋하고, 브랜치를 GitHub에 푸시하고, 풀 리퀘스트를 만드세요.

풀 리퀘스트 템플릿을 따르고 가능한 한 많은 정보를 채워 주세요. 관련 이슈에 링크하고 변경 사항에 대한 설명을 포함하세요.

풀 리퀘스트가 검토받을 준비가 되면 "please review"라는 메시지로 댓글을 추가해 주세요. 가능한 한 빨리 살펴보겠습니다.

## 문서 스타일

문서는 Markdown으로 작성되며 [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/)를 사용하여 빌드됩니다. API 문서는 [mkdocstrings](https://mkdocstrings.github.io/)를 사용하여 독스트링에서 빌드됩니다.

### 코드 문서화

Pydantic에 기여할 때는 모든 코드가 잘 문서화되어 있는지 확인하세요. 다음은 올바른 형식의 독스트링을 사용하여 문서화해야 합니다:

* 모듈
* 클래스 정의
* 함수 정의
* 모듈 수준 변수

Pydantic은 [PEP 257](https://www.python.org/dev/peps/pep-0257/) 지침에 따라 형식이 지정된 [Google 스타일 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)을 사용합니다. (더 많은 예제는 [Google 스타일 Python 독스트링 예제](https://sphinxcontrib-napoleon.readthedocs.io/en/latest/example_google.html)를 참조하세요.)

Ruff는 독스트링을 자동으로 린트합니다. `make format`을 실행하여 독스트링 문제를 자동으로 수정할 수 있습니다.

Google 스타일 독스트링과 Ruff 린팅이 충돌하는 경우 Ruff 린팅 힌트를 따르세요.

클래스 어트리뷰트와 함수 인자는 "이름: 설명." 형식으로 문서화해야 합니다. 해당하는 경우 반환 타입은 설명만으로 문서화해야 합니다. 타입은 시그니처에서 추론됩니다.

```python
class Foo:
    """A class docstring.

    Attributes:
        bar: A description of bar. Defaults to "bar".
    """

    bar: str = 'bar'
```

```python
def bar(self, baz: int) -> str:
    """A function docstring.

    Args:
        baz: A description of `baz`.

    Returns:
        A description of the return value.
    """

    return 'bar'
```

독스트링에 예제 코드를 포함할 수 있습니다. 이 코드는 완전하고 독립적이며 실행 가능해야 합니다. 독스트링 예제는 테스트되므로 올바르고 완전한지 확인하세요. 예제는 [`AfterValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.AfterValidator)를 참조하세요.

!!! note "클래스 어트리뷰트와 인스턴스 어트리뷰트"
    클래스 어트리뷰트는 클래스 독스트링에 문서화해야 합니다.

    인스턴스 어트리뷰트는 `__init__` 독스트링에 "Args"로 문서화해야 합니다.

### 문서 작성 스타일

일반적으로 문서는 친근하고 다가가기 쉬운 스타일로 작성해야 합니다. 읽고 이해하기 쉬워야 하며, 완전하면서도 가능한 한 간결해야 합니다.

코드 예제는 권장되지만 짧고 단순하게 유지해야 합니다. 다만 모든 코드 예제는 완전하고 독립적이며 실행 가능해야 합니다. (어떻게 해야 할지 모르겠다면 도움을 요청하세요!) 우리는 단순한 assert보다 print 출력을 선호하지만, 유용한 print 출력이 없는 것을 테스트한다면 assert도 괜찮습니다.

Pydantic의 단위 테스트는 문서의 모든 코드 예제를 테스트하므로, 예제가 올바르고 완전한 것이 중요합니다. 새 코드 예제를 추가할 때는 다음을 사용하여 예제를 테스트하고 형식과 출력을 업데이트하세요:

```bash
# Run tests and update code examples
pytest tests/test_docs.py --update-examples
```

## Python과 Rust 디버깅하기

`pydantic`과 `pydantic-core`로 작업한다면 Python과 Rust 코드를 함께 디버깅하는 것이 도움이 될 수 있습니다.
다음은 그 방법에 대한 간단한 가이드입니다. 이 튜토리얼은 VSCode에서 진행되지만, 다른 IDE에서도 비슷한 단계를 사용할 수 있습니다.

<div style="position: relative; padding-bottom: 56.4035546262415%; height: 0;">
    <iframe src="https://www.loom.com/embed/71019f8b92b04839ae233eb70c23c5b5?sid=1ea39ca9-d0cc-494b-8214-159f7cc26190" frameborder="0" webkitallowfullscreen mozallowfullscreen allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;">
    </iframe>
</div>

## 배지

[![Pydantic v1](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v1.json)](https://pydantic.dev)
[![Pydantic v2](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v2.json)](https://pydantic.dev)

Pydantic에는 프로젝트가 Pydantic을 사용한다는 것을 보여 주는 데 사용할 수 있는 배지가 있습니다. 이 배지를 `README.md`에서 사용할 수 있습니다:

### Markdown으로

```md
[![Pydantic v1](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v1.json)](https://pydantic.dev)

[![Pydantic v2](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v2.json)](https://pydantic.dev)
```

### reStructuredText로

```rst
.. image:: https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v1.json
    :target: https://pydantic.dev
    :alt: Pydantic

.. image:: https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v2.json
    :target: https://pydantic.dev
    :alt: Pydantic
```

### HTML로

```html
<a href="https://pydantic.dev"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v1.json" alt="Pydantic Version 1" style="max-width:100%;"></a>

<a href="https://pydantic.dev"><img src="https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/pydantic/pydantic/main/docs/badge/v2.json" alt="Pydantic Version 2" style="max-width:100%;"></a>
```

## Pydantic의 서드파티 테스트 모음에 라이브러리 추가하기

개발 중에 회귀를 일찍 식별할 수 있도록, Pydantic은 Pydantic을 사용하는 여러 서드파티 프로젝트에서 테스트를
실행합니다. (Pydantic에 크게 의존하는) 프로젝트가 다음 기준 중 일부를 충족하면 새로운 오픈 소스 프로젝트의 테스트 지원 추가를 고려합니다:

* 프로젝트가 활발히 유지 관리되고 있습니다.
* 프로젝트가 Pydantic 내부 구조를 사용합니다(예: [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel) 메타클래스, 타이핑 유틸리티에 의존).
* 프로젝트가 충분히 인기 있습니다(다만 Pydantic이 사용되는 방식에 따라 작은 프로젝트도 포함될 수 있습니다).
* 프로젝트의 CI가 Pydantic의 테스트 워크플로로 옮길 수 있을 만큼 단순합니다.

프로젝트가 이러한 기준 중 일부를 충족한다면, [기능 요청을 열어][open feature request]
프로젝트 포함을 논의할 수 있습니다.

[open feature request]: https://github.com/pydantic/pydantic/issues/new?assignees=&labels=feature+request&projects=&template=feature_request.yml
