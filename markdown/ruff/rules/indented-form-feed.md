<!-- 원문: https://docs.astral.sh/ruff/rules/indented-form-feed/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# indented-form-feed (RUF054)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.6">0.9.6</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27indented-form-feed%27%20OR%20RUF054)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Findented_form_feed.rs#L34" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

앞에 공백이나 탭이 있는 폼 피드 문자를 검사합니다.

## 왜 나쁜가요?

[언어 레퍼런스][lexical-analysis-indentation]에는 다음과 같이 명시되어 있습니다.

> 줄의 시작 부분에 폼 피드 문자가 있을 수 있습니다.
> 이 문자는 위의 들여쓰기 계산에서 무시됩니다.
> 선행 공백의 다른 위치에 있는 폼 피드 문자의 효과는
> 정의되어 있지 않습니다(예를 들어 공백 개수를 0으로 재설정할 수 있습니다).

## 예제

```python
if foo():\n    \fbar()
```

다음과 같이 고칩니다.

```python
if foo():\n    bar()
```

[lexical-analysis-indentation]: https://docs.python.org/3/reference/lexical_analysis.html#indentation
