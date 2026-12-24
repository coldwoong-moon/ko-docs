<!-- 원문: https://scikit-learn.org/stable/developers/contributing.html | scikit-learn 1.10.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기여하기

이 프로젝트는 전 세계의 많은 기여자가 함께 만들어 가는 커뮤니티의 노력입니다. scikit-learn의 역사와 만든 사람들에 관한 자세한 내용은 [프로젝트 소개](../about.md#about)를 참고하세요. 프로젝트는 <https://github.com/scikit-learn/scikit-learn> 에서 호스팅됩니다. scikit-learn의 의사 결정 과정과 거버넌스 구조는 [Scikit-learn 거버넌스와 의사 결정](../governance.md#governance)에 정리되어 있습니다.

scikit-learn은 새로운 알고리즘과 기능을 추가하는 데 [선별적](../faq.md#selectiveness)입니다. 즉, 프로젝트에 기여하고 도움을 주는 가장 좋은 방법은 알려진 이슈를 해결하는 것부터 시작하는 것입니다. 의미 있는 기여를 하는 방법은 [기여하는 방법](#ways-to-contribute)을 참고하세요.

**우리의 커뮤니티, 우리의 가치**

우리는 개방성과 친절하고 교육적인 논의를 바탕으로 하는 커뮤니티입니다.

우리는 모든 사람을 동등하게 대하고 그들의 기여를 소중히 여기고자 합니다. 특히 오픈 소스 소프트웨어와 scikit-learn에서 과소대표된 배경을 가진 사람들이 참여해 전문성과 경험을 나누어 주기를 바랍니다.

결정은 기술적 가치와 합의를 바탕으로 이루어집니다.

코드만이 프로젝트를 돕는 유일한 방법은 아닙니다. 풀 리퀘스트를 리뷰하고, 메일링 리스트나 이슈에서 질문에 답해 다른 사람을 돕고, 튜토리얼을 기획하고 가르치고, 웹사이트 작업을 하고, 문서를 개선하는 것은 모두 매우 귀중한 기여입니다.

모든 채널의 의사소통은 [행동 강령](https://github.com/scikit-learn/scikit-learn/blob/main/CODE_OF_CONDUCT.md)을 존중해야 합니다.

## 기여하는 방법

scikit-learn에 기여하는 방법은 많습니다. 예를 들면 다음과 같습니다.

- 블로그와 글에서 scikit-learn을 언급하거나, 웹사이트에서 링크하거나, “사용하고 있다”는 표시로 단순히 [별표를 누르는 것](https://docs.github.com/en/get-started/exploring-projects-on-github/saving-repositories-with-stars)도 모두 프로젝트를 알리는 데 도움이 됩니다.
- [이슈를 개선하고 조사하기](bug_triaging.md#bug-triaging)
- [다른 개발자의 풀 리퀘스트 리뷰하기](#code-review)
- 이 패키지를 사용할 때 겪은 어려움을 [이슈](https://github.com/scikit-learn/scikit-learn/issues)로 제출해 보고하고, 다른 사람이 보고한 이슈 중 자신과 관련 있는 것에 “좋아요”를 누르기(자세한 내용은 [버그 보고서나 기능 요청 제출하기](#submitting-bug-feature) 참고)
- [문서](#contribute-documentation) 개선하기
- 코드로 기여하기

코드를 작성하지 않고 기여하는 방법도 많으며, 이런 기여도 코드 기여만큼 높이 평가합니다. 코드로 기여하고 싶다면 scikit-learn이 2007년에 시작된 이후 성숙하고 복잡한 프로젝트로 발전했다는 점을 염두에 두세요. 프로젝트 코드에 기여하려면 일반적으로 고급 기술이 필요하며, 오픈 소스 기여가 처음이라면 시작하기에 가장 좋은 곳이 아닐 수 있습니다. 이 경우 [새로운 기여자](#new-contributors)의 제안을 따르기를 권합니다.

관련 프로젝트에 기여하기

scikit-learn은 여러 관련 프로젝트로 이루어진 생태계 속에서 성장하며, 이런 프로젝트에도 작업할 만한 이슈가 있을 수 있습니다. 다음과 같은 작은 프로젝트가 있습니다.

- [scikit-learn-contrib](https://github.com/search?q=org%3Ascikit-learn-contrib+is%3Aissue+is%3Aopen+sort%3Aupdated-desc&type=Issues)
- [joblib](https://github.com/joblib/joblib/issues)
- [sphinx-gallery](https://github.com/sphinx-gallery/sphinx-gallery/issues)
- [numpydoc](https://github.com/numpy/numpydoc/issues)
- [liac-arff](https://github.com/renatopp/liac-arff/issues)

그리고 더 큰 프로젝트가 있습니다.

- [numpy](https://github.com/numpy/numpy/issues)
- [scipy](https://github.com/scipy/scipy/issues)
- [matplotlib](https://github.com/matplotlib/matplotlib/issues)
- 등이 있습니다.

“help wanted” 같은 표시가 된 이슈를 찾아보세요. 이런 프로젝트를 돕는 것은 scikit-learn에도 도움이 될 수 있습니다. [관련 프로젝트](../related_projects.md#related-projects)도 참고하세요.

### 새로운 기여자

새로운 기여자는 이 기여 안내서, 특히 [기여하는 방법](#ways-to-contribute)과 [자동화된 기여 정책](#automated-contributions-policy)을 읽는 것부터 시작하기를 권장합니다.

다음으로, 새로운 기여자는 다음과 같은 방법으로 scikit-learn과 오픈 소스에 관한 기초 지식을 쌓기를 권합니다.

- [이슈를 개선하고 조사하기](bug_triaging.md#bug-triaging)

  - 보고된 문제를 재현할 수 있는지 확인하고 (빠져 있다면) [최소한의 재현 가능한 코드](minimal_reproducer.md#minimal-reproducer)를 제공하면 다양한 사용 사례와 사용자의 요구를 배우는 데 도움이 됩니다.
  - 이슈의 근본 원인을 조사하면 scikit-learn 코드베이스에 익숙해지는 데 도움이 됩니다.
- [다른 개발자의 풀 리퀘스트를 리뷰](#code-review)하면 기여에 기대되는 요구 사항과 품질을 이해하는 데 도움이 됩니다.
- [문서](#contribute-documentation)를 개선하면 모델과 함수의 바탕이 되는 통계 개념과 scikit-learn API에 관한 지식을 깊게 하는 데 도움이 됩니다.

기초 지식을 쌓은 뒤 코드로 기여하고 싶다면, 사용자로서 이미 익숙하거나 배경지식이 있는 영역에서 관심 있는 이슈를 찾는 것부터 시작하기를 권장합니다. 작은 풀 리퀘스트부터 시작하고 [풀 리퀘스트 체크리스트](#pr-checklist)를 따르기를 권장합니다. 어떤 이슈와 정체된 PR을 작업할지에 관해 기대되는 예절은 [정체된 풀 리퀘스트](#stalled-pull-request), [정체되었거나 맡은 사람이 없는 이슈](#stalled-unclaimed-issues), [“Needs Triage” 태그가 붙은 이슈](#issues-tagged-needs-triage)를 읽어 주세요.

“good first issue” 레이블은 거의 사용하지 않습니다. 새로운 기여자에 대해 가정하기가 어렵고, 이런 이슈가 처음 예상보다 복잡한 것으로 드러나는 경우가 많기 때문입니다. 그래도 [“good first issue”](https://github.com/scikit-learn/scikit-learn/labels/good%20first%20issue)가 있는지 확인해 보는 것은 유용합니다. 다만 이전 경험에 따라 해결하는 데 여전히 시간이 많이 걸릴 수 있습니다.

경험이 더 많은 scikit-learn 기여자라면 [“Easy”](https://github.com/scikit-learn/scikit-learn/labels/Easy) 레이블이 붙은 이슈를 살펴보는 것이 좋습니다.

## 자동화된 기여 정책

scikit-learn에 기여하려면 사람의 판단, 맥락에 대한 이해, scikit-learn의 구조와 목표에 대한 친숙함이 필요합니다. AI 도구를 이용한 자동 처리에는 적합하지 않습니다.

완전히 자동화된 도구가 생성한 이슈나 풀 리퀘스트를 제출하지 말아 주세요. 메인테이너는 전적으로 자신의 재량에 따라 그런 제출물을 닫고 책임이 있는 계정을 차단할 권리를 가집니다.

AI 도구가 만든 코드나 문서 변경 사항을 자신의 이름으로 제출하기 전에, 모두 검토하고 모든 변경 사항을 이해했으며 요청받으면 설명할 수 있는지 확인하세요. 직접 검토하고 이해하고 테스트하지 않은 AI 생성 코드는 메인테이너의 시간을 낭비하므로 제출하지 마세요.

이슈나 PR의 설명 또는 댓글에 AI가 생성한 텍스트를 붙여 넣지 말아 주세요. 리뷰어가 기여를 평가하기 더 어려워집니다. 문법을 다듬는 데 사용하거나 영어가 모국어가 아닌 경우에 사용하는 것은 괜찮습니다.

AI 도구를 사용했다면 PR 설명에 그 사실을 밝혀야 합니다.

이 정책을 위반한 것으로 보이는 PR은 리뷰 없이 닫습니다.

## 기여의 라이선스

풀 리퀘스트는 프로젝트의 [BSD 3-Clause 라이선스](https://github.com/scikit-learn/scikit-learn/blob/main/COPYING)에 따라 받아들여집니다. 풀 리퀘스트를 열려면 기여의 모든 부분에 대해 **그 라이선스를 부여할 권리** 가 있어야 합니다.

특히 다음과 같습니다.

- 기여의 저작권을 소유하고 있거나, 고용주 또는 고객이 BSD 3-Clause 라이선스로 기여하도록 허가했어야 합니다.
- 같은 저작물을 이미 다른 당사자(대가를 지급하고 “Work Product” 또는 이에 상응하는 것의 소유권을 가져가는 약관이 있는 플랫폼 포함)에게 **양도** 했거나 독점적으로 라이선스를 부여했다면, 일반적으로 그 저작물에 BSD 3-Clause 라이선스를 부여할 수 **없습니다**. 그런 상황에서 풀 리퀘스트를 열면 법적 위험(예: 해당 플랫폼과의 계약 위반, 프로젝트에 대한 허위 진술)에 노출될 수 있습니다. PR을 열기 **전에** 허가를 확인하세요. 이를 준수할 책임은 전적으로 기여자에게 있습니다.
- 메인테이너는 프로젝트 절차를 위반하는 것으로 보이거나 리뷰를 외부 프로그램을 위한 무급 품질 보증으로 취급하는 풀 리퀘스트를 닫을 수 있습니다.

## 버그 보고서나 기능 요청 제출하기

모든 버그와 기능 요청은 [GitHub 이슈](https://github.com/scikit-learn/scikit-learn/issues)로 추적합니다. 버그를 발견했거나 구현되기를 바라는 기능이 있다면 부담 없이 이슈를 여세요.

제출하기 전에 이슈가 다음 규칙을 지키는지 확인하는 것이 좋습니다.

- 다른 [이슈](https://github.com/scikit-learn/scikit-learn/issues?q=)나 [풀 리퀘스트](https://github.com/scikit-learn/scikit-learn/pulls?q=)에서 현재 다루고 있는 문제가 아닌지 확인합니다.
- 알고리즘이나 기능 요청을 제출한다면 알고리즘이 [새 알고리즘 요구 사항](https://scikit-learn.org/stable/faq.html#what-are-the-inclusion-criteria-for-new-algorithms)을 충족하는지 확인합니다.
- 버그 보고서를 제출한다면 [좋은 버그 보고서를 작성하는 방법](#filing-bugs)의 지침을 따르기를 강력히 권장합니다.

기능 요청이 API 원칙의 변경이나 의존성 또는 지원 버전의 변경을 포함한다면 [SLEP](../governance.md#slep)으로 뒷받침되어야 합니다. SLEP는 [SLEP 템플릿](https://scikit-learn-enhancement-proposals.readthedocs.io/en/latest/slep_template.html)을 사용해 [개선 제안](https://scikit-learn-enhancement-proposals.readthedocs.io)에 풀 리퀘스트로 제출해야 하며, [Scikit-learn 거버넌스와 의사 결정](../governance.md#governance)에 설명된 의사 결정 과정을 따릅니다.

### 좋은 버그 보고서를 작성하는 방법

[GitHub](https://github.com/scikit-learn/scikit-learn/issues)에 이슈를 제출할 때는 다음 지침을 최대한 따라 주세요! 그러면 좋은 피드백을 드리기가 훨씬 쉬워집니다.

- 이상적인 버그 보고서에는 누구나 쉽게 버그를 재현해 볼 수 있도록 [짧은 재현 가능한 코드 조각](minimal_reproducer.md#minimal-reproducer)이 들어 있습니다. 코드 조각이 50줄 정도보다 길면 [Gist](https://gist.github.com)나 GitHub 저장소로 링크해 주세요.
- 재현 가능한 코드 조각을 포함하기 어렵다면 어떤 **추정기 및/또는 함수가 관련되어 있는지와 데이터의 형상** 을 구체적으로 알려 주세요.
- 예외가 발생한다면 **전체 트레이스백을 제공** 해 주세요.
- **운영 체제의 종류와 버전 번호**, 그리고 **Python, scikit-learn, numpy, scipy 버전** 을 포함해 주세요. 이 정보는 다음을 실행해 알 수 있습니다.

  ```console
  $ python -c "import sklearn; sklearn.show_versions()"
  ```
- 모든 **코드 조각과 오류 메시지가 알맞은 코드 블록으로 서식이 지정** 되어 있는지 확인해 주세요. 자세한 내용은 [코드 블록 만들기와 강조하기](https://help.github.com/articles/creating-and-highlighting-code-blocks)를 참고하세요.
- **이 문제가 scikit-learn 사용자인 자신에게 어떤 영향을 주는지** 명확히 알려 주세요. scikit-learn을 어떻게 사용하고 왜 이 문제가 해결되어야 하는지 (짧은 문단으로) 자세히 설명하면, 프로젝트 메인테이너가 실제로 사용자에게 영향을 주는 문제에 시간과 노력을 투자하는 데 도움이 됩니다.
- 프로젝트 메인테이너가 이슈를 분류한 뒤, 이를 해결하는 PR을 열 의향이 있는지 알려 주세요.

scikit-learn 트래커에는 주로 기여 통계를 늘리는 데 관심이 있고 자신의 기여가 최종 사용자에게 줄 영향에는 거의 관심을 보이지 않는 GitHub 계정이 올리는 [보고가 매일](https://github.com/scikit-learn/scikit-learn/issues?q=label%3Aspam) 들어옵니다. 프로젝트 메인테이너로서 우리는 우리의 노력이 최종 사용자에게 의미 있고 긍정적인 영향을 줄 가능성이 있는지 평가할 수 있기를 바랍니다. 따라서 실제로 관심이 없는 일에 대해서는 이슈를 열지 않기를 부탁드립니다.

이슈 관리를 돕고 싶다면 [버그 분류와 이슈 관리](bug_triaging.md#bug-triaging)를 읽어 보세요.

## 코드와 문서로 기여하기

scikit-learn에 기여하는 권장 방법은 GitHub에서 [주 저장소](https://github.com/scikit-learn/scikit-learn/)를 포크한 다음 “풀 리퀘스트”(PR)를 제출하는 것입니다.

시작하려면 다음이 필요합니다.

1. [개발 환경 설정하기](development_setup.md#setup-development-environment)
2. 작업할 이슈를 찾습니다([새로운 기여자](#new-contributors) 참고).
3. [개발 작업 흐름](#development-workflow)을 따릅니다.
4. [풀 리퀘스트 체크리스트](#pr-checklist)의 모든 항목을 완료했는지 확인합니다.

참고

작업이 중복되지 않도록 [이슈 트래커](https://github.com/scikit-learn/scikit-learn/issues)와 [PR 목록](https://github.com/scikit-learn/scikit-learn/pulls)을 검색해 보기를 강력히 권합니다. 중복 작업인지 확신이 서지 않거나 간단하지 않은 기능을 작업하고 싶다면, 먼저 [이슈 트래커](https://github.com/scikit-learn/scikit-learn/issues)에 이슈를 열어 핵심 개발자의 피드백을 받는 것이 좋습니다.

작업할 이슈를 찾는 쉬운 방법은 검색에 “help wanted” 레이블을 적용하는 것입니다. 그러면 아직 아무도 맡지 않은 모든 이슈가 나열됩니다. 이런 이슈를 작업하고 싶다면 어떻게 접근할 계획인지 댓글로 남기고 작업을 시작하세요. 지난 2~3주 안에 다른 사람이 이미 그 이슈를 작업하겠다고 했다면 작업을 마치도록 기다려 주세요. 그렇지 않다면 정체된 것으로 보고 이어받으세요.

### 개발 작업 흐름

다음 단계에서는 코드를 수정하고 PR을 제출하는 과정을 설명합니다.

1. `main` 브랜치를 `upstream/main` 브랜치와 동기화합니다. 자세한 내용은 [GitHub 문서](https://docs.github.com/en/github/collaborating-with-issues-and-pull-requests/syncing-a-fork)에 있습니다.

   ```console
   $ git checkout main
   $ git fetch upstream
   $ git merge upstream/main
   ```
2. 개발 변경 사항을 담을 기능 브랜치를 만듭니다.

   ```console
   $ git checkout -b my_feature
   ```

   그리고 변경을 시작합니다. 항상 기능 브랜치를 사용하세요. `main` 브랜치에서는 절대 작업하지 않는 것이 좋은 관행입니다!
3. 컴퓨터의 기능 브랜치에서 기능을 개발하고, Git으로 버전을 관리합니다. 편집을 마치면 `git add`로 변경된 파일을 추가한 다음 `git commit`을 실행합니다.

   ```console
   $ git add modified_files
   $ git commit
   ```

   참고

   `git commit`을 실행할 때 [pre-commit](development_setup.md#pre-commit)이 코드 서식을 자동으로 바꿀 수 있습니다. 이런 일이 일어나면 `git add`를 한 다음 `git commit`을 다시 해야 합니다. 드물게 직접 고쳐야 할 때도 있습니다. 오류 메시지를 보고 무엇을 변경해야 하는지 알아낸 뒤, 커밋이 성공할 때까지 `git add`와 `git commit`을 실행하세요.

   그런 다음 변경 사항을 GitHub 계정에 푸시합니다.

   ```console
   $ git push -u origin my_feature
   ```
4. [이](https://help.github.com/articles/creating-a-pull-request-from-a-fork) 지침에 따라 포크에서 풀 리퀘스트를 만듭니다. 그러면 잠재적인 리뷰어에게 알림이 전송됩니다. 며칠이 지나도 풀 리퀘스트가 관심을 받지 못하면 눈에 더 잘 띄도록 [discord](https://discord.com/invite/h9qyrK8Jc8)의 개발 채널에 메시지를 보내는 것도 고려해 볼 수 있습니다(다만 즉각적인 답변은 보장되지 않습니다).

로컬 기능 브랜치를 주 scikit-learn 저장소의 최신 변경 사항과 동기화된 상태로 유지하면 도움이 되는 경우가 많습니다.

```console
$ git fetch upstream
$ git merge upstream/main
```

이어서 충돌을 해결해야 할 수도 있습니다. [명령줄로 병합 충돌을 해결하는 방법에 관한 Git 문서](https://help.github.com/articles/resolving-a-merge-conflict-using-the-command-line/)를 참고할 수 있습니다.

Git 배우기

[Git 문서](https://git-scm.com/doc)와 <https://try.github.io> 는 git을 시작하고 여기에 나온 모든 명령을 이해하는 데 아주 좋은 자료입니다.

### 풀 리퀘스트 체크리스트

코드
문서

PR을 열기 **전에** 다음을 확인하세요.

- PR이 기여할 준비가 된 기존 이슈 하나 이상과 관련되어 있습니다. 다음과 같은 이슈에 대해서는 PR을 열지 **마세요**.

  - [“Needs triage”](#issues-tagged-needs-triage)나 다른 “Needs…” 종류의 레이블이 붙은 이슈
  - 논의가 명확한 해결 계획으로 정리되지 않은 이슈
  - 보고자가 이미 PR을 열겠다는 의향을 밝힌 이슈
  - 이미 상호 참조된 활발한 PR이 있는 이슈

  관련 이슈가 아직 없다면 먼저 [이슈를 열어](#submitting-bug-feature) 제안을 논의해 주세요.
- **가장 중요한 점**: 제출하려는 코드를 이해하고 있어야 합니다.
- 관련 없는 줄을 수정하지 않았습니다. PR이 이슈에 명시된 범위에 집중하도록 유지하세요.
- [코딩 지침](develop.md#coding-guidelines)을 따랐고 코드에 알맞은 주석과 문서를 작성했습니다.
- 버그 수정이나 새 기능에 대한 새 테스트를 추가했습니다. 버그 수정의 경우 PR 시점에 테스트가 `main` 브랜치의 코드베이스에서는 실패하고 PR의 코드에서는 통과해야 합니다. 새로 추가된 코드 경로가 테스트로 커버되지 않으면 코드 커버리지 CI 테스트가 실패합니다.
- 변경 사항이 성능이나 효율성(버그 수정 또는 새 기능)과 관련된다면 벤치마크 스크립트와 프로파일링 출력이 있는 성능 분석을 포함했습니다([성능 모니터링하기](#monitoring-performances) 참고). 해당하는 경우 프로파일링과 Cython 최적화에 관한 자세한 내용은 [속도를 최적화하는 방법](performance.md#performance-howto) 안내서도 확인하세요.
- 모든 [테스트가 로컬에서 통과합니다](#testing-coverage).
- 새 기능을 기여할 때는 다음에도 유의하세요.

  - 기여가 [새 알고리즘 요구 사항](https://scikit-learn.org/stable/faq.html#what-are-the-inclusion-criteria-for-new-algorithms)을 충족하는지 확인하세요.
  - 새 기능에는 유지 관리 부담이 따릅니다. PR 작성자는 적어도 처음에는 자신이 제출한 코드의 유지 관리에 참여해야 합니다.
  - 새 기능은 사용자 안내서에서 작은 코드 조각과 함께 서술형 문서로 설명해야 합니다. 해당하는 경우 문헌의 참고 자료도 추가하고, 가능하면 PDF 링크를 포함해 주세요. 사용자 안내서에는 알고리즘의 예상 시간 및 공간 복잡도와 확장성도 포함해야 합니다. 예: “이 알고리즘은 100000개가 넘는 많은 샘플로 확장할 수 있지만 차원에 대해서는 확장되지 않습니다. `n_features`는 100보다 작을 것으로 예상합니다”.
  - 새 기능에는 사용 예제도 포함해야 합니다. 참고로 [examples](https://github.com/scikit-learn/scikit-learn/tree/main/examples) 디렉터리의 다른 예제를 살펴보세요. 예제는 새 기능이 실제로 왜 유용한지 보여 주고, 가능하면 scikit-learn에서 사용할 수 있는 다른 방법과 비교해야 합니다.

PR을 **열 때**:

- 풀 리퀘스트에 기여 내용을 요약하는 도움이 되는 제목을 붙이세요. 이 제목은 병합되면 커밋 메시지가 됩니다. 경우에 따라 “Fix <ISSUE TITLE>”로 충분합니다. “Fix #<ISSUE NUMBER>”는 좋은 제목이 **아닙니다**.
- [풀 리퀘스트 템플릿](https://raw.githubusercontent.com/scikit-learn/scikit-learn/refs/heads/main/.github/PULL_REQUEST_TEMPLATE.md)을 작성하세요.
- 풀 리퀘스트가 이슈/PR을 해결한다면 [키워드를 사용해 링크를 만드세요](https://github.com/blog/1506-closing-issues-via-pull-requests/)(예: `Fixes #1234`. 각각 앞에 키워드를 붙이면 이슈/PR을 여러 개 지정할 수 있습니다). **병합되면 해당 이슈/PR은 GitHub이 자동으로 닫습니다**. 풀 리퀘스트가 단순히 다른 이슈/PR과 관련되어 있거나 대상 이슈를 부분적으로만 해결한다면, 키워드를 사용하지 않고 링크를 만드세요(예: `Towards #1234`).
- 전체 리뷰를 받기 전에 작업을 더 할 예정인 미완성 기여는 [초안 풀 리퀘스트](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/changing-the-stage-of-a-pull-request)로 표시하고, 완성도가 높아지면 “ready for review”로 변경해야 합니다. 초안 PR은 중복 작업을 피하기 위해 무언가를 작업 중임을 알리거나, 기능이나 API에 대한 폭넓은 리뷰를 요청하거나, 협력자를 찾는 데 유용할 수 있습니다. 초안 PR의 설명에 [작업 목록](https://github.com/blog/1375-task-lists-in-gfm-issues-pulls-comments)을 포함하면 도움이 되는 경우가 많습니다.

PR을 연 **뒤에**:

- PR이 사용자에게 영향을 줄 가능성이 있으면 변경 사항을 설명하는 [변경 이력 항목](https://github.com/scikit-learn/scikit-learn/blob/main/doc/whats_new/upcoming_changes/README.md)을 추가하세요.
- 모든 CI 테스트가 통과하는지 확인하세요(오류에 관한 자세한 내용은 제공된 링크를 확인하세요).
- 문서의 어떤 부분이든 변경했다면(그럴 가능성이 매우 높습니다) 렌더링된 문서도 확인하세요. [GitHub Actions에서 생성된 문서](#generated-doc-ci)를 참고하세요.
- 인내심을 가지세요. PR이 병합되려면 핵심 개발자 **두 명** 의 승인을 받아야 합니다.

PR을 열기 **전에**:

- 문서의 오타나 명백한 불일치만 고치는 경우가 아니라면, PR이 기여할 준비가 된 기존 이슈 하나 이상과 관련되어 있는지 확인하세요. 다음과 같은 이슈에 대해서는 PR을 열지 **마세요**.

  - [“Needs triage”](#issues-tagged-needs-triage)나 다른 “Needs…” 종류의 레이블이 붙은 이슈
  - 논의가 명확한 해결 계획으로 정리되지 않은 이슈
  - 보고자가 이미 PR을 열겠다는 의향을 밝힌 이슈
  - 이미 상호 참조된 활발한 PR이 있는 이슈
- [문서](#contribute-documentation)에 기여하는 지침을 따랐는지 확인하세요.
- [문서를 로컬에서 빌드](#building-documentation)할 수 있는지 확인하세요.

PR을 **열 때**:

- 풀 리퀘스트에 기여 내용을 요약하는, “DOC”로 시작하는 도움이 되는 제목을 붙이세요. 이 제목은 병합되면 커밋 메시지가 됩니다.
- [풀 리퀘스트 템플릿](https://raw.githubusercontent.com/scikit-learn/scikit-learn/refs/heads/main/.github/PULL_REQUEST_TEMPLATE.md)을 작성하세요.
- 풀 리퀘스트가 이슈/PR을 해결한다면 [키워드를 사용해 링크를 만드세요](https://github.com/blog/1506-closing-issues-via-pull-requests/)(예: `Fixes #1234`. 각각 앞에 키워드를 붙이면 이슈/PR을 여러 개 지정할 수 있습니다). **병합되면 해당 이슈/PR은 GitHub이 자동으로 닫습니다**. 풀 리퀘스트가 단순히 다른 이슈/PR과 관련되어 있거나 대상 이슈를 부분적으로만 해결한다면, 키워드를 사용하지 않고 링크를 만드세요(예: `Towards #1234`).
- 전체 리뷰를 받기 전에 작업을 더 할 예정인 미완성 기여는 [초안 풀 리퀘스트](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/changing-the-stage-of-a-pull-request)로 표시하고, 완성도가 높아지면 “ready for review”로 변경해야 합니다. 초안 PR은 중복 작업을 피하기 위해 무언가를 작업 중임을 알리거나, 기능이나 API에 대한 폭넓은 리뷰를 요청하거나, 협력자를 찾는 데 유용할 수 있습니다. 초안 PR의 설명에 [작업 목록](https://github.com/blog/1375-task-lists-in-gfm-issues-pulls-comments)을 포함하면 도움이 되는 경우가 많습니다.

PR을 연 **뒤에**:

- 모든 CI 테스트가 통과하는지 확인하세요(오류에 관한 자세한 내용은 제공된 링크를 확인하세요).
- 렌더링된 문서를 확인하세요. [GitHub Actions에서 생성된 문서](#generated-doc-ci)를 참고하세요.
- 인내심을 가지세요. PR이 병합되려면 핵심 개발자 **두 명** 의 승인을 받아야 합니다.

### 지속적 통합(CI)

- Github Actions는 서로 다른 의존성과 설정으로 Linux, Mac, Windows에서 scikit-learn을 테스트하고 휠과 소스 배포판을 빌드하는 등 다양한 작업에 사용됩니다.
- CircleCI는 볼 수 있는 문서를 빌드하는 데 사용됩니다.

#### 커밋 메시지 표시

최신 커밋 메시지에 다음 표시 중 하나가 있으면 다음 동작이 수행됩니다.

| 커밋 메시지 표시 | CI가 수행하는 동작 |
| --- | --- |
| [ci skip] | CI를 완전히 건너뜁니다. |
| [cd build] | CD를 실행합니다(휠과 소스 배포판을 빌드합니다). |
| [scipy-dev] | 의존성(numpy, scipy 등)의 개발 빌드로 빌드하고 테스트합니다. |
| [free-threaded] | 자유 스레드 CPython 3.14로 빌드하고 테스트합니다. |
| [pyodide] | Pyodide로 빌드하고 테스트합니다. |
| [float32] | [SKLEARN_RUN_FLOAT32_TESTS=1](global_configuration.md#envvar-sklearn-run-float32-tests)을 설정해 float32 테스트를 실행합니다. |
| [all random seeds] | `global_random_seed` 픽스처를 사용하는 테스트를 모든 무작위 시드로 실행합니다. 커밋 메시지 형식에 관한 자세한 내용은 [이 이슈](https://github.com/scikit-learn/scikit-learn/issues/28959)를 참고하세요. |
| [doc skip] | 문서를 빌드하지 않습니다. |
| [doc quick] | 문서를 빌드하지만 예제 갤러리의 그림은 제외합니다. |
| [doc build] | 예제 갤러리의 그림을 포함해 문서를 빌드합니다(매우 오래 걸립니다). |

기본적으로 문서는 빌드되지만 풀 리퀘스트에서 직접 수정한 예제만 실행된다는 점에 유의하세요.

#### 잠금 파일의 충돌 해결하기

다음은 환경 파일과 잠금 파일의 충돌을 해결하는 데 도움이 되는 bash 코드 조각입니다.

```console
$ # pull latest upstream/main
$ git pull upstream main --no-rebase
$ # resolve conflicts - keeping the upstream/main version for specific files
$ git checkout --theirs  build_tools/*/*.lock build_tools/*/*environment.yml \
    build_tools/*/*lock.txt build_tools/*/*requirements.txt
$ git add build_tools/*/*.lock build_tools/*/*environment.yml \
    build_tools/*/*lock.txt build_tools/*/*requirements.txt
$ git merge --continue
```

이렇게 하면 `upstream/main`이 자신의 브랜치에 병합되며, 충돌하는 환경 파일과 잠금 파일에 대해서는 자동으로 `upstream/main`이 우선합니다(나중에 잠금 파일을 다시 생성할 것이므로 이것으로 충분합니다).

이 방법은 환경 파일과 잠금 파일의 충돌만 해결하며, 해결해야 할 다른 충돌이 있을 수 있다는 점에 유의하세요.

마지막으로 다음을 실행해 CI용 환경 파일과 잠금 파일을 다시 생성해야 합니다.

```console
$ python build_tools/update_environments_and_lock_files.py
```

### 정체된 풀 리퀘스트

기능 기여는 긴 과정이 될 수 있으므로, 일부 풀 리퀘스트는 활동이 없지만 완료되지 않은 것처럼 보입니다. 이런 경우 이어받는 것은 프로젝트에 큰 도움이 됩니다. 이어받을 때의 좋은 예절은 다음과 같습니다.

- **PR이 정체되었는지 판단하기**

  - 다른 기여자가 이어받을 후보로 이미 파악한 풀 리퀘스트에는 “stalled” 또는 “help wanted” 레이블이 있을 수 있습니다.
  - 활동이 없는 PR이 정체되었는지 판단하려면, 기여자에게 가까운 시일 안에 PR 작업을 계속할 계획인지 물어보세요. PR을 진전시키는 활동으로 2주 안에 응답하지 않으면 PR이 정체되었다고 볼 수 있으며, 그 PR에 “help wanted” 태그를 붙이게 됩니다.

    PR이 이전에 기여에 관한 댓글을 받았는데 한 달 동안 답이 없었다면, PR이 정체되었다고 가정하고 대기 시간을 하루로 줄여도 괜찮습니다.

    스프린트가 끝나면 스프린트 중에 열렸지만 병합되지 않은 PR의 후속 조치를 스프린트 참가자에게 알리며, 해당 PR에는 “sprint” 태그를 붙입니다. “sprint” 태그가 붙은 PR은 스프린트 리더가 다시 할당하거나 정체되었다고 선언할 수 있습니다.
- **정체된 PR 이어받기**: PR을 이어받으려면 정체된 PR에 이어받는다는 댓글을 남기고 새 PR에서 이전 PR로 링크하는 것이 중요합니다. 새 PR은 이전 PR을 가져와(pull) 만들어야 합니다.

### 정체되었거나 맡은 사람이 없는 이슈

일반적으로 누구나 맡을 수 있는 이슈에는 [“help wanted”](https://github.com/scikit-learn/scikit-learn/labels/help%20wanted) 태그가 있습니다. 하지만 “help wanted” 태그가 항상 이슈의 상태를 최신으로 반영하는 것은 아니므로, 기여자가 필요한 모든 이슈에 이 태그가 있지는 않습니다. 기여자는 다음 지침을 사용해 아직 맡을 수 있는 이슈를 찾을 수 있습니다.

- 먼저 **이슈를 맡은 사람이 있는지 판단** 하려면:

  - 연결된 풀 리퀘스트가 있는지 확인합니다.
  - 대화를 확인해 풀 리퀘스트를 만드는 중이라고 말한 사람이 있는지 봅니다.
- 기여자가 이슈에 작업 중이라는 댓글을 남기면, 더 긴 기간을 명시하지 않는 한 2주(새로운 기여자) 또는 4주(기여자나 핵심 개발자) 안에 풀 리퀘스트가 나올 것으로 기대합니다. 그 기간이 지나면 다른 기여자가 이슈를 맡아 풀 리퀘스트를 만들 수 있습니다. 기여자는 정체되었거나 맡은 사람이 없는 이슈에 직접 댓글을 남겨 자신이 작업할 것임을 커뮤니티 구성원에게 알리기를 권장합니다.
- 이슈가 [정체된 풀 리퀘스트](#stalled-pull-request)에 연결되어 있다면, 이슈를 직접 작업하기보다 [정체된 풀 리퀘스트](#stalled-pull-request) 절에 설명된 절차를 따르기를 권장합니다.

### “Needs Triage” 태그가 붙은 이슈

[“Needs Triage”](https://github.com/scikit-learn/scikit-learn/labels/needs%20triage) 레이블은 이슈가 아직 확인되지 않았거나 완전히 이해되지 않았다는 뜻입니다. 이는 scikit-learn 구성원에게 문제를 명확히 하고, 범위를 논의하고, 다음 단계를 결정하라는 신호입니다. 논의에 참여하는 것은 환영하지만, [행동 강령](https://github.com/scikit-learn/scikit-learn/blob/main/CODE_OF_CONDUCT.md)에 따라 “Needs Triage” 레이블이 제거되고, 이슈를 다루기로 하는 명확한 합의와 다루는 방법에 관한 방향이 나올 때까지는 PR을 열지 말아 주세요.

### 동영상 자료

이 동영상은 scikit-learn에 기여하는 방법을 단계별로 소개하며, 글로 된 지침과 함께 보기에 아주 좋습니다. 지침은 최신 작업 흐름을 설명하므로 지침도 꼭 확인해 주세요.

- Scikit-Learn과 오픈 소스 프로젝트에 기여하기 속성 강좌: [동영상](https://youtu.be/5OL8XoMMOfA), [대본](https://github.com/data-umbrella/event-transcripts/blob/main/2020/05-andreas-mueller-contributing.md)
- scikit-learn에 풀 리퀘스트를 제출하는 예: [동영상](https://youtu.be/PU1WyDPGePI), [대본](https://github.com/data-umbrella/event-transcripts/blob/main/2020/06-reshama-shaikh-sklearn-pr.md)
- 스프린트별 지침과 실용적인 팁: [동영상](https://youtu.be/p_2Uw2BxdhA), [대본](https://github.com/data-umbrella/data-umbrella-scikit-learn-sprint/blob/master/3_transcript_ACM_video_vol2.md)
- 풀 리퀘스트 리뷰의 세 가지 구성 요소: [동영상](https://youtu.be/dyxS9KKCNzA), [대본](https://github.com/data-umbrella/event-transcripts/blob/main/2021/27-thomas-pr.md)

참고

2021년 1월, 더 포용적인 용어를 사용하기 위해 scikit-learn GitHub 저장소의 기본 브랜치 이름이 `master`에서 `main`으로 변경되었습니다. 이 동영상은 브랜치 이름이 바뀌기 전에 만들어졌습니다. 작업 환경을 설정하고 PR을 제출하기 위해 이 동영상을 보는 기여자는 `master`를 `main`으로 바꿔야 합니다.

## 문서

사려 깊은 문서 기여를 환영하며, 다음 영역의 추가 내용을 기꺼이 리뷰합니다.

- **함수/메서드/클래스 독스트링:** “API 문서”라고도 하며, 객체가 무엇을 하는지 설명하고 매개변수, 어트리뷰트, 메서드를 자세히 기술합니다. 독스트링은 [sklearn/](https://github.com/scikit-learn/scikit-learn/tree/main/sklearn)의 코드와 함께 있으며, [doc/api_reference.py](https://github.com/scikit-learn/scikit-learn/blob/main/doc/api_reference.py)에 따라 생성됩니다. [API Reference](https://scikit-learn.org/stable/api/index.html#api-ref)에 나열된 공개 API를 추가, 갱신, 제거하거나 사용 중단으로 만들려면 이곳을 살펴보세요.
- **사용자 안내서:** scikit-learn에 구현된 알고리즘에 관한 더 자세한 정보를 제공하며, 일반적으로 루트 [doc/](https://github.com/scikit-learn/scikit-learn/tree/main/doc) 디렉터리와 [doc/modules/](https://github.com/scikit-learn/scikit-learn/tree/main/doc/modules)에 있습니다.
- **예제:** scikit-learn 모듈의 사용법을 보여 주거나, 여러 알고리즘을 비교하거나, 그 해석을 논의하는 등의 완전한 코드 예제를 제공합니다. 예제는 [examples/](https://github.com/scikit-learn/scikit-learn/tree/main/examples)에 있습니다.
- **그 밖의 reStructuredText 문서:** 다른 여러 유용한 정보(예: [기여하기](#contributing) 안내서)를 제공하며 [doc/](https://github.com/scikit-learn/scikit-learn/tree/main/doc)에 있습니다.

독스트링 작성 지침

- `pytest`를 사용해 독스트링을 테스트할 수 있습니다. 예를 들어 `RandomForestClassifier`의 독스트링을 수정했다면, 다음 명령으로 독스트링이 규칙을 지키는지 테스트할 수 있습니다.

  ```console
  $ pytest --doctest-modules sklearn/ensemble/_forest.py -k RandomForestClassifier
  ```
- 절의 올바른 순서는 Parameters, Returns, See Also, Notes, Examples입니다. 가능한 다른 절에 관한 정보는 [numpydoc 문서](https://numpydoc.readthedocs.io/en/latest/format.html#sections)를 참고하세요.
- 매개변수와 어트리뷰트를 문서화할 때 참고할 수 있는 올바른 형식의 예는 다음과 같습니다.

  ```text
  n_clusters : int, default=3
      The number of clusters detected by the algorithm.

  some_param : {"hello", "goodbye"}, bool or int, default=True
      The parameter description goes here, which can be either a string
      literal (either `hello` or `goodbye`), a bool, or an int. The default
      value is True.

  array_parameter : {array-like, sparse matrix} of shape (n_samples, n_features) \
      or (n_samples,)
      This parameter accepts data in either of the mentioned forms, with one
      of the mentioned shapes. The default value is `np.ones(shape=(n_samples,))`.

  list_param : list of int

  typed_ndarray : ndarray of shape (n_samples,), dtype=np.int32

  sample_weight : array-like of shape (n_samples,), default=None

  multioutput_array : ndarray of shape (n_samples, n_classes) or list of such arrays
  ```

  일반적으로 다음을 염두에 두세요.

  - Python 기본 타입을 사용합니다. (`boolean` 대신 `bool`)
  - 형상을 정의할 때는 괄호를 사용합니다: `array-like of shape (n_samples,)` 또는 `array-like of shape (n_samples, n_features)`
  - 여러 옵션이 있는 문자열에는 중괄호를 사용합니다: `input: {'log', 'squared', 'multinomial'}`
  - 1차원 또는 2차원 데이터는 `{array-like, ndarray, sparse matrix, dataframe}`의 부분집합일 수 있습니다. `array-like`는 `list`일 수도 있지만, `ndarray`는 명시적으로 `numpy.ndarray`만을 뜻합니다.
  - 열 이름처럼 “프레임과 유사한” 특징을 사용할 때는 `dataframe`을 명시합니다.
  - 리스트의 데이터 타입을 지정할 때는 `of`를 구분자로 사용합니다: `list of int`. 매개변수가 형상 및/또는 데이터 타입에 관한 세부 정보가 있는 배열과 그런 배열의 리스트를 모두 지원하면 `array-like of shape (n_samples,) or list of such arrays` 같은 표현을 사용할 수 있습니다.
  - ndarray의 dtype을 지정할 때는 형상을 정의한 뒤에 `dtype=np.int32` 등을 사용합니다: `ndarray of shape (n_samples,), dtype=np.int32`. 여러 dtype을 집합으로 지정할 수 있습니다: `array-like of shape (n_samples,), dtype={np.float64, np.float32}`. 임의의 정밀도를 언급하려면 Python dtype `int`와 `float`가 아니라 `integral`과 `floating`을 사용합니다. `int`와 `floating`을 모두 지원하면 dtype을 지정할 필요가 없습니다.
  - 기본값이 `None`이면 `None`은 끝에 `default=None`으로만 지정하면 됩니다. 매개변수나 어트리뷰트가 `None`이라는 것이 무엇을 뜻하는지 독스트링에 꼭 포함하세요.
- 관련 클래스/함수의 독스트링에 “See Also”를 추가합니다.
- 독스트링의 “See Also”는 참조마다 한 줄이어야 하며, 쌍점과 설명을 붙입니다. 예:

  ```text
  See Also
  --------
  SelectKBest : Select features based on the k highest scores.
  SelectFpr : Select features based on a false positive rate test.
  ```
- “Notes” 절은 선택 사항입니다. 함수/클래스/클래스 메서드/메서드의 특정 동작에 관한 정보를 제공하기 위한 것입니다.
- 어트리뷰트에도 `Note`를 추가할 수 있지만, 이 경우 `.. rubric:: Note` 지시어를 사용해야 합니다.
- 사용 방법을 보여 주기 위해 “Example” 절에 코드 **조각** 을 한두 개 추가합니다. 코드는 그대로 실행할 수 있어야 합니다. 즉 필요한 모든 임포트를 포함해야 합니다. 이 절은 최대한 짧게 유지하세요.

사용자 안내서와 그 밖의 reStructuredText 문서 작성 지침

수학적 세부 사항과 알고리즘 세부 사항 사이에서 적절한 균형을 유지하고, 알고리즘이 무엇을 하는지 독자에게 직관을 주는 것이 중요합니다.

- 알고리즘/코드가 데이터에 무엇을 하는지에 관한 간결하고 대략적인 설명으로 시작합니다.
- 기능의 유용성과 권장하는 적용 방법을 강조합니다. “경험칙”은 컴퓨터에 크게 의존할 수 있으므로, 사용할 수 있다면 알고리즘의 복잡도(\(O\left(g\left(n\right)\right)\))를 포함하는 것을 고려하세요. 그런 복잡도를 사용할 수 없을 때만 대신 경험칙을 제공할 수 있습니다.
- 직관을 제공하기 위해 (예제에서 생성한) 관련 그림을 넣습니다.
- 기능의 사용법을 보여 주는 짧은 코드 예제를 한두 개 포함합니다.
- 필요한 수학 방정식을 소개하고 이어서 참고 문헌을 제시합니다. 수학적인 측면을 뒤로 미루면, 기반이 되는 원리보다 기능의 실질적인 의미를 이해하는 데 주로 관심이 있는 사용자가 문서에 더 쉽게 접근할 수 있습니다.
- reStructuredText(`.rst`) 파일을 편집할 때는 가능하면 한 줄의 길이를 88자 미만으로 유지하세요(링크와 표는 예외입니다).
- scikit-learn reStructuredText 파일에서는 텍스트를 감싸는 단일 백틱과 이중 백틱이 모두 인라인 리터럴로 렌더링됩니다(예: `list`처럼 코드에 자주 사용됩니다). 이는 우리가 설정한 특정 구성 때문입니다. 요즘은 단일 백틱을 사용해야 합니다.
- 정보가 너무 많으면 사용자가 관심 있는 내용에 접근하기 어렵습니다. 다음 문법을 사용해 드롭다운으로 정리하세요.

  ```rst
  .. dropdown:: Dropdown title

    Dropdown content.
  ```

  위 코드 조각은 다음과 같은 드롭다운이 됩니다.

  드롭다운 제목

  드롭다운 내용.
- 드롭다운을 사용해 기본적으로 숨길 수 있는 정보는 다음과 같습니다.

  - `References`, `Properties` 등 계층이 낮은 절(예를 들어 [검출 오류 절충(DET)](../modules/model_evaluation.md#det-curve)의 하위 절 참고)
  - 깊이 있는 수학적 세부 사항
  - 특정 사용 사례에 관한 서술
  - 일반적으로, 주어진 도구의 실용적인 측면을 넘어서려는 사용자만 관심을 가질 만한 서술
- 낮은 수준의 절인 `Examples`에는 드롭다운을 사용하지 마세요. 모든 사용자에게 계속 보여야 하기 때문입니다. `Examples` 절은 본 설명 바로 다음에 오게 하고, 그 사이에 접힌 절을 최대한 적게 두세요.
- 드롭다운은 상호 참조를 깨뜨린다는 점에 유의하세요. 합리적이라면 참조를 언급하는 텍스트와 함께 참조도 숨기세요. 그렇지 않으면 드롭다운을 사용하지 마세요.

참고 문헌 작성 지침

- 참고 문헌에 [arxiv](https://arxiv.org/) 또는 [디지털 객체 식별자(DOI)](https://www.doi.org/) 식별 번호가 있으면 sphinx 지시어 `:arxiv:` 또는 `:doi:`를 사용합니다. 예를 들어 [스펙트럼 군집화 그래프](../modules/clustering.md#spectral-clustering-graph)의 참고 문헌을 참고하세요.
- 독스트링의 “References” 절은 [`sklearn.metrics.silhouette_score`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.silhouette_score.html#sklearn.metrics.silhouette_score "(sklref에서)")를 예로 참고하세요.
- scikit-learn 문서의 다른 페이지를 상호 참조하려면 reStructuredText의 상호 참조 문법을 사용합니다.

  - **절:** 문서의 임의의 절로 링크하려면 참조 레이블을 사용합니다([Sphinx 문서](https://www.sphinx-doc.org/en/master/usage/restructuredtext/roles.html#ref-role) 참고). 예:

    ```rst
    .. _my-section:

    My section
    ----------

    This is the text of the section.

    To refer to itself use :ref:`my-section`.
    ```

    기존 sphinx 참조 레이블은 수정하면 안 됩니다. 기존 상호 참조와 scikit-learn 문서의 특정 절을 가리키는 외부 링크가 깨지기 때문입니다.
  - **용어집:** [일반 용어 및 API 요소 용어집](../glossary.md#glossary)의 용어로 링크하기:

    ```rst
    :term:`cross_validation`
    ```
  - **함수:** 함수의 문서로 링크하려면 함수의 전체 임포트 경로를 사용합니다.

    ```rst
    :func:`~sklearn.model_selection.cross_val_score`
    ```

    하지만 문서의 위쪽에 `.. currentmodule::` 지시어가 있으면, 지정된 현재 모듈 다음에 오는 함수 경로만 사용하면 됩니다. 예:

    ```rst
    .. currentmodule:: sklearn.model_selection

    :func:`cross_val_score`
    ```
  - **클래스:** 클래스의 문서로 링크하려면, 문서의 위쪽에 `.. currentmodule::` 지시어가 있는 경우(위 참고)가 아니면 클래스의 전체 임포트 경로를 사용합니다.

    ```rst
    :class:`~sklearn.preprocessing.StandardScaler`
    ```

어떤 텍스트 편집기로든 문서를 편집한 다음 [문서 빌드하기](#building-documentation)에 따라 HTML 출력을 생성할 수 있습니다. 결과 HTML 파일은 `_build/html/`에 놓이며, 로컬 `_build/html/index.html` 파일을 열거나 로컬 서버를 실행해 웹 브라우저에서 볼 수 있습니다.

```console
$ python -m http.server -d _build/html
```

### 문서 빌드하기

**풀 리퀘스트를 제출하기 전에 문서를 로컬에서 빌드해 수정 사항이 새로운 sphinx 경고를 일으켰는지 확인하고, 있다면 고치도록 하세요.**

먼저 개발 버전을 [올바르게 설치](development_setup.md#setup-development-environment)했는지 확인하세요. 그 위에 문서를 빌드하려면 몇 가지 추가 패키지를 설치해야 합니다.

```console
$ pip install sphinx sphinx-gallery numpydoc matplotlib Pillow pandas \
            polars scikit-image packaging seaborn \
            sphinxext-opengraph sphinx-copybutton plotly pooch \
            pydata-sphinx-theme sphinx-design \
            sphinx-remove-toctrees
```

문서를 빌드하려면 `doc` 폴더에 있어야 합니다.

```console
$ cd doc
```

대부분의 경우 예제 갤러리 없이 웹사이트만 생성하면 됩니다.

```console
$ make
```

문서는 `_build/html/stable` 디렉터리에 생성되며, 로컬 `_build/html/stable/index.html` 파일을 여는 등의 방법으로 웹 브라우저에서 볼 수 있습니다. 예제 갤러리도 생성하려면 다음을 사용합니다.

```console
$ make html
```

이렇게 하면 모든 예제가 실행되며 시간이 좀 걸립니다. 파일 이름을 기준으로 일부 예제만 실행할 수도 있습니다. 다음은 파일 이름에 `plot_calibration`이 포함된 모든 예제를 실행하는 방법입니다.

```console
$ EXAMPLES_PATTERN="plot_calibration" make html
```

더 고급 사용 사례에는 정규 표현식을 사용할 수 있습니다.

오프라인 환경에서 문서를 보려면 환경 변수 `NO_MATHJAX=1`을 설정하세요. PDF 설명서를 빌드하려면 다음을 실행합니다.

```console
$ make latexpdf
```

Sphinx 버전

최대한 많은 Sphinx 버전에서 문서가 빌드되도록 최선을 다하지만, 버전마다 동작이 조금씩 다른 경향이 있습니다. 최상의 결과를 얻으려면 CircleCI에서 사용한 것과 같은 버전을 사용해야 합니다. 정확한 버전은 이 [GitHub 검색](https://github.com/search?q=repo%3Ascikit-learn%2Fscikit-learn+%2F%5C%2Fsphinx-%5B0-9.%5D%2B%2F+path%3Abuild_tools%2Fcircle%2Fdoc_linux-64_conda.lock&type=code)에서 확인하세요.

### GitHub Actions에서 생성된 문서

풀 리퀘스트에서 문서를 변경하면 GitHub Actions가 자동으로 문서를 빌드합니다. GitHub Actions가 생성한 문서를 보려면 PR 페이지 맨 아래로 가서 “Check the rendered docs here!” 항목을 찾아 옆에 있는 ‘details’를 클릭하면 됩니다.

![../../../../scikit-learn/_images/generated-doc-ci.png.webp](../../../scikit-learn/_images/generated-doc-ci.png.webp)

## 테스트와 테스트 커버리지 개선

고품질 [단위 테스트](https://en.wikipedia.org/wiki/Unit_testing)는 scikit-learn 개발 과정의 초석입니다. 이를 위해 [pytest](https://docs.pytest.org) 패키지를 사용합니다.

테스트는 알맞은 이름이 붙은 함수로 `tests` 하위 디렉터리에 있으며, 알고리즘의 유효성과 코드의 여러 옵션을 확인합니다.

전체 테스트 모음은 `pytest`로 실행할 수 있으며 대략 10~20분 정도 걸립니다. 변경 사항과 관련된 테스트만 실행해도 충분한 경우가 많습니다. 예를 들어 `sklearn/linear_model/_logistic.py`에서 무언가를 변경했다면 보통 다음 명령을 실행하는 것으로 충분합니다.

- `pytest sklearn/linear_model/_logistic.py`: doctest 예제가 올바른지 확인합니다.
- `pytest sklearn/linear_model/tests/test_logistic.py`: 해당 파일에 특화된 테스트를 실행합니다.
- `pytest sklearn/linear_model`: [`linear_model`](https://scikit-learn.org/stable/api/sklearn.linear_model.html#module-sklearn.linear_model "(sklref에서)") 모듈 전체를 테스트합니다.
- `pytest doc/modules/linear_model.rst`: 사용자 안내서의 예제가 올바른지 확인합니다.
- `pytest sklearn/tests/test_common.py -k LogisticRegression`: 모든 추정기 검사를 실행합니다(변경한 추정기가 `LogisticRegression`이라면 그 추정기에 대해서만).

실패하는 다른 테스트가 있을 수 있지만 CI가 잡아내므로 전체 테스트 모음을 로컬에서 실행할 필요는 없습니다. `pytest`를 효율적으로 사용하는 방법에 관한 지침은 [유용한 pytest 별칭과 플래그](tips.md#pytest-tips)를 참고하세요.

matplotlib 관련 테스트 작성하기

테스트 픽스처는 테스트 집합이 적절한 초기화와 정리를 거쳐 실행되도록 보장합니다. scikit-learn 테스트 모음에는 `matplotlib`과 함께 사용할 수 있는 `pyplot` 픽스처가 구현되어 있습니다.

테스트 함수가 `matplotlib`을 다룰 때는 `pyplot` 픽스처를 사용해야 합니다. `matplotlib`은 소프트 의존성이며 필수가 아닙니다. 이 픽스처는 `matplotlib`이 설치되어 있지 않으면 테스트를 건너뛰는 일을 맡습니다. 또한 테스트 중에 만들어진 그림은 테스트 함수가 실행되고 나면 자동으로 닫힙니다.

테스트 함수에서 이 픽스처를 사용하려면 인수로 전달해야 합니다:

```python
def test_requiring_mpl_fixture(pyplot):
    # you can now safely use matplotlib
```

테스트 커버리지를 개선하는 작업 흐름

코드 커버리지를 테스트하려면 `pytest` 외에 [coverage](https://pypi.org/project/coverage/) 패키지도 설치해야 합니다.

1. `pytest --cov sklearn /path/to/tests`를 실행합니다. 출력에는 각 파일에서 테스트되지 않은 줄 번호가 나열됩니다.
2. 어떤 줄이 테스트되지 않았는지 보면서 쉽게 할 수 있는 것을 찾아, 그 줄을 위한 테스트를 작성하거나 기존 테스트를 고칩니다.
3. 반복합니다.

## 성능 모니터링하기

*이 절은* [pandas 문서](https://pandas.pydata.org/docs/development/contributing_codebase.html#running-the-performance-test-suite)*에서 많은 영감을 받았습니다.*

기존 코드베이스에 대한 변경을 제안할 때는 성능 회귀를 일으키지 않는지 확인하는 것이 중요합니다. scikit-learn은 [asv 벤치마크](https://github.com/airspeed-velocity/asv)를 사용해 일반적인 추정기와 함수 일부의 성능을 모니터링합니다. 이 벤치마크는 [scikit-learn 벤치마크 페이지](https://scikit-learn.org/scikit-learn-benchmarks)에서 볼 수 있습니다. 해당 벤치마크 모음은 `asv_benchmarks/` 디렉터리에 있습니다.

asv의 모든 기능을 사용하려면 `conda` 또는 `virtualenv`가 필요합니다. 자세한 내용은 [asv 설치 웹페이지](https://asv.readthedocs.io/en/latest/installing.html)를 확인하세요.

먼저 asv의 개발 버전을 설치해야 합니다.

```console
$ pip install git+https://github.com/airspeed-velocity/asv
```

그리고 `asv_benchmarks/`로 디렉터리를 변경합니다.

```console
$ cd asv_benchmarks
```

벤치마크 모음은 scikit-learn의 로컬 복제본을 대상으로 실행하도록 설정되어 있습니다. 최신 상태인지 확인하세요.

```console
$ git fetch upstream
```

벤치마크 모음에서 벤치마크는 scikit-learn과 같은 구조로 구성되어 있습니다. 예를 들어 `upstream/main`과 작업 중인 브랜치 사이에서 특정 추정기의 성능을 비교할 수 있습니다.

```console
$ asv continuous -b LogisticRegression upstream/main HEAD
```

이 명령은 기본적으로 conda를 사용해 벤치마크 환경을 만듭니다. 대신 virtualenv를 사용하려면 `-E` 플래그를 사용합니다.

```console
$ asv continuous -E virtualenv -b LogisticRegression upstream/main HEAD
```

벤치마크할 모듈 전체를 지정할 수도 있습니다.

```console
$ asv continuous -b linear_model upstream/main HEAD
```

`HEAD`를 아무 로컬 브랜치로 바꿀 수 있습니다. 기본적으로 10% 이상 변한 벤치마크만 보고합니다. 이 비율은 `-f` 플래그로 제어할 수 있습니다.

전체 벤치마크 모음을 실행하려면 `-b` 플래그를 빼면 됩니다.

```console
$ asv continuous upstream/main HEAD
```

하지만 최대 두 시간이 걸릴 수 있습니다. `-b` 플래그는 실행할 벤치마크의 더 복잡한 부분집합을 지정하는 정규 표현식도 받습니다.

다른 브랜치와 비교하지 않고 벤치마크를 실행하려면 `run` 명령을 사용합니다.

```console
$ asv run -b linear_model HEAD^!
```

현재 Python 환경에 이미 설치된 scikit-learn 버전을 사용해 벤치마크 모음을 실행할 수도 있습니다.

```console
$ asv run --python=same
```

벤치마크를 실행할 때마다 새 환경을 만들지 않아도 되므로, scikit-learn을 편집 가능한 모드로 설치했을 때 특히 유용합니다. 기존 설치를 사용할 때는 기본적으로 결과가 저장되지 않습니다. 결과를 저장하려면 커밋 해시를 지정해야 합니다.

```console
$ asv run --python=same --set-commit-hash=<commit hash>
```

벤치마크는 컴퓨터, 환경, 커밋별로 저장되고 정리됩니다. 저장된 모든 벤치마크의 목록을 보려면:

```console
$ asv show
```

그리고 특정 실행의 보고서를 보려면:

```console
$ asv show <commit hash>
```

작업 중인 풀 리퀘스트의 벤치마크를 실행했다면 결과를 github에 보고해 주세요.

벤치마크 모음은 `benchmarks/config.json` 설정 파일에서 설정할 수 있는 추가 옵션을 지원합니다. 예를 들어 `n_jobs` 매개변수에 대해 제공된 값 목록으로 벤치마크를 실행할 수 있습니다.

벤치마크를 작성하는 방법과 asv를 사용하는 방법에 관한 자세한 내용은 [asv 문서](https://asv.readthedocs.io/en/latest/index.html)에서 볼 수 있습니다.

## 이슈 트래커 태그

[GitHub 이슈 트래커](https://github.com/scikit-learn/scikit-learn/issues)의 모든 이슈와 풀 리퀘스트에는 다음 태그 중 (적어도) 하나가 있어야 합니다.

**Bug:**
  분명히 일어나면 안 되는 일이 일어나고 있습니다. 추정기의 잘못된 결과와 예기치 않은 오류가 여기에 해당합니다.

**Enhancement:**
  성능, 사용성, 일관성을 개선합니다.

**문서:**
  빠져 있거나 잘못되었거나 수준에 미치지 못하는 문서와 예제입니다.

**New Feature:**
  기능 요청과 새 기능을 구현하는 풀 리퀘스트입니다.

새로운 기여자를 돕는 태그가 네 가지 더 있습니다.

**Good first issue:**
  이 이슈는 scikit-learn에 처음 기여하기에 이상적입니다. 설명이 명확하지 않으면 도움을 요청하세요. 이미 scikit-learn에 기여한 적이 있다면 대신 Easy 이슈를 살펴보세요.

**Easy:**
  이 이슈는 사전 경험이 많지 않아도 다룰 수 있습니다.

**Moderate:**
  머신러닝이나 패키지에 관한 지식이 어느 정도 필요할 수 있지만, 프로젝트를 처음 접하는 사람도 접근할 수 있습니다.

**Help wanted:**
  이 태그는 현재 기여자가 없는 이슈나 작업을 이어받을 다른 기여자가 필요한 PR을 표시합니다. 이런 이슈는 난이도가 다양하며 새로운 기여자가 접근하기 어려울 수도 있습니다. 기여자가 필요한 모든 이슈에 이 태그가 있는 것은 아닙니다.

## 하위 호환성 유지하기

### 사용 중단

공개적으로 접근할 수 있는 클래스, 함수, 메서드, 어트리뷰트 또는 매개변수의 이름을 바꾸더라도, 두 번의 릴리스 동안은 이전 이름을 계속 지원하며 이전 이름을 호출하거나 전달하거나 접근할 때 사용 중단 경고를 냅니다.

클래스나 함수를 사용 중단으로 만들기

함수 `zero_one`의 이름을 `zero_one_loss`로 바꾼다고 가정하면, `zero_one`에 데코레이터 [`utils.deprecated`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.deprecated.html#sklearn.utils.deprecated "(sklref에서)")를 추가하고 그 함수에서 `zero_one_loss`를 호출합니다:

```python
from sklearn.utils import deprecated

def zero_one_loss(y_true, y_pred, normalize=True):
    # actual implementation
    pass

@deprecated(
    "Function `zero_one` was renamed to `zero_one_loss` in 0.13 and will be "
    "removed in 0.15. Default behavior is changed from `normalize=False` to "
    "`normalize=True`"
)
def zero_one(y_true, y_pred, normalize=False):
    return zero_one_loss(y_true, y_pred, normalize)
```

[API Reference](https://scikit-learn.org/stable/api/index.html#api-ref)에 변경 사항을 반영하려면 `doc/api_reference.py` 파일에서 `zero_one`을 `API_REFERENCE`에서 `DEPRECATED_API_REFERENCE`로 옮기고, `zero_one_loss`를 `API_REFERENCE`에 추가해야 합니다.

어트리뷰트나 메서드를 사용 중단으로 만들기

어트리뷰트나 메서드를 사용 중단으로 만들려면 프로퍼티에 데코레이터 [`deprecated`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.deprecated.html#sklearn.utils.deprecated "(sklref에서)")를 사용합니다. `property` 데코레이터가 있다면 독스트링이 올바르게 렌더링되도록 [`deprecated`](https://scikit-learn.org/stable/modules/generated/sklearn.utils.deprecated.html#sklearn.utils.deprecated "(sklref에서)") 데코레이터를 그 앞에 두어야 한다는 점에 유의하세요. 예를 들어 `labels_` 어트리뷰트의 이름을 `classes_`로 바꾸는 것은 다음과 같이 할 수 있습니다:

```python
@deprecated(
    "Attribute `labels_` was deprecated in 0.13 and will be removed in 0.15. Use "
    "`classes_` instead"
)
@property
def labels_(self):
    return self.classes_
```

매개변수를 사용 중단으로 만들기

매개변수를 사용 중단으로 만들어야 한다면 `FutureWarning` 경고를 직접 발생시켜야 합니다. 다음 예제에서 `k`는 사용 중단되고 n_clusters로 이름이 바뀝니다:

```python
import warnings

def example_function(n_clusters=8, k="deprecated"):
    if k != "deprecated":
        warnings.warn(
            "`k` was renamed to `n_clusters` in 0.13 and will be removed in 0.15",
            FutureWarning,
        )
        n_clusters = k
```

변경이 클래스에 있을 때는 `fit`에서 검증하고 경고를 발생시킵니다:

```python
import warnings

class ExampleEstimator(BaseEstimator):
    def __init__(self, n_clusters=8, k='deprecated'):
        self.n_clusters = n_clusters
        self.k = k

    def fit(self, X, y):
        if self.k != "deprecated":
            warnings.warn(
                "`k` was renamed to `n_clusters` in 0.13 and will be removed in 0.15.",
                FutureWarning,
            )
            self._n_clusters = self.k
        else:
            self._n_clusters = self.n_clusters
```

이 예제에서처럼 경고 메시지에는 항상 사용 중단이 일어난 버전과 이전 동작이 제거될 버전을 모두 제시해야 합니다. 사용 중단이 0.x-dev 버전에서 일어났다면, 사용자가 코드를 새 동작에 맞게 바꿀 시간이 충분하도록 메시지에는 사용 중단이 0.x 버전에서 일어났고 제거는 0.(x+2)에서 이루어진다고 적어야 합니다. 예를 들어 사용 중단이 0.18-dev 버전에서 일어났다면, 메시지에는 0.18 버전에서 일어났고 이전 동작은 0.20 버전에서 제거된다고 적어야 합니다.

경고 메시지에는 변경에 관한 간단한 설명도 포함하고 사용자에게 대안을 알려 주어야 합니다.

또한 독스트링에도 사용 중단 참고를 추가해, 위에서 설명한 사용 중단 경고와 같은 정보를 다시 알려야 합니다. `.. deprecated::` 지시어를 사용하세요.

```rst
.. deprecated:: 0.13
   ``k`` was renamed to ``n_clusters`` in version 0.13 and will be removed
   in 0.15.
```

게다가 사용 중단에는 해당하는 경우에 경고가 발생하고 다른 경우에는 발생하지 않는지 확인하는 테스트가 필요합니다. 다른 모든 테스트에서는 (예를 들어 `@pytest.mark.filterwarnings`를 사용해) 경고를 잡아야 하며, 예제에는 경고가 없어야 합니다.

### 매개변수의 기본값 변경하기

매개변수의 기본값을 변경해야 한다면, 기본값을 특정 값(예: `"warn"`)으로 바꾸고 사용자가 기본값을 사용할 때 `FutureWarning`을 발생시키세요. 다음 예제는 현재 버전이 0.20이고 `n_clusters`의 기본값을 5(0.20의 이전 기본값)에서 10(0.22의 새 기본값)으로 변경한다고 가정합니다:

```python
import warnings

def example_function(n_clusters="warn"):
    if n_clusters == "warn":
        warnings.warn(
            "The default value of `n_clusters` will change from 5 to 10 in 0.22.",
            FutureWarning,
        )
        n_clusters = 5
```

변경이 클래스에 있을 때는 `fit`에서 검증하고 경고를 발생시킵니다:

```python
import warnings

class ExampleEstimator:
    def __init__(self, n_clusters="warn"):
        self.n_clusters = n_clusters

    def fit(self, X, y):
        if self.n_clusters == "warn":
            warnings.warn(
                "The default value of `n_clusters` will change from 5 to 10 in 0.22.",
                FutureWarning,
            )
            self._n_clusters = 5
```

사용 중단과 마찬가지로 경고 메시지에는 항상 변경이 일어난 버전과 이전 동작이 제거될 버전을 모두 제시해야 합니다.

독스트링의 매개변수 설명도 그에 맞게 갱신해야 합니다. 이전 기본값과 새 기본값, 그리고 변경이 적용될 버전을 담은 `versionchanged` 지시어를 추가하세요.

```rst
.. versionchanged:: 0.22
   The default value for `n_clusters` will change from 5 to 10 in version 0.22.
```

마지막으로, 해당하는 경우에 경고가 발생하고 다른 경우에는 발생하지 않는지 확인하는 테스트가 필요합니다. 다른 모든 테스트에서는 (예를 들어 `@pytest.mark.filterwarnings`를 사용해) 경고를 잡아야 하며, 예제에는 경고가 없어야 합니다.

## 코드 리뷰 지침

프로젝트에 PR로 기여된 코드를 리뷰하는 것은 scikit-learn 개발의 핵심 요소입니다. 누구나 다른 개발자의 코드를 리뷰하기 시작하기를 권장합니다. 코드 리뷰 과정은 관련된 모든 사람에게 매우 교육적인 경우가 많습니다. 자신이 사용하고 싶은 기능이라면 PR이 자신의 요구를 충족하는지 비판적으로 답할 수 있으므로 특히 적합합니다. 각 풀 리퀘스트는 핵심 개발자 두 명의 승인을 받아야 하지만, 피드백을 제공하면 이 과정을 앞당길 수 있습니다.

참고

객관적인 개선과 주관적인 사소한 지적의 차이가 항상 분명한 것은 아닙니다. 리뷰어는 코드 리뷰의 주된 목적이 프로젝트의 위험을 줄이는 것임을 기억해야 합니다. 코드를 리뷰할 때는 버그 수정, 사용 중단 또는 철회가 필요할 수 있는 상황을 막는 것을 목표로 해야 합니다. 문서에 관해서는, 오타와 문법 문제, 모호함의 해소는 즉시 처리하는 것이 좋습니다.

모든 코드 리뷰에서 다뤄야 할 중요한 측면

다음은 높은 수준의 질문부터 더 자세한 체크리스트까지, 모든 코드 리뷰에서 다뤄야 할 몇 가지 중요한 측면입니다.

- 이것이 라이브러리에 들어가기를 원하나요? 사용될 가능성이 있나요? scikit-learn 사용자로서 이 변경이 마음에 들고 사용할 생각이 있나요? scikit-learn의 범위에 속하나요? 새 기능의 유지 관리 비용이 그 이점만큼의 가치가 있나요?
- 코드가 scikit-learn의 API와 일관되나요? 공개 함수/클래스/매개변수의 이름이 알맞고 직관적으로 설계되었나요?
- 모든 공개 함수/클래스와 그 매개변수, 반환 타입, 저장된 어트리뷰트의 이름이 scikit-learn 관례를 따르고 명확하게 문서화되어 있나요?
- 새 기능이 사용자 안내서에 설명되고 예제로 제시되어 있나요?
- 모든 공개 함수/클래스가 테스트되었나요? 합리적인 범위의 매개변수, 그 값, 값의 타입, 조합이 테스트되었나요? 테스트가 코드가 올바른지, 즉 문서에 적힌 대로 동작하는지 검증하나요? 변경이 버그 수정이라면 비회귀 테스트가 포함되어 있나요? 이런 테스트는 수정이나 기능의 올바른 동작을 검증합니다. 이렇게 하면 이후 코드베이스를 수정해도 원하는 동작과 일관됨이 보장됩니다. 버그 수정의 경우 PR 시점에 비회귀 테스트가 `main` 브랜치의 코드베이스에서는 실패하고 PR의 코드에서는 통과해야 합니다.
- 지속적 통합 빌드에서 테스트가 통과하나요? 필요하다면 테스트가 실패한 이유를 기여자가 이해하도록 도와주세요.
- 테스트가 모든 코드 줄을 커버하나요(빌드 로그의 커버리지 보고서 참고)? 그렇지 않다면 커버되지 않은 줄은 타당한 예외인가요?
- 코드가 읽기 쉽고 중복이 적나요? 명확성이나 일관성을 위해 변수 이름을 개선해야 하나요? 주석을 추가해야 하나요? 도움이 되지 않거나 불필요한 주석을 제거해야 하나요?
- 관련 설정에서 훨씬 더 효율적으로 실행되도록 코드를 쉽게 다시 작성할 수 있나요?
- 코드가 이전 버전과 하위 호환되나요? (아니면 사용 중단 주기가 필요한가요?)
- 새 코드가 다른 라이브러리에 대한 의존성을 추가하나요? (받아들여질 가능성이 낮습니다)
- 문서가 올바르게 렌더링되고(자세한 내용은 [문서](#contribute-documentation) 절 참고) 그림이 유익한가요?

[리뷰용 표준 답글](tips.md#saved-replies)에는 리뷰어가 자주 할 만한 댓글이 있습니다.

의사소통 지침

열려 있는 풀 리퀘스트(PR)를 리뷰하는 것은 프로젝트를 진전시키는 데 도움이 됩니다. 코드베이스에 익숙해지는 좋은 방법이며, 기여자가 프로젝트에 계속 참여하도록 동기를 부여해야 합니다. [[1]](#id17)

- 좋든 나쁘든 모든 PR은 너그러움에서 나온 행동입니다. 긍정적인 댓글로 시작하면 작성자가 보람을 느끼는 데 도움이 되고, 이어지는 의견도 더 분명하게 전달될 수 있습니다. 여러분의 기분도 좋아질 수 있습니다.
- 가능하면 큰 문제부터 시작해 작성자가 이해받았다는 것을 알게 하세요. 곧바로 한 줄 한 줄 살펴보거나 곳곳에 있는 작은 문제부터 시작하고 싶은 유혹을 이겨 내세요.
- 완벽함이 좋은 것의 적이 되게 하지 마세요. [코드 리뷰 지침](#code-review)에 해당하지 않는 작은 제안을 많이 하고 있다면 다음 방법을 고려하세요.

  - 그런 제안을 제출하지 않습니다.
  - 기여자가 처리하지 않아도 괜찮다는 것을 알 수 있도록 앞에 “Nit”을 붙입니다.
  - 후속 PR에서 처리합니다. 예의상 원래 기여자에게 알려 주는 것이 좋습니다.
- 서두르지 말고, 시간을 들여 댓글을 명확하게 쓰고 제안의 근거를 밝히세요.
- 여러분은 프로젝트의 얼굴입니다. 누구에게나 힘든 날은 있으며, 그럴 때는 쉬어도 됩니다. 여유를 가지고 오프라인에 머물러 보세요.

[[1](#id16)]

numpy의 [의사소통 지침](https://numpy.org/devdocs/dev/reviewer_guidelines.html#communication-guidelines)을 바탕으로 수정했습니다.

## 기존 코드베이스 읽기

기존 코드베이스를 읽고 소화하는 것은 언제나 어려운 일이며, 익숙해지려면 시간과 경험이 필요합니다. 일반적으로 간단한 코드를 작성하려고 노력하지만, 프로젝트의 규모가 워낙 커서 처음에는 코드를 이해하는 것이 버겁게 느껴질 수 있습니다. 다음은 이 일을 더 쉽고 빠르게 하는 데 도움이 될 만한 팁의 목록입니다(순서에 특별한 의미는 없습니다).

- [scikit-learn 객체의 API](develop.md#api-overview)에 익숙해지세요. [fit](../glossary.md#term-fit), [predict](../glossary.md#term-predict), [transform](../glossary.md#term-transform) 등이 무엇에 사용되는지 이해하세요.
- 함수/클래스의 코드를 읽기 전에 먼저 독스트링을 훑어보고 각 매개변수/어트리뷰트가 무엇을 하는지 파악해 보세요. 잠시 멈추고 *내가 직접 해야 한다면 어떻게 할까?* 하고 생각해 보는 것도 도움이 될 수 있습니다.
- 가장 까다로운 일은 코드의 어느 부분이 관련 있고 어느 부분이 그렇지 않은지 구별하는 것인 경우가 많습니다. scikit-learn에서는 특히 [fit](../glossary.md#term-fit) 메서드의 시작 부분에서 입력 검사를 **아주 많이** 수행합니다. 때로는 코드의 아주 작은 부분만 실제 일을 합니다. 예를 들어 [`LinearRegression`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression "(sklref에서)")의 [`fit`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LinearRegression.html#sklearn.linear_model.LinearRegression.fit "(sklref에서)") 메서드를 보면, 찾고 있는 것은 단지 `scipy.linalg.lstsq` 호출일 수 있지만, 이 호출은 여러 줄의 입력 검사와 다양한 종류의 매개변수 처리 속에 묻혀 있습니다.
- [상속](https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming))을 사용하기 때문에 일부 메서드는 부모 클래스에 구현되어 있을 수 있습니다. 모든 추정기는 적어도 [`BaseEstimator`](https://scikit-learn.org/stable/modules/generated/sklearn.base.BaseEstimator.html#sklearn.base.BaseEstimator "(sklref에서)")를 상속하며, 추정기의 성격(분류기, 회귀기, 변환기 등)에 따라 기본 동작을 제공하는 `Mixin` 클래스(예: [`ClassifierMixin`](https://scikit-learn.org/stable/modules/generated/sklearn.base.ClassifierMixin.html#sklearn.base.ClassifierMixin "(sklref에서)"))도 상속합니다.
- 때로는 주어진 함수의 테스트를 읽으면 그 함수의 의도된 목적을 알 수 있습니다. `git grep`(아래 참고)을 사용하면 함수에 대해 작성된 모든 테스트를 찾을 수 있습니다. 특정 함수/클래스에 대한 테스트는 대부분 모듈의 `tests/` 폴더에 있습니다.
- 다음과 같은 코드를 자주 보게 됩니다: `out = Parallel(...)(delayed(some_function)(param) for param in some_iterable)`. 이 코드는 [Joblib](https://joblib.readthedocs.io/)을 사용해 `some_function`을 병렬로 실행합니다. 그러면 `out`은 각 호출에서 `some_function`이 반환한 값을 담은 이터러블이 됩니다.
- 빠른 코드를 작성하기 위해 [Cython](https://cython.org/)을 사용합니다. Cython 코드는 `.pyx`와 `.pxd` 파일에 있습니다. Cython 코드는 더 C와 비슷한 성격을 띱니다. 포인터를 사용하고 수동으로 메모리를 할당하는 등의 일을 합니다. 여기서는 C / C++에 관한 최소한의 경험이 사실상 필수입니다. 자세한 내용은 [Cython 모범 사례, 규칙, 지식](cython.md#cython)을 참고하세요.
- 도구에 능숙해지세요.

  - 이렇게 큰 프로젝트에서는 좋아하는 편집기나 IDE를 효율적으로 사용하는 것이 코드베이스를 소화하는 데 큰 도움이 됩니다. 함수/클래스/어트리뷰트의 정의로 빠르게 이동할(또는 *엿볼*) 수 있으면 큰 도움이 됩니다. 파일에서 주어진 이름이 사용되는 곳을 빠르게 볼 수 있는 것도 마찬가지입니다.
  - [Git](https://git-scm.com/book/en)에도 아주 유용한 내장 기능이 있습니다. `git blame`([설명서](https://git-scm.com/docs/git-blame)) 등을 사용해 시간이 지남에 따라 파일이 어떻게 변했는지 이해하는 것이 유용할 때가 많습니다. 이는 GitHub에서 직접 할 수도 있습니다. `git grep`([예제](https://git-scm.com/docs/git-grep#_examples))도 코드베이스에서 어떤 패턴(예: 함수 호출이나 변수)이 나타나는 모든 곳을 보는 데 매우 유용합니다.
- 코드 스타일을 `black`으로, 그다음 `ruff`로 옮긴 커밋을 무시하도록 `git blame`을 설정하세요.

  ```console
  $ git config blame.ignoreRevsFile .git-blame-ignore-revs
  ```

  자세한 내용은 [git blame을 망치지 않는 방법에 관한 black의 문서](https://black.readthedocs.io/en/stable/guides/introducing_black_to_your_project.html#avoiding-ruining-git-blame)에서 알아보세요.
