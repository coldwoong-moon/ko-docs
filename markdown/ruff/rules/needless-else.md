<!-- 원문: https://docs.astral.sh/ruff/rules/needless-else/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# needless-else (RUF047)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.3">0.9.3</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27needless-else%27%20OR%20RUF047)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fneedless_else.rs#L35" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`pass`와 `...` 문만 포함하는 `else` 절을 검사합니다.

## 왜 나쁜가요?

이런 else 절은 아무 일도 하지 않으므로 제거할 수 있습니다.

## 예제

```python
if foo:
    bar()
else:
    pass
```

다음과 같이 고칩니다.

```python
if foo:
    bar()
```
