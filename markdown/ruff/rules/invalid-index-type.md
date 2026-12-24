<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-index-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-index-type (RUF016)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.278">v0.0.278</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-index-type%27%20OR%20RUF016)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Finvalid_index_type.rs#L29" target="_blank">소스 보기</a>
</small>

## 하는 일

정수나 슬라이스가 아닌 타입을 사용하여 리스트, 문자열, 튜플, 바이트열, 컴프리헨션에 인덱스로 접근하는 것을 검사합니다.

## 왜 나쁜가요?

이런 타입의 인덱스로는 정수나 슬라이스만 사용할 수 있습니다. 다른 타입을 사용하면 런타임에 `TypeError`가, 임포트 시점에 `SyntaxWarning`이 발생합니다.

## 예제

```python
var = [1, 2, 3]["x"]
```

다음과 같이 고칩니다.

```python
var = [1, 2, 3][0]
```
