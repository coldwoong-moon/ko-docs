<!-- 원문: https://docs.astral.sh/ruff/rules/f-string-percent-format/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# f-string-percent-format (RUF073)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.8">0.15.8</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27f-string-percent-format%27%20OR%20RUF073)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ffstring_percent_format.rs#L30" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

f-string에 `%` 연산자를 사용하는 것을 검사합니다.

## 왜 나쁜가요?

f-string은 이미 `{...}` 표현식을 통한 보간을 지원합니다. f-string의 보간과 `%` 서식화는 같은 목적을 수행하므로, f-string에 `%` 연산자를 사용하는 것은 거의 확실히 실수입니다. 이는 보통 개발자가 f-string과 `%` 서식화 중 하나만 사용하려 했음을 나타냅니다.

## 예제

```python
f"{name}" % name
f"hello %s %s" % (first, second)
```

다음과 같이 고칩니다.

```python
f"{name}"
f"hello {first} {second}"
```
