<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-key-check/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-key-check (RUF019)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-key-check%27%20OR%20RUF019)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funnecessary_key_check.rs#L37" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

딕셔너리에 접근하기 전의 불필요한 키 확인을 검사합니다.

## 왜 나쁜가요?

딕셔너리를 다룰 때 `get`을 사용하면 딕셔너리에 해당 키가 있는지 확인하지 않고도 값에 접근할 수 있으며, 키가 없으면 `None`이 반환됩니다.

## 예제

```python
if "key" in dct and dct["key"]:
    ...
```

다음과 같이 고칩니다.

```python
if dct.get("key"):
    ...
```

## 수정 안전성

표현식에 주석이 포함되어 있거나 부수 효과가 있을 수 있는 경우를 제외하고 이 규칙의 수정은 안전한 것으로 표시됩니다.
