<!-- 원문: https://docs.astral.sh/ruff/rule-proposals/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# 린트 규칙 제안하기

규칙 제안은 간단한 이슈로 시작할 수 있습니다. 유지 관리자가 그 규칙이 Ruff에 추가하기 좋다고 생각하면, 규칙의 수용을 뒷받침하기 위해
아래에 설명된 단계를 채울 것을 제안하는 `needs-design` 레이블을 붙입니다. 이 정보 중 일부는 작동하는 규칙 구현이 있으면 더 쉽게
얻을 수 있으며, 최초 제안에 있을 필요는 없습니다.

Ruff의 새 린트 규칙 설계에는 다음 구성 요소가 포함되어야 합니다.

- [규칙 명명 규약](#rule-naming-convention)을 따르는 이름 제안

- [규칙 분류 지침](#rule-categorization-guidelines)을 따르는 범주 제안

- 다음 섹션이 있는 규칙 문서 초안:

    - "What it does": 규칙이 검사하는 내용에 대한 한 줄 설명

    - "Why is this bad?": 규칙이 지적하는 패턴과 그것이 실제 프로젝트에서 문제를 일으키는 이유에 대한 더 긴 설명

        `restriction` 린트의 경우 대신 "Why restrict this?"를 사용하는 것을 고려할 수 있습니다. 다른 곳에서 설명하듯이 이런 린트는
        본질적으로 "나쁜" 것이 아니라, 프로젝트가 일관성이나 다른 이유로 적용하기를 원하는 패턴을 강제하는 것일 수 있습니다.

    - "Example": 문제가 있는 코드를 보여 주는 코드 예시와 수정된 코드를 보여 주는 코드 블록

    일부 규칙은 추가 문서가 있으면 도움이 됩니다. 이 섹션들은 보통 구현 과정에서 나오며 설계 제안에서는 필수가 아닙니다. "Fix safety"와
    "Options" 섹션은 각각 안전하지 않은 수정이 있는 규칙과 설정에 의존하는 규칙에 필수이지만, 나머지는 전적으로 선택 사항입니다. 각
    제목을 `grep`하면 자주 사용되는 곳을 볼 수 있습니다.

    - "Known problems": 거짓 양성이나 거짓 음성 등 규칙의 알려진 한계
    - "Fix availability": 규칙에 일부 경우에만 자동 수정이 있다면 그 이유를 설명
    - "Fix safety": 규칙의 수정이 안전하지 않은 경우가 있다면 그 이유를 설명
    - "Options": 규칙이 구성 옵션에 의존한다면 그 옵션을 나열
    - "See also": 비슷하거나 함께 쓰면 좋은 다른 규칙이 있다면 나열
    - "References": Python이나 다른 문서에 대한 관련 외부 참조가 있다면 나열

    훌륭한 규칙 문서의 예로는 [`mutable-parameter-default` (`B006`)][b006],
    [`quoted-annotation` (`UP037`)][up037], [`used-dummy-variable` (`RUF052`)][ruf052]가 있습니다.

- 제안한 이름, 주 메시지, 수정 제목(해당하는 경우)이 포함된 진단 예시

    이것도 설계 제안에 필수는 아니지만 규칙에 대한 많은 유용한 정보를 간결하게 보여 주는 좋은 추가 사항입니다. 예:

    ```markdown
    my-new-rule: primary diagnostic message
     --> example.py:1:1
    1 | import math
      |        ^^^^
    help: fix title
    ```

    진단 범위(위에서 `^^^^`로 표시)를 선택할 때는 범위의 시작이 `noqa` 주석이 유효한 위치를 결정한다는 점도 고려하세요.

## 규칙 명명 규약

Clippy와 마찬가지로 Ruff의 규칙 이름은 억제 주석의 맥락에서처럼 "ignore ${rule}" 또는 "ignore ${rule} items"로 읽었을 때
문법적으로나 논리적으로 말이 되어야 합니다.

예를 들어 `AssertFalse`는 이 규약에 맞습니다. 이 규칙은 `assert False` 문을 지적하므로 억제 주석은 "ignore `assert False`"로
표현됩니다.

따라서 규칙 이름은 다음과 같아야 합니다.

- 선호되는 대안이 아니라 린트 대상이 되는 패턴을 강조합니다.
    예를 들어 `AssertFalse`는 `assert False` 문을 막습니다.

- 위반을 수정하는 방법에 대한 지시를 포함하지 _않습니다_. 그런 내용은 규칙 문서와 `fix_title`에 속합니다.

- `Disallow`나 `Banned`처럼 규약에 이미 함축된 불필요한 접두사를 포함하지 _않습니다_.

다른 린터의 규칙을 다시 구현할 때는 원래 규칙 이름을 유지하는 것보다 이 규약을 따르는 것을 우선합니다.

## 규칙 분류 지침

범주를 선택하는 것은 규칙 제안과 수용 과정에서 매우 중요한 부분입니다.
[Clippy 문서](https://rust-lang.github.io/rfcs/2476-clippy-uno.html#what-lints-belong-in-clippy)를 바꾸어 말하면, 규칙이
어떤 범주에도 맞지 않는다면 아마 Ruff에도 맞지 않을 것입니다. 각 범주에 대한 설명은
[규칙 범주 문서](linter.md#rule-categories)에서 찾을 수 있지만, 아래 흐름도는 범주를 쉽게 지정하도록 돕기 위한 것입니다.

```mermaid
---
config:
  flowchart:
    nodeSpacing: 20
    rankSpacing: 25
    padding: 8
  themeVariables:
    fontSize: 13px
---
flowchart TD
    A("Formatting or restriction?")
    A -->|Yes| B["Formatting · Restriction"]
    A -->|No| C("Too noisy or opinionated?")

    C -->|Yes| D["Pedantic"]
    C -->|No| E("Incorrect or deprecated?")

    E -->|Yes| F("Definitely wrong<br/>today?")
    F -->|Yes| G["Correctness"]
    F -->|No| H["Suspicious"]

    E -->|No| I("Primary improvement?")
    I -->|Simpler| J["Complexity"]
    I -->|Faster| K["Performance"]
    I -->|Idiomatic| L["Style"]
```

첫 번째 질문은 특수한 규칙 범주, 즉 코드의 시각적 표현과 관련된 것(`formatting`)과 특정 기능에 제한을 가하는
것(`restriction`)을 걸러냅니다. 여기서 "제한"은 모든 린트 규칙이 사용을 제한한다고 볼 수 있다는 넓은 의미가 아니라, 구체적으로
임의적이거나 심한 제한을 의미합니다. 제한 린트의 분명한 예는 기본적인 언어 기능을 전면적으로 금지하는 `assert` (`S101`)와
`print` (`T201`) 같은 규칙이지만, `restriction`에는 코드의 품질을 뚜렷하게 개선하지 않으면서 프로젝트별 규약을 강제하는
`invalid-todo-tag` (`TD001`) 같은 규칙도 포함될 수 있습니다.

이런 특수 범주 중 어느 것도 딱 맞지 않으면, 다음 질문은 규칙이 일반적으로 사용하기에 너무 시끄럽거나 주관이 강한지 판단하도록
요구합니다. 이는 다소 주관적이지만, [생태계 보고서](https://docs.astral.sh/ruff/contributing/#ecosystem-report)를 보면 실제
프로젝트에서 얼마나 많은 진단이 발생하는지 파악하는 데 도움이 됩니다. 진단이 많다고 해서 곧바로 규칙이 `pedantic`이 되는 것은
아니지만, 거짓 양성이 많거나 합리적인 Python 사용자가 동의하지 않을 진단이 많으면 그렇게 됩니다. 이는 규칙의 근본적인 동기보다
우선합니다. 예를 들어 그 외에는 `suspicious`인 패턴이나 잠재적인 `performance` 문제를 지적하지만 거짓 양성이 많거나 그다지
유용하지 않은 규칙은 여전히 `pedantic` 규칙입니다.

규칙이 지나치게 까다롭지 않다면, 다음으로 규칙의 의도를 고려합니다. 주된 목표가 잘못된 코드를 감지하는 것이라면 선택지는
`correctness`나 `suspicious`로 좁혀집니다. `correctness` 범주의 규칙은 일반적으로 구문 오류나 런타임 오류 같은 즉각적인
문제를 일으키거나, 사용자가 의도하지 않은 일을 조용히 수행하는 코드를 지적합니다. 마찬가지로 `suspicious` 린트도 같은 종류의 코드를
지적하지만, Ruff가 사용자의 의도를 확신할 수 없는 경우입니다. `suspicious` 규칙의 완벽한 예는
`mutable-parameter-default` (`B006`)입니다. 이 고전적인 함정은 거의 항상 실수이지만 경우에 따라 의도적일 수 있으며, 그때는
`noqa`나 `ruff: ignore` 주석을 사용해야 합니다. 이런 억제 주석은 `correctness` 린트에서는 사실상 절대 타당하지 않아야 하지만,
`suspicious` 린트에서는 괜찮습니다. `suspicious` 범주에는 오늘은 잘못되지 않았지만 앞으로 오류를 일으킬 사용 중단 사항도
포함됩니다.

흐름도의 마지막 갈래는 스타일 린트를 다룹니다. 이런 린트는 분류하기가 주관적일 수 있습니다. 코드를 더 단순하게 만드는 변경은 종종
코드를 더 빠르고 관용적으로 만들기도 하기 때문입니다. 따라서 이 질문은 _주된_ 개선 사항을 고려하도록 합니다. 주로 코드를 더 단순하게
만드는 규칙은 `complexity` 린트이고, 주로 코드를 더 빠르게 만들거나 메모리를 덜 쓰게 하는 규칙은 `performance` 린트이며, 주로
코드를 더 관용적으로 만드는 규칙은 `style`입니다.

## 기타 지침

이 단계를 따르면 일반적으로 규칙이 Ruff에 잘 맞는지 확인할 수 있습니다. 추가로 주의해야 할 몇 가지는 다음과 같습니다.

- 다른 도구, 특히 다른 규칙과 충돌하는 규칙

    포매터와 겹치거나 심지어 충돌하는 `formatting` 규칙이 이미 많이 있지만, 더 추가하고 싶지는 않습니다. 마찬가지로 타입 검사기
    자체가 비슷한 진단을 내보낸다면, 주로 타입 검사기의 사용을 지원하는 규칙은 피해야 합니다. 가장 분명하게는 다른 린트 규칙과 겹치거나
    충돌하는 규칙을 피해야 합니다. 이는 종종 기존 규칙을 두 동작 사이에서 전환할 수 있도록 구성 가능하게 만들어야 하거나, 규칙이
    `formatting`이나 `restriction` 범주에 속해야 함을 시사합니다. 충돌하는 규칙을 허용하는 범주는 이 둘뿐이기 때문입니다.

    규칙 제안의 입력 예시와 출력 예시를 모두 `ALL` 규칙을 선택한 [린터][linter], [포매터][formatter], ty 같은
    [타입 검사기][type checker]로 검사해 보는 것은 충돌을 빠르게 확인하는 좋은 방법입니다.

- 서드 파티 라이브러리에 적용되는 규칙

    대부분의 Ruff 규칙은 많은 수의 Python 개발자에게 도움이 되어야 합니다. 즉 규칙은 일반적으로 Python 언어 기능이나 표준 라이브러리의
    기능에 적용되어야 합니다. 하지만 널리 사용되는 서드 파티 라이브러리에 대한 규칙도 이 기준을 충족할 수 있으며 Ruff에 포함하기 좋은
    후보가 될 수 있습니다.

- 추가 구성이 필요한 규칙

    대부분의 규칙은 활성화하면 추가 설정 없이 올바르게 작동해야 합니다. 이것이 불가능하다면 규칙은 일반적으로 "안전하게 실패"하여 진단을
    내보내지 않아야 합니다. `banned-api` (`TID251`)는 `lint.flake8-tidy-imports.banned-api`를 구성하지 않으면 아무 효과가 없는 그런
    규칙의 예입니다. 어떤 종류의 허용 목록을 구성할 때까지 수많은 진단을 내보내는 규칙은 피하세요.

- 설명하기 어려운 규칙

    이 지침은 ESLint의 "Generic" [규칙 지침](https://eslint.org/docs/latest/contribute/propose-new-rule#core-rule-guidelines)에서
    영감을 받았습니다.

    > 규칙은 사용자가 언제 사용해야 하는지 이해하기 어려울 만큼 구체적이어서는 안 됩니다. 규칙이 하는 일을 설명하는 데 "그리고"가 두 번
    > 넘게 필요하다면 (a이고 b이고 c이고 d이면 이 규칙이 경고한다) 일반적으로 규칙이 너무 구체적인 것입니다.

    `Why is this bad?`나 `Known problems` 섹션을 작성할 때, 또는 규칙을 분류하기 어려울 때 이런 패턴을 주의하세요. `pedantic` 범주는
    논란의 여지가 있거나 쓰임새가 좁은 규칙을 담기 위해 존재하지만, 쓰임새가 매우 좁은 규칙은 여전히 Ruff에 잘 맞지 않을 수 있습니다.

[b006]: https://docs.astral.sh/ruff/rules/mutable-parameter-default/
[formatter]: https://play.ruff.rs/1265904d-f03c-4d22-aa87-1e6ca16708c2?secondary=Format
[linter]: https://play.ruff.rs/1265904d-f03c-4d22-aa87-1e6ca16708c2
[ruf052]: https://docs.astral.sh/ruff/rules/used-dummy-variable/
[type checker]: https://play.ty.dev/b2d4212e-1243-4d75-a340-ae6ff2e2a6ca
[up037]: https://docs.astral.sh/ruff/rules/quoted-annotation/
