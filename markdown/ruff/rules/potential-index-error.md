<!-- 원문: https://docs.astral.sh/ruff/rules/potential-index-error/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# potential-index-error (PLE0643)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27potential-index-error%27%20OR%20PLE0643)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fpotential_index_error.rs#L22" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

범위를 벗어난 것이 확실한 하드코딩된 시퀀스 접근을 검사합니다.

## 왜 나쁜가요?

범위를 벗어난 인덱스로 시퀀스에 접근하려고 하면 런타임에 `IndexError`가 발생합니다. 시퀀스와 인덱스가 정적으로 정의되어 있으면(예: 정수 인덱스를 사용하는 `list` 및 `tuple` 리터럴의 첨자) 이런 오류를 미리 탐지할 수 있습니다.

## 예제

```python
print([0, 1, 2][3])
```
