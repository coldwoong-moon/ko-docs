<!-- 원문: https://numpy.org/doc/stable/dev/index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy에 기여하기

코딩을 하지 않으시나요? 문제없습니다! NumPy에는 다양한 측면이 있으며 많은 도움이 필요합니다. 다음은 모두 우리가 도움을 받고 싶은 활동입니다(모두 중요하므로 알파벳 순서로 나열합니다).

- 코드 유지 관리와 개발
- 커뮤니티 조정
- DevOps
- 교육 콘텐츠와 서술형 문서 개발
- 기금 모금
- 마케팅
- 프로젝트 관리
- 콘텐츠 번역
- 웹사이트 디자인과 개발
- 기술 문서 작성

사람마다 경험 수준이 다르고, NumPy는 꽤 잘 자리 잡은 프로젝트이므로 이상적인 “첫 기여자”에 대해 가정하기는 어렵습니다. 그래서 이슈에 “good-first-issue” 라벨을 붙이지 않습니다. 대신 [“Sprintable” 라벨이 붙은 이슈](https://github.com/numpy/numpy/labels/sprintable)를 찾을 수 있습니다. 이러한 이슈는 다음 중 하나일 수 있습니다.

- 경험 많은 기여자의 안내가 있으면 **쉽게 고칠 수 있는** 이슈(스프린트에서 작업하기에 완벽함).
- 스프린트에 참여하지 않더라도 더 깊이 파고들 준비가 된 사람을 위한 **학습 기회**.

또한 이전 경험에 따라 어떤 “Sprintable” 이슈는 쉽고 다른 이슈는 더 어려울 수 있습니다.

이 문서의 나머지 부분에서는 NumPy 코드베이스와 문서 작업을 다룹니다. 다른 활동과 역할에 대한 설명은 갱신하는 중입니다. 이러한 다른 활동에 관심이 있다면 연락해 주세요! [numpy-discussion 메일링 리스트](https://mail.python.org/mailman/listinfo/numpy-discussion)나 [GitHub](https://github.com/numpy/numpy)(이슈를 열거나 관련 이슈에 댓글 달기)에서 연락할 수 있습니다. 이곳이 우리가 선호하는 커뮤니케이션 채널이지만(오픈 소스는 본질적으로 열려 있습니다!), 먼저 더 비공개적인 공간에서 논의하고 싶다면 Slack을 이용할 수 있습니다(자세한 내용은 [numpy.org/contribute](https://numpy.org/contribute/) 참고).

## 개발 과정 요약

짧은 요약은 다음과 같으며, 전체 목차 링크는 아래에 있습니다.

1. 처음 기여하는 경우는 다음과 같습니다.

   - <https://github.com/numpy/numpy>로 이동해 “fork” 버튼을 클릭하고 프로젝트의 자신만의 사본을 만듭니다.
   - 프로젝트를 로컬 컴퓨터에 복제합니다:

     ```python
     git clone --recurse-submodules https://github.com/your-username/numpy.git
     ```
   - 디렉터리를 이동합니다:

     ```python
     cd numpy
     ```
   - 업스트림 저장소를 추가합니다:

     ```python
     git remote add upstream https://github.com/numpy/numpy.git
     ```
   - 이제 `git remote -v`는 다음과 같은 이름의 원격 저장소 두 개를 보여 줍니다.

     - `upstream`은 `numpy` 저장소를 가리킵니다.
     - `origin`은 개인 포크를 가리킵니다.
   - 태그를 포함해 업스트림의 최신 변경을 가져옵니다:

     ```python
     git checkout main
     git pull upstream main --tags
     ```
   - numpy의 서브모듈을 초기화합니다:

     ```python
     git submodule update --init
     ```
2. 기여 내용을 개발합니다.

   - 작업하려는 기능의 브랜치를 만듭니다. 브랜치 이름은 병합 메시지에 나타나므로 ‘linspace-speedups’처럼 알맞은 이름을 사용하세요:

     ```python
     git checkout -b linspace-speedups
     ```
   - 진행하면서 로컬에 커밋합니다(`git add`와 `git commit`). [올바른 형식의](development_workflow.md#writing-the-commit-message) 커밋 메시지를 사용하고, 변경 전에는 실패하고 변경 후에는 통과하는 테스트를 작성하고, 모든 [테스트를 로컬에서](development_environment.md#development-environment) 실행하세요. 변경된 동작은 NumPy docstring [표준](howto-docs.md#howto-document)을 지켜 docstring에 반드시 문서화하세요.
3. 기여 내용을 제출합니다.

   - 변경을 GitHub의 포크에 다시 푸시합니다:

     ```python
     git push origin linspace-speedups
     ```
   - GitHub로 이동합니다. 새 브랜치가 녹색 Pull Request 버튼과 함께 나타납니다. 제목과 메시지가 명확하고 간결하며 그 자체로 이해되는지 확인하세요. 그런 다음 버튼을 클릭해 제출합니다.
   - 커밋이 새 기능을 도입하거나 기능을 변경한다면 [mailing list](https://mail.python.org/mailman/listinfo/numpy-discussion)에 글을 올려 변경을 설명하세요. 버그 수정, 문서 갱신 등에는 일반적으로 필요하지 않지만, 아무 반응이 없다면 자유롭게 검토를 요청하세요.
4. 검토 과정은 다음과 같습니다.

   - 검토자(다른 개발자와 관심 있는 커뮤니티 구성원)는 구현, 문서, 스타일을 개선하는 데 도움을 주기 위해 풀 리퀘스트(PR)에 인라인 의견이나 일반 의견을 작성합니다. 프로젝트에서 작업하는 모든 개발자가 코드 리뷰를 받으며, 우리는 이를 모두가 배우고 전반적인 코드 품질에도 이로운 친근한 대화로 여기게 되었습니다. 그러니 검토 때문에 기여할 의욕을 잃지 마세요. 검토의 유일한 목적은 프로젝트의 품질을 높이는 것이지 비판하는 것이 아닙니다(무엇보다 우리는 여러분이 기부하는 시간에 매우 감사합니다!). 자세한 정보는 [검토자 지침](reviewer_guidelines.md#reviewer-guidelines)을 참고하세요.
   - PR을 갱신하려면 로컬 저장소에서 변경하고 커밋한 다음 **테스트를 실행하고, 성공한 경우에만** 포크에 푸시하세요. 변경을 (이전과 같은 브랜치에) 푸시하면 PR이 자동으로 갱신됩니다. 테스트 실패를 고치는 방법을 전혀 모르겠다면 일단 변경을 푸시하고 PR 댓글에서 도움을 요청해도 됩니다.
   - PR이 갱신될 때마다 다양한 지속적 통합(CI) 서비스가 실행되어 코드를 빌드하고, 단위 테스트를 실행하고, 코드 커버리지를 측정하고, 브랜치의 코딩 스타일을 확인합니다. PR을 병합하려면 CI 테스트가 통과해야 합니다. CI가 실패하면 “failed” 아이콘(빨간색 X)을 클릭하고 빌드 및 테스트 로그를 살펴보아 이유를 알 수 있습니다. 이 리소스의 과도한 사용과 낭비를 피하려면 커밋하기 전에 로컬에서 [작업을 테스트하세요](development_environment.md#recommended-development-setup).
   - PR은 병합하기 전에 최소 한 명의 핵심 팀 구성원이 **승인**해야 합니다. 승인은 핵심 팀 구성원이 변경을 신중하게 검토했으며 PR을 병합할 준비가 되었다는 뜻입니다.
5. 변경 문서화하기

   함수의 docstring 변경과 일반 문서의 설명 외에, 변경이 사용자에게 보이는 수정을 도입한다면 릴리스 노트에 언급해야 할 수 있습니다. 릴리스 노트에 변경을 추가하려면 요약이 담긴 짧은 파일을 만들어 `doc/release/upcoming_changes`에 넣어야 합니다. `doc/release/upcoming_changes/README.rst` 파일에 형식과 파일 이름 규칙이 자세히 나와 있습니다.

   변경이 사용 중단을 도입한다면 먼저 GitHub나 메일링 리스트에서 논의하세요. 사용 중단에 대한 합의가 이루어지면 NEP 23 사용 중단 정책에 따라 사용 중단을 추가하세요.
6. 이슈 상호 참조하기

   PR이 어떤 이슈와 관련이 있다면 github 댓글에 `xref gh-xxxx` 텍스트를 추가할 수 있으며, 여기서 `xxxx`는 이슈 번호입니다. 마찬가지로 PR이 이슈를 해결한다면 `xref`를 `closes`, `fixes` 또는 [github가 허용하는](https://help.github.com/en/articles/closing-issues-using-keywords) 다른 표현으로 바꾸세요.

   소스 코드에서는 이슈나 PR 참조 앞에 반드시 `gh-xxxx`를 붙이세요.

더 자세한 논의는 계속 읽고 이 페이지 하단의 링크를 따라가세요.

### 지침

- 모든 코드에는 테스트가 있어야 합니다(자세한 내용은 아래 [test coverage](#test-coverage) 참고).
- 모든 코드는 [문서화해야](https://numpydoc.readthedocs.io/en/latest/format.html#docstring-standard) 합니다.
- 핵심 팀 구성원의 검토와 승인 없이는 어떤 변경도 커밋되지 않습니다. 일주일 안에 풀 리퀘스트에 대한 응답이 없다면 PR이나 [mailing list](https://mail.python.org/mailman/listinfo/numpy-discussion)에서 정중히 요청하세요.
- 필요성을 먼저 명시적으로 논의하지 않고 소스 코드에 저작권 고지를 포함하지 마세요. 일반적으로 프로젝트에 기여하는 모든 코드는 프로젝트 [라이선스](https://numpy.org/devdocs/license.html)를 따릅니다.

### 스타일 지침

- [PEP 8](https://www.python.org/dev/peps/pep-0008/)을 따르도록 편집기를 설정하세요(줄 끝 공백 제거, 탭 사용 안 함 등). ruff로 코드를 검사하세요.
- 문자열 대신 NumPy 데이터 타입을 사용하세요(`"uint8"` 대신 `np.uint8`).
- 다음과 같은 임포트 규칙을 사용하세요:

  ```python
  import numpy as np
  ```
- C 코드의 경우 NEP 45를 참고하세요.

### 테스트 커버리지

코드를 수정하는 풀 리퀘스트(PR)는 새 테스트를 포함하거나, PR 전에는 실패하고 후에는 통과하도록 기존 테스트를 수정해야 합니다. PR을 푸시하기 전에 [테스트를 실행](development_environment.md#development-environment)해야 합니다.

NumPy의 테스트 스위트를 로컬에서 실행하려면 `pytest`와 `hypothesis` 같은 추가 패키지가 필요합니다. 추가 테스트 의존성은 최상위 디렉터리의 `requirements/test_requirements.txt`에 나열되어 있으며 다음과 같이 편리하게 설치할 수 있습니다:

```python
$ python -m pip install -r requirements/test_requirements.txt
```

모듈의 테스트는 이상적으로 그 모듈의 모든 코드를 다루어야 합니다. 즉 구문 커버리지가 100%여야 합니다.

테스트 커버리지를 측정하려면 다음을 실행하세요:

```python
$ spin test --coverage
```

그러면 `build/coverage`에 `html` 형식의 보고서가 만들어지며, 예를 들어 다음과 같이 브라우저로 볼 수 있습니다:

```python
$ firefox build/coverage/index.html
```

### 문서 빌드하기

HTML 문서를 빌드하려면 다음을 사용하세요:

```python
spin docs
```

`doc` 디렉터리에서 `make`를 실행할 수도 있습니다. `make help`는 모든 타깃을 나열합니다.

적절한 의존성과 다른 요구 사항을 얻으려면 [NumPy API와 레퍼런스 문서 빌드하기](howto_build_docs.md#howto-build-docs)를 참고하세요.

## 개발 과정 세부 내용

나머지 이야기

- [AI 정책](ai_policy.md)
  - [책임](ai_policy.md#responsibility)
  - [공개](ai_policy.md#disclosure)
  - [코드 품질](ai_policy.md#code-quality)
  - [저작권](ai_policy.md#copyright)
  - [커뮤니케이션](ai_policy.md#communication)
  - [AI 에이전트](ai_policy.md#ai-agents)
  - [기타 자료](ai_policy.md#other-resources)
  - [감사의 말](ai_policy.md#acknowledgements)
- [개발 환경 설정과 사용](development_environment.md)
  - [권장하는 개발 설정](development_environment.md#recommended-development-setup)
  - [가상 환경 사용하기](development_environment.md#using-virtual-environments)
  - [소스에서 빌드](development_environment.md#building-from-source)
  - [빌드 테스트하기](development_environment.md#testing-builds)
  - [기타 빌드 옵션](development_environment.md#other-build-options)
  - [테스트 실행하기](development_environment.md#running-tests)
  - [타입 검사 실행하기](development_environment.md#running-type-checks)
  - [린트 실행하기](development_environment.md#running-linting)
  - [작업 공간 다시 빌드하고 정리하기](development_environment.md#rebuilding-cleaning-the-workspace)
  - [디버깅](development_environment.md#debugging)
  - [코드 이해하기와 시작하기](development_environment.md#understanding-the-code-getting-started)
- [Spin: NumPy의 개발자 도구](spin.md)
- [NumPy API와 레퍼런스 문서 빌드하기](howto_build_docs.md)
  - [개발 환경](howto_build_docs.md#development-environments)
  - [사전 준비](howto_build_docs.md#prerequisites)
  - [안내](howto_build_docs.md#instructions)
- [개발 작업 흐름](development_workflow.md)
  - [기본 작업 흐름](development_workflow.md#basic-workflow)
  - [추가로 할 수 있는 일](development_workflow.md#additional-things-you-might-want-to-do)
- [고급 디버깅 도구](development_advanced_debugging.md)
  - [추가 도구로 C 오류 찾기](development_advanced_debugging.md#finding-c-errors-with-additional-tooling)
- [NumPy 개발에 GitHub Codespaces 사용하기](development_ghcodespaces.md)
  - [GitHub Codespaces](development_ghcodespaces.md#github-codespaces)
  - [코드스페이스란?](development_ghcodespaces.md#what-is-a-codespace)
  - [NumPy 저장소 포크하기](development_ghcodespaces.md#forking-the-numpy-repository)
  - [GitHub Codespaces 시작하기](development_ghcodespaces.md#starting-github-codespaces)
  - [작업 공간 간단히 둘러보기](development_ghcodespaces.md#quick-workspace-tour)
  - [GitHub Codespaces를 사용한 개발 작업 흐름](development_ghcodespaces.md#development-workflow-with-github-codespaces)
  - [NumPy 문서 렌더링하기](development_ghcodespaces.md#rendering-the-numpy-documentation)
  - [FAQ와 문제 해결](development_ghcodespaces.md#faqs-and-troubleshooting)
- [검토자 지침](reviewer_guidelines.md)
  - [누가 검토자가 될 수 있나요?](reviewer_guidelines.md#who-can-be-a-reviewer)
  - [커뮤니케이션 지침](reviewer_guidelines.md#communication-guidelines)
  - [검토자 체크리스트](reviewer_guidelines.md#reviewer-checklist)
  - [검토용 표준 답변](reviewer_guidelines.md#standard-replies-for-reviewing)
- [NumPy 벤치마크](../benchmarking.md)
  - [사용법](../benchmarking.md#usage)
  - [버전 벤치마킹하기](../benchmarking.md#benchmarking-versions)
  - [벤치마크 작성하기](../benchmarking.md#writing-benchmarks)
- [NumPy C 스타일 가이드](https://numpy.org/neps/nep-0045-c_style_guide.html)
- [다운스트림 패키지 작성자를 위한 안내](depending_on_numpy.md)
  - [NumPy의 버전 관리와 API/ABI 안정성 이해하기](depending_on_numpy.md#understanding-numpy-s-versioning-and-api-abi-stability)
  - [NumPy main 브랜치 또는 사전 릴리스로 테스트하기](depending_on_numpy.md#testing-against-the-numpy-main-branch-or-pre-releases)
  - [NumPy에 대한 의존성 추가하기](depending_on_numpy.md#adding-a-dependency-on-numpy)
- [버전 릴리스하기](releasing.md)
  - [릴리스를 준비하는 방법](releasing.md#how-to-prepare-a-release)
  - [단계별 안내](releasing.md#step-by-step-directions)
  - [브랜치 만들기 단계별 안내](releasing.md#branch-walkthrough)
- [NumPy 거버넌스](governance/index.md)
  - [NumPy 프로젝트 거버넌스와 의사 결정](governance/governance.md)
- [NumPy 문서에 기여하는 방법](howto-docs.md)
  - [문서 팀 회의](howto-docs.md#documentation-team-meetings)
  - [필요한 것](howto-docs.md#what-s-needed)
  - [수정 기여하기](howto-docs.md#contributing-fixes)
  - [새 페이지 기여하기](howto-docs.md#contributing-new-pages)
  - [간접적으로 기여하기](howto-docs.md#contributing-indirectly)
  - [문서 스타일](howto-docs.md#documentation-style)
  - [문서 작성에 관한 읽을거리](howto-docs.md#documentation-reading)

NumPy 고유의 작업 흐름은 [numpy-development-workflow](development_workflow.md#development-workflow)에 있습니다.
