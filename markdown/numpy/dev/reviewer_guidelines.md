<!-- 원문: https://numpy.org/doc/stable/dev/reviewer_guidelines.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 검토자 지침

열려 있는 풀 리퀘스트(PR)를 검토하면 프로젝트를 앞으로 나아가게 하는 데 도움이 됩니다. 프로젝트 외부의 사람도 참여하기를 권장합니다. 코드베이스에 익숙해지는 훌륭한 방법입니다.

## 누가 검토자가 될 수 있나요?

검토는 NumPy 팀 외부에서도 할 수 있습니다. 도메인 전문가(예: *linalg*나 *fft*)나 다른 프로젝트 유지 관리자의 기여를 환영합니다. 검토하기 위해 NumPy 유지 관리자(PR을 병합할 권한이 있는 NumPy 팀 구성원)일 필요는 없습니다.

우리가 아직 여러분을 모른다면 풀 리퀘스트 검토를 시작하기 전에 [메일링 리스트나 Slack](https://numpy.org/community/)에서 자신을 소개하는 것을 고려해 보세요.

## 커뮤니케이션 지침

- 좋든 나쁘든 모든 PR은 너그러운 행위입니다. 긍정적인 의견으로 시작하면 작성자가 보람을 느끼는 데 도움이 되고, 이후의 의견이 더 분명하게 전달될 수 있습니다. 여러분도 기분이 좋아질 수 있습니다.
- 가능하면 큰 문제부터 시작해 작성자가 자신이 이해받았다는 것을 알게 하세요. 곧바로 한 줄씩 살펴보거나, 곳곳에 있는 사소한 문제로 시작하고 싶은 유혹을 이겨 내세요.
- 여러분은 프로젝트의 얼굴이며, NumPy는 얼마 전에 [어떤 프로젝트가 될지](https://numpy.org/code-of-conduct/) 결정했습니다. 개방적이고, 공감하며, 환영하고, 친근하며, 인내심 있는 프로젝트입니다. 기여자에게 [친절하세요](https://youtu.be/tzFWz5fiVKU?t=49m30s).
- 특히 문서에서는 완벽함이 좋은 것의 적이 되지 않게 하세요. 작은 제안을 많이 하거나 스타일이나 문법에 지나치게 까다롭게 굴고 있다면, 중요한 문제가 모두 해결되었을 때 현재 PR을 병합하는 것을 고려하세요. 그런 다음 (유지 관리자라면) 커밋을 직접 푸시하거나 후속 PR을 직접 여세요.
- 검토에서 답변을 작성하는 데 도움이 필요하다면 [검토용 표준 답변](#saved-replies)을 확인하세요.

## 검토자 체크리스트

- **모든 조건에서 의도한 동작이 명확한가요? 살펴볼 사항은 다음과 같습니다.**
    - 빈 배열이나 nan/inf 값 같은 예상하지 못한 입력에는 어떤 일이 일어나나요?
    - 축이나 형상 인수가 *int*나 *tuples*인지 테스트하나요?
    - 함수가 특이한 *dtypes*를 지원한다면 그 타입이 테스트되나요?
- 명확성이나 일관성을 위해 변수 이름을 개선해야 하나요?
- 주석을 추가해야 하나요, 아니면 도움이 되지 않거나 불필요한 주석을 제거해야 하나요?
- 문서가 [NumPy 지침](howto-docs.md#howto-document)을 따르나요? docstring의 형식이 올바른가요?
- 코드가 NumPy의 [스타일 지침](index.md#stylistic-guidelines)을 따르나요?
- 유지 관리자이고 PR 설명만으로 분명하지 않다면, 병합 메시지에 브랜치가 한 일에 대한 짧은 설명을 추가하세요. 이슈를 닫는 경우에는 “Closes gh-123”도 추가하세요. 여기서 123은 이슈 번호입니다.
- 코드 변경의 경우 최소 한 명의 유지 관리자(즉 커밋 권한이 있는 사람)가 풀 리퀘스트를 검토하고 승인해야 합니다. PR을 처음으로 검토했고 변경을 승인한다면 GitHub [검토 승인](https://help.github.com/articles/reviewing-changes-in-pull-requests/) 도구를 사용해 그렇게 표시하세요. PR이 간단하다면, 예를 들어 분명히 올바른 버그 수정이라면 바로 병합할 수 있습니다. 더 복잡하거나 공개 API를 변경한다면 다른 유지 관리자가 검토할 기회를 갖도록 최소 며칠 동안 열어 두세요.
- 이미 승인된 PR의 후속 검토자라면 새 PR과 같은 검토 방법을 사용하세요(더 큰 문제에 집중하고, 사소한 트집 몇 개만 추가하고 싶은 유혹을 이겨 내세요). 커밋 권한이 있고 더 이상의 검토가 필요 없다고 생각한다면 PR을 병합하세요.

### 유지 관리자용

- PR을 병합하기 전에 모든 자동화된 CI 테스트가 통과하는지, 그리고 [문서가](index.md#building-docs) 오류 없이 빌드되는지 확인하세요.
- 병합 충돌이 있다면 PR 제출자에게 [main에 리베이스](development_workflow.md#rebasing-on-main)하도록 요청하세요.
- 새 기능을 추가하거나 어떤 식으로든 복잡한 PR은 병합하기 전에 최소 하루나 이틀을 기다리세요. 그러면 코드가 들어가기 전에 다른 사람이 의견을 낼 기회를 갖습니다. 릴리스 노트에 추가하는 것을 고려하세요.
- 기여를 병합할 때 커미터는 그 기여가 NumPy의 [개발 과정 지침](index.md#guidelines)에 설명된 요구 사항을 충족하는지 확인할 책임이 있습니다. 또한 새 기능과 하위 호환성을 깨는 변경이 [numpy-discussion 메일링 리스트](https://mail.python.org/mailman/listinfo/numpy-discussion)에서 논의되었는지 확인하세요.
- 너무 어수선하다고 생각되는 PR의 커밋을 합치거나 커밋 메시지를 정리해도 괜찮습니다. 이때 원래 작성자의 이름을 유지하는 것을 기억하세요. 커밋 메시지가 [NumPy의 규칙](development_workflow.md#writing-the-commit-message)을 따르는지 확인하세요.
- PR을 거부하고 싶을 때, 매우 분명하다면 그냥 닫고 이유를 설명하면 됩니다. 그렇지 않다면 먼저 그 PR이 NumPy에 포함하기에 적합하지 않다고 생각하는 이유를 설명한 다음, 두 번째 커미터가 의견을 남기거나 닫게 하는 것이 좋습니다.
- PR 제출자가 6개월 동안 의견에 응답하지 않으면 “inactive” 태그를 붙여 해당 PR을 비활성 범주로 옮기세요. 이 시점에 유지 관리자가 PR을 닫을 수 있습니다. 해당 PR을 마무리하는 데 관심이 있다면 6개월을 기다리지 않고 언제든지 댓글로 알릴 수 있습니다.
- 병합하기 전에 작은 변경(예: 코드 스타일이나 문법 오류 수정)만 필요한 경우 유지 관리자가 PR을 마무리하는 것을 권장합니다. PR이 비활성 상태가 되면 유지 관리자가 더 큰 변경을 할 수 있습니다. PR은 기여자와 검토자의 협업이며, 때로는 직접 푸시하는 것이 끝내는 가장 좋은 방법이라는 점을 기억하세요.

### API 변경

앞에서 언급했듯이 대부분의 공개 API 변경은 미리, 그리고 많은 경우 더 넓은 대상과 함께(메일링 리스트나 심지어 NEP를 통해) 논의해야 합니다.

공개 C-API를 변경할 때는 NumPy C-API가 하위 호환되므로 모든 추가가 이전 버전과 ABI 호환되어야 한다는 점에 유의하세요. 그렇지 않다면 가드를 추가해야 합니다.

예를 들어 `PyUnicodeScalarObject` 구조체에는 다음이 들어 있습니다:

```python
#if NPY_FEATURE_VERSION >= NPY_1_20_API_VERSION
    char *buffer_fmt;
#endif
```

이는 `buffer_fmt` 필드가 NumPy 1.20에서 끝에 추가되었기 때문입니다(이전의 모든 필드는 ABI 호환을 유지했습니다). 마찬가지로 `numpy/_core/code_generators/numpy_api.py`의 API 테이블에 추가하는 모든 함수는 `MinVersion` 어노테이션을 사용해야 합니다. 예를 들면 다음과 같습니다:

```python
'PyDataMem_SetHandler':                 (304, MinVersion("1.22")),
```

헤더 전용 기능(예: 새 매크로)은 일반적으로 가드가 필요하지 않습니다.

### GitHub 작업 흐름

풀 리퀘스트를 검토할 때는 GitHub의 작업 흐름 추적 기능을 적절히 사용하세요.

- 검토를 마친 뒤 제출자에게 변경을 요청하고 싶다면 검토 상태를 “Changes requested.”로 변경하세요. GitHub의 PR 페이지, Files changed 탭, Review changes(오른쪽 상단의 버튼)에서 할 수 있습니다.
- 현재 상태에 만족한다면 풀 리퀘스트를 Approved로 표시하세요(Changes requested와 같은 방법). 또는 (유지 관리자의 경우) 병합할 준비가 되었다고 생각하면 풀 리퀘스트를 병합하세요.

풀 리퀘스트 코드의 사본을 자신의 머신에 체크아웃해 로컬에서 다뤄 보면 도움이 될 수 있습니다. PR 페이지 오른쪽 상단의 `Open with` 버튼을 클릭해 [GitHub CLI](https://docs.github.com/en/github/getting-started-with-github/github-cli)로 이 작업을 할 수 있습니다.

[개발 환경](development_environment.md#development-environment)이 설정되어 있다면 이제 코드를 빌드하고 테스트할 수 있습니다.

## 검토용 표준 답변

검토를 위해 다음 중 일부를 GitHub의 [저장된 답변](https://github.com/settings/replies/)에 저장해 두면 도움이 될 수 있습니다.

**사용법 질문**
  ```md
  You are asking a usage question. The issue tracker is for bugs and new features.
  I'm going to close this issue, feel free to ask for help via our [help channels](https://numpy.org/gethelp/).
  ```

**문서 업데이트를 환영합니다**
  ```md
  Please feel free to offer a pull request updating the documentation if you feel it could be improved.
  ```

**버그에 대한 독립적인 예제**
  ```md
  Please provide a [self-contained example code](https://stackoverflow.com/help/mcve), including imports and data (if possible), so that other contributors can just run it and reproduce your issue.
  Ideally your example code should be minimal.
  ```

**소프트웨어 버전**
  ````md
  To help diagnose your issue, please paste the output of:
  ```
  python -c 'import numpy; print(numpy.version.version)'
  ```
  Thanks.
  ````

**코드 블록**
  ```md
  Readability can be greatly improved if you [format](https://help.github.com/articles/creating-and-highlighting-code-blocks/) your code snippets and complete error messages appropriately.
  You can edit your issue descriptions and comments at any time to improve readability.
  This helps maintainers a lot. Thanks!
  ```

**코드에 링크하기**
  ```md
  For clarity's sake, you can link to code like [this](https://help.github.com/articles/creating-a-permanent-link-to-a-code-snippet/).
  ```

**더 나은 설명과 제목**
  ```md
  Please make the title of the PR more descriptive.
  The title will become the commit message when this is merged.
  You should state what issue (or PR) it fixes/resolves in the description using the syntax described [here](https://docs.github.com/en/github/managing-your-work-on-github/linking-a-pull-request-to-an-issue#linking-a-pull-request-to-an-issue-using-a-keyword).
  ```

**회귀 테스트 필요**
  ```md
  Please add a [non-regression test](https://en.wikipedia.org/wiki/Non-regression_testing) that would fail at main but pass in this PR.
  ```

**관련 없는 것은 변경하지 마세요**
  ```md
  Please do not change unrelated lines. It makes your contribution harder to review and may introduce merge conflicts to other pull requests.
  ```
