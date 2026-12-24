<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-if/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-if (RUF050)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.8">0.15.8</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-if%27%20OR%20RUF050)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_if.rs#L62" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

본문에 `pass` 또는 `...`만 있는 (`elif`나 `else` 분기가 없는) `if` 문을 검사합니다.

## 왜 나쁜가요?

본문이 비어 있는 `if` 문은 조건에 부수 효과가 없으면 아무 일도 하지 않으며, 조건에 부수 효과가 있으면 조건 표현식만으로 바꿀 수 있습니다. 이 패턴은 자동 수정 도구가 조건부 블록에서 사용되지 않는 임포트(예: 버전에 따라 달라지는 임포트)를 제거하고 빈 골격만 남길 때 흔히 발생합니다.

## 예제

```python
import sys

if sys.version_info >= (3, 11):
    pass
```

다음과 같이 고칩니다.

```python
import sys
```

## 수정 안전성

조건에 부수 효과가 없으면 수정은 `if` 문 전체를 제거합니다.

조건에 부수 효과가 있으면(예: 함수 호출) 수정은 `if` 문을 조건만 남긴 표현식 문으로 바꿔 부수 효과를 보존합니다.

참고: `if x: pass`처럼 이름 표현식만으로 이루어진 조건은 부수 효과가 없는 것으로 취급합니다. `if x`는 암시적으로 `x.__bool__()`(또는 `x.__len__()`)을 호출하며, 이를 재정의한 경우 부수 효과가 있을 수 있는데도 그렇습니다. 실제로 이런 일은 매우 드물지만, 이 동작에 의존한다면 `# noqa: RUF050`으로 진단을 억제하세요.

## 관련 규칙

- \[`needless-else (RUF047)`\]\[needless-else (RUF047)\]: 비어 있는 `else` 절을 감지합니다. 모든 분기가 비어 있는 `if`/`else` 문의 경우, 먼저 `RUF047`이 비어 있는 `else`를 제거한 다음 이 규칙이 남아 있는 빈 `if`를 잡아냅니다.
- \[`empty-type-checking-block (TC005)`\]\[empty-type-checking-block (TC005)\]: 비어 있는 `if TYPE_CHECKING` 블록만 감지합니다.
