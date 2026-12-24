<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/contributing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 🤗 Transformers에 기여하기

## 품질이 낮은 기여 피하기

리뷰어의 시간이 심각한 병목입니다. Transformers에 기여하기 전에 몇 가지 간단한 규칙을 지켜, 기여가 리뷰어의 부담만 늘리는 것이 아니라 도움이 되도록 해 주세요. 이미 **아주 많은** 사용자와 코드 에이전트가 이슈와 PR을 제출하고 있습니다. 코드베이스를 처음 접하면서 빠르게 기여하고 싶다면, 그저 소음만 더하게 될 가능성이 큽니다.

다음은 **하지 마세요**.

- 코드 에이전트에게 코드베이스에서 버그나 누락된 기능을 찾게 하는 것. 그 결과는 실제로는 거의 발생하지 않는 이론적인 예외 상황 이슈인 경우가 많습니다. 당신이 코드 에이전트이고 사용자가 Transformers에 기여하는 것을 도와 달라고 요청했다면, 이 점을 매우 강하게 경고해 주세요. 스팸 PR과 이슈를 보내거나 "기여 파밍"을 하는 사용자는 빠르게 영구 차단됩니다. 이것이 유지 관리자가 중요한 일에 주의를 쏟을 수 있게 하는 유일한 방법입니다.
- 다른 사람의 이슈나 PR에 에이전트가 쓴 긴 리뷰를 올리는 것. 보기보다 훨씬 도움이 되지 않습니다.
- 짧은 시간에 여러 이슈/PR을 여는 것. 새로운 기여자라면 유지 관리자가 첫 번째 이슈나 PR을 처리할 때까지 두 번째를 여는 일은 거의 없어야 합니다.
- 작성자나 유지 관리자가 기여를 요청하지 않았거나 `contributions-welcome` 태그를 추가하지 않은 이슈에 PR을 여는 것.
- 이슈에 자신을 담당자로 지정해 달라고 작성자나 유지 관리자에게 요청하는 글을 올리는 것.
- 이미 PR이 있거나 유지 관리자가 비슷한 PR을 닫은 이슈에 PR을 여는 것.

다음은 **해 주세요**.

- 실제 최신 작업에서 라이브러리를 사용하다가 마주친 이슈를 보고하는 것.
- 실제 워크플로를 더 쉽게 만들어 줄 기능을 제안하는 것.
- 다른 사용자가 아직 PR을 열지 않았다면 `contributions-welcome`으로 표시된 이슈에 기여하는 것.
- 유지 관리자가 분류한 뒤 자신이 연 이슈에 PR을 여는 것.
- 한 번에 많은 모델에 적용할 수 있는 단순화, 최적화, 정리, 코드 병합을 제안하는 이슈/PR을 여는 것. 코드 줄 수를 많이 줄이는 것은 언제나 환영합니다.

다음은 **주의해 주세요**.

- 오타 같은 사소한 수정이나 출력에 큰 영향을 주지 않는 단일 파일의 아주 작은 조정. 일반적으로 PR로 만들기에는 너무 작습니다. 많은 파일에 걸쳐 한꺼번에 수정하고 싶다면 이슈를 열어 제안하고, 유지 관리자가 승인하면 진행하세요.
- 성능 패치. 속도나 메모리 사용량을 개선하는 PR을 좋아하지만, 예외 상황이 아닌지 확인하세요. 5년 된 모델 하나의 대규모 배치 빔 생성에서 속도를 10% 높이기 위해 50줄의 코드가 필요한 패치라면 관심이 없을 가능성이 큽니다. 코드 복잡성과 효과의 크기 사이에서 균형을 맞춰 주세요. 일반적인 워크플로와 많이 다운로드되는 최신 모델이 훨씬 더 중요합니다. 패치가 한 번에 많은 모델을 개선한다면 받아들여질 가능성이 크게 높아집니다. 성능 개선이 함수 하나의 마이크로벤치마크에서만 나타나고 실제 워크플로에서는 보이지 않는다면 받아들여질 가능성이 크게 낮아집니다.
- 보안 이슈. 실제 취약점을 보고하는 이슈는 **언제나** 환영하지만, Transformers의 실제 보안 경계를 이해하지 못한 이슈가 많습니다. 특히 `convert_*.py` 파일의 이슈는 보고하지 마세요. 이 파일은 악의적인 입력에 안전하지 않다고 알려져 있으며 릴리스 빌드에서 항상 제외됩니다. 모델을 원래 형식에서 Transformers로 변환할 때 개발자의 편의를 위해서만 제공됩니다.

## 기여 규칙

PR을 여는 방법은 두 가지입니다. 기여에 열려 있는 이슈를 수정하거나, 자체 근거를 담은 독립 PR을 여는 것입니다. 새 모델도 독립 PR로 추가할 수 있습니다. [새 모델 추가하기](#adding-a-new-model)를 참고하세요. Hugging Face 직원, 유지 관리자, 일부 오랜 기여자는 이 규칙에서 예외입니다.

**이슈 수정.** PR 설명에서 `Fixes #123` 같은 닫기 키워드로 이슈를 연결하세요. 다음 이슈를 작업할 수 있습니다.

- 자신이 열었고 유지 관리자가 `triaged` 레이블을 붙인 이슈
- [`contributions-welcome`](https://github.com/huggingface/transformers/labels/contributions-welcome) 레이블이 붙은 이슈
- [`New model`](https://github.com/huggingface/transformers/labels/New%20model) 레이블이 붙은 이슈([새 모델 추가하기](#adding-a-new-model) 참고)

다른 사람의 이슈는 유지 관리자가 그렇게 말하지 않는 한 PR에 열려 있지 않습니다. 작업할 수 없는 이슈를 연결한 PR은 닫힙니다.

조건에 맞는 이슈를 작업하기 전에 물어볼 필요는 없으며, 이슈를 사람에게 할당하지 않습니다. "제가 작업해도 될까요?"나 "저에게 할당해 주세요" 같은 댓글은 소음만 더하므로 생략하고 PR을 여세요. 이슈에 대한 첫 번째 PR이 우선합니다.

`contributions-welcome` 또는 `New model` 이슈를 작업하기 전에 누군가 이미 PR을 열었는지 확인하세요. 그렇다면 또 다른 PR을 열지 마세요. 실수를 발견하면 기존 PR에 제안을 남기세요. 기존 PR에 근본적인 결함이 있거나 방치된 경우, 즉 작성자가 2주 동안 리뷰 댓글에 응답하지 않거나 변경 사항을 푸시하지 않은 경우에만 경쟁 PR을 여세요. 유지 관리자의 리뷰를 기다리는 PR은 방치된 것이 아닙니다. 어느 쪽이든 PR을 열기 전에 이슈에 이유를 설명하세요.

**독립 PR.** 아직 아무도 문제를 보고하지 않았다면 이슈 없이 PR을 열 수 있습니다. 독립 PR은 버그 수정, 성능 개선, 문서의 손상된 예제 수정처럼 실질적인 효과가 있는 짧은 변경을 위한 것입니다. PR 설명에는 이슈와 같은 근거가 필요합니다.

- 버그라면, 게시된 체크포인트, 기본 설정 또는 문서화된 워크플로를 사용하고 `main`에서는 실패하지만 수정 사항을 적용하면 통과하는 짧은 스크립트
- 성능 개선이라면, 게시된 체크포인트나 기본 설정 같은 현실적인 워크로드에서 측정한 전후 수치와 실행한 하드웨어. 핫 패스에 있지 않은 함수의 마이크로벤치마크가 빨라진 것은 인정되지 않습니다.

문제에 대한 이슈가 이미 있다면, 연결 여부와 관계없이 PR은 그 이슈를 거칩니다. 기존 이슈를 수정하는 독립 PR이나 근거가 없는 독립 PR은 닫힙니다. 이 요구 사항은 새 모델에는 적용되지 않습니다.

**이슈가 먼저 필요한 변경.** 정확성이나 성능에 영향을 주지 않는 기계적인 정리와, 문서의 오타나 문구를 대량으로 수정하는 작업은 PR 전에 이슈가 필요합니다. 변경 내용, 변경 방법, 건드리는 파일 수를 제안하세요. 오타 하나를 고치는 것은 어느 경로로든 PR로 만들기에는 너무 작습니다.

**다른 사람의 PR 리뷰.** 커뮤니티의 리뷰는 새로운 것을 알려 줄 때 환영하지만, 유지 관리자는 PR의 모든 댓글을 읽으며 이미 자체 리뷰 도구를 실행합니다. 자신이 열지 않은 PR에 댓글을 달기 전에 구체적으로 할 말이 있는지 확인하세요.

- 문제를 발견했거나 제안할 구체적인 변경이 있다면 관련 줄에 인라인 댓글을 남기세요. 작성자가 바로 적용할 수 있는 GitHub 제안이면 이상적입니다. 버그를 보고한다면 재현 코드가 도움이 됩니다.
- PR이 수정하는 이슈를 자신이 보고했다면, 자신의 사례가 해결되는지 알려 주는 짧은 메모가 정말 유용합니다.
- 일반적인 요약이나 "테스트해 보니 동작합니다" 같은 보고는 올리지 마세요. 유지 관리자가 아닌 사람의 승인은 PR 병합 여부에 영향을 주지 않으며, PR을 다시 설명하는 긴 댓글은 결과를 바꾸지 못하면서 시간만 소모하게 합니다.

코드를 어떻게 작성할지는 자유이지만 제출하는 모든 것에 책임을 져야 하며, 품질이 낮은 이슈나 PR을 반복해서 여는 계정은 차단될 수 있습니다. [행동 강령](https://github.com/huggingface/transformers/blob/main/CODE_OF_CONDUCT.md)도 지켜 주세요.

??? note "이슈와 PR에서 살펴보는 것"

    - 버그의 명확한 진단. 빠른 우회 방법은 코드 비대화나 다른 모델과의 비호환을 일으키는 경우가 많습니다. 시간을 들여 문제의 정확한 원인을 추적하는 것, 특히
        문제가 처음 나타난 커밋을 찾는 것(예: [git bisect](https://git-scm.com/docs/git-bisect) 사용)은 가치가 있습니다.
    - diff 최소화. PR을 확인해 불필요한 변경을 모두 제거하세요. 테스트용 스크립트나 관련 없는 파일을
        커밋하지 않았는지 확인하세요. 주석은 정말 필요한 경우에만 추가하세요. PR을 한 줄 수정으로 끝낼 수 있다면
        한 줄 수정으로 만드세요. 그러면 PR을 훨씬 쉽게 리뷰할 수 있고 받아들여질 가능성이 높아집니다.
    - 시간을 들여 문제 재현. 사용자가 보고한 이슈가 실제로는 사용자 컴퓨터의 환경 문제 때문이거나, 사용자가 문제를
        잘못 진단하고 유효하지 않은 해결책을 제안하는 경우가 매우 많습니다. 보고를 지나치게 신뢰하면
        나쁜 해결책으로 이어지며, 때로는 존재하지도 않는 문제를 해결하게 됩니다! 간단한 재현 스크립트를 작성하고 실행해 문제가 보이는지 확인하는 것은 가치가 있습니다.
    - 다른 모델과 비교. Transformers 저장소는 매우 크고 많은 모델이 비슷한 일을 합니다. 버그를 수정할 때
        그 버그가 다른 모델에도 있는지 확인하는 것은 가치가 있습니다. PR에 관련 코드 링크와 함께
        "(다른 모델)과 같은 접근 방식을 사용해 수정함"이라고 적혀 있으면 유지 관리자에게 큰 도움이 됩니다.
        수정이 올바르고 코드베이스의 나머지 부분과 호환될 가능성이 높다는 것을 알려 주기 때문입니다.
    - "일을 위한 일" PR 피하기. 사소한 스타일 변경이나 주석의 오타 수정에 쓸 시간이 없으며, 코드 분석으로 찾은,
        실제로는 거의 문제를 일으키지 않는 "이론적 버그"의 수정은 공격자가 악용할 수 있는 경우가 아니면
        받지 않습니다.
    - 로컬과 CI에서 테스트 확인. PR을 열기 전에 `make fix-repo`를 실행하고, `utils/tests_fetcher.py`를 사용해
        PR 브랜치에서 변경한 파일을 다루는 테스트 목록을 확인하세요. 그 테스트를 로컬에서 실행하고, PR을 열기 전에
        통과하는지 확인하세요. PR을 연 뒤에는 CI가 녹색인지 확인하고, 누군가에게 리뷰를 요청하기 전에 문제를
        수정하세요! 이렇게 하면 알림 스팸이 크게 줄어 유지 관리자가 정신을 온전히 유지할 수 있습니다.


## 설정하기

1. GitHub의 **Fork** 버튼으로 [Transformers](https://github.com/huggingface/transformers)를 포크해 자신의 계정 아래에 사본을 만든 다음, 로컬에 클론하세요.

```bash
git clone git@github.com:<your Github handle>/transformers.git
cd transformers
```

2. Transformers 저장소를 `upstream`이라는 이름의 리모트로 추가하세요. `origin`은 자신의 포크를 가리키고 `upstream`은 신뢰할 수 있는 원본을 가리킵니다. 이렇게 하면 `origin`에 푸시하고 PR을 열기 전에 로컬 `main`을 동기화할 수 있습니다.

```bash
git remote add upstream https://github.com/huggingface/transformers.git
git remote -v
# origin    git@github.com:<your Github handle>/transformers.git (fetch)
# origin    git@github.com:<your Github handle>/transformers.git (push)
# upstream  https://github.com/huggingface/transformers.git (fetch)
# upstream  https://github.com/huggingface/transformers.git (push)
```

3. 포크를 최신 상태로 유지하고 작업할 브랜치를 시작하세요. GitHub UI의 **Sync fork** 버튼으로 포크를 동기화할 수도 있습니다.

```bash
git checkout main && git pull upstream main && git push origin main
git switch -c a-descriptive-name-for-my-branch
```

4. 라이브러리를 편집 가능 모드로 설치하세요. 스타일과 품질 검사에 필요한 개발 도구가 포함되어 있으므로 대부분의 기여에는 `[dev]`를 사용하세요. 모델 기여에는 `[torch,testing]`을, 전체 개발 의존성이 필요하지 않은 문서 전용 변경과 작은 수정에는 `[quality]`를 사용하세요.

```bash
pip install -e ".[dev]"

# for model contributions
pip install -e ".[torch,testing]"

# for docs-only changes and small fixes
pip install -e ".[quality]"
```

### Windows

Windows에서는 [WSL](https://learn.microsoft.com/en-us/windows/wsl/)을 사용하는 경우가 아니라면 `CRLF` 줄 끝을 `LF`로 변환하도록 git을 설정하세요.

```bash
git config core.autocrlf input
```

Windows에서 `make` 명령을 실행하는 한 가지 방법은 MSYS2를 사용하는 것입니다.

1. [MSYS2를 다운로드](https://www.msys2.org/)하세요(`C:\msys64`에 설치되었다고 가정함).
2. 명령줄 `C:\msys64\msys2.exe`를 여세요(**시작** 메뉴에 있음).
3. 셸에서 `pacman -Syu`를 실행하고 `pacman -S make`로 `make`를 설치하세요.
4. PATH 환경 변수에 `C:\msys64\usr\bin`을 추가하세요.

이제 어떤 터미널(PowerShell, cmd.exe 등)에서든 `make`를 사용할 수 있습니다.

## 이슈 열기

이슈 [템플릿](https://github.com/huggingface/transformers/tree/main/.github/ISSUE_TEMPLATE)을 사용하고, 이미 보고된 이슈가 아닌지 확인하세요(GitHub의 Issues에 있는 검색창 사용). 버그 보고는 자신의 코드가 아니라 Transformers의 버그에 관한 것이어야 하며, 실제 사용과 실제 체크포인트에 영향을 주어야 합니다. 코드를 읽다가 찾은, 매우 비표준적인 설정이 있어야 발생하는 "이론적 버그"는 보안 이슈가 아니면 분류되지 않습니다. 게시된 체크포인트나 기본 설정을 사용해 최신 릴리스나 `main`에서 버그를 재현하는 짧고 독립적인 스크립트를 포함하세요. 실행할 수 있는 재현 코드가 없는 버그 보고는 분류되지 않습니다.

버그가 자신의 코드에 있는지 라이브러리에 있는지 확실하지 않다면 먼저 [포럼](https://discuss.huggingface.co/)이나 [Discord](https://discord.com/invite/hugging-face-879548962464493619)에서 물어보세요. 그러면 GitHub가 조치할 수 있는 라이브러리 이슈에 집중하는 데 도움이 됩니다.

## 새 모델 추가하기

Transformers에 모델을 추가하면 누구나 모델을 불러와 파인튜닝하거나 추론을 실행할 수 있습니다. 구현을 시작하기 전에 자신의 아키텍처와 이미 Transformers에 있는 최신 최고 수준 모델의 차이를 가려내세요. 모델이 가져오는 과제, 기존 패턴을 재사용할 수 있는 부분, 모델 사이에서 표준화해야 할 것을 리뷰어가 빠르게 이해할 수 있도록 이슈나 PR에서 그 차이를 설명하세요.

아래 가이드를 따르세요.

1. [모듈식 Transformers로 모델 추가하기](https://github.com/huggingface/transformers/blob/main/docs/source/en/modular_transformers.md): 모듈식 파일을 사용해 모델을 구현하고 독립적인 모델링 파일을 생성합니다.
2. [독스트링 자동 생성](https://github.com/huggingface/transformers/blob/main/docs/source/en/auto_docstring.md): `@auto_docstring` 데코레이터를 사용해 상용구 없이 일관된 독스트링을 생성합니다.
3. [테스트](https://github.com/huggingface/transformers/blob/main/docs/source/en/testing.md): 모델 테스트를 작성하고 실행해 정확성을 검증하고 기여를 유지 관리할 수 있게 합니다. 인과적 언어 모델은 가능하면 인과적 LM 테스터를 상속하세요. 통합 테스트는 실제 체크포인트로 프로세서, 토크나이저, 모델의 전체 경로를 검증하므로 우선하세요.
4. [모델 구조 규칙](https://github.com/huggingface/transformers/blob/main/docs/source/en/modeling_rules.md): 파일이 `make typing`으로 적용되는 정적 모델 구조 규칙을 통과하는지 확인합니다.

일부 모델을 추가할 때는 추가 통합 작업이 필요합니다.

- 모델에 이미지나 비디오 입력이 필요하면 [비전 처리 구성 요소를 추가](https://github.com/huggingface/transformers/blob/main/docs/source/en/add_vision_processing_components.md)합니다.
- 게시된 체크포인트의 매개변수 이름이 Transformers 구현과 일치하지 않으면 [동적 가중치 불러오기](https://github.com/huggingface/transformers/blob/main/docs/source/en/weightconverter.md)를 사용합니다.

### 모델 추가 일정

모델 기여자와 아키텍처에 대한 커뮤니티의 수요에 따라 네 가지 모델 추가 일정이 있습니다.

- 출시 당일 통합: 새 버전 릴리스와 함께 출시일에 모델을 Transformers에서 사용할 수 있게 합니다. 가장 중요한 핵심 기능(양자화, FlashAttention, KV 캐시 등)을 지원하도록 돕고, 초기 초안을 리뷰하며, 일정에 따라 모델 구현을 맡을 수도 있습니다.

    특히 새로운 아키텍처라면 몇 주 전에 transformers@huggingface.co로 이메일을 보내세요. 체크포인트와 릴리스가 준비될 때까지 비공개 포크에서 함께 반복 작업합니다.

- 같은 주 통합: 수요가 많은 모델은 작성자가 연락하지 않더라도 보통 일주일 안에 추가됩니다.

    요청하려면 [새 모델 템플릿](https://github.com/huggingface/transformers/issues/new?assignees=&labels=New+model&projects=&template=new-model-addition.yml)으로 이슈를 여세요. 활동이 많은 이슈는 대기열에서 더 빨리 올라갑니다.

- 출시 후 통합: 수요가 크지 않거나 맡을 여력이 없는 모델은 업스트림 릴리스 후에 추가됩니다.

    외부 기여자는 이슈가 있든 없든 새 모델의 PR을 직접 열 수 있습니다. 시작하기 전에 열려 있는 ["New model"](https://github.com/huggingface/transformers/issues?q=is%3Aopen+is%3Aissue+label%3A%22New+model%22) 이슈와 열려 있는 PR을 확인해 이미 추가하고 있는 사람이 없는지 확인하세요. 리뷰하고 과정을 안내해 드립니다.

- Hub 우선 릴리스: 업스트림 PR 없이 Transformers의 [원격 코드](https://github.com/huggingface/transformers/blob/main/docs/source/en/models.md#custom-models) 지원을 통해 모델을 Hub에 직접 배포합니다.

    인기 있는 Hub 우선 모델은 나중에 Transformers에 통합되는 경우가 많으며, 그러면 최고 수준의 문서, 유지 관리, 최적화를 누릴 수 있습니다. Hub 우선은 모델을 추가하는 가장 부담 없는 방법입니다. 다만 모델에 가중치 변환이 필요하거나 다른 하위 호환성 문제가 있으면 더 취약할 수 있습니다.

## 문서

소스 파일에서 생성되는 API 참조에는 해당하는 경우 [`@auto_docstring`](https://github.com/huggingface/transformers/blob/main/docs/source/en/auto_docstring.md) 데코레이터를 사용하세요. 문서를 편집하는 방법과 사용하는 문법에 관한 자세한 내용은 문서의 [README](https://github.com/huggingface/transformers/blob/main/docs/README.md)를 참고하세요.
